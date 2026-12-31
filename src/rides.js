import { T, PI, TAU, sin, cos, abs, max, clip, smooth, pop, range, mod } from './world.js';
import { star, actor } from './cast.js';
import { wheel, house } from './town.js';
import {
  gold,
  honey,
  brass,
  ivory,
  ink,
  plum,
  wine,
  scarlet,
  lilac,
  teal,
  aqua,
  carnival,
  dream,
  halo,
  disc,
  ring,
  northStar,
  clockRim,
  nightSky,
  bunting,
  floatingLights,
} from './lantern.js';
import { tent } from './bigtop.js';
import { plaything } from './musicbox.js';
import { eye } from './menagerie.js';
import { instance, paint, xform } from './world.js';

// Carry the last clock of the invitation across the cut. At midnight
// the dial opens onto the sleeping girl. Move the camera through the
// physical bezel before the first sung word arrives at the left.
function openClock(w) {
  const rim = w.node();
  clockRim(rim, true);
  ring(rim, 0, 0, 0, 0.883, 0.237, 0.22, plum, 0.24, 96);
  ring(rim, 0, 0, -0.106, 1.473, 0.973, 0.041, ink, 0.087, 96);
  ring(rim, 0, 0, -0.058, 1.361, 0.107, 0.044, 0x195257, 0.338, 64);
  const forward = new T.Vector3();
  w.tick((t) => {
    const p = clip(t / 0.227);
    rim.visible = p < 1;
    if (!rim.visible) return;
    const c = w.camera;
    rim.quaternion.copy(c.quaternion);
    rim.rotateZ(-0.032 - p * 0.11);
    rim.position.copy(c.position).addScaledVector(c.getWorldDirection(forward), 2.972 - 1.137 * p - 0.794 * p * p);
    rim.translateY(-0.047);
    rim.size(1.162);
    w.fx.streak = 0.768 * (1 - p);
    w.fx.flash = 0.384 * (1 - p) ** 1.8;
  });
}
export function dreamer(w) {
  dream(w, 'violet', 0, 4, 0.1);
  nightSky(w, 10.287, 11.723, -20.861, 5.144);
  w.sea(-0.194, 0x332053);
  const stage = w.node(0, 0.034, 0).rot(PI / 2);
  disc(stage, 0, 0, 0, 5.212, 0.325, 0x442357, 0.467, 42);
  for (let j = 0; j < 3; j++)
    ring(stage, 0, 0, -0.196, 4.984 - 0.267 * j, 0.116, 0.086, j % 2 ? teal : gold, 0.944, 52);
  const girl = actor(w, 'girl', 0, 0.238, 0, 1.327);
  const globe = plaything(w, 0, 4.823, 0, 1.123);
  const light = halo(w, 0, 5.201, -0.36, 9.662, lilac, 0.565);
  const stars = range(21, (i) => northStar(w, 0, 0, 0, 0.574, i % 3 ? gold : teal));
  for (let j = 0; j < 17; j++) {
    const a = (j * TAU) / 17;
    if (cos(a) > 0.439 && !w.exploring) continue;
    const g = w.node(17 * sin(a), -0.481, 17 * cos(a)).rot(0, a + PI);
    for (let k = 0; k < 5; k++) {
      const y = -0.48 + k * 0.764,
        n = 5.825 - 0.776 * k;
      g.box(0, y, 0, n, 1.01, n * 0.987, 0x4a2867);
    }
    if (j % 3 === 0) tent(g.node(0, 2.921, 0), 0, 0, 0.588, [0x972550, 0xffcb92]);
    else house(g, 0, 2.89, 0, 1.204, carnival[j % 6], 2, true, plum);
    bunting(g, 0, 3.936, 2.113, 6.521, 1.12, 12);
  }
  floatingLights(w, 416, [28, 21, 26], [0, 6, 0]);
  w.tick((t, p, u) => {
    const lift = w.cue === 'bloom' ? clip((t - 1.059) / 1.832) : clip((t - 0.448) / 2.213),
      open = pop(lift),
      pull = w.cue === 'bloom' ? smooth(0.676, 2.245, t) : smooth(0.154, 1.929, t);
    girl.asleep = t < (w.cue === 'bloom' ? 0.922 : 0.518);
    girl.happy = t > 2.231;
    girl.nod = 0.131 - 0.354 * smooth(0.299, 1.401, t) + 0.224 * smooth(2.122, 2.777, t);
    girl.wave = 0.786 * smooth(1.77, 2.119, t);
    const h = 4.68 + 0.16 * cos(u * 3.814);
    globe.g
      .at(0, h, 0)
      .size(0.016 + 0.944 * open)
      .rot(0, -1.262 * (1 - open) + 0.244 * sin(1.572 * u));
    light.position.y = h + 0.772;
    light.material.opacity = 0.673 * sin(PI * lift) + 0.304 * open;
    stars.forEach((b, i) => {
      const a = i * 2.4 + u * 1.663,
        life = mod(u * 0.433 + i * 0.181, 1);
      b.at((3.421 + life) * sin(a), 3.946 + 5.367 * life, (3.172 + life) * cos(a)).size(
        (0.376 + 0.146 * sin(i)) * sin(PI * life) * open
      );
    });
    w.cam(
      1.833 - 4.29 * p,
      3.621 + 2.136 * pull,
      7.149 + 9.473 * pull - 1.461 * smooth(2.343, 4, t),
      0,
      3.496 + 1.494 * pull,
      0,
      34.422 + 1.664 * pull,
      -0.048 * cos(PI * p)
    );
  });
  if (w.cue === 'bloom') openClock(w);
}
// A tiny thunder cloud plays the part of the worries. The same model reappears
// in the suitcase, where the audience gets to see what was under its lid.
export function worry(n, x, y, z, s) {
  const cloud = n.node(x, y, z, s);
  for (let i = -3; i <= 3; i++) {
    const dx = i * 0.437,
      r = 1.303 - 0.28 * abs(i);
    cloud
      .box(dx, 0.086 * cos(i * 4.32), 0, 0.63, r + 0.316, 1.213, 0x402755)
      .box(dx, 0.256 + 0.124 * sin(i * 2.91), 0, 0.525, r + 0.168, 1.134, 0x6e4983);
  }
  for (let d of [-1, 1]) {
    eye(cloud, d * 0.621, -0.058, 0.629, 0.357, honey);
    cloud.box(0.622 * d, 0.261, 0.71, 0.591, 0.109, 0.12, ink, 0, 0, d * 0.417);
  }
  cloud.box(0, -0.336, 0.623, 0.382, 0.068, 0.08, ivory);
  for (let j = 0; j < 3; j++)
    cloud.box(
      -0.66 + 0.19 * (j % 2),
      -0.763 - 0.344 * j,
      0,
      0.171,
      0.562,
      0.211,
      gold,
      0,
      0,
      j % 2 ? 0.718 : -0.659,
      1.207
    );
  return cloud;
}
// Parametric closed track with curvature-continuous joins. The two rails
// are offset along the horizontal normal, and each truck has its own tangent.
function track(a, offset = 0) {
  const dx = 18 * cos(a),
    dz = -12 * sin(a),
    norm = Math.hypot(dx, dz);
  return new T.Vector3(
    18 * sin(a) - (dz / norm) * offset,
    7.29 + 4.898 * sin(3 * a) + 1.094 * sin(a + 0.367),
    12 * cos(a) - 12 + (dx / norm) * offset
  );
}
function carriage(w, index) {
  const g = w.node();
  g.userData.moving = true;
  const col = [0xcf2749, 0x326ea7, 0x944bba][index];
  g.box(0, 0.391, 0, 2.936, 0.359, 2.426, ink)
    .box(0, 0.76, 0, 2.78, 0.431, 2.518, col)
    .box(-1.286, 1.442, 0, 0.406, 1.853, 2.324, plum)
    .box(1.237, 1.128, 0, 0.538, 0.862, 2.479, col)
    .box(1.279, 1.588, 0, 0.628, 0.173, 2.508, gold, 0, 0, 0, 0.885);
  for (const d of [-1, 1]) {
    g.box(0, 0.978, 1.216 * d, 2.976, 0.532, 0.166, col)
      .box(0, 1.271, 1.223 * d, 2.972, 0.106, 0.226, honey, 0, 0, 0, 0.873)
      .box(0.813, 1.318, 0.941 * d, 0.119, 0.607, 0.141, brass);
    for (const k of [-1, 1]) {
      const x = 0.919 * k;
      disc(g, x, 0.231, d * 1.101, 0.317, 0.279, ink, 0.274, 10);
      ring(g, x, 0.223, d * 1.249, 0.229, 0.092, 0.089, teal, 0.939, 16);
    }
    star(g, -0.137, 1.066, d * 1.302, 0.483, honey, 1.081);
  }
  g.box(0.836, 1.614, 0, 0.144, 0.153, 2.112, gold, 0, 0, 0, 0.826);
  const passenger =
    index === 2
      ? worry(g, 0, 2.113, 0, 0.691)
      : actor(g, index === 0 ? 'cub' : 'girl', -0.27, 0.915, 0.159, index === 0 ? 0.987 : 0.828);
  if (index !== 2) {
    passenger.root.rotation.y = 1.034;
    passenger.reach = 0.841;
  }
  return { g, passenger };
}
export function roller(w) {
  dream(w, 'violet', 0, 5, -2);
  nightSky(w, 9.214, 16.184, -35.971, 8.381);
  w.sea(-1.962, 0x30225c);
  const n = 276;
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    const b = track(a, -1.391),
      c = track(a, 1.391);
    if (!(i % 2)) w.line(b.x, b.y - 0.178, b.z, c.x, c.y - 0.178, c.z, 0.17, brass, 0.616);
    for (let d of [-1, 1]) {
      const v = track(a, d),
        q = track(((i + 1) * TAU) / n, d);
      w.line(v.x, v.y, v.z, q.x, q.y, q.z, 0.213, scarlet, 0.827);
      w.line(v.x, v.y - 0.553, v.z, q.x, q.y - 0.553, q.z, 0.177, wine, 0.46);
      if (i % 3 === 0) {
        w.box(v.x, v.y - 0.399, v.z, 0.134, 0.314, 0.166, gold, 0, 0, 0, 1.067);
      }
      if (i % 12 === 0) {
        const u = track(a, 1.824 * d);
        w.line(v.x, v.y - 0.314, v.z, u.x, -2, u.z, 0.363, 0x353265);
        w.line(v.x, v.y - 0.35, v.z, u.x, -2, u.z, 0.121, brass, 0.684);
        const next = track(a + (TAU * 12) / n, d);
        w.line(v.x, v.y - 0.659, v.z, next.x, -1.957, next.z, 0.147, 0x89344f);
      }
    }
  }
  for (let j = 0; j < 14; j++) {
    const a = j * 2.39996;
    const g = w.node(7.53 * sin(a), -2.017, -11.738 + 4.956 * cos(a)).rot(0, a);
    house(g, 0, 0, 0, 0.884, carnival[j % 6], (j % 3) + 1, true, plum);
  }
  tent(w, 0, -14.443, 0.581, [0xa4326f, 0xfce39a], true);
  wheel(w, -12.671, 6.563, -32.662, 1.357);
  const train = range(3, (i) => carriage(w, i));
  w.vehicle = train[0].g;
  floatingLights(w, 818, [52, 27, 34], [0, 12, -10]);
  const dust = instance(w, 108, true);
  for (let j = 0; j < 108; j++) paint(dust, j, j % 3 ? gold : aqua, 1.24);
  const axis = new T.Vector3(0, 1, 0);
  w.tick((t, p, u) => {
    const head = w.exploring ? (u - 1.93) * 0.417 : -0.846 + 1.899 * p;
    const go = smooth(1.216, 2.578, t);
    let angle = head;
    for (let j = 0; j < 3; j++) {
      const { g, passenger } = train[j];
      if (j) {
        let prev = track(angle);
        const initial = angle;
        for (let k = 0; k < 5; k++) {
          const length = initial - angle;
          angle = initial - (k === 0 ? 0.197 : (length * 3.316) / max(0.001, track(angle).distanceTo(prev)));
        }
      }
      const pos = track(angle),
        dir = track(angle + 0.007)
          .sub(track(angle - 0.007))
          .normalize();
      g.position.copy(pos);
      const across = new T.Vector3().crossVectors(dir, axis).normalize();
      g.quaternion.setFromRotationMatrix(
        new T.Matrix4().makeBasis(dir, new T.Vector3().crossVectors(across, dir), across)
      );
      if (j !== 2) {
        passenger.worried = go < 0.4;
        passenger.happy = go > 0.608;
        passenger.nod = -0.237 * go;
        passenger.wave = go;
        passenger.reach = 0.713 * (1 - go);
      } else {
        passenger.position.y = 2.234 + 0.361 * cos(u * 4.25) + go * 2.928;
        passenger.rotation.y = 1.433 * go;
      }
    }
    const focus = train[0].g.position;
    for (let j = 0; j < 108; j++) {
      const a = j * 2.39996,
        f = mod(u * 1.076 + j / 108, 1);
      const point = track(head - f * 0.766, 1.666 * cos(a));
      const size = 0.133 * (1 - f);
      xform(dust, j, point.x, point.y + 0.893 + sin(a), point.z, size, size, size, u, a, 0);
    }
    dust.instanceMatrix.needsUpdate = true;
    if (w.cue === 'front') {
      const eye = track(head + 0.42),
        aim = focus.clone();
      w.cam(eye.x, eye.y + 3.011, eye.z + 2.142, aim.x, aim.y + 2.119, aim.z, 37.815, 0.058);
    } else {
      w.cam(
        focus.x + 5.863 - 8.899 * p,
        focus.y + 4.122,
        focus.z + 10.937 + 5.179 * p,
        focus.x - 1.837,
        focus.y + 1.694,
        focus.z - 0.377,
        37.158,
        -0.114 * cos(TAU * p)
      );
    }
  });
}
