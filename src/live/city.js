import { T, PI, TAU, cos, sin, abs, floor, smooth, mix, mod, range, tint } from '../world.js';
import { disc, halo, drape, shaft } from '../lantern.js';
import { star, mini, heart } from '../cast.js';
import { house, pot, lamp, stationClock } from '../town.js';
import { tree, clouds, peaches, green } from '../nature.js';
import { groupBatch } from '../sky/motion.js';

import {
  dark,
  iron,
  red,
  rose,
  cyan,
  blue,
  white,
  mint,
  yellow,
  cream,
  peach,
  sides,
  inks,
  round,
  monitors,
  speaker,
  marquee,
  audience,
  dust,
  starWall,
} from './rig.js';

export function skyline(o, { base = -5, d = 31, height = 16, lit = true, ring = false } = {}) {
  const { w } = o,
    r = w.rand;
  const count = ring ? 48 : 23;
  for (let j = 0; j < count; j++) {
    const a = ring ? (j * TAU) / count : (j - 11) * 0.135,
      s = d + r(-3.15, 8.14);
    const g = w.node(s * sin(a), base, -s * cos(a)).rot(0, -a);
    const h = r(0.219, 1.17) * height,
      dx = r(2.642, 5.33);
    const c = [0x31506e, 0x3b4977, 0x654e84, 0x333354, 0x99557c][j % 5];
    g.box(0, h * 0.5, 0, dx, h, 3.817, c).box(0, h - 0.158, 0, dx + 0.213, 0.374, 3.98, tint(c, 1.27));
    for (let y = h - 0.894; y > Math.max(0, -base - 6.508); y -= 1.021)
      for (let i = -2; i <= 2; i++) {
        if (r() < 0.166) continue;
        const light = lit && r() < 0.548;
        g.box(
          i * dx * 0.177,
          y,
          1.945,
          dx * 0.137,
          0.476,
          0.07,
          light ? (j % 3 ? 0xffc373 : 0x72c5f6) : 0x262354,
          0,
          0,
          0,
          light ? 1.003 : 0.069
        );
      }
    if (j % 3 === 0) {
      g.box(0.733, h + 0.581, 0, 0.986, 1.156, 1.644, c)
        .box(0.72, h + 1.944, 0, 0.103, 1.875, 0.083, dark)
        .box(0.721, h + 2.97, 0, 0.147, 0.156, 0.143, red, 0, 0, 0, 1.316);
    }
  }
}
function floorboards(n, base = 0, w = 15, d = 11, c = 0x4e435d, z = -1.5) {
  n.box(0, base - 0.286, z, w, 0.51, d, c);
  const count = Math.ceil(d / 0.554);
  for (let i = 0; i < count; i++)
    n.box(
      0,
      base - 0.044,
      z - d / 2 + ((i + 0.5) * d) / count,
      w,
      0.078,
      d / count - 0.021,
      tint(c, i % 3 ? 1.34 : 1.26)
    );
}
function rooftop(o) {
  const { w } = o;
  w.theme('rose', 'blue', 0.146);
  skyline(o, { base: -16, height: 21, ring: true });
  clouds(w, 18, -54, 1.35);
  const sun = w.node(-7, 5.851, -19.751);
  disc(sun, 0, 0, 0, 3.884, 0.67, 0xffdb72, 1.051);
  halo(sun, 0, 0, 0.438, 21.201, 0xffb546, 0.843);
  o.on(() => {
    sun.position.y = mix(3.194, 7.94, o.p);
  });
  floorboards(w, 0, 18, 10.437, 0x775970, -1.234);
  for (let j = -10; j <= 10; j++) {
    w.box(j * 0.888, 0.559, -5.156, 0.071, 1.118, 0.077, iron);
  }
  w.box(0, 1.135, -5.166, 17.998, 0.077, 0.091, dark).box(0, 0.524, -5.166, 17.998, 0.046, 0.076, dark);
  for (const v of sides) {
    pot(w, v * 4.414, 0, -2.692, 0.928);
    speaker(w, v * 2.45, 0, -1.397, 0.461, cyan).rot(0, -0.194 * v);
  }
  w.box(5.216, 3, -4.321, 0.076, 6, 0.076, dark).box(5.216, 4.617, -4.321, 2.566, 0.063, 0.085, dark);
  for (let i = -2; i <= 2; i++) w.box(5.216 + i * 0.448, 4.669, -4.321, 0.033, 1.177, 0.046, iron, 0, 0, 0.233);
  const birds = range(8, (i) => {
    const g = w.node();
    g.box(0, 0, 0, 0.529, 0.24, 0.264, cream)
      .box(0.249, 0.128, 0, 0.26, 0.242, 0.222, white)
      .box(0.431, 0.113, 0, 0.129, 0.087, 0.127, yellow)
      .box(0.286, 0.174, 0.12, 0.051, 0.054, 0.025, dark);
    const wings = sides.map((s) => g.node(0, 0.033, 0.087 * s).box(0, 0, 0.314 * s, 0.38, 0.108, 0.714, white));
    return { g, wings };
  });
  o.on(() =>
    birds.forEach(({ g, wings }, i) => {
      const k = smooth(0.02 + i * 0.035, 0.884 + i * 0.025, o.p);
      g.at(-4.27 - 0.48 * i + 16 * k, 1.256 + 4.27 * k + abs(sin(i)) * 1.426 * k, -5.163 - 6 * k + 0.232 * i);
      wings.forEach((a, j) => (a.rotation.x = (j ? 1 : -1) * (0.433 + 0.66 * sin(o.live * 19 + i))));
    })
  );
}
function cart(o) {
  const { w } = o;
  w.theme('blue', 'rose', 0.44);
  skyline(o);
  floorboards(w, -0.35, 44, 34, 0x67536c);
  floorboards(w, 0, 9.345, 5.665, 0x9d5a34, -0.453);
  for (const v of sides) {
    tree(w, v * 7.01, -0.346, -2.273, 1.502, v === 1 ? peaches : green, 0.514);
    lamp(w, v * 5.286, -0.34, -1.048, 1.153, true);
    house(w, v * 4.778, -0.34, -10.878, 1.62, v === 1 ? peach : red, 3, true);
  }
  const truck = w.node(0, 0, -3.785);
  truck
    .box(0, 0.741, 0, 8.136, 1.539, 2.471, 0x238181)
    .box(0, 1.656, 0.839, 8.391, 0.28, 1.55, cream)
    .box(0, 2.827, -1, 8.111, 3.06, 0.33, 0x3e2840)
    .box(0.155, 4.236, -0.041, 8.511, 0.384, 3.15, 0x017688);
  for (const s of sides) {
    truck.box(s * 3.933, 2.854, 0, 0.238, 2.539, 2.525, 0x149986);
    disc(truck, 2.949 * s, 0.359, 1.242, 0.74, 0.364, dark, 0.05);
    disc(truck, 2.949 * s, 0.359, 1.47, 0.493, 0.124, cream, 0.154);
  }
  for (let i = -8; i <= 8; i++) {
    truck
      .box(0.521 * i, 4.113, 1.541, 0.523, 0.165, 2.166, i % 2 ? red : cream, 0.346)
      .box(0.521 * i, 3.617, 2.537, 0.523, 0.437, 0.149, i % 2 ? red : cream);
    if (i % 2) truck.box(0.48 * i, 3.245, 2.047, 0.147, 0.214, 0.151, 0xffc674, 0, 0, 0, 1.555);
    if (i > -8 && i < 8) truck.box(0.441 * i, 2.767, -0.583, 0.328, 0.722, 0.336, i % 2 ? 0x8a3833 : 0x437092);
  }
  marquee(truck, 'COFFEE', 0, 4.848, 0.097, 4.677, '#fff0c9', '#165348');
  const cup = truck.node(2.764, 1.802, 1.268);
  for (let j = 0; j < 6; j++)
    round(cup, 0, j * 0.116, 0, 0.206 + j * 0.019, 0.124, j === 3 ? 0xab4a29 : cream, 0, 13);
  round(cup, 0, 0.704, 0, 0.336, 0.104, white);
  heart(cup, 0, 0.291, 0.281, 0.041, red);
  const steam = range(8, () => cup.node().box(0, 0, 0, 0.052, 0.174, 0.053, cream, 0, 0, 0, 0.557));
  o.on(() =>
    steam.forEach((q, i) => {
      const a = mod(o.live * 0.833 + i / 8, 1);
      q.at(0.08 * cos(a * 9) + 0.08 * sin(i), 0.792 + a * 1.285, 0)
        .rot(0, 0, 0.48 * sin(9 * a))
        .size(1 - a * 0.674);
    })
  );
  w.box(-1.626, 0.182, 0.117, 2.381, 0.362, 1.637, 0x89523b);
  speaker(w, -3.566, 0, -0.284, 0.726, peach);
  audience(o, 3, { radius: 4.932, gap: 1.311, z: -0.375, size: 0.824, rise: 0.123, floor: -0.346 });
}
function flat(o) {
  const { w } = o;
  w.theme('twilight');
  skyline(o, { base: -15, height: 24, ring: true });
  const walls = [0xb1725e, 0x874966, 0x795574],
    windows = [];
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const h = w.node(i * 6.694, j * 4.353, -3.382);
      const center = i === 0 && j === 0;
      h.box(0, 2, -1.706, 6.735, 4.522, 2.877, walls[(i + 3 + j + 3) % 3]).box(
        0,
        2.268,
        -0.14,
        4.457,
        2.857,
        0.377,
        iron
      );
      const lit = h.node(0, 2.27, 0.07);
      for (let k = -1; k <= 1; k++) {
        h.box(k * 1.403, 2.27, 0.06, 1.27, 2.579, 0.076, dark);
        lit.box(
          k * 1.403,
          0,
          0,
          1.268,
          2.543,
          0.105,
          center ? 0xf1b477 : (i + j) % 3 ? yellow : cyan,
          0,
          0,
          0,
          center ? 0.5 : 1.051
        );
      }
      windows.push({ lit, center, i, j });
      h.box(0, -0.118, 2.485, 6.685, 0.229, 5.457, 0xc5957b);
      for (const s of sides) h.box(s * 3.215, 1.115, 2.381, 0.132, 2.229, 0.154, dark);
      if (center) {
        for (const s of sides) pot(h, 2.592 * s, 0.001, 4.121, 0.761);
        speaker(h, -2.012, 0, 2.014, 0.612, yellow);
      } else {
        h.box(0, 1.08, 5.114, 6.578, 0.092, 0.147, iron);
        for (let i = -6; i <= 6; i++) h.box(i * 0.503, 0.558, 5.138, 0.066, 1.105, 0.063, dark);
        if ((i + j) % 3 === 0) mini(h, 0.955, 0.015, 4.494, 1.166, 0xff8644, cyan);
      }
    }
  const line = w.node(0, 3.841, -1.284);
  line.line(-9, 0, 0, 9, 0, 0, 0.038, dark);
  for (const s of sides)
    for (let i = 0; i < 4; i++) {
      const g = line.node(s * (1.994 + i * 1.225), -0.413, 0);
      g.box(0, 0, 0, 0.649, 1.018, 0.123, inks[i]).box(0, 0.305, 0, 0.997, 0.314, 0.127, inks[i]);
    }
  o.on(() => {
    line.rotation.x = 0.153 * sin(o.live * 3.16);
    for (const { lit, center, i, j } of windows)
      lit.visible = center || o.p > 0.237 + 0.096 * (abs(i) + abs(j)) + 0.132 * sin(i * 31 + j * 4);
  });
}
function train(o) {
  const { w } = o;
  w.theme('night');
  skyline(o);
  floorboards(w, 0, 52, 8, 0x595670, 0.481);
  w.box(0, 0.019, -3.062, 48, 0.046, 0.458, yellow);
  for (let i = -4; i <= 4; i++) {
    const x = i * 5.296;
    w.box(x, 2.839, -2.414, 0.278, 5.724, 0.358, 0x215364)
      .box(x, 4.84, -1.116, 0.333, 0.454, 7.281, mint)
      .box(x, 4.547, 0.046, 3.891, 0.076, 0.294, cream, 0, 0, 0, 1.492);
  }
  w.box(0, 5.23, -0.657, 53, 0.487, 8.599, 0x294053);
  marquee(w, '末班车', 2.711, 3.581, -1.866, 3.654, '#ffd364', '#1c2449');
  stationClock(w, -2.957, 3.755, -1.996, 0.741);
  for (let i = -18; i <= 18; i++) w.box(i * 1.164, 0.023, -2.588, 0.487, 0.036, 0.157, white);
  const rail = w.node(0, -0.597, -5.456);
  for (let j = 0; j < 6; j++) {
    const a = rail.node(-12 * j, 0, 0);
    a.box(0, 2.016, 0, 11.907, 4.128, 2.559, 0xe5a04b)
      .box(0, 2.715, 1.321, 11.811, 1.99, 0.148, dark)
      .box(0, 1.356, 1.369, 11.847, 0.404, 0.154, red);
    for (let i = -2; i <= 2; i++) {
      a.box(i * 2.288, 2.646, 1.407, 1.901, 1.239, 0.066, i % 2 ? 0xffbd68 : cream, 0, 0, 0, 1.117);
      mini(a, i * 2.298 - 0.147, 1.758, 1.841, 0.584, i % 2 ? iron : 0xf67745);
    }
  }
  o.on(() => {
    rail.position.x = -13 + o.p * 53;
    w.glowAt.set(mix(-4, 4, mod(o.p * 5, 1)), 2.14, 2.655);
    w.glowPower = 1.724 * smooth(42.656, 43.657, o.raw);
  });
}
function underpass(o) {
  const { w } = o;
  w.theme('night');
  skyline(o);
  w.sea(-0.91, 0x235888);
  floorboards(w, 0, 67, 11, 0x55466b);
  w.box(0, 8.622, 0, 69, 1.383, 10.177, iron);
  for (let j = -5; j <= 5; j++) {
    const x = (j + 0.5) * 8.907;
    w.box(x, 3.265, -3.584, 1.624, 7.853, 2.469, 0x454769)
      .box(x, 1.062, -3.53, 1.81, 2.141, 2.677, dark)
      .box(x, 6.998, -3.46, 4.264, 0.854, 2.461, iron);
    for (const s of sides) {
      w.line(x, 4.82, -3.431, x + s * 2.548, 7.754, -3.431, 0.783, iron);
      w.box(x + s * 0.531, 4.393, -2.387, 0.133, 3.043, 0.368, s < 0 ? red : cyan, 0, 0, 0, 1.104);
    }
    w.box(x, 0.863, -2.149, 1.851, 0.277, 0.113, yellow);
    shaft(w, x - 3.694, 7.734, 1.81, 8.083, 2.691, 0x96c9ff, -0.018, 0.135);
  }
  for (const v of sides) speaker(w, v * 4.855, 0, -0.679, 0.908, v < 0 ? yellow : cyan);
  audience(o, 4, { radius: 5.763, gap: 1.872, floor: 0, angle: 1.047, rise: 0.01 });
  monitors(w, 1.994, 2.535, rose);
}
function rain(o) {
  const { w } = o;
  w.theme('ink');
  skyline(o);
  floorboards(w, 0, 27, 23, 0x28304d);
  w.glowTint = 0x90dbff;
  w.glowPower = 1.294;
  for (const s of sides) {
    lamp(w, 4.711 * s, 0, -3.283, 1.632, true);
    for (const z of [-1.52, 2.078]) w.box(s * 3.497, 2.287, z, 0.101, 4.596, 0.105, iron);
  }
  for (let j = 0; j < 9; j++) w.box((j - 4) * 0.876, 4.659, 0, 0.064, 0.15, 5.116, 0x6885bc, 0.146);
  w.box(0, 4.24, 2.49, 7.086, 0.143, 0.118, cyan, 0, 0, 0, 1.162).box(
    0,
    4.955,
    -2.49,
    7.076,
    0.184,
    0.213,
    blue,
    0,
    0,
    0,
    1.168
  );
  const geo = new T.BoxGeometry(7.046, 0.062, 5.012);
  const mat = new T.MeshBasicMaterial({ color: 0x449bd8, transparent: true, opacity: 0.346, depthWrite: false });
  const visor = new T.Mesh(geo, mat);
  w.trash.push(geo, mat);
  visor.rotation.x = 0.145;
  visor.position.set(0, 4.626, 0);
  w.add(visor);
  shaft(w, 0, 8, 0, 8.556, 2.791, cyan, 0.03, 0.126);
  const r = w.rand;
  const drops = groupBatch(w, 1036, (i) => ({
    x: r(-12, 12),
    z: r(-11, 8),
    y: r(0, 10),
    s: r(0.061, 0.462),
    color: i % 2 ? 0x7197ee : 0xa1efff,
    glow: 0.523,
  }));
  o.on(() => {
    drops.render((a) => {
      const y = mod(a.y - o.live * (6 + a.s * 4), 10);
      const x = a.x + y * 0.116;
      if (y < 4.65 && abs(a.z) < 2.68 && abs(x) < 3.565) return;
      return [x, y, a.z, 0.011, a.s, 0.016, 0, 0, -0.116];
    });
  });
  for (let i = -8; i <= 8; i++) {
    const x = i * 1.731 + (i > 0 ? 1.142 : -1.193),
      z = i % 2 === 0 ? 6.832 : -4.367;
    if (abs(i) < 2 && z > 0) continue;
    const q = w.node(x, 0, z);
    mini(q, 0, 0, 0, 0.874, 0xfc8c47);
    q.box(0, 1.071, 0, 0.057, 1.75, 0.062, cream);
    for (let j = 0; j < 5; j++)
      round(q, 0, 1.546 + j * 0.115, 0, 1.084 - j * j * 0.051, 0.134, inks[(i + 10) % 6], 0.193, 12);
    q.box(0, 2.091, 0, 0.081, 0.206, 0.079, cream);
    o.on(() => {
      q.rotation.z = 0.046 * cos(o.ph + i);
    });
  }
  const streak = w.node();
  streak.box(0, 0, 0, 0.035, 0.095, 0.046, 0x7ee4ff, 0, 0, 0, 1.147);
  halo(streak, 0, 0, 0, 0.337, cyan, 0.55);
  o.on(() => {
    const a = smooth(50.912, 51.868, o.raw);
    streak.visible = a > 0 && a < 1;
    streak.at(0.457 + 0.138 * a, 2.112 - 1.48 * a * a, 1.623 + 0.21 * a);
  });
}
function broadcast(o) {
  const { w } = o;
  w.theme('backstage');
  floorboards(w, 0, 21, 11, 0x643749);
  w.box(0, 3.5, -4, 19, 10, 0.65, dark);
  for (let j = -15; j <= 15; j++)
    w.box(j * 0.619, 3.462, -3.589, 0.53, 7.049, j % 2 ? 0.54 : 0.228, j % 2 ? 0x603141 : 0x432639);
  marquee(w, 'ON AIR', -2.12, 3.977, -3.056, 3.681, '#fff7d4', '#da3344');
  halo(w, -2.12, 4.054, -2.747, 7.112, 0xff3054, 0.64);
  const meters = [];
  for (const s of sides) {
    speaker(w, s * 4.327, 0, -0.469, 1.233, red);
    for (let i = 0; i < 4; i++) {
      const box = w.node(s * (1.575 + 1.614 * (i % 2)), 0.51 + floor(i / 2) * 1.041, -1.792);
      box
        .box(0, 0, 0, 1.557, 0.954, 0.865, i % 3 ? 0xa65332 : mint)
        .box(-0.289, 0, 0.441, 0.777, 0.791, 0.051, 0x4b2836)
        .box(0.409, 0.099, 0.464, 0.542, 0.452, 0.052, yellow, 0, 0, 0, 0.619);
      for (let j = -3; j <= 3; j++) box.box(-0.285 + j * 0.092, 0.008, 0.487, 0.027, 0.666, 0.043, peach);
      for (const a of sides) box.box(0.401 + a * 0.145, -0.266, 0.474, 0.127, 0.117, 0.085, dark);
      meters.push(box.node(0.413, -0.072, 0.51).box(0, 0.186, 0, 0.054, 0.377, 0.044, red));
    }
  }
  const bar = range(31, (i) => {
    const x = (i - 15) * 0.31;
    return w.node(x, 2.786, -3.019).box(0, 0, 0, 0.142, 1, 0.154, i % 2 ? red : yellow, 0, 0, 0, 1.192);
  });
  o.on(() => {
    meters.forEach((g, i) => (g.rotation.z = 0.821 * sin(o.ph * 2 + 0.372 * i)));
    bar.forEach((g, i) => (g.scale.y = 0.125 + 0.286 * (1 + sin(o.ph + i * 0.58)) + 0.236 * o.kick));
  });
}
function seats(o) {
  const { w } = o;
  w.theme('backstage');
  w.haze = [10, 47];
  w.fx.bloom = 0.44;
  floorboards(w, 0, 38, 34, 0x5d2b42, 3.458);
  w.box(0, 7, -8, 49, 15, 0.427, 0x1c112d);
  for (const s of sides) {
    const drapePart = drape(w, s * 9.513, 11.457, -3.868, 13.541, 12.411, 0x7c193b);
    o.on(() => (drapePart.position.x = s * (9.513 + 6.4 * smooth(59.391, 61.723, o.raw))));
  }
  const crowd = w.node(0, -0.156, 4.464);
  for (let j = 0; j < 10; j++)
    for (let i = -10; i <= 10; i++) {
      if (i === 0) continue;
      const x = i * 1.154,
        z = j * 1.373,
        y = 0.412 * j;
      crowd
        .box(x, y + 0.602, z, 0.953, 1.261, 0.418, 0x852340, -0.141)
        .box(x, y + 0.418, z - 0.35, 0.983, 0.226, 0.772, 0xb23e51)
        .box(x, y + 0.669, z - 0.37, 0.923, 0.296, 0.716, 0x9d2d3e);
    }
  const beacon = crowd.node(2.382, 2.656, 4.02).rot(0, PI);
  mini(beacon, 0, -0.59, 0, 0.863, 0xfc8750);
  star(beacon, 0.517, 1.026, 0.256, 0.637, yellow, 1.753);
  beacon.box(0.521, 0.59, 0.246, 0.088, 0.614, 0.078, white, 0, 0, 0, 1.016);
  halo(beacon, 0.496, 1.011, 0.396, 3.583, 0xff9531, 1.01);
  shaft(w, 0.211, 9.717, 1.041, 10.384, 2.443, cream, -0.016, 0.221);
  const glow = round(w, 0, 0.014, 0.507, 2.113, 0.016, 0xffa85a, 0.107);
  starWall(w, 0, 5.311, -7.151, 16.436, 5.716, 0xffdc8c, 96);
  o.on(() => {
    beacon.rotation.z = 0.142 * sin(o.ph * 0.51);
    glow.size(1 - 0.443 * smooth(57.133, 61.736, o.raw));
  });
}
export function city(o) {
  ({ roof: rooftop, cafe: cart, rent: flat, last: train, under: underpass, rain, radio: broadcast, alone: seats })[
    o.id
  ](o);
  if (o.id !== 'rain') dust(o, 153, [cream, yellow, rose], [14, 8, 9], 0, 0.301);
}
