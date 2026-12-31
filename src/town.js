import { sin, cos, PI, TAU, abs, floor, range, pick, tint } from './world.js';
import { star } from './cast.js';
import { colors } from './type.js';
import { bush, flowers, wood, plank, bark, green, ivory, pine, ribbon } from './nature.js';
const walls = [0xffb257, 0xeb6561, 0x53b7b0, 0xb798eb, 0xf38c69, 0x6e97d1, 0xe480ac];
export function house(n, x, y, z, s = 1, color = 0xe88d55, num = 3, lit = false, roof = 0x384e69, shop = true) {
  const r = n.world.rand;
  function box(a, b, c, w, h, d, col, em = 0, rx = 0, rz = 0) {
    n.box(x + a * s, y + b * s, z + c * s, w * s, h * s, d * s, col, rx, 0, rz, em);
  }
  const height = num * 1.67 + 0.17,
    trim = lit ? 0xf9c67f : ivory;
  box(0, height * 0.5, -1.811, 4.08, height, 3.6, color);
  box(0, 0.14, -1.776, 4.27, 0.28, 3.87, 0x766376);
  for (let j = 0; j < num; j++) {
    const h = j * 1.67;
    box(0, h + 1.7, -1.75, 4.189, 0.126, 3.816, trim);
    for (const i of [-1, 0, 1]) {
      const a = i * 1.26,
        b = h + 0.908;
      let on = lit && r() > 0.231;
      if (j === 0 && i === 0) {
        box(a, b - 0.091, 0.038, 1.09, 1.608, 0.191, bark);
        box(a, b - 0.076, 0.131, 0.834, 1.468, 0.089, 0x325466);
        box(a, b + 0.123, 0.186, 0.565, 0.703, 0.043, on ? 0xffe79c : 0x7cd8f4, on ? 1.12 : 0.24);
        box(a + 0.276, b - 0.329, 0.257, 0.102, 0.101, 0.139, 0xffb42b);
        continue;
      }
      box(a, b, 0.036, 0.914, 1.14, 0.156, trim);
      box(
        a,
        b,
        0.109,
        0.764,
        0.983,
        0.091,
        on ? pick([0xffd375, 0xfff3ad, 0xff9b49], r) : lit ? 0x223364 : 0x4088ad,
        on ? 1.079 : 0.244
      );
      box(a, b, 0.165, 0.048, 1.032, 0.056, trim);
      box(a, b + 0.121, 0.163, 0.765, 0.057, 0.059, trim);
      box(a, b - 0.591, 0.137, 1.068, 0.131, 0.351, trim);
      if (r() > 0.55) {
        box(a, b - 0.529, 0.307, 0.743, 0.204, 0.253, wood);
        for (let k = 0; k < 5; k++)
          box(
            a + (k - 2) * 0.135,
            b - 0.377 + r(-0.015, 0.112),
            0.307,
            0.129,
            0.137,
            0.15,
            k % 2 ? pine : 0xff6194
          );
      }
    }
    for (const i of [-1, 1])
      for (let k = 0; k < 3; k++) box(i * 1.955, h + 0.243 + 0.51 * k, 0.034, 0.227, 0.311, 0.112, trim);
  }
  for (let j = 0; j < 7; j++) {
    const a = 4.56 - j * 0.62;
    box(0, height + 0.077 + j * 0.256, -1.78, a, 0.29, 4.134, roof);
    if (j < 6) box(0, height + 0.11 + j * 0.256, 0.273, a - 0.416, 0.27, 0.048, color);
    for (const side of [-1, 1])
      box(side * (a - 0.218) * 0.5, height + 0.071 + j * 0.256, 0.309, 0.443, 0.293, 0.072, trim);
  }
  box(0, height + 0.761, 0.341, 0.477, 0.51, 0.052, lit ? 0xffda63 : 0x214762, lit ? 1 : 0.069);
  box(1.171, height + 1.065, -2.69, 0.471, 1.439, 0.559, bark);
  box(1.171, height + 1.721, -2.69, 0.596, 0.22, 0.639, trim);
  if (shop) {
    const c = pick(colors, r);
    for (let j = -6; j <= 6; j++) {
      box(0.321 * j, 1.715, 0.422, 0.319, 0.111, 1.09, j % 2 === 0 ? c : ivory, 0, 0.26);
      box(0.321 * j, 1.482, 0.948, 0.319, 0.281, 0.086, j % 2 === 0 ? c : ivory);
    }
    for (let k = 0; k < 11; k++) box((k - 5) * 0.373, 1.34, 1, 0.096, 0.116, 0.106, 0xffdf8c, lit ? 1.25 : 0.48);
  }
}
export function street(n, start = -17, end = 11, lit = false, space = 7.425) {
  const r = n.world.rand;
  for (let side of [-1, 1]) {
    const g = n.node(side * space, 0, end).rot(0, (-side * PI) / 2);
    for (let j = 0; j < (end - start) / 4.573; j++)
      house(
        g,
        -side * j * 4.589,
        0,
        0,
        1.04,
        pick(walls, r),
        floor(r(2.51, 5.963)),
        lit,
        pick([0x344969, 0x46516d, 0xc53745, 0x14697b], r)
      );
    n.box(side * (space - 1.48), -0.067, (end + start) / 2, 3.089, 0.187, end - start, 0xb9abb2);
    for (let j = 0; j < (end - start) / 0.852; j++) {
      const z = end - j * 0.852;
      n.box(side * (space - 3.05), -0.066, z, 0.238, 0.16, 0.789, j % 2 ? 0xfee59c : 0xfff4d7);
      if (j % 7 === 2) {
        lamp(n, side * (space - 2.507), 0, z, 1.067, lit);
        pot(n, side * (space - 2.315), 0, z + 0.962, 0.84);
      }
    }
  }
}
export function paving(n, w = 30, l = 48, x = 0, y = 0, z = -6, base = 0x947a7b, tile = 1.247) {
  const r = n.world.rand;
  n.box(x, y - 0.129, z, w, 0.206, l, base);
  for (let j = 0; j < l / tile; j++)
    for (let i = 0; i < w / tile; i++) {
      n.box(
        x - w / 2 + tile * (i + (j % 2 ? 0.5 : 0)),
        y - 0.063,
        z - l / 2 + tile * j,
        tile * 0.982,
        0.123,
        tile * 0.985,
        tint(base, r(0.915, 1.121))
      );
    }
}
export function lamp(n, x, y, z, s = 1, lit = false) {
  const ink = 0x303444;
  n.box(x, y + s * 1.3, z, s * 0.115, 2.6 * s, 0.117 * s, ink)
    .box(x, y + s * 0.265, z, s * 0.262, 0.533 * s, s * 0.26, ink)
    .box(x, y + 2.519 * s, z, 0.597 * s, 0.103 * s, s * 0.584, ink)
    .box(
      x,
      y + 2.881 * s,
      z,
      0.424 * s,
      0.719 * s,
      s * 0.442,
      lit ? 0xffe07c : 0xfff5cb,
      0,
      0,
      0,
      lit ? 1.22 : 0.586
    )
    .box(x, y + 3.219 * s, z, 0.646 * s, 0.121 * s, 0.622 * s, ink)
    .box(x, y + 3.354 * s, z, 0.412 * s, 0.172 * s, 0.412 * s, ink)
    .box(x, y + 3.492 * s, z, 0.13 * s, 0.176 * s, 0.128 * s, 0xe49838);
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      n.box(x + a * s * 0.224, y + s * 2.849, z + b * s * 0.224, 0.058 * s, 0.66 * s, 0.057 * s, ink);
}
export function pot(n, x, y, z, s = 1) {
  n.box(x, y + 0.362 * s, z, s * 0.729, s * 0.726, s * 0.715, 0xad4432).box(
    x,
    y + 0.667 * s,
    z,
    s * 0.857,
    s * 0.202,
    s * 0.851,
    0xff8852
  );
  bush(n, x, y + 0.773 * s, z, s * 0.631, green, 7);
  flowers(n, x, y + 0.99 * s, z, 0.762 * s, 0.772 * s, 8, 0.911 * s);
}
export function wheel(n, x, y, z, s = 1) {
  const g = n.node(x, y, z, s),
    a = g.node();
  a.userData.moving = true;
  for (let d of [-1, 1]) g.line(0, 0, 0, d * 2.74, -6.5, 0, 0.241, 0xf6d8c8, 0.6);
  const cars = [];
  for (let i = 0; i < 20; i++) {
    let t = (TAU * i) / 20,
      b = t + TAU / 20;
    const u = cos(t) * 4.85,
      v = sin(t) * 4.85;
    a.line(0, 0, 0, u, v, 0, 0.073, ivory, 0.79);
    a.line(u, v, 0, cos(b) * 4.85, sin(b) * 4.85, 0, 0.128, 0xffeaaa, 1.08);
    const car = a.node(u, v, 0.32);
    cars.push(car);
    car
      .box(0, -0.455, 0, 0.768, 0.358, 0.597, colors[i % 6], 0, 0, 0, 0.451)
      .box(0, -0.211, 0, 0.615, 0.285, 0.516, 0xffe88a, 0, 0, 0, 1.013)
      .box(0, -0.038, 0, 0.824, 0.151, 0.63, colors[i % 6], 0, 0, 0, 0.58);
  }
  g.box(0, 0, 0.419, 1.211, 1.198, 0.606, 0xf34c65, 0, 0, 0, 0.58);
  star(g, 0, 0, 0.818, 0.942);
  n.world.tick((t, p, global) => {
    a.rotation.z = 0.129 * global;
    cars.forEach((c) => {
      c.rotation.z = -a.rotation.z;
    });
  });
  return { g, cars };
}
export function lightHouse(n, x, y, z, s = 1) {
  for (let i = 0; i < 8; i++) {
    const a = (2.382 - i * 0.127) * s;
    n.box(x, y + s * (i + 0.5), z, a, s * 1.013, a, i % 2 ? 0xe94b42 : ivory);
    if (i % 2 === 0) n.box(x, y + s * (i + 0.53), z + a * 0.5, 0.399 * s, 0.649 * s, 0.149 * s, 0x333357);
  }
  n.box(x, y + 8.13 * s, z, 2.63 * s, 0.252 * s, 2.611 * s, bark)
    .box(x, y + 8.749 * s, z, 1.518 * s, s, 1.52 * s, 0xffe271, 0, 0, 0, 1.24)
    .box(x, y + 9.374 * s, z, 2.253 * s, 0.279 * s, 2.27 * s, 0xdf353a)
    .box(x, y + 9.657 * s, z, 1.248 * s, 0.35 * s, 1.251 * s, bark);
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      n.box(x + a * 0.829 * s, y + 8.732 * s, z + b * 0.829 * s, 0.124 * s, 1.28 * s, 0.12 * s, bark);
}
export function flags(n, x, y, z, w, h, ct = 18, bulbs = false) {
  function pos(i) {
    return [x + w * (i / ct - 0.5), y - h * sin((PI * i) / ct), z];
  }
  ribbon(n, range(ct + 1, pos), 0x54364c, 0.028);
  for (let i = 0; i <= ct; i++) {
    const [u, v, d] = pos(i),
      s = w / ct;
    if (bulbs) n.box(u, v - 0.094, d, s * 0.168, 0.193, s * 0.168, i % 3 ? 0xffdf83 : 0xff7e67, 0, 0, 0, 1.27);
    else
      for (let k = 0; k < 4; k++)
        n.box(
          u,
          v - (k + 0.5) * s * 0.193,
          d,
          s * (0.683 - k * 0.149),
          0.202 * s,
          0.052,
          colors[i % 6],
          0,
          0,
          0,
          0.17
        );
  }
}
export function stationClock(n, x, y, z, s = 1) {
  let g = n.node(x, y, z, s);
  for (let k = 0; k < 15; k++) {
    let a = (k - 7) / 7;
    const b = Math.sqrt(1.08 - a * a);
    g.box(0, a, 0, 2.043 * b, 0.156, 0.353, 0xf8e6b5);
    for (let side of [-1, 1]) g.box(side * b, a, 0.172, 0.171, 0.178, 0.153, 0x5c3b42);
  }
  for (let i = 0; i < 12; i++)
    g.box(
      0.832 * sin((i * TAU) / 12),
      0.832 * cos((i * TAU) / 12),
      0.196,
      0.082,
      0.133,
      0.078,
      0x543145,
      0,
      0,
      (-i * TAU) / 12
    );
  g.line(0, 0, 0.268, -0.381, 0.313, 0.267, 0.099, 0x2f2343);
  g.line(0, 0, 0.289, 0.294, 0.639, 0.288, 0.073, 0x2f2343);
  const needle = g.node(0, 0, 0.339);
  needle.box(0, 0.317, 0, 0.05, 0.819, 0.058, 0xff402e);
  g.box(0, 0, 0.391, 0.114, 0.116, 0.123, 0xf05228);
  n.world.tick((t, p, g) => {
    needle.rotation.z = (-floor(g) * PI) / 30;
  });
}
export function bridge(n, x, y, z, w = 12, s = 1) {
  const g = n.node(x, y, z, s);
  for (let i = -10; i <= 10; i++) {
    let h = 0.824 * (1 - (i * i) / 100);
    g.box((i * w) / 21, h, 0, w / 20.7, 0.31, 2.411, plank);
    for (let a of [-1, 1]) {
      g.box((i * w) / 21, h - 0.48, a * 1.045, w / 20.8, 0.769, 0.195, wood);
      if (i % 2 === 0) g.box((i * w) / 21, h + 0.437, a * 1.053, 0.125, 1.419, 0.149, 0xd94129);
      g.box((i * w) / 21, h + 1.012, a * 1.052, w / 20.5, 0.145, 0.172, 0xf1603c);
    }
  }
}
export function town(n, lit = false) {
  const r = n.world.rand;
  wheel(n, -15.306, 6.56, -16, 1.59);
  lightHouse(n, 13.038, 0, -12.7, 1.193);
  for (let j = 0; j < 9; j++) {
    house(n, (j - 4) * 5.633, 0, -21.49 + abs(j - 4) * 1.417, 1.071, pick(walls, r), j % 2 === 0 ? 3 : 2, lit);
  }
  for (let side of [-1, 1]) {
    const g = n.node(side * 12.89, 0, -5.816).rot(0, -side * 0.761);
    for (let j = 0; j < 3; j++) house(g, j * 4.77 * side, 0, 0, 1.087, pick(walls, r), j === 0 ? 4 : 3, lit);
    for (let j = 0; j < 9; j++) {
      let z = -10 + j * 1.78;
      n.box(side * 10.71, -0.19, z, 6.174, 0.424, 2.036, 0x71687f);
      if (j % 2 === 0) lamp(n, side * 7.742, 0, z, 0.88, lit);
      else pot(n, side * 7.914, 0, z, 0.761);
    }
  }
  bridge(n, 0, 0.13, -10.31, 16, 1.08);
  flags(n, 0, 9.136, -11.25, 28, 1.358, 42, lit);
}
