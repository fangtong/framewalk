import { cos, sin, tint, rng, blend, mod, pick } from '../world.js';
import { star } from '../cast.js';
import { s, motes, groupBatch, bell } from '../sky/motion.js';
import { building, skyline, tree, clouds, pennants, daylight } from '../sky/campus.js';
import { flower, sun, bird } from '../sky/props.js';

const xPost = 2.414,
  mark = 4.032;
const white = 0xffedc3,
  ink = 0x613639,
  edge = 0x793733,
  light = 0xf5bb72,
  red = 0xe93939;

// The same courtyard, many summers apart. High-rises reflected in the old
// window connect the child's idea of freedom to the adult's actual commute.
function windowFrame(n, old) {
  const frame = n.node(-2.573, 2.405, -1.192);
  const w = 3.367,
    h = 2.498,
    paint = old ? 0x606d78 : 0x258b92,
    inner = old ? 0x3a4054 : 0x345d6c;
  const r = rng(54);
  frame
    .box(0, 0, 0, w + 0.314, h + 0.31, 0.282, 0x70372e)
    .box(0, 0, 0.149, w + 0.176, h + 0.161, 0.151, paint)
    .box(0, 0, 0.239, w, h, 0.084, old ? 0x2f3e5a : 0x5c9fbc, 0, 0, 0, old ? 0.021 : 0.29);
  for (const d of [-1, 1]) {
    frame
      .box(d * (w / 2 + 0.133), 0, 0.087, 0.2, h + 0.454, 0.414, 0xf6cb87)
      .box(0, d * (h / 2 + 0.121), 0.138, w + 0.479, 0.173, 0.579, old ? 0xcca284 : 0xffdf9c);
    for (let j = 0; j < 3; j++) {
      const x = d * (0.903 + j * 0.121),
        z = 0.341;
      frame.box(x, 0.011, z, 0.046, 1.281, 0.016, old ? 0x6e8499 : 0xaddbe2, 0, 0, -0.379, 0.126);
    }
    for (let i = 0; i < 5; i++) {
      const x = d * (1.257 + i * 0.095);
      frame
        .box(
          x,
          0.536,
          0.333,
          0.106,
          1.428 + i * 0.149,
          0.064,
          tint(old ? 0x95584c : 0xffae61, 0.911 + cos(i * 3.142) * 0.084),
          0,
          0,
          -0.189 * d,
          0.113
        )
        .box(
          x,
          -0.767,
          0.34,
          0.109,
          0.909,
          0.046,
          tint(old ? 0x965447 : 0xf1934c, 0.94 + cos(i * 3.141) * 0.087),
          0,
          0,
          0.287 * d,
          0.149
        );
    }
    frame.box(d * 1.563, -0.237, 0.395, 0.291, 0.101, 0.094, 0xe9d092);
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.197,
      high = r(0.417, 1.664);
    const col = old ? 0x232940 : 0x4580a0;
    frame.box(x, -1.216 + high * 0.5, 0.299, 0.201, high, 0.022, tint(col, r(0.82, 1.143)), 0, 0, 0, 0.248);
    for (let j = 0; j < 10 && j * 0.165 < high - 0.25; j++)
      if (r() > 0.361)
        frame.box(
          x,
          -1.082 + j * 0.165,
          0.316,
          0.066,
          0.072,
          0.006,
          old ? 0xffb95d : 0x80bbd2,
          0,
          0,
          0,
          old ? 0.69 : 0.243
        );
  }
  for (let i = -1; i < 2; i++) frame.box(i * 0.843, 0, 0.414, 0.062, h, 0.112, inner);
  frame
    .box(0, 0.391, 0.401, w, 0.089, 0.132, paint)
    .box(0, -1.373, 0.432, w + 0.542, 0.129, 0.603, 0x854132)
    .box(0, -1.296, 0.431, w + 0.593, 0.057, 0.629, 0xf7cd91);
  for (let i = 0; i < 6; i++) {
    const x = 0.417 + i * 0.109,
      H = 0.379 + 0.193 * sin(i * 3.971);
    frame
      .box(x, -1.259 + H / 2, 0.477, 0.107, H, 0.227, [0xf3a23e, 0x497891, 0xbd4839, 0x87ac82][i % 4])
      .box(x, -1.196 + H / 2, 0.597, 0.071, 0.061, 0.021, 0xe6dca6);
  }
  const plant = frame.node(-1.161, -1.218, 0.525);
  plant.box(0, 0.104, 0, 0.356, 0.294, 0.316, 0xb54926).box(0, 0.247, 0, 0.42, 0.082, 0.369, 0xe38553);
  for (let i = -2; i < 3; i++)
    plant.box(
      i * 0.068,
      0.409 + 0.046 * cos(i * 3),
      0,
      0.122,
      0.361,
      0.115,
      old ? 0x7d6942 : 0x68ab61,
      0,
      0,
      -i * 0.432
    );
  if (!old) {
    for (let i = -1; i < 2; i++) star(plant, i * 0.117, 0.58 + 0.066 * cos(i * 3), 0, 0.167, 0xffcc63, 0.498);
  }
}
function house(w, old) {
  const r = rng(27);
  const wood = old ? 0x986c53 : 0xce743a,
    cream = old ? 0xefc391 : 0xffdf9f;
  const b = w.node();
  b.name = 'door';
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 13; j++) {
      const x = -5.471 + j * 0.696 + (i % 2) * 0.348;
      if (x > -0.972 && x < 2.556 && i < 12) continue;
      b.box(x, i * 0.318 + 0.159, -1.716, 0.688, 0.309, 0.866, tint(old ? 0x87434c : 0xce5840, r(0.83, 1.13)));
    }
  for (const x of [-5.614, -0.591, xPost, 3.544]) {
    b.box(x, 2.332, -1.081, x === xPost ? 0.777 : 0.375, 4.693, 0.654, wood)
      .box(x, 0.154, -1.078, x === xPost ? 0.884 : 0.547, 0.325, 0.861, edge)
      .box(x, 0.318, -1.078, x === xPost ? 0.896 : 0.568, 0.136, 0.875, light);
  }
  // A low lintel. There is room for her as a child, not as an adult.
  b.box(0.868, 3.642, -1.02, 3.125, 0.211, 0.804, edge)
    .box(0.841, 3.757, -0.956, 3.143, 0.089, 0.857, light)
    .box(0.7, 4.095, -1.321, 2.27, 0.847, 0.493, 0x49786f);
  const rule = b.node(xPost, 0, -0.707);
  // Identify the painted stripe independently from the door and lintel.
  rule.name = 'heightRule';
  rule.userData.markHeight = mark;
  rule
    .box(0, 2.394, 0.001, 0.73, 3.987, 0.087, cream)
    .box(0.337, 2.4, 0.048, 0.036, 3.94, 0.025, wood)
    .box(-0.323, 2.4, 0.049, 0.067, 3.94, 0.029, white);
  for (let i = 0; i < 38; i++) {
    const l = i % 5 === 0 ? 0.289 : i % 2 ? 0.104 : 0.145;
    rule.box(-0.305 + l / 2, 0.59 + i * 0.098, 0.063, l, 0.024, 0.03, ink);
  }
  for (let i = 0; i < 3; i++) {
    const y = [2.212, 2.492, 2.823][i];
    rule.box(-0.12, y, 0.094, 0.632, 0.039, 0.029, 0x248497, 0, 0, [-0.038, 0.014, -0.016][i]);
    star(rule, 0.194, y, 0.106, 0.137, 0x4290a0, 0.25);
  }
  rule
    .box(-0.084, mark, 0.097, 0.942, 0.078, 0.056, red, 0, 0, 0.012, 0.381)
    .box(-0.237, mark - 0.056, 0.096, 0.572, 0.027, 0.048, 0xb94834, 0, 0, -0.032);
  star(rule, 0.161, mark + 0.167, 0.124, 0.321, 0xf25732, 0.48);
  star(rule, 0.161, mark + 0.167, 0.166, 0.192, 0xffdc55, 0.48);
  for (let i = 0; i < 22; i++) {
    const X = (i - 10.5) * 0.466 - 1.009;
    b.box(X, 4.771, -1.742, 0.464, 0.288, 3.283, tint(0xbd4330, r(0.88, 1.08)), 0.059)
      .box(X, 4.912, -1.719, 0.392, 0.146, 3.347, tint(old ? 0x813c37 : 0xda5732, r(0.91, 1.05)), 0.069)
      .box(X, 4.606, -0.217, 0.363, 0.165, 0.425, tint(0x7b3630, r(0.91, 1.17)));
    if (i % 3 === 1) b.box(X, 4.398, -1.311, 0.166, 0.174, 1.476, wood);
  }
  b.box(-1, 4.5, -0.566, 9.959, 0.138, 0.289, cream).box(-1, 4.58, -0.211, 10.447, 0.138, 0.396, edge);
  // A shallow pitched roof assembled from two rows of overlapping ceramic tiles.
  for (let j = 0; j < 6; j++) {
    const width = 9.77 - 1.587 * j;
    b.box(-1, 5.006 + j * 0.334, -1.645, width, 0.341, 2.675, j % 2 ? 0xf0b675 : cream);
    for (let d of [-1, 1]) {
      b.box(-1 + d * (width * 0.5 - 0.296), 5.145 + j * 0.334, -1.742, 1.128, 0.191, 3.268, 0x883634).box(
        -1 + d * (width * 0.5 - 0.296),
        5.274 + j * 0.334,
        -1.739,
        1.122,
        0.147,
        3.342,
        old ? 0x973f3b : 0xe46338
      );
    }
  }
  b.box(-1, 7.069, -1.716, 1.146, 0.227, 3.399, edge);
  // Exposed interior and a sunlit view through the doorway.
  for (const d of [-1, 1]) b.box(0.867 + d * 1.479, 1.671, -2.32, 0.199, 3.336, 2.005, 0x995034);
  windowFrame(b, old);
}
function ground(w, old) {
  const r = rng(2602);
  w.box(0, -0.519, 0, 100, 0.876, 92, old ? 0x574553 : 0x77ba62);
  for (let i = -9; i < 9; i++)
    for (let j = -5; j < 6; j++) {
      const x = i * 1.38 + (j % 2) * 0.689,
        z = j * 1.163;
      const color = old ? 0x856869 : 0xeabb85;
      w.box(x, -0.091, z, 1.37, 0.178, 1.154, tint(color, r(0.933, 1.073)));
      for (let k = 0; k < 2; k++)
        w.box(
          x + r(-0.571, 0.571),
          0,
          z + r(-0.418, 0.418),
          r(0.047, 0.194),
          0.008,
          0.045,
          tint(color, r(0.8, 1.17))
        );
    }
  for (const d of [-1, 1]) {
    const x = d * 1.03;
    for (const sign of [-1, 1]) {
      const accent = old ? 0xc9ae93 : 0xfff5ca;
      w.box(x + sign * 0.993, 0.012, 0.119, 0.055, 0.012, 1.92, accent, 0, sign * 0.012, 0, 0.18).box(
        x,
        0.012,
        0.119 + sign * 0.954,
        1.972,
        0.013,
        0.056,
        accent,
        0,
        0.012 * d,
        0,
        0.157
      );
    }
  }
  for (let i = 0; i < 4; i++) {
    const z = 2.09 + 1.753 * i;
    for (let d of [-1, 1])
      w.box(d * 0.928, 0.012, z, 0.049, 0.017, 1.754, white).box(0, 0.012, z - 0.855, 1.895, 0.019, 0.052, white);
  }
  for (let i = 0; i < 232; i++) {
    const x = r(-9, 9),
      z = r(-5, 7),
      y = r(0.04, 0.21);
    if (Math.abs(x) < 2.5 && z < 1.6 && z > -0.827) continue;
    if (Math.abs(x) > 3.09 && i % 3 === 1) {
      w.box(
        x,
        y * 0.5,
        z,
        0.048,
        y,
        0.136,
        pick(old ? [0x994b38, 0x9e763d] : [0x438351, 0x65943d], r),
        0,
        0,
        x * 0.093
      );
    } else
      w.box(
        x,
        0.021,
        z,
        r(0.04, 0.159),
        0.016,
        r(0.027, 0.106),
        pick(old ? [0x894f39, 0xe79940, 0xbc6434] : [0xfdb698, 0xffedc6, 0xd77667], r),
        0,
        r(-3, 3)
      );
  }
}
export function playground(o, old) {
  const { w } = o;
  ground(w, old);
  house(w, old);
  const daySky = clouds(w, 14);
  skyline(w, old, -8, 41);
  building(w, 4.3, 0, -16, 0.96, false);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      tree(w, d * (6.78 + i * 2.52), 0, 2.58 - i * 4.56, 1.25 + i * 0.269, i === 1 ? 12 : 43, old && i !== 2);
  }
  if (!old) pennants(w, 0, 10, -6.67, 25, 2.514, 24);
  const lightSun = sun(w, -5.2, 13.664, -14, 1.016);
  lightSun.visible = !old;
  const flowers = [
    [old ? -3.519 : -3.941, old ? 0.671 : 0.348, 0.83],
    [-4.755, 0.417, 0.635],
    [3.351, 0.346, 0.68],
    [4.069, 0.571, 0.417],
    [-5.08, 1.73, 0.816],
    [5.437, 1.371, 0.738],
  ].map(([x, z, size]) => flower(w, x, 0, z, size));
  flowers.forEach((f) => (f.name = 'gardenflower'));
  const birds = [-1, 0, 1].map((d) => bird(w, d * 0.69 + 0.182, 3.644, -0.351, 0.74));
  const dust = motes(w, { total: 105, w: 8, h: 6, d: 7, warm: old, pink: !old, seed: 671 });
  const drift = groupBatch(w, 34, (i) => ({
    x: i * 0.62,
    y: sin(i * 7) * 4,
    z: sin(i * 1.13) * 6,
    s: 0.039 + 0.073 * (0.5 + 0.5 * cos(i * 3.4)),
    color: old ? [0xf4983c, 0xffbf73, 0xc16d37][i % 3] : [0xff9e9d, 0xffd19e, 0xffe4c7][i % 3],
  }));
  function breathe(t, time) {
    const dim = old ? 1 : t < 86.7 ? s(t, 64.69, 73) * 0.165 : 0;
    daylight(w, dim, 0.1);
    w.span = 10.6;
    w.sun.set(-0.791, old ? 0.61 : 0.827, old ? 0.329 : 0.89).normalize();
    w.haze = [7.75, 59];
    w.shadow = 0.702;
    w.dream = old ? 0.282 : 0.178;
    w.fx.vignette = 0.382 + 0.112 * dim;
    w.fx.ao = 1.03;
    w.fx.bloom = old ? 0.263 : 0.174;
    w.muted = old ? 0.419 - 0.107 * s(t, 141, 146) : 0.082 * dim;
    if (old) w.palette = [0x1e264c, 0xff936b, 0x7f7583, 0xf5b578, 0x6d789d, 0.26, 0.671, 0.77];
    else {
      w.palette[0] = blend(0x218dea, 0xff9859, dim);
      w.palette[3] = blend(0xffdf9d, 0xffad64, dim);
    }
    daySky(time);
    lightSun.play(time, 1, 1 - bell(t, 1.88, 0.078));
    dust(time, 0.498);
    drift.render((p, i) => {
      const angle = p.x + time * 1.467,
        q = p.s;
      return [
        mod(p.x + time * 0.615, 18) - 9 + 0.417 * sin(angle),
        mod(p.y - time * (old ? 0.223 : 0.358), 7),
        p.z,
        q,
        q * 0.199,
        q * 1.567,
        angle,
        angle * 0.79,
        angle * 0.33,
      ];
    });
    const alive = old ? 0.073 : 1;
    flowers.forEach((f, i) => f.play(time, alive, i % 2 ? 0.166 : -0.14, -bell(t, i % 2 ? 46.363 : 4.319) * 0.221));
    const greeting =
      t < 30 ? [6.33, 6.677, 7.016] : t < 70 ? [49.037, 49.369, 49.692] : [113.468, 113.824, 114.154];
    birds.forEach((b, i) => {
      b.visible = !old && (t < 7.69 || (t > 42.7 && t < 53.4) || (t > 107 && t < 115));
      const hop = bell(t, greeting[i], 0.123);
      const up =
        t > 100 ? s(t, 112.975 + 0.327 * i, 113.643 + 0.332 * i) : s(t, greeting[i] + 0.16, greeting[i] + 0.678);
      b.at(
        i * 0.694 - 0.481 + up * 0.412,
        3.743 + 0.17 * hop + up * (t > 100 ? 0.857 : 1.918),
        -0.523 + up * 2.577
      );
      b.play(time, hop * 0.754 + up, hop, 0.081 * sin(t + i));
    });
  }
  return { flowers, birds, breathe };
}
