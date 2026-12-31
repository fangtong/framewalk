import { lettering } from './spring-score.js';
import {
  PI,
  TAU,
  sin,
  cos,
  mod,
  abs,
  max,
  clip,
  smooth,
  pop,
  out,
  range,
  pick,
  instance,
  paint,
  xform,
  canvas,
  floor,
  round,
} from './world.js';
import { colors, label, glyph, words, mono, font } from './type.js';
import { heart, duo, mini } from './cast.js';
import {
  distant,
  clouds,
  tree,
  green,
  peaches,
  fall,
  grass,
  wood,
  plank,
  ivory,
  balloon,
  confetti,
  isle,
  falls,
  flowers,
  ribbon,
  fireworks,
} from './nature.js';
import { bridge, house } from './town.js';
import { room } from './workshop.js';
import { burst } from './harbor.js';

function paper(n, x, y, z, s) {
  const g = n.node(x, y, z, s);
  for (let i = 0; i < 29; i++) {
    const l = 0.14 + (29 - i) * 0.216,
      d = i * 0.213 - 2.982;
    for (let side of [-1, 1])
      g.box(side * l * 0.25, 0.126 + l * 0.024, d, l * 0.503, 0.084, 0.221, 0xfffcf5, 0, 0, side * 0.098, 0.314);
    g.box(0, -l * 0.068, d, 0.106, l * 0.154, 0.221, 0xc7d8ef);
    if (i % 3 === 0 && i < 21)
      g.box(-l * 0.26, 0.186 + l * 0.026, d, l * 0.327, 0.021, 0.134, 0x6e8db6, 0, 0, -0.098);
  }
  return g;
}
export function kites(w) {
  w.theme('rose');
  w.haze = [24, 82];
  w.sea(-4, 0x506da4);
  w.fx.bloom = 0.356;
  const r = w.rand;
  distant(w, 'rose', -47, 1.51);
  clouds(w, 19, -37);
  for (let i of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      let x = (10 + r(-1.71, 2.412)) * i,
        z = -37.241 + j * 6.181,
        y = r(-2.296, 0.213);
      isle(w, x, y, z, 4.193, 4.82, grass, 7.61, 7);
      if (j % 3 === 0) falls(w, x, y, z + 4.48, 1.489, 5.641);
      if (j % 3 === 1) house(w, x, y, z, 1.071, colors[j % 6], 2, true);
      else tree(w, x, y, z, r(1.241, 2.147), j % 2 ? fall : green, 0.211);
      if (j % 2) balloon(w, x * 1.511, 8.316 + j * 0.43, z, 1.036, colors[j % 6]);
    }
  }
  bridge(w, 0, -0.026, -7.371, 14, 1.077);
  bridge(w, 0, 0.16, -19.71, 13.35, 1.189);
  for (let s of [-1, 1])
    for (let j = 0; j < 20; j++) {
      let z = j * 2.187 - 35;
      w.box(s * 1.37, -1.253, z, 0.184, 4.283, 0.186, wood).box(s * 1.36, 1.051, z, 0.208, 0.241, 2.259, 0xff4439);
      w.box(0, 0.852, z, 3.274, 0.245, 2.219, plank);
    }
  const plane = paper(w, 0, 0, 0, 0.933);
  const a = duo(plane, 0, 0.206, -0.458, 0.609, 2.497, true);
  a.set({ happy: true, air: 0.41 });
  a.g.wave = 0.93;
  const kite = Array.from('不用向我解释').map((ch, i) => {
    const g = w.node();
    let color = colors[(i + 3) % 6];
    for (let j = 0; j < 18; j++) g.box(0, 1.749 - j * 0.181, 0, (j + 1) * 0.198, 0.187, 0.13, color, 0, 0, 0, 0.24);
    glyph(g, ch, 0, -0.377, 0.092, 1.649, { stroke: false, lit: 0.967 });
    ribbon(
      g,
      range(28, (k) => [0.218 * sin(k * 0.387), -1.311 - k * 0.338, 0.586 * k]),
      ivory,
      0.036,
      0.783
    );
    return g;
  });
  const riseAt = lettering(22, 27, 0);
  const small = range(63, (i) => paper(w, r(-15, 15), r(2, 14), r(-31, 16), r(0.032, 0.123)));
  confetti(w, 'light', 168, [22, 15, 47], [0, 6, -9]);
  w.tick((t, p) => {
    const z = -19.08 + p * 24.834,
      drift = sin(p * TAU),
      e = out(t / 0.831),
      tilt = smooth(0.03, 0.758, p);
    plane
      .at(1.487 + drift * 2.617, 4.472 + 1.13 * cos(p * TAU), z)
      .rot(-0.041 + 0.158 * sin(t * 3.5), 0.312 * cos(t * 2.327), -0.249 * sin(t * 3.297));
    kite.forEach((g, i) => {
      const rise = smooth(riseAt[i] + 0.45, riseAt[i] + 1.52, t);
      g.at(
        (i - 2.5) * 3.131 + 1.64 * drift,
        7.913 + 1.237 * sin(3 * t + i) + rise * 9.481,
        z + 2.531 - 6.426 * e
      ).rot(-0.297, 0.215 * sin(t * 3 + i), 0.243 * sin(t * 2 + i));
    });
    small.forEach((g, i) => {
      g.rotation.z = 0.526 * sin(i + t * 3.739);
      g.rotation.y = cos(i) * 1.031;
    });
    w.cam(
      -7.824 * (1 - tilt) + 0.962 * sin(t * 2.61),
      8.439 + 3.719 * sin(PI * p),
      z + 15.936 - 4.138 * (1 - e),
      -5.042 + 5.921 * e + drift * 1.315,
      7.514 - 2.326 * tilt,
      z - 0.173,
      38.462,
      0.147 * cos(PI * p * 3)
    );
    w.fx.streak = 1 - e + 0.273 + 0.64 * smooth(0.91, 1, p);
  });
}
export function present(w) {
  w.theme('rose');
  w.haze = [19, 81];
  w.fx.bloom = 0.42;
  w.sea(-1.37, 0x4e76b6);
  const r = w.rand;
  distant(w, 'rose', -29);
  clouds(w, 18, -33);
  balloon(w, -7.924, 6, -16, 1.254);
  balloon(w, 8.41, 5.29, -10, 0.94, 0xff993e);
  isle(w, 0, 0, -0.352, 10.109, 5.113, grass, 2.516, 22);
  for (let s of [-1, 1]) {
    tree(w, s * 8.124, 0, -1.764, 1.212, s < 0 ? peaches : fall, 0.619);
    flowers(w, s * 5.651, 0, 0.859, 5.155, 3.561, 184);
    for (let i = 0; i < 21; i++)
      mini(w, s * r(2.786, 7.114), 0.038, r(-3.749, 1.386), r(0.489, 0.846), 0xf68b42, 0xffbe43);
  }
  for (let j = -11; j <= 11; j++) {
    let l = sqrtCircle(j / 11);
    w.box(0.336 * j, 0.116, 0, 0.338, 0.253, 6.816 * l, 0x327eb0);
    w.box(0.336 * j, 0.243, 0, 0.338, 0.036, 6.467 * l, j % 4 ? 0x357dba : ivory);
  }
  function sqrtCircle(t) {
    return Math.sqrt(max(0.09, 1 - t * t));
  }
  const a = duo(w, 0, 0.29, 0, 0.938, 3.283, true);
  const pp = w.node(0, 1.102, 0.82);
  pp.box(0, 0, 0, 1.959, 1.677, 1.689, 0xffcc83)
    .box(0, 0, 0, 2.013, 0.153, 1.716, 0xe4252e)
    .box(0, 0, 0, 0.136, 1.69, 1.754, 0xc92a37);
  const flaps = [];
  for (let s of [-1, 1]) {
    const g = pp.node(s * 0.968, 0.845, 0);
    g.box(-s * 0.47, 0, 0, 1.024, 0.118, 1.792, 0xffe0a1)
      .box(-s * 0.451, 0.013, 0, 1.102, 0.164, 0.186, 0xdb3831)
      .box(-s * 0.664, 0.26, 0, 0.572, 0.117, 0.353, 0xd32a36, 0, 0, -s * 0.563);
    flaps.push(g);
  }
  words(pp, '这个', 0, 0.098, 0.886, 0.648, { stroke: false, face: 0x512336, bottom: 0x602743 });
  const spark = pp.node(0, 1.194, 0);
  heart(spark, 0, 0, 0, 0.176, 0xff275a, 1.149);
  words(w, '我很感激', 0, 5.241, -0.929, 1.83, { start: lettering(23, 29), lit: 0.718, motion: 'tilt' });
  for (let j = 0; j < 9; j++)
    fireworks(
      w,
      (j % 2 ? 1 : -1) * r(0.22, 10.281),
      r(5.036, 10.325),
      -8,
      j * 0.23 + 0.271,
      2.721,
      colors[j % 6],
      0,
      161
    );
  confetti(w, 'light', 217);
  w.tick((t, p) => {
    const e = out(t / 0.496),
      open = smooth(1.983, 2.441, t),
      zoom = smooth(2.439, 2.963, t);
    a.g.root.rotation.y = -0.847 + 0.618 * e;
    a.b.root.rotation.y = 0.613 - 0.294 * e;
    a.g.reach = 1 - open;
    a.b.reach = 1 - open;
    a.set({ happy: p > 0.246 });
    pp.position.y = 1.306 + 0.082 * sin(6.234 * t);
    flaps.forEach((f, i) => {
      f.rotation.z = (i ? -1 : 1) * open * 2.719;
    });
    spark.size(max(0.001, pop((t - 2.17) / 0.396)));
    spark.position.y = 0.706 + open * 1.712;
    w.cam(
      -7.434 * (1 - e) + 1.016 * sin(t * 2.386),
      4.179 - 1.64 * e + 6.47 * zoom,
      12.742 + 1.812 * e - 12.37 * zoom,
      0,
      2.994 - 1.544 * zoom,
      zoom * 0.716,
      34.063,
      0.128 * (1 - e) - zoom * 0.13
    );
    w.fx.streak = 0.628 * (1 - e) + zoom;
    w.fx.flash = 0.851 * smooth(0.66, 1, zoom);
  });
}
function paintBrush(n, x, y, z, scale, angle, c) {
  const b = n.node(x, y, z, scale).rot(0, 0, angle);
  b.box(0, 0, 0, 0.141, 1.844, 0.142, 0xdd3a21)
    .box(0, 0.948, 0, 0.24, 0.327, 0.207, 0xd0d5cb)
    .box(0, 1.274, 0, 0.312, 0.414, 0.245, ivory)
    .box(0, 1.534, 0, 0.231, 0.206, 0.166, c);
  return b;
}
export function studio(w) {
  room(w);
  w.fx.bloom = 0.203;
  const r = w.rand;
  w.box(0, 0.026, 0.358, 14.919, 0.074, 8.023, 0xffefcc);
  for (let i = 0; i < 124; i++) {
    const x = r(-7, 7),
      z = r(-3.286, 4.212),
      c = pick(colors, r),
      s = r(0.118, 0.617);
    w.box(x, 0.084, z, s, 0.036, s * 0.677, c, 0, r(-0.717, 0.647)).box(
      x + 0.339 * s,
      0.086,
      z + 0.427 * s,
      s * 0.681,
      0.039,
      s * 0.738,
      c
    );
  }
  for (let i = 0; i < 7; i++) {
    let x = (i % 2 ? 1 : -1) * r(5.934, 7.335),
      z = r(-2.632, 1.817),
      c = colors[i % 6];
    w.box(x, 0.566, z, 0.821, 0.942, 0.821, ivory)
      .box(x, 0.671, z, 0.839, 0.424, 0.842, c)
      .box(x, 1.067, z, 0.786, 0.066, 0.764, c);
    paintBrush(w, x, 1.567, z, 0.753, r(-0.46, 0.47), c);
  }
  const art = w.node(0, 0.296, -0.651);
  for (let s of [-1, 1]) art.box(s * 2.352, 2.216, -0.286, 0.164, 4.709, 0.271, plank, 0, 0, s * 0.138);
  art.box(0, 0.411, 0.064, 7.441, 0.217, 0.681, wood);
  art.box(0, 2.875, 0, 7.238, 4.782, 0.345, 0xb15d29).box(0, 2.875, 0.163, 7.071, 4.629, 0.182, ivory);
  const paper = canvas(974, 626);
  const painting = art.panel(paper.canvas, 0, 2.881, 0.279, 6.989, 4.527);
  const top = words(w, '如果你愿意', 0, 6.304, -2.62, 2.193, {
    sign: true,
    start: lettering(24, 30),
    motion: 'flip',
    custom: (i) => ({ panel: colors[i] }),
  });
  words(w, '我可以生成一张', 0, 6.157, -2.074, 1.287, {
    start: lettering(24, 31),
    motion: 'tilt',
    custom: (i) => ({ face: 0xfff1b5, rim: colors[(i + 1) % colors.length], bottom: 0xfff7df }),
  });
  const ink = lettering(24, 32, 0.018);
  const rows = 26,
    cols = 43,
    curtain = instance(w, cols * rows, true);
  const grid = range(cols * rows, (i) => {
    const u = i % cols,
      v = floor(i / cols);
    let c = u === 0 || u === cols - 1 || v === 0 || v === rows - 1 ? 0xffcb29 : 0x2440b1;
    let x = mod(u + floor(v / 7) * 4, 9),
      y = mod(v, 7);
    if ((x > 3 && x < 5 && y > 1 && y < 6) || (x > 1.89 && x < 6.28 && y === 4)) c = 0xffea43;
    paint(curtain, i, c, c === 0xffea43 ? 0.64 : 0.133);
    return [u, v];
  });
  const a = duo(w, 0, 0.09, 1.193, 0.949, 9.241, true);
  paintBrush(a.b.arms[1], 0, -0.424, 0.28, 1.214, 0.397, 0x39dbdd);
  const palette = a.g.arms[0].node(0.014, -0.764, 0.182).rot(-0.421);
  palette.box(0, 0, 0, 1.021, 0.812, 0.128, 0xd38c4b);
  for (let i = 0; i < 5; i++)
    palette.box(cos(i * 1.257) * 0.369, sin(i * 1.257) * 0.279, 0.101, 0.192, 0.18, 0.052, colors[i]);
  const laptop = w.node(0, 0.39, 1.154);
  laptop.box(0, 0, 0, 4.417, 0.211, 2.336, 0xaea7ab);
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 5; j++)
      laptop.box((i - 6.5) * 0.296, 0.137, j * 0.289 - 0.912, 0.254, 0.062, 0.236, navyColor());
  function navyColor() {
    return 0x2f354f;
  }
  const lid = laptop.node(0, 0.095, -1.096);
  lid.box(0, 1.322, 0, 4.386, 2.811, 0.113, 0x766781).box(0, 1.327, 0.063, 4.235, 2.58, 0.072, 0x0d1232);
  label(lid, 'function paint() {', -0.378, 2.082, 0.112, 3.01, 0.312, '#0d1232', '#7beafa', { family: mono });
  label(lid, '  return sky;', -0.726, 1.647, 0.112, 2.228, 0.318, '#0d1232', '#ffbe98', { family: mono });
  for (let i = 0; i < 5; i++) burst(w, (i - 2) * 2.48, 5.99, -0.451, 2.063 + 0.124 * i, colors[i], 0.52, 104);
  let last = -1;
  w.tick((t, p) => {
    const e = out(t / 0.523),
      uncover = smooth(1.557, 2.971, t),
      arrive = smooth(4.913, 5.549, t),
      zoom = smooth(5.419, 6.044, t);
    a.b.root.position.x = -4.22 + 0.433 * sin(5 * t);
    a.g.root.position.x = 4.622 - 0.373 * sin(5 * t);
    a.g.happy = t > 1.7;
    a.b.happy = true;
    a.g.wave = 0.638 + 0.16 * sin(t * 5.4);
    a.b.wave = 0.9;
    a.b.reach = 0.327;
    a.g.root.rotation.y = -0.316 + 0.141 * sin(t * 3.47);
    a.b.root.rotation.y = 0.326;
    a.b.root.position.y = 0.214 * abs(sin(7.541 * t));
    a.g.root.position.y = (1 - e) * 5.914 + 0.124 * abs(sin(7.541 * t + 0.222));
    top.position.y = 6.558 + uncover * 8.2;
    curtain.visible = uncover < 1;
    if (curtain.visible) {
      grid.forEach(([u, v], i) => {
        const d = u / cols,
          lift = smooth(1.394 + d * 0.476, 2.548 + d * 0.412, t);
        const f = sin(6.231 * t + u * 0.247 + v * 0.101);
        xform(
          curtain,
          i,
          (u - 21) * 0.176 + lift * 1.751,
          5.408 - v * 0.201 + lift * 8.115 + f * 0.086,
          0.387 + f * 0.17 + lift * 0.841,
          0.179,
          0.229,
          0.089,
          0.021,
          0.18 * cos(u * 0.25 + 6 * t),
          0
        );
      });
      curtain.instanceMatrix.needsUpdate = true;
    }
    const key = floor(t * 30);
    if (key !== last) {
      last = key;
      paper.fillStyle = '#fff5d9';
      paper.fillRect(0, 0, 974, 626);
      const pix = (x, y, u, v, c) => {
        paper.fillStyle = c;
        paper.fillRect(x, y, u, v);
      };
      pix(52, 52, 206, 159, '#a88767');
      pix(60, 60, 190, 143, '#fffef6');
      pix(65, 65, 180, 133, '#7ed4fc');
      pix(88, 81, 37, 36, '#ffde24');
      for (let i = 0; i < 18; i++) {
        let h = round(7 - abs(i - 6) * 0.8 + max(0, i - 11) * 1.73);
        pix(65 + i * 10, 197 - h * 10, 10, h * 10, '#66c551');
      }
      const text = '接住你的图片',
        num = ink.findLastIndex((at) => at <= t) + 1;
      paper.font = '900 119px ' + font;
      paper.textAlign = 'left';
      paper.fillStyle = '#292042';
      paper.fillText(text.slice(0, num), 61, 367, 873);
      if (num < text.length) pix(69 + 119 * num, 236, 11, 143, '#fd7542');
      for (let i = 0; i < 7; i++) {
        let h = clip((t - 3.831 - i * 0.086) / 0.564);
        if (!h) continue;
        paper.strokeStyle = ['#f34d60', '#ff9334', '#ffcf3a', '#7cc856', '#26baa5', '#4071cb', '#aa6cdb'][i];
        paper.lineWidth = 19;
        paper.beginPath();
        paper.arc(481, 731, 304 - 17 * i, PI * 1.169, PI * (1.169 + 0.67 * h));
        paper.stroke();
      }
      if (t > 4.034) {
        paper.fillStyle = '#db572f';
        paper.font = 'bold 114px ' + mono;
        paper.fillText(':)', 702, 164);
      }
      painting.refresh();
    }
    laptop.visible = t > 4.913;
    laptop.size(max(0.001, pop((t - 4.913) / 0.56)));
    lid.rotation.x = 1.536 * (1 - arrive) - 0.045;
    w.cam(
      (-0.37 + 1.78 * sin(0.913 * t)) * (1 - zoom),
      4.173 - 0.923 * arrive,
      14.088 + 3.172 * (1 - e) - 2.187 * p - 9.535 * zoom,
      0,
      3.284 - 1.517 * arrive,
      0,
      34.128,
      -0.043 * sin(t * 2.957)
    );
    w.fx.streak = 1 - e + zoom;
    w.fx.flash = 0.673 * (1 - e);
  });
}
