import { canvas, tint, blend, range, clip, rng, sin, min, max, PI, pop, smooth, out } from './world.js';
export const font = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
export const mono = '"Menlo","Consolas",monospace';
export const colors = [0xef4756, 0xf6ae26, 0x13b07d, 0x277fc9, 0x9a50cf, 0xe9428b];
const memo = new Map();
export function mask(ch, res = 21) {
  const key = ch + res;
  if (memo.has(key)) return memo.get(key);
  const s = 128,
    ctx = canvas(s, s);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'white';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '900 112px ' + font;
  let m = ctx.measureText(ch);
  ctx.fillText(
    ch,
    64 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
    64 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
  );
  let src = ctx.getImageData(0, 0, s, s).data;
  let left = 128,
    right = 0,
    top = 128,
    bot = 0;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++)
      if (src[(x + y * s) * 4 + 3] > 96) {
        left = min(left, x);
        right = max(right, x);
        top = min(top, y);
        bot = max(bot, y);
      }
  const size = max(right - left + 1, bot - top + 1, 2),
    d = size / res;
  let result = range(res, (j) =>
    range(res, (i) => {
      let coverage = 0;
      for (let k = 0; k < 6; k++)
        for (let l = 0; l < 6; l++) {
          const x = Math.floor((right + left + 1) / 2 + (i + (k + 0.5) / 6 - res / 2) * d);
          const y = Math.floor((bot + top + 1) / 2 + (j + (l + 0.5) / 6 - res / 2) * d);
          if (x >= 0 && y >= 0 && x < s && y < s) coverage += src[(x + y * s) * 4 + 3] / 255;
        }
      return coverage > 12.95 ? 1 : 0;
    })
  );
  memo.set(key, result);
  return result;
}
export function glyph(n, ch, x, y, z, height, opt = {}) {
  const {
    res = 21,
    face = 0xfff8ce,
    bottom = 0xffd464,
    rim = 0x502f40,
    depth = 0.16,
    lit = 0.47,
    stroke = true,
    flat = false,
    led = false,
  } = opt;
  const a = mask(ch, res),
    w = height / res,
    off = (res - 1) * 0.5;
  const on = (i, j) => !!a[j]?.[i],
    R = rng(ch.codePointAt(0));
  const border = (i, j) => on(i, j) || on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1);
  for (let j = -1; j <= res; j++) {
    const c = blend(face, bottom, smooth(0, res, j));
    let k = -1;
    while (k <= res) {
      if (!stroke || !border(k, j)) {
        k++;
        continue;
      }
      let i = k++;
      while (k <= res && border(k, j)) k++;
      n.box(
        x + ((k + i - 1) / 2 - off) * w,
        y + (off - j) * w,
        z - height * depth * 0.5,
        (k - i) * w + 0.002,
        w + 0.001,
        depth * height,
        rim,
        0,
        0,
        0,
        0.13
      );
    }
    for (let i = 0; i < res; i++) {
      if (!on(i, j)) continue;
      let start = i;
      if (flat) while (i + 1 < res && on(i + 1, j)) i++;
      let h = w * (led ? 0.825 : 1.003);
      n.box(
        x + ((start + i) / 2 - off) * w,
        y + (off - j) * w,
        z + w * (led ? 0.23 : 0.36),
        h * (i - start + 1),
        h,
        w * (led ? 0.46 : 0.725 + R(0, 0.125)),
        tint(c, flat ? 1 : R(0.956, 1.048)),
        0,
        0,
        0,
        lit
      );
    }
  }
}
export function sign(n, ch, x, y, z, h, idx, opt = {}) {
  const { panel = colors[idx % colors.length], trim = 0xffc253, side = 0x542d46, bulbs = true } = opt;
  n.box(x, y, z - h * 0.11, h * 1.09, h * 1.09, h * 0.219, side)
    .box(x, y, z - h * 0.045, h * 1.057, h * 1.057, h * 0.136, trim, 0, 0, 0, 0.31)
    .box(x, y, z, h * 0.928, h * 0.928, h * 0.089, panel, 0, 0, 0, 0.28);
  for (const s of [-1, 1]) {
    n.box(x, y + 0.476 * h * s, z + 0.024 * h, h * 0.93, 0.027 * h, 0.035 * h, side).box(
      x + 0.476 * h * s,
      y,
      z + 0.024 * h,
      0.027 * h,
      h * 0.93,
      0.035 * h,
      side
    );
    if (bulbs)
      for (let i = 0; i < 11; i++) {
        const a = (i - 5) * h * 0.098;
        n.box(x + a, y + 0.5 * h * s, z + 0.053 * h, h * 0.036, h * 0.036, h * 0.039, 0xfff6b2, 0, 0, 0, 1.21).box(
          x + 0.5 * h * s,
          y + a,
          z + 0.053 * h,
          h * 0.036,
          h * 0.036,
          h * 0.039,
          0xfffcda,
          0,
          0,
          0,
          1.21
        );
      }
  }
  glyph(n, ch, x, y, z + 0.067 * h, h * (opt.factor || 0.768), { stroke: false, bottom: 0xffefb8, ...opt });
}
export function words(n, text, x, y, z, h, opts = {}) {
  const g = n.node(x, y, z),
    list = Array.from(text),
    stride = h * (opts.spacing || (opts.sign ? 1.148 : 1.135));
  g.letters = list.map((ch, i) => {
    let at = stride * (i - (list.length - 1) * 0.5);
    const letter = g.node(at, 0, 0);
    letter.origin = at;
    if (ch !== ' ') {
      const opt = { ...opts, ...opts.custom?.(i, ch) };
      if (opts.sign) sign(letter, ch, 0, 0, 0, h, i, opt);
      else glyph(letter, ch, 0, 0, 0, h, opt);
    }
    return letter;
  });
  if (opts.start != null) n.world.tick((t) => reveal(g, t, opts.start, opts.beat, opts.motion, h));
  return g;
}
export function reveal(g, t, start = 0, beat = 0.18, mode = 'rise', h = 2) {
  for (let i = 0; i < g.letters.length; i++) {
    const l = g.letters[i],
      sec = t - (Array.isArray(start) ? start[i] : start + i * beat);
    const a = clip(sec / 0.355),
      s = pop(a),
      dir = i % 2 === 0 ? 1 : -1;
    l.visible = sec >= 0;
    if (mode === 'flip') l.rotation.x = -PI * 0.6 * (1 - s);
    if (mode === 'turn') l.rotation.y = dir * PI * 0.66 * (1 - s);
    if (mode === 'jump') l.position.y = (1 - out(a)) * h * 3 + sin(PI * a) * 0.19 * h;
    if (mode === 'rise') l.position.y = h * (s - 1) * 0.85;
    if (mode === 'fly') l.position.z = (1 - out(a)) * h * 4;
    if (mode === 'tilt') l.rotation.z = dir * (1 - s) * 0.58;
    l.size(max(0.001, mode === 'flip' ? 1 : s));
  }
}
// Motion graphics for screens with more text than a physical block sign can hold.
export function label(n, text, x, y, z, w, h, bg = '#202748', fg = '#fff2c9', style = {}) {
  const ctx = canvas(1024, Math.max(56, Math.round((1024 * h) / w))),
    H = ctx.canvas.height;
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, H);
  }
  if (style.border) {
    ctx.strokeStyle = style.border;
    ctx.lineWidth = H * 0.065;
    ctx.strokeRect(10, 10, 1004, H - 20);
  }
  ctx.fillStyle = fg;
  ctx.font = (style.weight || 800) + ' ' + Math.floor(H * 0.79) + 'px ' + (style.family || font);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, H * 0.537, 968);
  return n.panel(ctx.canvas, x, y, z, w, h, !bg);
}
export function dots(n, text, x, y, z, h, opts = {}) {
  const { res = 19, on = 0xffeca8, off = 0x223567, dark = 0x1d244a, gap = 3 } = opts;
  const size = h / res,
    w = (text.length * (res + gap) + 2) * size;
  n.box(x, y, z - 0.213, w, h + size * 4, 0.407, dark);
  const rows = Array.from(text, (a) => mask(a, res));
  for (let i = 0; i < text.length * (res + gap); i++)
    for (let j = 0; j < res + 2; j++) {
      const q = Math.floor(i / (res + gap)),
        b = (i % (res + gap)) - 1;
      const val = rows[q][j - 1]?.[b];
      n.box(
        x - w / 2 + size * (i + 1.5),
        y + h / 2 - size * (j - 0.5),
        z,
        size * 0.875,
        size * 0.88,
        size * 0.275,
        val ? on : off,
        0,
        0,
        0,
        val ? 1.08 : 0.46
      );
    }
  return w;
}
