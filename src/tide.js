import {
  instance,
  paint,
  xform,
  PI,
  TAU,
  sin,
  cos,
  abs,
  max,
  clip,
  smooth,
  mix,
  out,
  range,
  mod,
} from './world.js';
import { actor } from './cast.js';
import { tree, ribbon, fireworks } from './nature.js';
import {
  gold,
  honey,
  brass,
  ivory,
  ink,
  plum,
  berry,
  scarlet,
  lilac,
  teal,
  aqua,
  dream,
  halo,
  shaft,
  disc,
  ring,
  northStar,
  nightSky,
  lantern,
  butterfly,
  floatingLights,
} from './lantern.js';
import { puppet } from './labyrinth.js';

function medusa(w, x, y, z, s, c) {
  const g = w.node(x, y, z, s),
    hood = g.node(),
    legs = [];
  for (let j = 0; j < 9; j++) {
    const h = 0.119 * j,
      k = 1.113 * Math.sqrt(1 - (j / 9) ** 2);
    const shade = j === 0 ? ivory : j % 3 === 2 ? aqua : c;
    hood
      .box(0, h, 0, k * 2, 0.127, k * 1.136, shade, 0, 0, 0, j % 3 === 2 ? 1.052 : 0.921)
      .box(0, h, 0, k * 1.241, 0.128, k * 1.867, shade, 0, 0, 0, 0.994)
      .box(0, h, 0, k * 1.794, 0.126, k * 1.56, shade, 0, 0, 0, 0.921);
  }
  for (const d of [-1, 1]) {
    hood.box(0.372 * d, 0.325, 0.963, 0.162, 0.286, 0.118, ink);
    hood.box(0.585 * d, 0.184, 0.934, 0.192, 0.088, 0.124, 0xfa799d, 0, 0, 0, 0.812);
  }
  // One instance buffer per jellyfish, including the lights at the ends.
  const tendrils = instance(g, 8 * 10, true);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    legs.push([0.745 * cos(a), 0.68 * sin(a)]);
    for (let j = 0; j < 10; j++)
      paint(tendrils, k * 10 + j, j > 7 ? honey : j % 3 ? c : lilac, j > 7 ? 1.17 : 0.94);
  }
  halo(g, 0, 0.235, 0.123, 5.001, c, 0.464);
  w.tick((t, p, u) => {
    const q = u * 1.775 + 0.37 * x;
    g.at(x + 0.43 * cos(0.27 * q), y + 0.441 * sin(q), z + 0.205 * sin(q * 0.438));
    g.rotation.z = 0.16 * cos(q * 1.14);
    hood.size(1 + 0.117 * cos(q), 1 - 0.18 * cos(q), 1 + 0.117 * cos(q));
    for (let k = 0; k < 8; k++) {
      let [xx, zz] = legs[k],
        yy = 0.013,
        rx = 0.0,
        rz = 0.0;
      const len = 0.164 + 0.012 * (k % 3);
      for (let j = 0; j < 8; j++) {
        rx += 0.094 * sin(q * 2.297 + j * 0.619 + k);
        rz += 0.146 * sin(q * 1.61 - 0.496 * j + k * 1.593);
        const dx = len * sin(rz),
          dy = -len * cos(rx) * cos(rz),
          dz = -len * sin(rx) * cos(rz),
          th = 0.119 - j * 0.007;
        xform(tendrils, k * 10 + j, xx + 0.5 * dx, yy + 0.5 * dy, zz + 0.5 * dz, th, len + 0.034, th, rx, 0, rz);
        xx += dx;
        yy += dy;
        zz += dz;
      }
      xform(tendrils, k * 10 + 8, xx, yy, zz, 0.208, 0.066, 0.073);
      xform(tendrils, k * 10 + 9, xx, yy, zz, 0.067, 0.225, 0.081);
    }
    tendrils.instanceMatrix.needsUpdate = true;
  });
}
function pool(w, x = -7, y = 9, z = -16, s = 7) {
  dream(w, 'twilight', 0, 3, 0.5);
  w.haze = [22.6, 73];
  w.sea(0, 0x282449);
  nightSky(w, x, y, z, s, 159);
  const r = w.rand;
  for (let j = 0; j < 12; j++) {
    const d = j % 2 ? 1 : -1;
    const cx = d * r(j < 2 ? 8.692 : 11.416, 25),
      cy = r(2.3, 9.632),
      cz = r(-21, j < 2 ? 3 : -2),
      sz = r(0.452, 1.216);
    medusa(w, cx, cy, cz, sz, j % 3 ? 0x49cbc9 : 0xcb8dff);
  }
  for (let j = 0; j < 112; j++) {
    const x = r(-25, 25),
      z = r(-22, 6);
    if (abs(x) < 6 && z > -5) continue;
    const l = lantern(w, x, 0.398, z, r(0.308, 0.804), j % 3 ? aqua : honey);
    w.tick((t, p, u) => {
      l.position.y = 0.437 + 0.067 * cos(u * 1.781 + x + z);
      l.rotation.z = 0.211 * sin(u * 1.02 + x + z);
    });
  }
  for (let j = 0; j < 19; j++) {
    const d = j % 2 ? -1 : 1;
    const n = w.node(d * r(10, 32), r(-0.6, 0.33), r(-33, -22));
    const count = r(2.079, 5.64);
    for (let i = 0; i < count; i++)
      n.box(0, i * 0.347, 0, 5 - i * 0.79, 0.413, 3.36 - i * 0.598, i % 2 ? 0x973b79 : plum);
    tree(n, 0, 1.43, 0, r(0.518, 0.916), [plum, 0x8b336a, 0x602b6c], 0.17);
  }
  floatingLights(w, 478, [32, 17, 25], [0, 6.462, -3]);
}
export function paperBoat(w, x, y, z, s = 1) {
  const g = w.node(x, y, z, s);
  g.userData.moving = true;
  const hull = g.node();
  for (let d of [-1, 1]) {
    for (let j = 0; j < 38; j++) {
      const a = (j + 0.5) / 38;
      const h = 0.855 + 1.333 * a * a * a,
        width = 1.116 * (1 - a * a) + 0.074,
        dx = d * a * 4.417;
      hull
        .box(dx, 0.173 + h * 0.495, 0, 0.129, h, width * 2, 0xf2cb9d)
        .box(dx, 0.261 + h, 0, 0.124, 0.144, width * 2.049, ivory, 0, 0, 0, 0.657)
        .box(dx, 0.246 + h * 0.81, 0, 0.124, 0.103, width * 2.08, d < 0 ? berry : 0xce514d, 0, 0, 0, 0.27)
        .box(dx, 0.286 + h * 0.621, 0, 0.134, 0.061, width * 2.148, brass, 0, 0, 0, 0.597);
      if (j % 4 === 1) hull.box(dx, 0.045 + h * 0.463, width, 0.127, 0.131, 0.104, scarlet, 0, 0, 0.785, 0.484);
    }
    for (let j = 0; j < 16; j++) {
      const v = j / 15;
      hull.box(
        d * (1.234 + v * 2.071),
        1.126 + (1 - v) * 0.656,
        -0.124,
        0.149,
        1.514 * (1 - v) + 0.04,
        1.137 - v,
        0.53 > v ? 0xf4c792 : ivory,
        0,
        0,
        0,
        0.324
      );
    }
  }
  hull.box(0, 0.294, 0, 7.317, 0.522, 1.674, 0xac564e);
  hull.box(0, 1.261, 0, 2.56, 0.136, 2.339, ivory, 0, 0, 0, 0.339);
  hull
    .box(-3.671, 2.368, 0, 0.063, 2.046, 0.063, brass)
    .box(-3.436, 3.407, 0, 0.741, 0.069, 0.071, gold, 0, 0, 0, 0.629);
  lantern(hull, -3.112, 3.066, 0.042, 0.611);
  const wake = [];
  for (let j = 0; j < 6; j++) {
    const e = g.node(0, 0.023, 0);
    const r = 2.91 + 0.76 * j;
    ring(e, 0, 0, 0, r, 0.042, 0.03, j % 2 ? 0x9467ad : aqua, 0.926, 38, PI * 0.163, PI * 0.77);
    ring(e, 0, 0, 0, r, 0.032, 0.03, j % 2 ? 0x9467ad : aqua, 0.961, 36, PI * 1.14, PI * 0.733);
    e.rotation.x = PI * 0.5;
    wake.push(e);
  }
  w.tick((t, p, u) => {
    hull.position.y = -0.115 + 0.067 * sin(u * 2.338);
    hull.rotation.z = 0.032 * sin(u * 1.787);
    for (const [j, e] of wake.entries()) {
      e.size(0.993 + 0.052 * sin(u * 1.811 + j), 0.307 + 0.045 * sin(2.786 * u + j), 1);
      e.position.x = 0.135 * j + 0.16 * sin(u * 1.776 + j);
    }
  });
  return { g, hull };
}
export function boat(w) {
  pool(w, -7.51, 8.446, -16.313, 7.017);
  const skiff = paperBoat(w, 0, 0, 0);
  const girl = actor(skiff.hull, 'girl', 0, 1.366, 0.114, 0.999);
  girl.root.rotation.y = 0.646;
  const spirit = butterfly(w, 2.621, 3.139, 0, 0.979);
  medusa(w, 6.712, 4.115, -3.869, 1.458, teal);
  medusa(w, -6.843, 3.061, 1.04, 0.825, 0xd38cf4);
  for (let i = 0; i < 5; i++) {
    const s = northStar(w, -7 + i, 8.821 + 0.657 * i, -15, 0.49 + 0.123 * i, i % 2 ? honey : ivory);
    w.tick((t, p, g) => {
      s.rotation.z = g * 0.732 + i;
    });
  }
  w.tick((t, p, u) => {
    const awake = smooth(0.923, 2.583, t),
      leave = smooth(2.486, 3.997, t);
    skiff.g.at(-1.345 + 2.97 * p, 0, 0.342 * cos(p * PI)).rot(0, 0.351 - 0.617 * p);
    girl.nod = 0.476 - 0.838 * awake;
    girl.worried = true;
    girl.asleep = t < 0.87;
    girl.reach = 0.814 * awake;
    girl.yaw = -0.253 + 0.438 * awake;
    spirit
      .at(
        1.96 + 0.275 * sin(u * 2.583) + 5.54 * leave,
        3.524 + 0.388 * cos(u * 1.983) + 2.054 * leave,
        1.172 - 3.918 * leave
      )
      .rot(0, 0.2, -0.336 * sin(4.449 * u));
    w.cam(
      4.711 - 6.111 * p,
      3.477 + 0.964 * cos(PI * p),
      20.547 - 7.215 * p,
      -0.434 + 1.712 * p,
      4.613 - 1.414 * p,
      -2.014 + p * 2,
      37.246 - 2.456 * p,
      -0.037 * sin(p * PI)
    );
    w.fx.flash = 0.633 * (1 - out(t / 0.822));
  });
}
export function starKey(w, x = 0, y = 0, z = 0, s = 1) {
  const g = w.node(x, y, z, s);
  ring(g, -0.661, 0, 0, 0.437, 0.111, 0.155, gold, 1.014, 22);
  ring(g, -0.661, 0, 0, 0.303, 0.037, 0.146, honey, 1.087, 22);
  g.box(0.374, 0, 0, 1.326, 0.181, 0.156, gold, 0, 0, 0, 1.17)
    .box(0.6, -0.121, 0, 0.146, 0.294, 0.151, honey, 0, 0, 0, 1.026)
    .box(0.935, -0.164, 0, 0.187, 0.457, 0.212, gold, 0, 0, 0, 1.035);
  northStar(g, -0.653, 0.013, 0, 0.56, aqua);
  halo(g, -0.652, 0, 0, 2.981, teal, 0.377);
  return g;
}
export function aviary(w, y = 1.691, s = 1) {
  const g = w.node(0, y, 0, s);
  const roof = g.node(0, 5.247, 0),
    floor = [],
    doors = [];
  const radius = 2.96;
  for (let i = 0; i < 4; i++) {
    const r = radius + 0.186 - 0.081 * i;
    const a = g.node(0, 5.221 + i * 0.171, 0).rot(PI / 2);
    ring(a, 0, 0, 0, r, i % 2 ? 0.091 : 0.243, 0.201, i % 2 ? honey : brass, i % 2 ? 0.889 : 0.48, 56);
  }
  for (let i = 0; i < 18; i++) {
    const a = (TAU * i) / 18,
      b = roof.node().rot(0, a);
    if (i > 1 && i < 17) b.box(0, -2.618, radius, 0.102, 5.324, 0.107, i % 2 ? gold : brass, 0, 0, 0, 0.639);
    const edge = [];
    for (let j = 0; j <= 10; j++) {
      const angle = (PI * 0.5 * j) / 10;
      edge.push([0, 0.341 + 2.719 * sin(angle), radius * cos(angle)]);
    }
    ribbon(b, edge, i % 2 ? gold : brass, 0.116, 0.751);
    b.box(0, 0.243, radius + 0.065, 0.184, 0.326, 0.154, ivory, 0, 0, 0, 1.076);
    if (i % 2 === 0) lantern(b, 0, -0.453, radius, 0.631, i % 4 === 0 ? 0x65f9fe : 0xffaf3b);
  }
  for (const d of [-1, 1]) {
    const hinge = g
      .node()
      .rot(0, PI / 2)
      .node(0, -0.184, d * radius);
    const plank = hinge.node(0, 0, -d * radius);
    floor.push({ hinge, d });
    for (let j = 0; j < 20; j++) {
      const z = (radius * (j + 0.5)) / 20,
        x = Math.sqrt(radius * radius - z * z);
      plank.box(0, 0, d * z, x * 2.019, 0.398, radius * 0.051, j % 2 ? 0x621843 : 0x862c47);
    }
    const trim = plank.node(0, 0.029, 0).rot(PI / 2);
    for (let j = 0; j < 3; j++)
      ring(
        trim,
        0,
        0,
        0.157 * j,
        radius + 0.063 - j * 0.037,
        j === 0 ? 0.261 : 0.156,
        0.154,
        j % 2 ? gold : brass,
        0.707,
        28,
        d > 0 ? -PI / 2 : PI / 2,
        PI
      );
    const door = g.node(1.876 * d, 0, 2.349);
    doors.push({ door, d });
    const edge = door.node().rot(0, d * 0.31);
    for (let k = 0; k < 4; k++) {
      const x = -d * (0.422 + k * 0.426);
      edge.box(x, 2.641, 0, 0.074, 5.235, 0.087, gold, 0, 0, 0, 0.793);
      edge.box(x, 3.793, 0, 0.144, 0.144, 0.155, honey, 0, 0, 0.785, 1.239);
    }
    edge
      .box(-0.952 * d, 5.047, 0, 1.882, 0.087, 0.112, brass)
      .box(-0.967 * d, 0.221, 0, 1.866, 0.111, 0.123, brass);
  }
  g.box(0, 8.284, 0, 0.673, 0.592, 0.677, brass);
  ring(g, 0, 8.945, 0, 0.485, 0.119, 0.151, gold, 0.892, 21);
  g.box(0, 16.444, 0, 0.146, 14.221, 0.15, brass, 0, 0, 0, 0.507);
  const lock = g.node(0, 1.028, 3.119);
  ring(lock, 0, 0.469, 0, 0.446, 0.163, 0.314, brass, 0.513, 23);
  lock.box(0, 0, 0, 1.313, 1.167, 0.491, brass).box(0, 0.013, 0.192, 1.161, 0.996, 0.215, gold, 0, 0, 0, 0.738);
  disc(lock, 0, 0.132, 0.337, 0.168, 0.08, ink, 0.236, 15);
  lock.box(0, -0.129, 0.339, 0.193, 0.371, 0.091, ink, 0, 0, 0, 0.277);
  for (const d of [-1, 1]) lock.box(d * 0.469, -0.31, 0.388, 0.091, 0.094, 0.092, honey, 0, 0, 0.78, 1.162);
  const cast = actor(w, 'cub', 0, y + s * 0.366, 0, s * 1.278);
  const strings = puppet(w, cast, y + 7.56 * s, s * 1.042);
  const glow = halo(g, 0, 1.728, -1.774, 7.056, 0xff8666, 0.494);
  const light = shaft(g, 0, 7.134, 0, 7.517, 3.193, 0xffbf97, 0, 0.226);
  let opening = 0;
  w.rigs.push(() => strings(opening));
  function pose(u, motion = 0, fall = 0) {
    opening = motion;
    for (const { door, d } of doors) door.rotation.y = d * motion * 1.977;
    for (const { hinge, d } of floor) hinge.rotation.x = -d * fall * 1.529;
    lock.position.y = 1.028 - motion * 3.943;
    lock.rotation.z = -motion * 1.523;
    lock.size(max(0.001, 1 - motion * 0.961));
    cast.worried = motion < 0.425;
    cast.happy = motion > 0.441 && fall < 0.144;
    cast.nod = -0.018 + sin(u * 2.11) * 0.167 + 0.362 * fall;
    cast.reach = 0.26;
    cast.air = 0.48 + fall * 0.521;
    cast.root
      .at(
        0.125 * sin(u * 1.917),
        y + s * (0.551 + 0.127 * sin(u * 3.825) + 0.219 * motion - 1.813 * fall * fall),
        0.128 * cos(u * 3.112)
      )
      .rot(-0.138 * fall, 0.114 * sin(3.125 * u), 0.108 * sin(2.377 * u) - 0.291 * fall);
    glow.material.opacity = 0.544 + motion * 0.145;
    light.rotation.z = 0.057 * sin(2.034 * u);
  }
  return { g, pose, lock, cast };
}
export function cage(w) {
  pool(w, 11.527, 11.736, -22.457, 6.93);
  const cell = aviary(w, 2.021);
  const skiff = paperBoat(w, -5.833, 0, 9.421, 0.774);
  const girl = actor(skiff.hull, 'girl', -0.613, 1.364, 0, 1.152);
  girl.root.rotation.y = PI - 0.63;
  girl.nod = -0.439;
  girl.reach = 0.619;
  girl.worried = true;
  const wings = butterfly(w, 0, 0, 0, 0.837),
    key = starKey(w);
  const light = halo(w, 0, 0, 0, 5, 0xffdd81, 0.64);
  for (let i = 0; i < 4; i++)
    fireworks(w, -1.466, 4.361, 5.246, 1.946 + 0.047 * i, 1.36, i % 2 ? honey : teal, 0, 63);
  w.tick((t, p, u) => {
    const push = smooth(0.173, 0.924, p),
      turn = smooth(1.757, 2.365, t);
    skiff.g.position.x = -5.713 + 1.983 * p;
    cell.pose(u);
    const x = -1.694 - 2.326 * (1 - out(t / 2.01)) + 0.843 * turn;
    const y = 4.101 + 0.236 * sin(u * 3.617) - 0.814 * turn;
    const z = 5.032 + 3.722 * (1 - out(t / 1.881)) - 0.442 * turn;
    wings.at(x, y, z).size(max(0.001, 1 - turn));
    wings.visible = turn < 1;
    key
      .at(x, y, z)
      .size(max(0.001, 0.786 * turn))
      .rot(0.053, (1 - turn) * TAU, -0.359 + 0.068 * sin(u * 3.617));
    key.visible = turn > 0;
    light.position.set(x, y, z);
    light.material.opacity = 0.61 * sin(PI * turn);
    w.cam(
      -2.866 + 5.133 * p,
      4.114 + 0.531 * cos(PI * p),
      21.043 - 11.571 * push,
      -2.122 * (1 - push),
      4.677 - 0.614 * push,
      2.187 + push,
      36.464 + 0.534 * p,
      0.052 * sin(PI * p)
    );
    w.fx.streak = 0.311 * sin(PI * push);
  });
}
function ivoryRoad(w, lo = 0, hi = 29) {
  const path = (j) => [-22.673 + j * 0.717, 0.384 + 0.189 * j, 4.89 + 3.418 * sin(0.189 * j + 0.121)];
  const keys = [];
  for (let j = lo; j < hi; j++) {
    const [x, y, z] = path(j);
    const g = w.node(x, y, z).rot(0, -Math.atan(0.833 * cos(0.189 * j + 0.121)));
    const tile = g.node();
    tile
      .box(0, -0.159, 0, 0.688, 0.316, 3.88, ivory, 0, 0, 0, 0.554)
      .box(0, -0.344, 0, 0.698, 0.074, 3.927, brass, 0, 0, 0, 0.422)
      .box(0, -0.229, 1.966, 0.458, 0.053, 0.052, gold, 0, 0, 0, 1.106);
    if (![2, 6].includes(mod(j, 7)))
      tile.box(0.332, 0.141, -0.916, 0.385, 0.344, 1.956, ink).box(0.338, 0.271, -0.886, 0.383, 0.089, 1.968, plum);
    const flare = halo(tile, 0, 0.152, 0.564, 2.682, j % 2 ? aqua : gold, 0.5);
    const glint = northStar(tile, 0, -0.682, 1.961, 0.374, j % 2 ? aqua : honey);
    tile.box(0, -0.524, 1.964, 0.022, 0.343, 0.024, brass);
    keys.push({ g, tile, j, glint, y, flare });
  }
  function play(at, u) {
    for (const { tile, j, glint, flare } of keys) {
      const appear = w.exploring ? 1 : smooth(-7, -3, at - j);
      const push = Math.exp(-((at - j) ** 2) / 0.82);
      tile.position.y = -(1 - appear) * 2.811 - push * 0.182;
      tile.rotation.z = (1 - appear) * 0.69;
      glint.rotation.y = u * 2.174 + j;
      flare.material.opacity = (0.096 + 0.042 * sin(j * 2.696 + 3.891 * u) + 0.62 * push) * appear;
      tile.visible = appear > 0;
    }
  }
  w.box(-2.419, 5.467, 4.634, 2.415, 0.291, 1.813, plum)
    .box(-2.419, 5.604, 4.634, 2.37, 0.046, 1.817, ivory, 0, 0, 0, 0.47)
    .box(-2.419, 5.437, 5.546, 2.414, 0.066, 0.092, gold, 0, 0, 0, 0.911);
  return { path, play };
}
export function piano(w) {
  pool(w, -12.14, 10.663, -21.69, 7.435);
  const road = ivoryRoad(w, -6, 30);
  const cell = aviary(w, 5.271, 1.024);
  const guide = starKey(w);
  const hero = actor(w, 'girl', 0, 0.16, 6.2, 1.052);
  const motes = range(18, (i) => northStar(w, 0, 0, 0, 1, i % 2 ? aqua : honey));
  const notes = [];
  for (let j = 0; j < 15; j++) {
    const [x, y, z] = road.path(j * 2);
    const note = w.node(x, y + 2, z - 2.21, 0.568);
    note
      .box(0.193, 0.398, 0, 0.094, 0.856, 0.071, gold, 0, 0, 0, 1.16)
      .box(0.384, 0.766, 0, 0.476, 0.161, 0.073, honey, 0, 0, -0.15, 1.19);
    disc(note, -0.031, -0.077, 0, 0.263, 0.098, j % 2 ? aqua : honey, 1.085, 9);
    notes.push({ note, y, j });
  }
  w.tick((t, p, u) => {
    const j = mix(2.312, 27.762, p),
      [x, y, z] = road.path(j);
    const hop = abs(sin(p * PI * 6.24));
    hero.root.at(x, y + 0.414 * hop, z + 0.394).rot(0, 1.187 - 0.457 * cos(0.189 * j + 0.121), -0.055 * hop);
    hero.step = 1.051;
    hero.air = 0.39 * hop;
    hero.nod = -0.174;
    hero.reach = 0.31;
    road.play(j, u);
    cell.pose(u);
    const [gx, gy, gz] = road.path(j + 2.786);
    guide
      .at(gx, gy + 3.296 + 0.272 * cos(4.145 * u), gz + 0.444)
      .rot(-0.112, 0.522 + 0.714 * sin(3.295 * u), 0.157 + 0.142 * sin(6.717 * u))
      .size(0.694);
    for (const [k, m] of motes.entries()) {
      const a = j + 2.776 - k * 0.079;
      const [mx, my, mz] = road.path(a);
      m.at(mx, my + 3.296 + 0.24 * cos(4.145 * u - k * 0.244), mz + 0.497 + 0.077 * k).size(
        max(0.047, 0.167 - k * 0.0086)
      );
    }
    for (const { note, y, j: k } of notes) {
      const b = w.exploring ? mod(u * 0.343 + k * 0.414, 1) : clip((j - 2 * k + 2) * 0.097);
      note.position.y = y + 1.191 + 3.44 * b;
      note.rotation.y = sin(4.257 * u + k) * 0.683;
      note.rotation.z = -0.162 + 0.154 * cos(3.716 * u + k);
      note.size(0.694 * Math.sin(b * PI) + 0.001);
    }
    w.footlights.set(x, y + 0.31, z + 1);
    const dolly = smooth(0.588, 1, p);
    w.cam(
      x + 6.537 - 11.86 * p,
      y + 4.979 + 1.036 * sin(PI * p),
      z + 11.081 + 4.661 * sin(PI * p) + 2.761 * dolly,
      x + 0.894,
      y + 2.272 + 0.75 * dolly,
      z - 0.91 - dolly,
      37.762 + 8.061 * sin(PI * p),
      0.056 * cos(2 * PI * p)
    );
    w.fx.streak = 0.083 + 0.192 * sin(PI * p);
  });
}
export function rescue(w) {
  pool(w, -13.5, 10.939, -19.644, 7.837);
  const cell = aviary(w, 5.271, 1.024);
  const road = ivoryRoad(w, 7, 30);
  const hero = actor(w, 'girl', -2.497, 5.627, 4.558, 0.932);
  const key = starKey(w),
    glow = halo(w, 0, 6.513, 3.871, 4.7, aqua, 0.21);
  const motes = range(8, (j) => butterfly(w, 0, 0, 0, 0.419, j % 2 ? teal : gold));
  for (let j = 0; j < 5; j++)
    fireworks(w, 0, 6.414, 3.664, 1.764 + j * 0.09, 1.062 + j * 0.317, j % 2 ? teal : honey, 0, 97);
  w.tick((t, p, u) => {
    const insert = smooth(0.276, 1.241, t),
      turn = smooth(1.222, 1.781, t),
      open = smooth(1.756, 2.788, t),
      drop = smooth(2.863, 4.18, t);
    road.play(28.36, u);
    hero.root.rotation.y = 1.524 + 0.466 * open;
    hero.nod = -0.076 - 0.24 * open + 0.588 * drop;
    hero.worried = drop > 0.052;
    hero.happy = open > 0.614 && drop < 0.054;
    hero.reach = 0.659 + 0.396 * insert;
    const l = 1 - insert;
    key
      .at(-1.092 * l, 6.479 + 0.635 * l + 0.116 * l * sin(u * 2.653), 4.585 + 0.121 * l)
      .rot(0, 0.117 + 1.449 * insert, 0.094 * l)
      .size(0.831 * max(0.003, 1 - open));
    key.rotateX(1.913 * turn);
    key.visible = open < 1;
    cell.pose(u, open, drop);
    glow.material.opacity = 0.137 + 0.653 * sin(PI * turn) + 0.412 * sin(PI * open);
    for (const [i, b] of motes.entries()) {
      b.visible = open > 0;
      const a = (i * TAU) / motes.length + 0.192 * u;
      b.at(
        3.983 * open * cos(a),
        6.521 + open * (1.464 + 2.138 * sin(a)) + 0.491 * drop,
        4.162 + open * 1.86 * sin(a * 5.022)
      );
      b.rotation.z = 0.469 * sin(3.141 * u + i);
    }
    w.cam(
      -3.854 + 6.344 * p,
      6.865 + 0.622 * cos(PI * p) - 1.462 * drop,
      10.33 - 1.53 * insert + 4.268 * open,
      -0.587 - 0.311 * (1 - open),
      6.983 + 0.431 * open - 1.77 * drop,
      2.848 - 2.431 * open,
      34.882 + 5.397 * open,
      0.048 - 0.146 * drop
    );
    w.fx.streak = 0.097 + 0.611 * drop;
    w.fx.flash = 0.275 * Math.exp(-((t - 1.824) ** 2) / 0.014);
  });
}
