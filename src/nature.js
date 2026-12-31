import {
  mod,
  TAU,
  PI,
  sin,
  cos,
  floor,
  abs,
  sqrt,
  max,
  range,
  pick,
  tint,
  paint,
  instance,
  xform,
  smooth,
} from './world.js';

import { colors } from './type.js';
export const wood = 0x8c4532,
  bark = 0x653038,
  plank = 0xdb8a4c,
  ivory = 0xffefc7,
  pine = 0x1c8461,
  grass = 0x88ce38;
export const peaches = [0xf884aa, 0xffafc6, 0xffc7d1, 0xf77f9b, 0xffebe0];
export const green = [0x61af29, 0x8ace3c, 0x98db39, 0x559c35, 0xb9e440];
export const fall = [0xe75624, 0xff982d, 0xe94d1b, 0xffc83f, 0xff7023];
export const lavender = [0x9961db, 0xb487f7, 0x7777d8, 0x8658cb, 0xffc5ee];
export const snowy = [0xc9e6fa, 0xabc9e4, 0xeef8ff, 0xe3f1ff, 0xffffff];
export const petals = [0xff6491, 0xffb6bc, 0xffe2d2, 0xeb4f85, 0xffc9dc];
export const florals = [0xffbf1d, 0xfff8e8, 0xf34054, 0xff7ac6, 0x9d78ff, 0x3cafea];
export function tree(n, x, y, z, s = 1, pal = peaches, detail = 1) {
  const r = n.world.rand,
    D = detail;
  const trunk = (a, b, c, w, h, d, col) => n.box(x + a * s, y + b * s, z + c * s, w * s, h * s, d * s, col);
  trunk(0, 1.38, 0, 0.48, 2.76, 0.54, wood);
  trunk(-0.12, 0.34, -0.08, 0.711, 0.68, 0.684, bark);
  for (let j = 0; j < 5; j++) {
    let a = j * 2.4,
      l = 0.6 + r(0, 0.45),
      u = cos(a) * l,
      v = sin(a) * l;
    n.line(x, y + 1.58 * s, z, x + u * s, y + 2.92 * s, z + v * s, 0.216 * s, bark);
    trunk(u, 2.77, v, 0.276, 0.635, 0.296, wood);
  }
  for (let k = 0; k < 7; k++) {
    const a = (k * TAU) / 6,
      o = k === 6 ? 0 : r(0.86, 1.17),
      cx = o * cos(a),
      cz = o * sin(a),
      cy = k === 6 ? 4.02 : r(2.93, 3.64);
    const co = pick(pal, r);
    trunk(cx, cy, cz, 1.486, 1.136, 1.415, co);
    trunk(cx + 0.05, cy + 0.564, cz, 1.056, 0.531, 1.07, tint(co, 1.09));
    trunk(cx, cy - 0.558, cz, 1.143, 0.333, 1.01, tint(co, 0.88));
    for (let j = 0; j < D * 16; j++) {
      let t = r(0, TAU),
        h = r(-0.805, 0.77),
        w = 0.92 * sqrt(1 - h * h);
      const l = r(0.227, 0.617);
      trunk(cx + cos(t) * w, cy + h, cz + sin(t) * w, l, l * r(0.64, 1.13), l, pick(pal, r));
      if (j % 6 === 0) trunk(cx + cos(t) * w, cy - 0.82, cz + sin(t) * w, 0.121, r(0.2, 0.73), 0.114, pal[0]);
    }
  }
}
export function fir(n, x, y, z, s, snow = false) {
  n.box(x, y + 0.6 * s, z, 0.29 * s, 1.2 * s, 0.27 * s, wood);
  for (let i = 0; i < 4; i++) {
    const a = (1.956 - i * 0.42) * s,
      h = y + s * (1.014 + i * 0.589);
    n.box(x, h, z, a, 0.735 * s, a, tint(pine, 0.89 + i * 0.066));
    if (snow) n.box(x, h + 0.306 * s, z, a + 0.048 * s, 0.206 * s, a + 0.048 * s, 0xe9f6ff);
  }
}
export function bush(n, x, y, z, s, pal = green, detail = 12) {
  let r = n.world.rand;
  n.box(x, y + s * 0.26, z, s * 1.18, s * 0.66, s, pal[0]);
  for (let j = 0; j < detail; j++) {
    const a = r(0, TAU),
      l = r(0.14, 0.835),
      h = s * r(0.245, 0.573);
    n.box(x + cos(a) * s * l, y + s * (1 - l * 0.7) * r(0.5, 1.15), z + sin(a) * s * l, h, h, h, pick(pal, r));
  }
}
export function flowers(n, x, y, z, w, d, count = 80, s = 1, pal = florals) {
  let r = n.world.rand;
  for (let j = 0; j < count; j++) {
    let u = x + r(-0.5, 0.5) * w,
      v = z + r(-0.5, 0.5) * d,
      h = s * r(0.123, 0.54),
      c = pick(pal, r);
    n.box(u, y + h / 2, v, 0.044 * s, h, 0.042 * s, pick(green, r));
    if (j % 4 !== 0) n.box(u + 0.059 * s, y + h * 0.524, v, 0.163 * s, 0.061 * s, 0.084 * s, 0x5faf2c, 0, 0, 0.56);
    if (j % 3 !== 1) {
      n.box(u, y + h, v, 0.177 * s, 0.149 * s, 0.155 * s, c);
      if (j % 3 === 0)
        n.box(u, y + h, v + 0.045 * s, 0.086 * s, 0.222 * s, 0.106 * s, c).box(
          u,
          y + h,
          v + 0.096 * s,
          0.069 * s,
          0.071 * s,
          0.05 * s,
          0xffd62b,
          0,
          0,
          0,
          0.41
        );
    }
  }
}
export function meadow(n, w = 26, d = 19, y = 0, z = -4, c = grass) {
  n.box(0, y - 0.52, z, w, 1, d, c);
  const r = n.world.rand;
  for (let i = 0; i < 370; i++) {
    const h = r(0.025, 0.117);
    n.box(
      r(-w / 2, w / 2),
      y - 0.051 + r(-0.012, 0.007),
      z + r(-d / 2, d / 2),
      r(0.21, 1.52),
      h,
      r(0.29, 1.24),
      tint(c, r(0.81, 1.16))
    );
  }
}
export function isle(n, x, y, z, rx, rz, pal = grass, depth = 3, steps = 20) {
  const r = n.world.rand,
    s = rx / steps;
  for (let j = -steps; j <= steps; j++) {
    let h = rz * sqrt(max(0.028, 1 - (j / (steps + 0.5)) ** 2)),
      u = x + j * s;
    let v = h * r(0.963, 1.036),
      s1 = s * 1.003;
    n.box(u, y - 0.24, z, s1, 0.48, v * 2, tint(pal, r(0.91, 1.035)));
    n.box(u, y - 0.58, z, s1, 0.245, v * 1.975, 0xa4c633);
    for (let i = 0; i < 4; i++) {
      const dy = (0.26 + r(-0.025, 0.023)) * depth;
      let len = (0.97 - i * 0.144) * v;
      n.box(
        u,
        y - 0.63 - i * depth * 0.212 - dy * 0.5,
        z,
        s1,
        dy,
        len * 2,
        tint([0xbb773b, 0x96502d, 0x7a5a51, 0x59485a][i], r(0.83, 1.14))
      );
    }
    for (let i = 0; i < 3; i++) {
      const h1 = r(0.16, 1.76);
      n.box(u + r(-0.25, 0.25) * s, y - 0.57 - h1 / 2, z + v * 0.948, r(0.07, 0.21), h1, 0.164, pick(green, r));
    }
  }
}
export function distant(n, style = 'day', offset = -25, high = 1) {
  let r = n.world.rand,
    snow = style === 'snow',
    sunset = style === 'rose',
    night = style === 'night';
  for (let j = 0; j < 3; j++) {
    let z = offset - (2 - j) * 14,
      sz = 2.2 - j * 0.48;
    for (let i = -46; i <= 46; i++) {
      let x = sz * i,
        h =
          high *
          ((2 - j) * 2.85 + 1.49 + sin(i * 0.42 + j * 3) * 2.1 + sin(i * 0.21) * 1.8 + r(-1, 1) + abs(i) * 0.05);
      let color = snow
        ? [0x6081a4, 0x81add3, 0xaccfe2]
        : night
          ? [0x2f336b, 0x34386c, 0x233a5b]
          : sunset
            ? [0x755890, 0x946591, 0x756d7d]
            : [0x5d91ae, 0x468b85, 0x71ae53];
      let u = z + r(-2, 2);
      n.box(x, h / 2 - 8, u, sz * 1.015, h + 16, 6, tint(color[j], r(0.85, 1.12)));
      n.box(x, h - 0.15, u, sz * 1.016, 0.55, 6.035, snow || (j === 0 && h > 12) ? 0xf3f7ff : tint(color[j], 1.18));
      if (j === 2) {
        for (let k = 1; k <= 5; k++) {
          const tier = h - k * 1.36 + r(-0.25, 0.25);
          const zz = u + 2.65 + k * 1.082,
            cc = snow ? 0xeaf8ff : tint(color[j], r(0.91, 1.27));
          n.box(x, tier * 0.5 - 6, zz, sz * 1.019, tier + 12, 1.922, cc);
          if (r() < 0.392) fir(n, x, tier, zz, r(0.252, 0.789), snow);
          else if (!snow && k % 2) bush(n, x, tier, zz, r(0.579, 1.21), green, 2);
        }
      }
    }
  }
}
export function clouds(n, count = 24, z = -34, s = 1) {
  let r = n.world.rand;
  for (let j = 0; j < count; j++) {
    const x = r(-55, 55),
      y = r(5, 24),
      zz = z + r(-12, 6),
      size = r(0.8, 1.66) * s;
    for (let i = 0; i < 8; i++) {
      const h = r(0.63, 2.38) * size;
      n.box(
        x + r(-3, 3) * size,
        y + h / 2,
        zz + r(-0.74, 0.74),
        r(1.26, 4.81) * size,
        h,
        2.54 * size,
        i % 2 === 1 ? 0xfffcf6 : 0xfff5ee,
        0,
        0,
        0,
        0.74
      );
    }
  }
}
export function balloon(n, x, y, z, s = 1, c = 0xf15043) {
  const g = n.node(x, y, z, s);
  const widths = [0.655, 1.056, 1.621, 1.945, 2.13, 2.13, 1.96, 1.561, 0.92];
  for (let j = 0; j < widths.length; j++) {
    let a = widths[j],
      h = 1.02 + j * 0.271,
      col = j % 3 === 1 ? ivory : c;
    for (let i = 0; i < 2; i++) g.box(0, h, 0, i ? a * 0.65 : a, 0.277, i ? a : a * 0.65, col);
    g.box(0, h, 0, 0.871 * a, 0.276, 0.87 * a, col);
  }
  g.box(0, 0.086, 0, 0.566, 0.487, 0.552, wood)
    .box(0, 0.27, 0, 0.611, 0.11, 0.61, plank)
    .box(0, 0.847, 0, 0.54, 0.172, 0.54, 0xffad28, 0, 0, 0, 0.6);
  for (const i of [-1, 1]) for (const j of [-1, 1]) g.box(i * 0.234, 0.599, j * 0.23, 0.037, 0.621, 0.038, bark);
  n.world.tick((t, p, global) => {
    g.position.y = y + 0.226 * sin(global * 1.69 + x);
    g.rotation.z = sin(global + x) * 0.049;
  });
  return g;
}
export function falls(n, x, y, z, w = 2, h = 7) {
  const g = n.node(x, y, z);
  for (let i = 0; i < 12; i++) {
    g.box(
      ((i - 5.5) * w) / 12,
      -h / 2,
      0,
      w * 0.088,
      h,
      0.345,
      [0xc6faff, 0x6ce0f5, 0x29abdc, 0x9deef4][i % 4],
      0,
      0,
      0,
      0.43
    );
  }
  let r = n.world.rand;
  const arr = range(48, () => [r(-w / 2, w / 2), r(0, h), r(0.084, 0.66), r(0.178, 0.353)]);
  const m = instance(g, 48, true);
  arr.forEach((_, i) => paint(m, i, i % 2 ? 0xc8edfb : 0xfffdf5, 0.58));
  n.world.tick((t, p, global) => {
    const clock = n.world.exploring ? global : t;
    arr.forEach(([u, a, b, d], i) => xform(m, i, u, -mod(a + clock * 4, h), d, 0.072, b, 0.1));
    m.instanceMatrix.needsUpdate = true;
  });
}
export function fence(n, x, y, z, l, s = 1, angle = 0, col = wood) {
  const g = n.node(x, y, z, s).rot(0, angle);
  for (let i = 0; i <= l; i++) {
    g.box(i * 1.3, 0.51, 0, 0.16, 1.081, 0.178, col).box(i * 1.3, 1.02, 0, 0.194, 0.13, 0.208, plank);
  }
  for (let k = 0; k < 2; k++)
    g.box(l * 1.3 * 0.5, 0.331 + k * 0.453, 0.071, l * 1.3, 0.123, 0.109, tint(col, 1.24));
}
export function windmill(n, x, y, z, s = 1) {
  const g = n.node(x, y, z, s);
  for (let j = 0; j < 5; j++) {
    const a = 2.43 - 0.212 * j;
    g.box(0, j * 0.83 + 0.415, 0, a, 0.853, a, ivory).box(
      0,
      j * 0.83 + 0.035,
      0,
      a + 0.044,
      0.08,
      a + 0.053,
      plank
    );
    if (j === 0 || j === 2) g.box(0, j * 0.83 + 0.399, a / 2, 0.51, 0.741, 0.08, bark);
  }
  for (let j = 0; j < 5; j++) g.box(0, 4.23 + j * 0.243, 0, 2.25 - 0.38 * j, 0.264, 2.25 - 0.38 * j, 0xdc4232);
  const blades = g.node(0, 3.42, 1.29);
  for (let j = 0; j < 4; j++) {
    let a = blades.node().rot(0, 0, j * PI * 0.5);
    a.box(0, 1.427, 0, 0.135, 2.898, 0.154, bark).box(0.323, 1.84, 0, 0.621, 1.934, 0.081, 0xfff6cf);
    for (let k = 0; k <= 5; k++) a.box(0.331, 0.853 + k * 0.389, 0.025, 0.658, 0.044, 0.111, plank);
  }
  blades.box(0, 0, 0.151, 0.416, 0.421, 0.39, 0xe4512e);
  n.world.tick((t, p, g) => {
    blades.rotation.z = -g * 0.791;
  });
}
export function confetti(n, kind = 'petals', count = 165, area = [23, 12, 17], origin = [0, 4, -1], palette) {
  const r = n.world.rand,
    [w, h, d] = area,
    [cx, cy, cz] = origin;
  const m = instance(n, count, true),
    rain = kind === 'rain',
    snow = kind === 'snow',
    dust = kind === 'light',
    fire = kind === 'fire';
  let arr = range(count, (i) => {
    const pal =
      palette ||
      (rain
        ? [0xbbe3fc, 0x99bde4]
        : snow
          ? snowy
          : dust
            ? [0xfffbab, 0xffb949, 0xffffff]
            : fire
              ? [0xff9200, 0xff2108, 0xffcc2f]
              : kind === 'party'
                ? colors
                : petals);
    paint(m, i, pick(pal, r), dust || fire ? 1.28 : rain ? 0.51 : 0.37);
    return [r(-0.5, 0.5) * w, r(0, h), r(-0.5, 0.5) * d, r(0.033, 0.122), r(0.62, 1.51), r(0, TAU)];
  });
  n.world.tick((t, p, g) => {
    for (let i = 0; i < count; i++) {
      let [x, y, z, s, a, u] = arr[i];
      const k = g * a + u;
      let X = cx + x + (!rain ? sin(k * 1.8) * 0.68 : 0.13 * sin(g * 5));
      const Y = cy + h * 0.5 - mod(y + g * a * (fire ? -4 : dust ? -0.58 : rain ? 15 : snow ? 1.41 : 2.384), h);
      if (rain) xform(m, i, X, Y, z + cz, 0.015, 0.39 * s * 14, 0.014, 0, 0, -0.06);
      else if (dust || snow) {
        let b = dust ? s * (0.47 + 0.33 * sin(k * 6)) : s * 0.668;
        xform(m, i, X, Y, z + cz, b, b, b, 0, k, k);
      } else xform(m, i, X, Y, z + cz, s, s * 1.35, s * 0.31, k * 2.3, k * 2, k * 2.1);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return m;
}
export function fireworks(n, x, y, z, start = 0, size = 2.3, color = 0xffcf36, loop = 0, count = 144) {
  const r = n.world.rand,
    g = n.node(x, y, z),
    mesh = instance(g, count, true);
  const arr = range(count, (i) => {
    const a = (TAU * floor(i / 4)) / (count / 4),
      b = r(-1, 1),
      v = (1 - (i % 4) * 0.06) * r(0.89, 1.16);
    paint(mesh, i, i % 5 === 0 ? 0xfff7c4 : color, 1.55);
    return [cos(a) * v, sin(a) * v, b, (i % 4) * 0.021, r(0.77, 1.26)];
  });
  n.world.tick((t, p, global) => {
    let f = n.world.exploring ? mod(global - start, loop || 6.2) : loop ? mod(t - start, loop) : t - start;
    g.visible = f >= 0 && f < 1.56;
    if (!g.visible) return;
    arr.forEach(([a, b, c, d, e], i) => {
      const age = max(0, f - d),
        l = size * (1 - Math.exp(-age * 3.9)),
        u = size * 0.041 * e * (1 - smooth(0.42, 1.31 * e, age)) * (1 - 0.31 * sin(e * age * 37));
      xform(mesh, i, a * l, b * l - 0.718 * age * age, c * l * 0.54, u, u * 1.07, u, age, age, age);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
}
export function ribbon(n, points, c = 0xff351e, w = 0.075, em = 0.38) {
  for (let i = 1; i < points.length; i++) n.line(...points[i - 1], ...points[i], w, c, em);
}
