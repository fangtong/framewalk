import { childShadow } from './child-shadow.js';
import { memory } from './memory.js';
import { T, PI, sin, cos, mix, tint, range, mod, smooth } from './world.js';
import { words, label } from './type.js';
import { student, bag } from './sky/players.js';
import { adult } from './school/adult.js';
import { clock, bird, flower, sun, ring, disk } from './sky/props.js';
import { street, building, pennants, tree, clouds, skyline, gate } from './sky/campus.js';
import { s, bell, motes, lerp, arc, worldAt, windowed } from './sky/motion.js';
import { lamp, house } from './town.js';
const cream = 0xffebc2,
  steel = 0x3e657b,
  red = 0xb95643,
  gold = 0xffb537;
export function station(w, { poster = false } = {}) {
  const cloud = clouds(w, 9);
  skyline(w, false, -9, 38);
  building(w, 6, -0.5, -14, 0.756);
  pennants(w, 8.36, 6.113, -6.64, 15.982, 1.077, 19);
  tree(w, 9.55, -0.24, -5.11, 0.89, 129);
  w.box(0, -0.46, 0, 80, 0.688, 80, 0x86b062);
  for (const d of [-1, 1]) {
    const n = w.node();
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 14; j++)
        n.box(
          d * (i + 0.5) * 1.167,
          -0.09,
          -5.57 + j * 1.18,
          1.158,
          0.174,
          1.172,
          tint(d < 0 ? 0x6e8093 : 0xe5ad7b, w.rand(0.933, 1.056))
        );
    n.box(5.8 * d, 0.547, -2.468, 11.6, 1.094, 0.286, d < 0 ? steel : red).box(
      5.8 * d,
      1.146,
      -2.431,
      11.6,
      0.115,
      0.581,
      d < 0 ? 0xabc4cf : cream
    );
  }
  const car = w.node();
  car
    .box(-5.841, 5.594, -2.476, 11.682, 1.017, 0.34, 0x567088)
    .box(-5.841, 4.947, -2.346, 11.682, 0.227, 0.247, 0x4294af)
    .box(-5.862, 6.12, 2.267, 11.74, 0.222, 9.899, 0x59718a)
    .box(-5.816, 5.956, 0.21, 10.84, 0.059, 0.352, 0xbeedff, 0, 0, 0, 0.94)
    .box(-5.881, 0.705, -1.763, 10.955, 0.241, 1.094, 0x38628c)
    .box(-5.812, 5.424, -0.476, 11.74, 0.083, 0.085, 0x97b5c4);
  for (let i = 0; i < 5; i++) {
    const x = -0.158 - i * 2.67;
    car
      .box(x, 3.057, -2.458, 0.252, 4.138, 0.291, 0x6c859d)
      .box(x - 1.255, 5.116, -2.239, 0.144, 0.148, 0.12, 0xffbf57, 0, 0, 0, 0.78);
    if (i > 0) {
      const rail = x + (i === 1 && !poster ? 0.692 : -0.713);
      car.box(rail, 5.066, -0.476, 0.098, 0.712, 0.106, 0x4e6a85);
      for (const d of [-1, 1]) car.line(rail, 4.751, -0.476, rail + d * 0.301, 4.19, -0.476, 0.082, 0xdca94f);
      car.box(rail, 4.191, -0.476, 0.631, 0.082, 0.091, 0xf1bd55);
    }
  }
  label(
    car,
    '下一站   公司',
    poster ? -5.377 : -3.828,
    5.569,
    -2.255,
    poster ? 2.228 : 2.382,
    0.5,
    '#143450',
    '#9ee9de'
  );
  const city = w.node();
  city.userData.moving = true;
  for (let i = -8; i <= 8; i++) {
    const h = w.rand(7, 14);
    const n = city.node(i * 2.28, 0, -6.826);
    n.box(0, h / 2 - 3, 0, 2.26, h, 1.82, tint(0x314359, w.rand(0.8, 1.4)));
    for (let j = 0; j < 9; j++)
      for (let k = 0; k < 3; k++) {
        if (j * 0.84 > h - 0.49) continue;
        n.box(
          0.671 * (k - 1),
          j * 0.84 - 2.556,
          0.928,
          0.485,
          0.448,
          0.062,
          w.rand() < 0.27 ? 0x7badcb : 0x263854,
          0,
          0,
          0,
          0.29
        );
      }
  }
  // A real divider gives the palms something to stop against. The thin
  // highlights catch sunlight; the rest of the glass remains clear.
  w.box(0, 2.781, -2.247, 0.186, 5.631, 0.206, 0x5f8997)
    .box(0, 0.078, 0, 0.136, 0.136, 4.631, 0xa7cbc8)
    .box(0, 5.532, 0, 0.117, 0.13, 4.61, 0xbadeda)
    .box(0, 2.802, 1.875, 0.026, 5.459, 0.041, 0xb0e6eb, 0, 0, 0, 0.46);
  for (let j = 0; j < 10; j++) w.box(0, 0.293 + 0.531 * j, 1.874, 0.047, 0.133, 0.058, 0xfff9cb, 0, 0, 0, 0.81);
  if (w.exploring) {
    for (const d of [-1, 1]) {
      const n = w.node(d * 9, 0, 6.1).rot(0, -d * 1.134);
      house(n, 0, 0, 0, 1.472, d < 0 ? 0x5396b6 : 0xf4a859, 3);
      tree(w, d * 6.96, 0, 11.41, 1.391, 77);
      lamp(w, d * 3.366, 0, 9.604, 1.09, true);
    }
    building(w, 0, 0, 18, 0.97, false, PI);
    w.box(-11.591, 3.013, 2.336, 0.231, 6.064, 9.223, steel);
  }
  const rays = sun(w, poster ? 6.237 : 4.69, 5.571, -5.066, poster ? 0.472 : 0.557);
  const blooms = [
    flower(w, 3.196, 0, 0.071, 1.083),
    flower(w, 4.528, 0, -0.494, 0.761),
    flower(w, 5.519, 0, -0.608, 0.614),
  ];
  const flock = range(3, (i) => bird(w, 0, 0, 0, 0.748));
  const dust = motes(w, { total: 141, w: 8, h: 5.6, d: 6, warm: true, seed: 641 });
  return (t, now, gone) => {
    cloud(now);
    dust(now, 0.493);
    city.position.x = -17.383 - mod(now * 3.651, 2.28);
    rays.play(now, 1 - gone);
    rays.position.y = 5.213 + 0.187 * sin(now * 1.797) - 4.1 * gone;
    blooms.forEach((f, i) => f.play(now, 1 - gone, -0.192, -0.236 * bell(t, 4.317 + i * 0.062, 0.294)));
    flock.forEach((b, i) => {
      const hop = bell(t, 6.34 + i * 0.337, 0.103);
      b.at(2.717 + i * 0.793, 1.261 + 0.383 * hop, -2.073);
      b.play(now, hop, hop + 0.21 * sin(now * 4 + i), 0.16 * sin(now * 3 + i));
    });
  };
}
export function glass(o) {
  const { w, id } = o,
    back = id === 'touch';
  const move = station(w);
  const a = adult(o),
    g = student(o),
    disappear = memory(w, g.root);
  const basis = new T.Quaternion(),
    normal = new T.Quaternion();
  w.haze = [9.5, 40];
  w.span = 10.617;
  w.sun.set(0.956, 0.933, 0.383).normalize();
  w.fx.bloom = 0.163;
  return (t, now) => {
    const gone = back ? s(t, 128.528, 129.064) : 0;
    const open = back ? 1 : s(t, 0.134, 1.677);
    const approach = back ? s(t, 125.708, 127.042) : s(t, 2.717, 5.224);
    const touch = back ? s(t, 126.69, 127.798) : s(t, 5.646, 7.017);
    const smile = back ? 0.098 : 0.368 * bell(t, 4.307, 0.914);
    const lower = s(t, 129.404, 131.54);
    const handY = 2.482 - 0.443 * lower;
    const kneel = back ? 0.626 * s(t, 126.232, 127.68) * (1 - s(t, 129.89, 131.482)) : 0;
    const x = 1.317 + 0.096 * kneel + (back ? 1.954 : 0.487) * (1 - approach);
    move(t, now, gone);
    w.theme('day', 'blue', gone * 0.941);
    w.dream = 0.117;
    w.muted = 0.105 + 0.208 * gone;
    const sw = back ? 0.77 * (1 - s(t, 126.41, 127.006)) : 0.01;
    a.at(-x, 0.011, 0, {
      work: !back,
      bag: back,
      crouch: kneel,
      step: sw,
      handRoom: 0.144,
      lean: 0.163 - 0.107 * open + 0.082 * touch,
      roll: -0.046 + 0.034 * approach,
      yaw: 0.319 + 0.512 * approach,
      turn: 0.231 + 0.253 * approach,
      nod: 0.371 - 0.595 * open + 0.368 * approach + 0.202 * lower - 0.19 * kneel,
      shut: back ? 0.556 * bell(t, 129.198, 0.221) : 1 - s(t, 0.341, 1.09),
      down: 0.31 + 0.55 * lower,
      sad: 0.872 - 0.303 * open + 0.36 * gone,
      smile,
      wet: back ? 0.473 * gone : 0.371 * touch,
      breath: 1.6,
    });
    g.at(x + 0.018, 0.017, 0.044, {
      step: sw,
      yaw: -0.323 - 0.499 * approach,
      turn: -0.177 - 0.253 * approach,
      nod: 0.299 - 0.546 * open + 0.138 * approach,
      lean: 0.082,
      scale: 1.047,
      smile: t > 2.9 && !back,
      bag: true,
      shut: t < 0.822,
      tilt: 0.06 * sin(now * 2.1),
    });
    disappear(gone);
    for (const [who, d] of [
      [a, -1],
      [g, 1],
    ]) {
      const i = d === -1 ? 1 : 0;
      const dest = [d * 0.126, handY, 0.846];
      const rest = worldAt(who.hands[i].palm, 0, 0, 0);
      if (touch > 0) {
        const p = lerp(rest, dest, touch);
        p[0] += d * mix(-0.161, 0.214, s(touch, 0.61, 0.905)) * arc(touch);
        p[2] += 0.278 * arc(touch);
        // Give the thumb room to turn before the palm meets the glass.
        p[0] = d * Math.max(d * p[0], 0.126 + 0.242 * (1 - s(touch, 0.57, 1)));
        who.touch(i, p, 0.327 * (1 - touch), mix(0.744, -PI / 2, touch), ((-d * PI) / 2) * touch, 0, {
          elbow: [
            d * (0.499 + 0.038 * sin(now * 2.5)),
            d === -1 ? 2.203 - 0.56 * kneel : 1.411,
            d === -1 ? 0.677 : 0.881,
          ],
          weight: Math.min(1, touch * 1.73),
        });
        // Both palms lie parallel to the pane regardless of body yaw.
        normal.setFromEuler(new T.Euler(-PI / 2, 0, (-d * PI) / 2));
        normal.premultiply(who.body.getWorldQuaternion(basis).invert());
        who.hands[i].palm.quaternion.slerp(normal, s(touch, 0.5, 0.925));
      }
    }
    o.lamp([0.006, handY, 0.685], 0.233 + 0.567 * bell(t, back ? 127.755 : 7.017, 0.18), 0xffdf8c);
    if (back) {
      if (!o.j) o.cam([-1.53, 1.441, 9.873, 0, 2.303, -0.356, 35], [0.211, 2.411, 8.619, 0, 2.438, 0, 37]);
      else if (o.j === 1)
        o.cam(
          [0.211, 2.411, 8.619, 0, 2.438, 0, 37],
          [-0.026, 2.817, 5.871, 0, 2.419, 0.196, 36],
          s(t, 127.08, 127.96)
        );
      else
        o.cam(
          [-0.026, 2.817, 5.871, 0, 2.419, 0.196, 36],
          [-0.71, 2.962, 8.71, -0.192, 2.354, -0.177, 36],
          s(t, 128.854, 131.536)
        );
    } else if (o.j === 0)
      o.cam([0.063, 3.617, 10.287, 0.055, 2.976, -0.161, 36], [0.068, 2.426, 8.279, 0, 2.791, -0.26, 36]);
    else if (o.j === 1)
      o.cam([-0.131, 2.311, 8.248, 0.465, 2.544, -0.184, 36], [0.058, 2.68, 7.937, 0.476, 2.636, 0.143, 37]);
    else if (o.j === 2)
      o.cam(
        [3.238, 1.851, 0.043, 3.506, 1.511, -2.143, 49],
        [3.842, 1.791, -0.107, 3.529, 1.696, -2.133, 48],
        s(t, 5.28, 6.98)
      );
    else
      o.cam(
        [-0.076, 3.031, 7.241, 0.022, 2.791, -0.025, 36],
        [0.013, 2.967, 7.133, 0, 2.856, 0.084, 37],
        s(t, 7.114, 7.711)
      );
  };
}

// Passing the same gate three times. Keep the center of the lane and the
// girl's two steps fixed, then send them in opposite directions on the last pass.
export function crossing(o) {
  const { w, id } = o,
    late = id === 'hurry',
    reverse = id === 'against';
  street(w, { road: late, school: true, flush: true });
  const gatehouse = gate(w, 0, 0, -4.971, 1.138);
  building(w, 0, 0, -25, 1.03);
  const a = adult(o),
    g = student(o);
  const cloud = clouds(w, 12);
  skyline(w, false, -6, 43);
  const dust = motes(w, { w: 9, h: 9, d: 18, total: 145, pink: true, seed: 219 });
  pennants(w, 0, 10.472, -9.387, 31, 2.503, 24);
  const light = sun(w, 5.91, 11.77, -13.47, 0.892);
  w.span = 14;
  w.haze = [12, 59];
  w.dream = 0.218;
  w.sun.set(-0.56, 0.969, 0.617).normalize();
  w.fx.vignette = 0.337;
  if (late) {
    const screen = w.node(-2.736, 5.934, -3.189);
    screen.box(0, 0, 0, 5.467, 2.489, 0.246, 0x29405c);
    label(screen, '08 : 59', 0, 0.067, 0.139, 4.968, 1.853, '#102843', '#ffb367');
    const city = w.node(-8.8, 0, -4.64);
    for (let i = 0; i < 5; i++) {
      const x = -4.93 * i;
      city.box(x, 7.23, 0, 4.89, 14.47, 2.318, 0x465573);
      for (let j = 0; j < 7; j++)
        for (let k = 0; k < 3; k++)
          city.box(
            x + (k - 1) * 1.545,
            1.117 + j * 1.968,
            1.172,
            1.42,
            1.604,
            0.078,
            (k + j) % 3 ? 0x6687a9 : 0x9cb9c7,
            0,
            0,
            0,
            0.33
          );
    }
  }
  return (t, now) => {
    cloud(now);
    dust(now, 0.911);
    light.play(now);
    const u = late ? t - 18.367 : reverse ? t - 61.017 : t - 13.35;
    const z = late ? -2.8 + (w.exploring ? 2.238 : 3.882) * u : reverse ? 5.91 - 3.942 * u : 3.54 - 2.953 * u;
    const dz = reverse ? -5.416 + 3.153 * u : z + 0.082;
    const step = late ? 0.861 : reverse ? 0.93 : 0.665;
    const yaw = late ? 0 : PI;
    const crossLook = reverse ? bell(t, 62.579, 0.398) : 0;
    const smile = reverse ? 0.179 : late ? 0.039 : 0.355;
    gatehouse.clock.hand.rotation.z = -0.411 * now;
    a.at(-1.287, 0.017, z, {
      yaw,
      step,
      bag: !late,
      work: late,
      handRoom: 0.129,
      lean: 0.117,
      roll: -0.024,
      turn: late ? 0.079 : -0.092 - 0.469 * crossLook,
      tilt: 0.051,
      nod: late ? 0.083 : -0.091 + 0.211 * crossLook,
      sad: 0.629,
      smile,
    });
    g.at(1.294, 0.012, dz, {
      yaw: reverse ? 0 : yaw,
      scale: 0.957,
      bag: true,
      step: step * 1.057,
      wind: 0.145,
      threading: 0.342,
      left: reverse ? [0.838, 0.84, 0.261 + 0.325 * sin(o.ph), 0.39, 0.85, 0, 0] : undefined,
      smile: true,
      lean: 0.07,
      nod: -0.086 - 0.106 * crossLook,
      turn: -0.098 - 0.601 * crossLook,
    });
    if (reverse) {
      o.cam([0.018, 2.526, 13.894, 0, 2.466, 1.527, 37], [1.178, 2.574, 12.252, -0.01, 2.26, -0.091, 37]);
    } else if (!late) {
      o.cam([-1.418, 2.342, 10.982, -0.411, 2.781, -0.466, 38], [0.942, 2.931, 6.977, 0.227, 3.617, -4.96, 39]);
    } else if (o.j === 0) {
      o.cam([0.196, 0.372, z + 4.957, 0, 0.861, z, 33], [-0.228, 0.346, z + 4.96, 0, 0.948, z, 33]);
    } else {
      o.cam([-0.217, 2.09, z + 8.92, 0, 2.45, z, 37], [0.218, 2.67, z + 8.643, -0.19, 2.428, z, 37]);
    }
  };
}
function lobby(w, night = false) {
  const floor = w.node();
  floor.box(0, -0.226, 0, 61, 0.312, 40, 0x996951);
  for (let i = -14; i <= 14; i++)
    for (let j = -2; j < 10; j++)
      floor.box(
        i * 1.272,
        -0.064,
        j * 1.193,
        1.264,
        0.127,
        1.185,
        tint(night ? 0x765967 : 0xc79975, w.rand(0.91, 1.043))
      );
  if (w.exploring) {
    const row = w.node(0, 0, 15).rot(0, PI);
    for (let i = -3; i <= 3; i++) {
      house(row, i * 5.25, 0, 0, 1.24, i % 2 ? 0xb57c65 : 0x4b99a5, 2, night);
      lamp(row, i * 5.25 + 2.454, 0, 2.563, 0.961, night);
    }
    for (const d of [-1, 1]) {
      tree(w, d * 8.519, 0, 8.614, 1.141, 812);
      const n = w.node(d * 12.8, 0, 5.361).rot(0, (-d * PI) / 2);
      house(n, 0, 0, 0, 1.561, 0x995746, 3, night);
    }
  }
  skyline(w, true, -6, 31);
  w.span = 12.6;
  w.haze = [12, 54];
  w.fx.bloom = 0.189;
  w.sun.set(-0.741, 0.889, 0.511).normalize();
  return floor;
}
export function clockRoom(o) {
  const { w } = o;
  lobby(w);
  w.theme('rose');
  const frame = w.node(0, 3.137, -2.786);
  frame.box(0, 0, -0.669, 25, 14, 0.972, 0x352e4d);
  disk(frame, 4.831, 0.648, 0x60323b, 0, 0.07, 27);
  disk(frame, 4.488, 0.34, 0xe18842, 0.384, 0.482, 22);
  disk(frame, 4.241, 0.23, 0xffe9ab, 0.641, 0.62, 25);
  const hub = frame.node(0, 0, 0.933);
  for (let i = 0; i < 60; i++) {
    const k = (i * PI) / 30;
    frame.box(
      3.901 * sin(k),
      3.901 * cos(k),
      0.854,
      i % 5 ? 0.056 : 0.196,
      i % 5 ? 0.199 : 0.459,
      0.117,
      0x814636,
      0,
      0,
      -k
    );
    if (i % 5 === 0)
      label(frame, String(i / 5 || 12), 3.291 * sin(k), 3.291 * cos(k), 0.849, 0.63, 0.629, null, '#532738');
  }
  hub.box(0, 1.496, 0, 0.178, 3.846, 0.133, 0x622838);
  disk(hub, 0.316, 0.222, 0xc04d2c, 0.101, 0.22, 7);
  for (let d of [-1, 1]) {
    const side = w.node(5.859 * d, 0, -2.311);
    side.box(0, 3.5, 0, 0.428, 7.12, 0.591, red);
    for (let j = 0; j < 11; j++) side.box(0, j * 0.679, 0.382, 0.217, 0.187, 0.187, 0xffcb61, 0, 0, 0, 0.924);
  }
  const dust = motes(w, { h: 7, w: 8, d: 6, total: 159, warm: true });
  const a = adult(o),
    g = student(o),
    disappear = memory(w, g.root);
  const arm = w.node(0, 6.91, 2.786);
  arm.userData.moving = true;
  arm.box(0, -3.354, 0, 0.432, 6.739, 0.368, 0x442c43).box(0, -3.288, 0.207, 0.181, 6.618, 0.061, 0xce7942);
  disk(arm.node(0, -6.382, 0), 0.711, 0.451, 0xb95733, 0.21, 0.28, 9);
  return (t, now) => {
    dust(now, 0.673);
    const cover = s(t, 22.739, 24.029);
    const vanish = s(t, 25.022, 25.336);
    hub.rotation.z = -1.22 * now;
    arm.rotation.z =
      w.exploring && !w.performing ? -1.37 + 0.144 * sin(now * 1.497) : mix(1.473, -1.422, s(t, 24.541, 25.631));
    a.at(-1.173, 0.009, 0.452, {
      work: true,
      yaw: 0.39,
      crouch: 0.881 * cover,
      turn: 0.217 + 0.336 * cover,
      nod: 0.181 - 0.213 * cover,
      tilt: 0.064,
      lean: 0.046,
      wet: 0.14,
      sad: 0.821,
      shut: bell(t, 25.118, 0.111),
      breath: 1.432,
    });
    a.touch(
      1,
      lerp([-0.289, 1.837, 0.696], [0.635, 1.408 - 0.314 * vanish, 0.91], cover),
      0.135,
      -0.131,
      0.811,
      0.81,
      { elbow: [-0.164, 1.883, 0.978], weight: cover }
    );
    g.at(0.894, 0.014, -0.496, {
      bag: true,
      scale: 0.922,
      crouch: 0.641 * cover,
      yaw: -0.312,
      turn: -0.355 * cover,
      shut: cover > 0.885,
      sad: true,
    });
    disappear(vanish);
    o.lamp([1.311, 2.355, -0.827], 0.67, 0xffbc62);
    if (!o.j)
      o.cam([-0.68, 2.121, 9.358, -0.079, 2.475, -0.311, 39], [0.333, 1.789, 6.53, -0.067, 1.797, 0.032, 38]);
    else o.cam([1.504, 1.937, 6.931, 0.055, 1.788, -0.241, 37], [0.341, 1.843, 6.519, -0.237, 1.716, 0.012, 38]);
  };
}
export function pavement(o) {
  const { w, id } = o,
    weight = id === 'weight';
  const floor = lobby(w, true);
  w.theme('blue');
  w.sun.set(weight ? -1.051 : -0.961, 0.133, 1).normalize();
  w.shadow = 0.738;
  w.dream = 0.105;
  const wall = w.node(0, 0, -2.154);
  wall.box(0, 2.641, -0.224, 38.61, 5.73, 0.474, 0x865951);
  for (let j = 0; j < 14; j++)
    for (let k = -12; k <= 12; k++) {
      const x = (k + (j % 2) * 0.5) * 1.512;
      wall.box(
        x,
        j * 0.402 + 0.199,
        0.098,
        1.496,
        0.388,
        0.126,
        tint(j < 2 ? 0x9a5640 : 0xe9a866, w.rand(0.886, 1.122))
      );
    }
  wall.box(0, 5.708, 0, 39.153, 0.211, 0.77, 0xf3c578);
  for (let i = -2; i <= 2; i++) {
    if (Math.abs(i) === 2) lamp(w, i * 6.21, 0, -1.54, 1.437, true);
    tree(w, 7.712 * i, -2.146, -6.309, 1.548, 872, true);
  }
  const dust = motes(w, { w: 14, d: 5, h: 6, total: 144, warm: true, seed: 141 });
  const a = adult(o),
    shade = childShadow(w, wall, floor, weight);
  const caseBag = w.node();
  caseBag.name = 'briefcase';
  caseBag
    .box(0, 0, 0, 1.482, 1.102, 0.364, 0x232138)
    .box(0, 0.101, 0.19, 1.454, 0.722, 0.098, 0x343048)
    .box(0, -0.139, 0.261, 0.157, 0.174, 0.052, gold)
    .box(0, 0.817, 0, 0.503, 0.09, 0.094, 0x312238);
  for (const d of [-1, 1]) caseBag.box(0.216 * d, 0.661, 0, 0.079, 0.31, 0.098, 0x312238);
  caseBag.visible = weight;
  return (t, now) => {
    dust(now, 0.666);
    const phase = o.ph;
    if (w.exploring && !w.performing) o.ph = 0.047 * sin(now * 2.98);
    // The audience follows her in the film. Leave enough room for both
    // silhouettes to cross the visitor's view on foot.
    const x = weight
      ? -0.922
      : w.exploring
        ? -1.11 + 0.214 * (t - 29.18)
        : 2.091 * (t - 29.18) + 0.041 * sin(phase * 2);
    shade(x, weight ? 0.242 * sin(now * 3.414) : phase, t, weight ? 0 : 1);
    const step = weight ? 0 : 0.493;
    const rest = weight ? s(t, 77.391, 78.423) : 0;
    const hum = weight ? 0 : windowed(t, 28.012, 30.316, 0.362);
    const smile = weight ? 0 : windowed(t, 29.563, 30.848, 0.335);
    const look = weight ? 0.221 : 0.237 - 0.276 * hum + 0.105 * s(t, 30.222, 30.802);
    a.at(x, 0.021, 0.673, {
      work: !weight,
      handRoom: 0.072,
      step,
      phase,
      lean: 0.109 + 0.142 * rest,
      roll: 0.041 * hum * sin(phase),
      yaw: weight ? 0.147 : 0.956,
      nod: look,
      turn: -0.142 - 0.343 * hum,
      tilt: 0.044 + 0.013 * sin(phase),
      sad: 0.826,
      smile: smile * 0.86,
      down: 0.72,
      breath: 1.344,
      wet: 0.137 * smile,
    });
    if (weight) {
      a.touch(0, [-2.421, 1.876 - 0.357 * rest, 0.949], 0.846, 0.181, 0.322, 0.142);
      const grip = worldAt(a.hands[0].palm, 0, -0.103, 0.068);
      caseBag.at(grip[0], grip[1] - 0.817, grip[2]);
    }
    o.lamp([x - 1.88, 4.637, 1.986], 2.145, 0xffb45d);
    if (weight)
      o.cam(
        [-2.18, 0.688, 4.499, -1.589, 0.98, 0.436, 34],
        [0.313, 2.39, 9.479, -0.121, 2.325, 0, 36],
        s(t, 77.682, 78.917)
      );
    else if (o.j === 0)
      o.cam(
        [x + 1.477, 2.391, 9.442, x + 1.113, 2.451, -0.148, 37],
        [x + 1.023, 2.402, 9.029, x + 1.177, 2.495, 0.024, 38]
      );
    else if (o.j === 1)
      o.cam(
        [x + 2.292, 3.192, 8.536, x + 1.165, 2.373, 0.165, 37],
        [x + 2.263, 3.181, 7.847, x + 1.087, 2.653, 0.043, 38]
      );
    else if (o.j === 2)
      o.cam(
        [x + 2.548, 3.671, 5.632, x + 0.853, 3.384, 0.576, 37],
        [x + 2.831, 3.753, 6.168, x + 1.035, 3.229, 0.52, 37]
      );
    else
      o.cam(
        [x + 2.021, 3.211, 8.746, x + 0.996, 2.354, 0.019, 36],
        [x + 1.52, 3.188, 10.421, x + 1.13, 2.249, 0.067, 35]
      );
  };
}
