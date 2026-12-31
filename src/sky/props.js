import { PI, TAU, cos, sin, tint, range, blend } from '../world.js';
import { star, heart } from '../cast.js';

export const navy = 0x223053,
  ivory = 0xfff3ce,
  hot = 0xff9140,
  steel = 0x42536c,
  red = 0xc54a36,
  teal = 0x219eac,
  gold = 0xffbf33,
  ink = 0x3d2634;
export function ring(n, r, w, dep, color, count = 24, z = 0, em = 0, phase = 0) {
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count + phase;
    n.box(cos(a) * r, sin(a) * r, z, w, ((TAU * r) / count) * 1.03, dep, color, 0, 0, a, em);
  }
}
export function disk(n, r, d, color, z = 0, em = 0, steps = 10) {
  const dy = r / steps;
  for (let i = -steps; i <= steps; i++) {
    const dx = Math.max(1, Math.round(Math.sqrt((steps + 0.46) ** 2 - i * i)));
    n.box(0, i * dy, z, (dx * 2 + 1) * dy, dy * 1.002, d, color, 0, 0, 0, em);
  }
}
function smile(n, y, z, dx, u, color) {
  for (const sign of [-1, 1]) {
    n.box(sign * dx, y, z, u * 1.25, u * 2.57, 0.052, color)
      .box(sign * dx - u * 0.18, y + u * 0.66, z + 0.034, u * 0.65, u * 0.64, 0.018, 0xfffbdb, 0, 0, 0, 0.8)
      .box(sign * dx * 1.48, y - u * 1.48, z - 0.004, u * 1.8, u * 0.76, 0.039, 0xff7962, 0, 0, 0, 0.5)
      .box(sign * u * 1.17, y - u * 1.74, z, u * 0.69, u * 0.84, 0.046, color);
  }
  n.box(0, y - u * 2.16, z, u * 1.86, u * 0.61, 0.051, color);
}
export function sun(n, x, y, z, size = 1, back = false) {
  const g = n.node(x, y, z, size),
    face = g.node(),
    rays = g.node(),
    lit = g.node(),
    shine = g.node(),
    eyelids = lit.node();
  disk(g, 2.46, 0.62, 0xc75c2e, -0.06, 0.13, 14);
  disk(face, 2.38, 0.24, 0xff9529, 0.305, 0.99, 14);
  disk(face, 2.2, 0.188, 0xffd747, 0.458, 1.01, 13);
  disk(face, 2.04, 0.126, 0xffdd55, 0.573, 1, 12);
  const spokes = range(16, (i) => {
    const a = (TAU * i) / 16,
      g = rays.node().rot(0, 0, a);
    const l = i % 2 ? 0.61 : 1.05;
    g.box(2.91 + l * 0.32, 0, 0, l, 0.391, 0.391, 0xff9e31, 0, 0, 0, 0.83)
      .box(2.93 + l * 0.37, 0, 0.185, l * 0.88, 0.266, 0.146, 0xffd248, 0, 0, 0, 1.09)
      .box(3.12 + l * 0.6, 0, 0, 0.2, 0.248, 0.283, 0xffed84, 0, 0, 0, 0.99);
    return g;
  });
  for (let d of [-1, 1]) {
    eyelids
      .box(d * 0.808, 0.167, 0.672, 0.246, 0.579, 0.095, 0x572d2e)
      .box(d * 0.808 - 0.035, 0.316, 0.73, 0.127, 0.141, 0.075, 0xfff8ba, 0, 0, 0, 1)
      .box(d * 0.808 + 0.058, 0.033, 0.73, 0.095, 0.075, 0.079, 0xffb155, 0, 0, 0, 0.68);
    lit
      .box(d * 1.26, -0.287, 0.669, 0.519, 0.208, 0.053, 0xff815b, 0, 0, 0, 0.85)
      .box(0.31 * d, -0.318, 0.693, 0.184, 0.239, 0.097, 0x833427)
      .box(0.197 * d, -0.452, 0.693, 0.158, 0.113, 0.096, 0x833427);
    for (let j = 0; j < 3; j++)
      lit.box(d * (1.1 + 0.149 * j), -0.264, 0.707, 0.057, 0.114, 0.042, 0xffbd72, 0, 0, -0.3, 0.7);
  }
  lit.box(0, -0.506, 0.689, 0.334, 0.107, 0.088, 0x833427);
  star(shine, -0.927, 1.227, 0.675, 0.468, 0xfff8bd, 1.18);
  star(shine, -1.35, 0.939, 0.68, 0.19, 0xfff6b0, 1.2);
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24;
    face.box(2.294 * cos(a), 2.294 * sin(a), 0.46, 0.084, 0.085, 0.071, 0xfff7a1, 0, 0, a, 0.96);
  }
  if (back) {
    const wood = 0x744046;
    disk(g, 2.216, 0.094, 0x563147, -0.43, 0.08, 13);
    for (let i = -2; i <= 2; i++) g.box(0, 0.75 * i, -0.511, i % 2 ? 4.18 : 3.284, 0.177, 0.156, 0x914c37);
    ring(g, 2.172, 0.192, 0.19, wood, 28, -0.541);
    for (let j of [-1, 1]) g.box(0, 0, -0.652, 0.287, 4.776, 0.253, steel, 0, 0, (j * PI) / 4);
    for (let i = 0; i < 24; i++) {
      const a = (TAU * i) / 24;
      g.box(2.199 * cos(a), 2.199 * sin(a), -0.671, 0.113, 0.109, 0.104, 0xfeb842, 0, 0, a, 0.37);
    }
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 6;
      g.box(
        1.47 * cos(a + 0.25),
        1.47 * sin(a + 0.25),
        -0.807,
        0.508,
        0.508,
        0.395,
        0xff6329,
        0,
        0,
        0.07,
        0.89
      ).box(1.47 * cos(a + 0.25), 1.47 * sin(a + 0.25), -1.012, 0.379, 0.38, 0.071, 0xffa536, 0, 0, 0.07, 1.2);
      g.line(
        0.38 * cos(a + 0.25),
        0.38 * sin(a + 0.25),
        -0.874,
        1.4 * cos(a + 0.25),
        1.4 * sin(a + 0.25),
        -0.874,
        0.071,
        0xff7329,
        0.8
      );
    }
    disk(g, 0.503, 0.23, 0x24304b, -0.786, 0.12);
    heart(g, 0, 0, -0.925, 0.084, hot, 1.16);
  }
  g.play = (t, power = 1, look = 1) => {
    rays.rotation.z = 0.082 * t;
    spokes.forEach((v, i) => v.size(Math.max(0.001, (0.92 + 0.064 * sin(t * 4 + i * 2.15)) * power)));
    shine.size(0.85 + 0.147 * cos(t * 5));
    eyelids.scale.y = 0.1 + 0.9 * look;
    face.visible = power > 0.26;
    lit.visible = power > 0.26;
    shine.visible = power > 0.48;
  };
  return g;
}
export function flower(n, x = 0, y = 0, z = 0, size = 1, color = 0xffb521) {
  const g = n.node(x, y, z, size),
    body = g.node(),
    f = body.node(0, 1.825, 0),
    sm = f.node(),
    p = [];
  body.box(0, 0.842, 0, 0.113, 1.678, 0.113, 0x438d56);
  for (const d of [-1, 1]) {
    body
      .box(0.29 * d, 0.74 + d * 0.17, 0, 0.639, 0.169, 0.239, d < 0 ? 0x53b764 : 0x83cb52, 0, 0, d * 0.54)
      .box(0.348 * d, 0.813 + d * 0.17, 0.12, 0.395, 0.058, 0.067, 0xacdb53, 0, 0, d * 0.53);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    const pet = f.node(0.412 * cos(a), 0.412 * sin(a), 0).rot(0, 0, a);
    pet
      .box(0.069, 0, 0, 0.397, 0.233, 0.176, i % 2 ? tint(color, 0.9) : color, 0, 0, 0, 0.34)
      .box(0.242, 0, 0.014, 0.13, 0.16, 0.144, blend(color, 0xffeca5, 0.54), 0, 0, 0, 0.49)
      .box(0.064, 0, 0.105, 0.191, 0.066, 0.027, blend(color, ivory, 0.58), 0, 0, 0, 0.27);
    p.push(pet);
  }
  disk(f, 0.381, 0.178, 0x934328, 0.058, 0.15, 6);
  disk(f, 0.321, 0.078, 0xffaf48, 0.153, 0.34, 6);
  smile(sm, 0.065, 0.211, 0.139, 0.044, ink);
  g.play = (t, alive = 1, angle = 0, nod = 0, smiling = true) => {
    body.rotation.z = 0.056 * sin(t * 2.11 + x) + 0.12 * (1 - alive);
    f.rot((1 - alive) * 1.39 - 0.08 + nod, angle, 0.047 * cos(t * 2.68 + x));
    sm.visible = smiling && alive > 0.41;
    p.forEach((n, i) => {
      n.rotation.y = 0.04 * sin(t * 3 + i) + 0.37 * (1 - alive);
    });
  };
  g.front = f;
  g.petals = p;
  return g;
}
export function bird(n, x = 0, y = 0, z = 0, size = 1, windup = false) {
  const g = n.node(x, y, z, size),
    belly = g.node(0, 0.394, 0),
    wings = [],
    feet = [],
    beak = belly.node(0, 0.09, 0.36);
  belly
    .box(0, 0, 0, 0.644, 0.572, 0.642, 0x2985cd)
    .box(0, 0.113, 0.071, 0.616, 0.415, 0.662, 0x44caff)
    .box(0, -0.132, 0.253, 0.549, 0.328, 0.382, 0xf7f3d5)
    .box(0, -0.177, 0, 0.589, 0.307, 0.59, 0xfff2d2)
    .box(0, 0.317, 0.079, 0.551, 0.123, 0.558, 0x6fdeff)
    .box(-0.036, 0.401, 0.069, 0.136, 0.164, 0.109, 0x3faedb, 0, 0, 0.3)
    .box(0.07, 0.403, -0.017, 0.114, 0.156, 0.129, 0x95e6ff, 0, 0, -0.438)
    .box(0, -0.007, -0.439, 0.371, 0.123, 0.54, 0x116abb, 0.38);
  beak.box(0, -0.022, 0.115, 0.174, 0.106, 0.207, 0xf17c26).box(0, 0.022, 0.108, 0.213, 0.092, 0.211, 0xffbe30);
  for (const d of [-1, 1]) {
    belly
      .box(d * 0.19, 0.126, 0.406, 0.084, 0.121, 0.041, ink)
      .box(d * 0.191, 0.149, 0.435, 0.041, 0.044, 0.017, ivory, 0, 0, 0, 0.89)
      .box(0.232 * d, 0.013, 0.41, 0.115, 0.052, 0.021, 0xff9a81, 0, 0, 0, 0.55);
    const wing = belly.node(d * 0.311, 0.072, -0.12);
    wing
      .box(0.061 * d, -0.098, 0, 0.127, 0.316, 0.448, 0x267dd1)
      .box(0.062 * d, -0.242, -0.049, 0.125, 0.169, 0.337, 0x25529c)
      .box(0.066 * d, -0.319, -0.116, 0.096, 0.128, 0.231, 0x73e3ee);
    wings.push(wing);
    feet.push(
      g
        .node(0.151 * d, 0.089, 0.033)
        .box(0, 0, 0, 0.069, 0.14, 0.072, 0xda692a)
        .box(0, -0.049, 0.051, 0.129, 0.082, 0.211, 0xff9c28)
    );
  }
  const key = g.node(0, 0.438, -0.438);
  if (windup) {
    key.box(0, 0, -0.093, 0.083, 0.084, 0.337, 0xdf7341).box(0, 0, -0.24, 0.527, 0.077, 0.091, 0xffbb45);
    for (const d of [-1, 1]) ring(key.node(d * 0.235, 0, -0.24), 0.107, 0.052, 0.081, 0xff9d37, 10, 0, 0.64);
  }
  g.play = (t, flap = 0, chirp = 0, tilt = 0, droop = 0) => {
    belly.rot(0.095 * sin(t * 4) + 0.58 * droop - 0.208 * chirp, 0, tilt);
    beak.rotation.x = 0.437 * chirp;
    key.rotation.z = t * 1.7 * (1 - droop) + PI * droop;
    for (let j = 0; j < 2; j++)
      wings[j].rotation.z = (j ? 1 : -1) * (0.26 + flap * (1.57 + 0.61 * sin(t * 27)) - 0.21 * droop);
  };
  g.gear = key;
  return g;
}
export function plane(n, size = 1) {
  const p = n.node(0, 0, 0, size);
  // Folded paper model. The nose points towards local +X.
  for (let i = 0; i < 20; i++) {
    const l = (20 - i) * 0.044,
      x = (i - 9.5) * 0.1;
    for (const d of [-1, 1]) {
      p.box(
        x,
        l * 0.102,
        d * l * 0.5,
        0.103,
        0.048,
        l + 0.014,
        i === 3 ? 0xffae58 : i % 7 === 0 ? 0xfef1c9 : 0xfffae8,
        -d * 0.187
      );
      if (i < 14 && i > 3) p.box(x, l * 0.172 + 0.026, d * l * 0.87, 0.101, 0.018, 0.035, 0x62cfeb, -d * 0.18);
    }
    p.box(x, -l * 0.149, 0, 0.103, l * 0.317, 0.077, 0xc4deeb);
  }
  return p;
}
export function clock(n, x, y, z, size = 1) {
  const g = n.node(x, y, z, size);
  const hand = g.node(0, 0, 0.184),
    short = g.node(0, 0, 0.227);
  disk(g, 1.05, 0.29, 0x653844, -0.056, 0.09, 14);
  disk(g, 0.968, 0.14, 0xfaa53a, 0.056, 0.39, 14);
  disk(g, 0.877, 0.076, ivory, 0.126, 0.62, 14);
  for (let i = 0; i < 60; i++) {
    const a = (i * PI) / 30,
      d = i % 5 === 0;
    g.box(
      0.782 * sin(a),
      0.782 * cos(a),
      0.174,
      d ? 0.058 : 0.029,
      d ? 0.134 : 0.054,
      0.043,
      d ? 0x603344 : 0x916965,
      0,
      0,
      -a,
      0.16
    );
  }
  hand.box(0, 0.262, 0, 0.073, 0.904, 0.067, red).box(0, 0.672, 0, 0.109, 0.137, 0.061, red, 0, 0, 0.78);
  short.box(0, 0.232, 0, 0.124, 0.49, 0.066, navy);
  g.box(0, 0, 0.27, 0.153, 0.154, 0.073, 0x9a4829, 0, 0, 0.78);
  g.hand = hand;
  g.short = short;
  short.rotation.z = 2.07;
  return g;
}
