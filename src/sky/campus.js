import { PI, TAU, abs, clip, mix, cos, sin, tint, range, rng, pick, blend } from '../world.js';
import { words } from '../type.js';
import { star } from '../cast.js';
import { clock, navy, hot, red, teal, ivory, gold, steel } from './props.js';

export function daylight(w, f, storm = 0) {
  const day = [0x3297e6, 0xfff0cf, 0xb4e3f4, 0xffeac6, 0xb0c4e5, 0.54, 0, 0];
  const night = [0x101743, 0xa77495, 0x5c6088, 0xffca9c, 0x888aba, 0.18, 0.91, 1];
  const dark = [0x111433, 0x625181, 0x494570, 0xc6dbfe, 0x827ea6, 0.36, 0.86, 0.53];
  w.palette = day.map((c, i) =>
    i < 5 ? blend(c, blend(night[i], dark[i], storm), f) : mix(c, mix(night[i], dark[i], storm), f)
  );
  w.dream = 0.27 + 0.68 * f;
  w.shadow = 0.7 - 0.16 * f;
  w.haze = [13 + 12 * f, 77 + 22 * f];
  w.fx.vignette = 0.37 + 0.18 * f;
  w.fx.bloom = 0.186 + 0.178 * f;
  w.fx.ao = 1.15;
  w.span = 17;
  w.sun.set(-0.62, 1, 0.64).normalize();
}
export function cloud(n, x, y, z, size = 1, seed = 473, back = false) {
  const g = n.node(x, y, z, size),
    rd = rng(seed);
  const palette = back ? [0x494456, 0x56546a, 0x704c55, 0x88706c] : [0xa7d7ee, 0xd3eeff, 0xfff6ec, 0xfff6df];
  for (let j = -4; j <= 4; j++) {
    const h = Math.max(1, Math.round((cos(j * 0.68) * 0.45 + 0.61) * rd(1.9, 4.5)));
    for (let i = 0; i < h; i++) {
      g.box(
        j * 0.74,
        0.517 * i + 0.16,
        0.073 * rd(-1, 1),
        0.755,
        0.547,
        rd(1.455, 2.407),
        palette[i === 0 ? (j % 2 ? 1 : 0) : i === h - 1 ? 3 : 2],
        0,
        0,
        0,
        back ? 0.1 : 0.493
      );
    }
    if (Math.abs(j) < 4) g.box(j * 0.74, 0.015, 1.079, 0.757, 0.248, 0.445, palette[1], 0, 0, 0, 0.5);
  }
  if (back) {
    for (const d of [-1, 1]) g.box(d * 1.765, 0.645, 1.435, 0.164, 1.65, 0.226, steel);
    g.box(0, 0.748, 1.489, 6.197, 0.119, 0.165, steel);
  }
  return g;
}
export function clouds(w, h = 10) {
  const d = rng(6443);
  const all = range(21, (i) => {
    const a = (TAU * i) / 21,
      r = d(23, 41),
      x = cos(a) * r,
      z = sin(a) * r;
    const c = cloud(w, x, h + d(-5, 13), z, d(0.75, 2.31), i * 88);
    c.rotation.y = -PI / 2 - a;
    return [c, x];
  });
  return (t) => all.forEach(([n, x], i) => (n.position.x = x + sin(t * 0.133 + i) * 1.73));
}
export function skyline(w, night = true, base = -3, distance = 35) {
  const rd = rng(9897),
    c = w.node(0, base, 0);
  const lit = c.node(),
    dark = c.node(),
    sky = night
      ? [0x2d375a, 0x473558, 0x353956, 0x484166, 0x493756]
      : [0x8cc5e0, 0xa3c5da, 0x7297bd, 0x6a8cb2, 0xf5d2bc];
  const warm = [0xffbf72, 0xff9277, 0xffeba5, 0xffc775, 0x7fccea, 0xffcf95];
  for (let i = 0; i < 62; i++) {
    const a = (i * TAU) / 62,
      r = distance + rd(-2, 16),
      x = sin(a) * r,
      z = -cos(a) * r;
    const h = rd(7, 24) + (i % 11 === 0 ? 8 : 0),
      width = rd(3.5, 6.4),
      color = pick(sky, rd);
    c.box(x, h / 2, z, width, h, width, color, 0, -a, 0, 0.074)
      .box(x, h - 0.08, z, width + 0.3, 0.265, width + 0.27, tint(color, 0.8), 0, -a)
      .box(x, h + 0.316, z, width * 0.52, 0.8, width * 0.52, tint(color, 0.88));
    if (i % 4 === 0) {
      c.box(x, h + 1.83, z, 0.103, 3.89, 0.113, 0x493956);
      lit.box(x, h + 3.847, z, 0.29, 0.225, 0.295, 0xff4851, 0, 0, 0, 1.22);
    }
    const pane = night ? 0x423f63 : 0x477eaa;
    for (let k = 0; k < Math.floor(h / 1.258); k++) {
      if (k % 7 === 0 && i % 4 === 0) continue;
      for (let j = -1; j <= 1; j++) {
        const b = rd(),
          p = j * width * 0.269,
          q = width * 0.5 + 0.049;
        const col = b < 0.47 ? pane : pick(warm, rd),
          f = b < 0.47 ? 0.045 : night ? rd(0.842, 1.205) : 0.46;
        const wx = x + p * cos(a) - q * sin(a),
          wz = z + p * sin(a) + q * cos(a);
        (b < 0.47 ? dark : lit).box(
          wx,
          0.78 + k * 1.245,
          wz,
          width * rd(0.112, 0.219),
          rd(0.352, 0.72),
          0.12,
          col,
          0,
          -a,
          0,
          f
        );
      }
    }
  }
  return { city: c, lit, dark };
}
export function wall(n, x, y, z, w, h, old = false, yaw = 0, depth = 0.45) {
  const r = rng(2399),
    b = n.node(x, y, z).rot(0, yaw);
  const rows = Math.round(h / 0.318),
    cols = Math.round(w / 0.714),
    dh = h / rows,
    dw = w / cols;
  b.box(0, h / 2, -depth * 0.15, w, h - 0.032, depth * 0.745, old ? 0x644a52 : 0xe89962);
  for (let i = 0; i < rows; i++)
    for (let j = 0; j <= cols; j++) {
      const u = -w * 0.5 + (j + (i % 2 ? 0 : 0.5)) * dw;
      if (u > w * 0.5 + 0.02) continue;
      const edge = (!j || j === cols) && i % 2;
      b.box(
        u + (edge ? ((j === 0 ? 1 : -1) * dw) / 4 : 0),
        dh * (i + 0.5),
        0,
        dw * (edge ? 0.5 : 1) - 0.021,
        dh - 0.018,
        depth + r(-0.013, 0.02),
        tint(old ? 0x96514c : 0xd95c42, r(0.77, 1.16))
      );
    }
  b.box(0, h + 0.067, 0, w + 0.18, 0.151, depth + 0.18, old ? 0x927977 : 0xffd7a1);
  return b;
}
export function tree(n, x, y, z, k, seed = 12, bare = false) {
  const r = rng(seed),
    g = n.node(x, y, z, k);
  const green = seed % 3 !== 0,
    colors = green ? [0x348966, 0x509c47, 0x82bf51, 0xa9cf48, 0xffe565] : [0xd96367, 0xf28982, 0xffba9e, 0xffe4ce];
  g.box(0, 1.8, 0, 0.659, 3.682, 0.684, 0x824932).box(0, 0.33, 0, 0.843, 0.683, 0.906, 0x683e33);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4,
      dx = sin(a) * r(0.87, 1.78),
      dz = cos(a) * r(0.99, 1.736),
      dy = r(3.2, 4.639);
    g.line(0, 1.867, 0, dx, dy, dz, 0.281, 0x8b5534);
    g.line(dx, dy, dz, dx * 1.36, dy + 0.67, dz * 1.34, 0.152, 0x704032);
    if (!bare)
      for (let i = 0; i < 10; i++) {
        const h = r(-0.309, 1.2),
          c = colors[Math.floor(clip((h + 0.73) * 0.45 + r(-0.074, 0.135), 0, 0.99) * colors.length)];
        g.box(
          dx + r(-0.658, 0.658),
          dy + h,
          dz + r(-0.638, 0.638),
          r(0.65, 1.649),
          r(0.44, 1.052),
          r(0.652, 1.341),
          c
        );
      }
  }
  if (!bare)
    for (let i = 0; i < 21; i++)
      g.box(
        r(-1.28, 1.28),
        r(4.415, 5.698),
        r(-1.323, 1.325),
        1.327,
        r(0.572, 1.412),
        1.191,
        pick(colors.slice(-3), r)
      );
  return g;
}
function plants(n, x, y, z, w, d, seed) {
  const r = rng(seed);
  n.box(x, y - 0.08, z, w, 0.227, d, 0x76b445);
  for (let i = 0; i < w * d * 4.9; i++) {
    const X = x + r(-w / 2, w / 2),
      Z = z + r(-d / 2, d / 2),
      Y = r(0.12, 0.43);
    n.box(
      X,
      y + Y * 0.5,
      Z,
      r(0.055, 0.19),
      Y,
      r(0.057, 0.145),
      pick([0x4e9b63, 0x5aa84a, 0xa8ca51, 0x349060], r),
      0,
      0,
      r(-0.64, 0.543)
    );
    if (i % 4 === 0) {
      const c = pick([0xff9678, 0xffde4c, 0xffffdd, 0xff6273], r);
      n.box(X, y + Y, Z, 0.276, 0.133, 0.132, c)
        .box(X, y + Y + 0.001, Z, 0.137, 0.136, 0.274, c)
        .box(X, y + Y + 0.043, Z, 0.109, 0.109, 0.119, 0xffb42e);
    }
  }
}
export function street(n, { road = true, school = true, flush = false } = {}) {
  const r = rng(442),
    strip = n.node();
  n.box(0, -0.738, 0, 130, 1.104, 125, 0x91ba5d);
  for (let i = -12; i <= 11; i++) {
    for (let j = -3; j <= 3; j++) {
      const col = j === 0 ? 0xe6c59c : 0xedd1a9;
      strip.box(j * 1.239, -0.132, i * 1.526, 1.237, 0.254, 1.519, tint(col, r(0.932, 1.046)));
      if (i % 2 === 0)
        strip.box(
          j * 1.239 + r(-0.362, 0.364),
          -0.006,
          i * 1.526 + r(-0.52, 0.534),
          r(0.09, 0.362),
          0.016,
          0.074,
          0xf9deb9
        );
    }
    for (const d of [-1, 1]) {
      strip.box(d * 4.489, 0.036, i * 1.526, 0.317, 0.22, 1.512, 0xfcf2cd);
      if (i % 2 === 0) strip.box(d * 3.881, 0.002, i * 1.526, 0.167, 0.016, 1.624, 0xe69529);
    }
  }
  for (const side of [-1, 1]) {
    plants(strip, side * 6.35, 0.065, -2, 3.7, 28, side * 4202);
    for (let i = -2; i <= 2; i++)
      tree(strip, side * r(6.58, 8.854), 0, i * 6.718 - 1, r(0.831, 1.578), Math.round(r(1, 64)));
    for (let i = -5; i <= 5; i++) {
      const z = i * 2.753,
        x = side * 5.07;
      strip
        .box(x, 0.509, z, 0.236, 1.052, 0.258, 0x90442d)
        .box(x, 1.036, z, 0.29, 0.163, 0.305, ivory)
        .box(x, 0.626, z + 1.378, 0.124, 0.14, 2.761, 0xc16736)
        .box(x, 0.35, z + 1.378, 0.134, 0.131, 2.761, 0xc26334);
    }
    for (const z of [-9.2, 4.5]) {
      const x = 5.485 * side;
      strip
        .box(x, 2.422, z, 0.189, 4.843, 0.198, 0x24505c)
        .box(x, 0.31, z, 0.547, 0.741, 0.526, 0x344253)
        .box(x, 4.76, z, 0.619, 0.155, 0.643, 0x306e71)
        .box(x, 5.18, z, 0.516, 0.738, 0.528, 0xffefac, 0, 0, 0, 0.63)
        .box(x, 5.586, z, 0.84, 0.15, 0.817, 0x2a586b)
        .box(x, 5.732, z, 0.571, 0.165, 0.567, 0x2d9091)
        .box(x, 5.913, z, 0.198, 0.231, 0.196, 0xffb733);
    }
    if (school) building(n, side * 15.8, 0, -14, 1, false, side * -0.39);
  }
  if (road) zebra(n, 0, 9.33, flush);
  return strip;
}
export function zebra(n, z = 0, wide = 9.33, flush = false) {
  // The tracking shot skims the pavement. Keep the paint under the
  // shoes instead of raising the road above their contact plane.
  n.box(0, flush ? -0.073 : -0.041, z, wide, 0.15, 6.5, 0x64798b);
  for (let i = -5; i <= 5; i++)
    n.box(i * 0.818, flush ? 0.004 : 0.06, z, 0.422, flush ? 0.004 : 0.061, 5.31, 0xfff7db);
  return n;
}
export function pennants(n, x, y, z, width, dip = 1.2, amount = 21) {
  const col = [0xe74745, 0xffca30, 0x37b5bc, 0xff9360, 0xf66576];
  const h = (i) => y - dip * sin((i / amount) * PI);
  for (let i = 0; i < amount; i++) {
    let X = x + width * (i / amount - 0.5),
      w = width / amount;
    n.line(X, h(i), z, X + w, h(i + 1), z, 0.041, 0x653c38);
    const f = n
      .node(X + w * 0.5, (h(i) + h(i + 1)) / 2, z)
      .rot(-0.18 + 0.13 * sin(i * 3), 0, (h(i + 1) - h(i)) / w);
    for (let j = 0; j < 5; j++)
      f.box(0, -w * (0.135 + j * 0.163), 0, w * (0.746 - j * 0.137), w * 0.169, 0.052, col[i % 5], 0, 0, 0, 0.21);
  }
}
export function gate(n, x, y, z, scale = 1, old = false) {
  const g = n.node(x, y, z, scale),
    trim = old ? 0xaa8580 : 0xffe4ad;
  for (const d of [-1, 1]) {
    const X = d * 4.817;
    wall(g, X, 0, 0, 1.415, 5.738, old, 0, 1.639);
    g.box(X, 0.345, 0, 1.697, 0.692, 1.894, old ? 0x715c62 : 0x9b463c)
      .box(X, 4.335, 0, 1.648, 0.315, 1.88, trim)
      .box(X, 5.85, 0, 1.819, 0.338, 2.062, trim)
      .box(X, 6.081, 0, 1.512, 0.217, 1.685, old ? steel : teal)
      .box(X, 6.32, 0, 0.371, 0.36, 0.371, 0xffce65, 0, 0, 0, 0.52);
    g.box(X, 2.89, 0.875, 0.607, 1.803, 0.163, 0x4c3742).box(
      X,
      2.922,
      0.99,
      0.439,
      1.52,
      0.137,
      0xffefab,
      0,
      0,
      0,
      old ? 0.6 : 0.82
    );
    wall(g, d * 11.315, 0, 0, 11.66, 1.34, old);
    for (let i = 0; i < 26; i++) {
      const xi = d * (5.771 + i * 0.439);
      g.box(xi, 2.101, 0, 0.071, 1.369, 0.08, steel).box(xi, 2.797, 0, 0.13, 0.137, 0.139, 0xfbb247, 0, 0, 0.787);
    }
    g.box(d * 11.315, 2.493, 0, 11.676, 0.09, 0.116, steel);
    if (!old) {
      const bar = g.node(d * 4.111, 0, 0).rot(0, -d * 1.17);
      for (let i = 0; i < 11; i++) bar.box(-d * i * 0.352, 1.476, 0, 0.077, 2.829, 0.081, 0x327884);
      for (const h of [0.307, 1.099, 2.64]) bar.box(-d * 1.819, h, 0, 3.74, 0.137, 0.119, teal);
    }
  }
  g.box(0, 5.071, 0, 9.251, 1.363, 0.997, old ? 0x643946 : 0xb34132)
    .box(0, 5.88, 0, 9.79, 0.278, 1.682, old ? 0x744e49 : 0xe96336)
    .box(0, 5.673, 0.516, 8.417, 0.086, 0.174, trim)
    .box(0, 4.491, 0.516, 8.451, 0.074, 0.18, trim);
  words(g, '明天小学', 0, 5.083, 0.597, 0.834, {
    spacing: 1.466,
    flat: true,
    res: 17,
    rim: 0x7a3427,
    face: ivory,
    bottom: 0xffc972,
    lit: old ? 0.34 : 0.64,
  });
  for (const d of [-1, 1]) star(g, d * 3.343, 5.115, 0.619, 0.496, 0xffcb43, 0.76);
  const time = clock(g, 0, 6.789, 0, 1.159);
  g.clock = time;
  return g;
}
export function building(n, x, y, z, scale = 1, ruin = false, yaw = 0) {
  const b = n.node(x, y, z, scale).rot(0, yaw),
    paint = ruin ? 0x9a5b53 : 0xcb5a42,
    trim = ruin ? 0xa78170 : 0xffdbab;
  const seed = rng(333);
  for (let f = 0; f < 3; f++) {
    const k = ruin ? [7, 4, 2][f] : 7;
    for (let i = 0; i < k; i++) {
      const X = (i - 3) * 3.507,
        Y = f * 3.224;
      b.box(X, Y + 1.62, -1.674, 3.499, 3.207, 3.359, tint(paint, seed(0.94, 1.05)))
        .box(X, Y + 0.17, 0.052, 3.519, 0.296, 0.311, trim)
        .box(X, Y + 2.837, 0.157, 3.247, 0.145, 0.442, trim)
        .box(X, Y + 1.76, 0.057, 2.75, 1.909, 0.101, 0x603742)
        .box(
          X,
          Y + 1.762,
          0.128,
          2.593,
          1.755,
          0.113,
          ruin ? 0x28304b : (i + f) % 4 === 0 ? 0xffc276 : 0x417396,
          0,
          0,
          0,
          ruin ? 0.09 : 0.3
        )
        .box(X, Y + 0.79, 0.167, 2.98, 0.18, 0.404, trim)
        .box(X, Y + 2.137, 0.198, 2.748, 0.061, 0.07, trim);
      for (let s of [-1, 1]) {
        b.box(X + s * 0.451, Y + 1.752, 0.19, 0.07, 1.764, 0.088, trim);
        b.box(X + 1.505 * s, Y + 1.766, 0.101, 0.157, 2.85, 0.342, tint(paint, 0.862));
      }
      if (!ruin) {
        b.box(X + 0.24, Y + 2.454, 0.19, 1.724, 0.171, 0.062, 0x8ab5c9).box(
          X - 0.96,
          Y + 1.547,
          0.191,
          0.356,
          1.048,
          0.057,
          i % 3 === 0 ? 0xffe8ae : 0xaedddd
        );
      }
    }
    b.box((k - 7) * 1.754, Ytop(f), -1.455, 3.57 * k, 0.296, 4.112, trim);
    if (ruin)
      for (let i = 0; i < 5; i++) {
        const X = (k - 3.5) * 3.507 + seed(-0.83, 0.32),
          Y = Ytop(f);
        b.box(X, Y + 0.382, -seed(0, 2), 0.121, seed(1.11, 2.158), 0.106, 0x3c3540, 0, 0, seed(-0.33, 0.42));
      }
  }
  if (!ruin) {
    b.box(0, 10.041, -1.658, 25.155, 0.474, 4.53, 0x863d35);
    for (let i = -2; i <= 2; i++)
      b.box(0, 10.69 - abs(i) * 0.239, -1.64 + i * 0.887, 24.882, 0.338, 0.912, 0xeb6940);
    b.box(-8.87, 11.969, -1.65, 0.083, 4.571, 0.091, ivory).box(
      -7.673,
      13.389,
      -1.636,
      2.343,
      1.21,
      0.124,
      0xfb5943
    );
    star(b, -8.223, 13.534, -1.55, 0.406, gold);
  }
  return b;
}
function Ytop(f) {
  return (f + 1) * 3.224;
}
export function hoop(n, x = 0, y = 0, z = 0, old = false) {
  const g = n.node(x, y, z),
    c = old ? 0x954e42 : 0x259183;
  g.box(0, 2.771, -1.395, 0.233, 5.59, 0.263, c)
    .box(0, 0.389, -1.375, 1.226, 0.767, 1.693, c)
    .box(0, 5.143, -0.731, 0.23, 0.244, 1.758, c)
    .box(0, 5.388, 0, 3.321, 2.117, 0.21, old ? 0xbda58e : 0xffefcd)
    .box(0, 5.294, 0.132, 1.327, 0.965, 0.053, c)
    .box(0, 5.273, 0.164, 1.168, 0.828, 0.047, old ? 0x977f76 : ivory);
  const rim = g.node(0, 4.741, 0.797).rot(-PI / 2, 0, 0);
  for (const d of [-1, 1])
    g.box(1.637 * d, 5.383, 0.115, 0.094, 2.134, 0.078, c).box(0, 5.388 + 1.042 * d, 0.115, 3.341, 0.082, 0.082, c);
  for (let i = 0; i < 24; i++) {
    const a = (TAU * i) / 24;
    rim.box(0.601 * cos(a), 0.601 * sin(a), 0, 0.078, 0.168, 0.091, old ? 0xb3412b : 0xe3442c, 0, 0, a);
  }
  const net = g.node(0, 4.715, 0.797);
  for (let i = 0; i < 12; i++) {
    if (old && i === 7) continue;
    const a = (i * TAU) / 12;
    for (let k = 0; k < 3; k++) {
      if (old && ((k === 2 && i % 4 === 0) || (k === 1 && i === 9))) continue;
      for (const d of [-1, 1]) {
        const b = a + ((k % 2) * PI) / 12,
          c = b + (d * PI) / 12,
          r = 0.569 - k * 0.062;
        net.line(
          r * cos(b),
          -k * 0.264,
          r * sin(b),
          (r - 0.06) * cos(c),
          -(k + 1) * 0.264,
          (r - 0.06) * sin(c),
          0.027,
          0xf8d7a8
        );
      }
    }
  }
  g.net = net;
  return g;
}
