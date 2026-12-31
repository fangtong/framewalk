import { lettering } from './spring-score.js';
import { PI, TAU, max, clip, smooth, out, pop, sin, cos, abs, mix, range, pick, floor } from './world.js';
import { actor, duo, mini } from './cast.js';
import { words, glyph, colors } from './type.js';
import {
  distant,
  clouds,
  tree,
  flowers,
  fence,
  windmill,
  falls,
  balloon,
  isle,
  bush,
  grass,
  green,
  meadow,
  confetti,
  ribbon,
} from './nature.js';

export function spring(w) {
  const r = w.rand;
  w.sea(-5.1);
  w.haze = [19, 83];
  distant(w, 'day', -33);
  clouds(w, 19, -37);
  isle(w, 0, 0, -1, 10.77, 5.35, 0x83cc2d, 4.49, 31);
  falls(w, -4.57, 0, 3.97, 1.79, 5.9);
  for (let k = 0; k < 7; k++) isle(w, r(-16, 16), -3.82, r(-16, -9), r(2, 5), r(1.5, 4), grass, 3, 8);
  for (let i of [-1, 1]) {
    tree(w, i * 6.55, 0, -2.11, i === 1 ? 1.34 : 1.56);
    tree(w, i * 8.67, 0, -0.25, 0.812);
    windmill(w, i * 8.4, 1.1, -9.21, 0.847);
    for (let j = 0; j < 7; j++) bush(w, (3 + j * 0.803) * i, 0, r(0.02, 1.46), r(0.476, 0.817));
    flowers(w, i * 4.17, 0.002, 0.5, 7.28, 3.36, 255);
    flowers(w, i * 4.842, 0, 2.87, 6.79, 1.448, 152, 0.67);
    const txt = words(w, i === 1 ? '可以' : '当然', i * 5.41, 1.849, -0.072, 2.61, {
      start: lettering(1, 0).slice(i === 1 ? 2 : 0),
      lit: 0.53,
      depth: 0.238,
    });
    txt.rot(0, -i * 0.15, i * 0.026);
  }
  ribbon(
    w,
    range(61, (i) => [0.83 * sin(i * 0.138), 0.036, 4.134 - i * 0.152])
  );
  flowers(w, -1.036, 0.005, 3.321, 3.911, 0.791, 89, 0.619);
  balloon(w, 8.859, 5.686, -14, 1.09);
  balloon(w, -3.21, 7.109, -18, 0.826, 0xec9422);
  balloon(w, 15.18, 3.721, -17, 0.75, 0xee6c78);
  const question = words(w, '好问题', 0, 4.8, -0.43, 1.92, {
    start: lettering(1, 0, 0.145).slice(4), motion: 'rise', lit: 0.54, bottom: 0xffbb71,
  });
  const a = duo(w, 0, 0.014, 1.217, 0.88, 2.481);
  confetti(w, 'petals', 248, [26, 13, 16], [0, 4, -1.7]);
  confetti(w, 'light', 89);
  w.tick((t, p) => {
    const enter = out(t / 0.967),
      crane = smooth(1.428, 2.373, t),
      push = smooth(2.092, 2.339, t);
    question.rotation.y = 1.044 * crane;
    const dist = mix(11.24, 19.171, enter) - 13.57 * push;
    const az = mix(-0.405, -0.02, enter) + crane * 1.157;
    w.cam(
      sin(az) * dist,
      mix(6.581, 4.2, enter) - crane * 0.61,
      cos(az) * dist,
      0,
      2.201 + 0.52 * enter - push * 1.048,
      0,
      34 + 4.1 * (1 - enter),
      0.12 * (1 - enter) - 0.081 * crane
    );
    w.fx.streak = (1 - enter) * 1.53 + push * 0.947;
    w.fx.flash = (1 - smooth(0.001, 0.285, t)) * 0.61;
    a.both.forEach((v, i) => {
      let ph = clip((t - 0.014 - i * 0.167) / 0.778),
        j = sin(PI * ph);
      v.root.position.y = j * 3.249 + 0.16 * abs(sin(t * 5.81)) + 0.81 * sin(push * PI);
      v.root.rotation.y = (i === 0 ? 0.146 : -0.24) + crane * 1.756;
      v.root.rotation.z = (i === 0 ? 1 : -1) * j * 0.344;
      v.step = crane;
      v.air = j + 0.233;
      v.happy = t > 0.69;
      v.wave = (1 - crane) * smooth(0.486, 0.993, t);
      v.squash = sin(PI * clip((t - 0.794 - i * 0.167) / 0.255));
    });
  });
}

import { canvas } from './world.js';
import { mono, dots } from './type.js';
import { street, house, flags, stationClock, lamp, paving } from './town.js';
import { fir, peaches, florals, petals } from './nature.js';

export function seed(w) {
  const r = w.rand;
  w.theme('day');
  meadow(w, 68, 61, 0, -14);
  clouds(w);
  distant(w, 'day', -36);
  for (let i = 0; i < 3; i++) balloon(w, (i - 1) * 14, 6 + i * 2, -16, 0.62, colors[i]);
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 9; j++) {
      if (!k) flowers(w, -10 + j * 1.015, 0, -8, 0.93, 20, 143, 1.163, [florals[j % 6]]);
      else for (let i = 0; i < 6; i++) fir(w, 6 + j * 1.633, 0, -19 + i * 2, r(0.697, 1.458));
    }
  }
  for (let i = 0; i < 36; i++) {
    const v = -1.041 * i;
    w.box(0, 0.014, v, 2.156, 0.06, 1.052, 0x26c5ee, 0, 0, 0, 0.19);
    w.box(r(-0.824, 0.943), 0.056, v, r(0.182, 0.742), 0.035, 0.173, 0xa0faff);
  }
  for (let i = 0; i < 12; i++) w.box(0, 0.153, 2 - i * 0.32, 6, 0.308, 0.313, i % 2 ? 0xc97636 : 0xde8b4d);
  fence(w, -3, 0.298, -1.38, 5, 0.914);
  flowers(w, 3.2, 0, 1, 3.8, 4.2, 135);
  const laptop = w.node(0.415, 1.087, 2.008, 0.888);
  laptop.box(0, 0, 0, 4.59, 0.143, 2.273, 0x38354a).box(0, 0.092, 0, 4.536, 0.086, 2.273, 0xfdf3dd);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 14; i++)
      laptop.box(0.298 * (i - 6.5), 0.166, -0.871 + j * 0.296, 0.266, 0.068, 0.224, 0x707289);
  laptop.box(0, 0.147, 0.761, 1.43, 0.048, 0.543, 0x958e90);
  const lid = laptop.node(0, 0.106, -1.131).rot(-0.157);
  lid.box(0, 1.365, 0, 4.516, 2.781, 0.116, 0x322d46);
  const c = canvas(768, 448),
    screen = lid.panel(c.canvas, 0, 1.366, 0.072, 4.314, 2.571);
  let a = duo(w, -3.876, 0.03, -0.142, 0.773, 2.36);
  words(w, '山川', 1.061, 2.749, -11.376, 3.461, { start: 0.34, beat: 0.242, motion: 'rise' });
  for (let i = 0; i < 5; i++) tree(w, 4.599 + 1.268 * i, 0, -6.89 - i * 2.17, 0.551, peaches, 0.27);
  let last = -1;
  w.tick((t, p) => {
    let k = floor(t * 5);
    if (k !== last) {
      last = k;
      c.fillStyle = '#13162e';
      c.fillRect(0, 0, 768, 448);
      c.fillStyle = '#313349';
      c.fillRect(0, 0, 768, 59);
      c.font = '28px ' + mono;
      c.fillStyle = 'white';
      c.fillText('world.js', 326, 39);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = ['#ff6655', '#ffba46', '#7ce4a0'][i];
        c.fillRect(16 + i * 41, 16, 25, 25);
      }
      const lines = ['hill.rise()', 'river.flow()', 'flowers.open()', 'sky.launch()', 'await adventure()'];
      c.font = '49px ' + mono;
      for (let i = 0; i < 5; i++) {
        if (i === k) {
          c.fillStyle = '#79612e';
          c.fillRect(9, 69 + i * 71, 749, 68);
        }
        c.fillStyle = '#838099';
        c.fillText(i + 1, 26, 121 + i * 71);
        c.fillStyle = ['#9bffc8', '#82c7ff', '#ffa98f', '#ffdc88', '#fa91cb'][i];
        c.fillText(lines[i].slice(0, max(0, (k - i + 1) * 12)), 103, 121 + i * 71);
      }
      screen.refresh();
    }
    const j = smooth(0.46, 1.341, t),
      f = smooth(1.084, 1.5, t);
    a.g.nod = 0.213;
    a.b.happy = true;
    a.g.root.rotation.y = 0.54;
    a.b.root.rotation.y = 0.43;
    w.cam(
      -1.707 + 3 * j,
      3.782 + 3.63 * j,
      13.183 - 3.942 * smooth(0, 0.643, t) - 10.826 * f,
      -1.408 + 2.048 * j,
      2.674 - 0.459 * j,
      -j * 10.27,
      34,
      j * 0.061
    );
    w.fx.streak = 1 - out(t / 0.34) + f;
    w.fx.flash = 0.51 * f;
  });
}
function bundle(n, x, y, z) {
  const g = n.node(x, y, z);
  const pal = [0xff639e, 0xffc624, 0x2adaeb, 0xff6451, 0x9168f2, 0x9cd445, 0xffa9c3];
  pal.forEach((c, i) => {
    let a = (TAU * i) / 7,
      u = sin(a) * 1.12,
      v = 3.725 + cos(a) * 1.217,
      d = 0.427 * sin(i * 4.11);
    g.line(0, 0, 0, u, v, d, 0.028, 0xfffbd7, 0.53);
    const b = g.node(u, v, d).rot(0, 0, -u * 0.16);
    b.box(0, 0, 0, 1.154, 1.184, 1.04, c)
      .box(0, 0, 0, 0.899, 1.505, 0.781, c)
      .box(-0.301, 0.305, 0.54, 0.215, 0.157, 0.039, 0xfff3da, 0, 0, 0, 0.78)
      .box(0, -0.817, 0.013, 0.217, 0.183, 0.229, c);
  });
  n.world.tick((t, p, gtime) => {
    g.rotation.z = 0.124 * sin(gtime * 4);
    g.rotation.y = 0.257 * sin(3.7 * t);
  });
  return g;
}
export function market(w) {
  const r = w.rand;
  w.haze = [21, 83];
  distant(w, 'day', -39);
  paving(w, 19, 42, 0, -0.036, -5, 0x797f95, 1.358);
  street(w, -17, 16);
  for (let i of [-1, 1])
    for (let j = 0; j < 8; j++) w.box(3.411 * i, 0.002, -13 + j * 3, 0.111, 0.021, 2.289, 0xfff4ce);
  for (let k = -4; k <= 4; k++) w.box(0.947 * k, 0.009, -3.47, 0.567, 0.038, 2.042, 0xffedcb);
  ribbon(
    w,
    range(32, (i) => [0.561 * cos(i * 0.21), 0.065, 15 - i]),
    0xff4528,
    0.086
  );
  const arch = w.node(0, 0, -9.477);
  arch.box(0, 3.459, 0, 15.151, 6.955, 1.326, 0xdfb780);
  arch.box(0, 1.42, 0.704, 9.5, 3.16, 0.115, 0x38405a);
  for (let i = -6; i <= 6; i++)
    arch.box(i * 0.988, 2.977, 0.997, 0.984, 0.355, 0.969, i % 2 ? 0xfff4dd : 0xf4585d, 0.135);
  for (let i = -1; i <= 1; i++) house(w, i * 5.114, 0, -13, 1.203, colors[i + 1], 5);
  stationClock(w, 4.117, 10.641, -9.95, 1.235);
  flags(w, 0, 12.855, -6.123, 16.3, 0.94, 24);
  flags(w, 0, 12.937, 3.737, 16.15, 1.274, 26);
  const upper = words(w, '当然可以', 0, 6.864, -6.837, 2.921, {
    sign: true,
    start: lettering(3, 1),
    motion: 'turn',
  });
  words(w, '好问题', 0, 4.72, -7.859, 2.95, {
    sign: true,
    start: lettering(3, 1).slice(4),
    motion: 'flip',
    custom: (i) => ({ panel: [0xde4641, 0xd23b77, 0x207298][i] }),
  });
  const led = w.node(0, 8.855, -8.209);
  dots(led, '我就在这', 0, 0, 0, 3.235, { res: 18, on: 0xffee77, off: 0x415486 });
  for (let j = 0; j < 18; j++)
    mini(w, (j % 2 ? -1 : 1) * r(2.59, 4.163), 0, r(-7.02, 5.62), r(0.391, 0.916), 0xf4814b);
  for (let side of [-1, 1]) {
    const c = w.node(side * 4.831, 0, -2.319);
    c.box(0, 0.752, 0, 1.68, 0.811, 1.266, 0xdb462f);
    for (let k = -4; k <= 4; k++) {
      c.box(
        k * 0.217,
        2.357,
        0,
        0.216,
        0.188,
        1.616,
        k % 2 ? 0xfff6ce : side === 1 ? 0x3379c9 : 0xe95139,
        0.152
      ).box(k * 0.217, 2.12, 0.792, 0.216, 0.291, 0.153, k % 2 ? 0xfff6ce : side === 1 ? 0x3379c9 : 0xe95139);
    }
    for (const u of [-1, 1]) {
      c.box(u * 0.71, 1.594, 0, 0.098, 1.423, 0.107, 0xa44c38).box(
        u * 0.65,
        0.309,
        0.62,
        0.441,
        0.489,
        0.196,
        0x39213d
      );
    }
    for (let i = 0; i < 6; i++) c.box((i - 2.5) * 0.23, 1.265, 0.339, 0.211, 0.253, 0.208, colors[i]);
    mini(c, 0, 1.029, -0.204, 0.77);
  }
  const a = duo(w, 0, 0, 4.2, 0.85, 2.72);
  const bal = bundle(a.group, -2.215, 1.26, 0.038).size(0.72);
  confetti(w, 'party', 223);
  w.tick((t, p) => {
    const follow = out(t / 0.53),
      rise = smooth(1.736, 2.816, t),
      zoom = smooth(2.703, 3.151, t);
    const z = mix(5.491, -3.61, smooth(0.08, 2.304, t));
    a.group.at(4.558 * rise, 0.105 + 4.131 * rise, z);
    a.both.forEach((v, i) => {
      v.root.rotation.y = 0.17 * (1 - i * 2) + PI * smooth(0.055, 0.437, t) + PI * smooth(1.691, 2.817, t);
      v.step = 1 - rise;
      v.air = rise;
      v.happy = true;
      v.root.rotation.z = sin(t * 5 + i) * 0.074 + rise * 0.155;
    });
    bal.position.y = 1.37 + rise * 5.5;
    bal.rotation.z = 0.828 + 0.127 * sin(t * 4) - rise * 1.821;
    upper.position.y = 6.521 + out((t - 0.847) / 0.764) * 12;
    led.size(max(0.001, pop((t - 2.273) / 0.352)));
    w.cam(
      -1.734 + 2.26 * follow + 2.133 * rise,
      3.153 + 4.76 * rise,
      z + 13.626 + 2.406 * rise - zoom * 6.944,
      0,
      3.308 + 4.296 * rise,
      z - 3.057,
      38,
      -0.036 * cos(t * 3)
    );
    w.fx.streak = (1 - follow) * 0.966 + zoom;
    w.fx.flash = 0.482 * zoom;
  });
}
export function gates(w) {
  const r = w.rand;
  meadow(w, 36, 61, 0, -12);
  distant(w, 'day', -42);
  clouds(w);
  windmill(w, 3, 0, -31, 2.358);
  const lanes = [
    ['不', '躲'],
    ['不', '藏'],
    ['不', '绕'],
    ['不', '逃'],
  ];
  // The four walls pass the camera on successive pairs of syllables.
  const gatesAt = lettering(4, 3, 0);
  for (let i = 0; i < lanes.length; i++) {
    const z = 14.22 - 21.5 * gatesAt[i * 2 + 1] - 10.2;
    for (let s of [-1, 1]) {
      const g = w.node(s * 3.331, 0, z);
      const beat = gatesAt[i * 2 + 1];
      w.tick((t) => { g.position.x = s * (3.331 + 5.5 * smooth(beat + 0.045, beat + 0.25, t)); });
      g.box(0, 2.79, 0, 4.662, 5.58, 1.33, 0x156f42);
      for (let j = 0; j < 430; j++)
        g.box(
          r(-2.27, 2.27),
          r(0.059, 5.619),
          0.665,
          r(0.097, 0.397),
          r(0.083, 0.357),
          r(0.055, 0.31),
          pick([0x2c8636, 0x299348, 0x195c36, 0x0f6634], r)
        );
      for (let j = 0; j < 7; j++) bush(g, (j - 3) * 0.691, 5.611, 0, 0.69, j % 2 ? petals : green);
      glyph(g, lanes[i][s === 1 ? 1 : 0], 0, 2.876, 0.891, 3.69, {
        stroke: false,
        face: s === 1 ? [0x96e0ff, 0xe49bff, 0xff9cb2, 0xffdb72][i] : 0xfff9d7,
        bottom: s === 1 ? [0x2789f1, 0x9b4bce, 0xf73755, 0xf78d35][i] : 0xfff4cf,
        lit: 0.57,
        led: true,
      });
      tree(w, s * 8.69, 0, z - 2.159, 1.416, i % 2 ? green : peaches, 0.425);
      flowers(w, s * 3.942, 0.006, z + 0.979, 5.549, 1.95, 173, 1.28);
      for (let j = 0; j < 3; j++) {
        lamp(w, s * 5.804, 0, z - 2.366 - j * 2.42, 0.64);
        bush(w, s * 2.673, 0, z - 3.506 - j * 2.34, 0.933);
      }
    }
  }
  paving(w, 4, 55, 0, 0.021, -13, 0xffcc8a, 0.958);
  w.box(0, 0.057, -13, 0.122, 0.057, 53, 0xf44823);
  const a = duo(w, 0, 0, -25, 0.87);
  a.set({ happy: true });
  const b = actor(w, 'cub', 0, 2, 2, 1.429);
  confetti(w, 'petals', 323, [15, 10, 43], [0, 4, -10]);
  w.tick((t, p) => {
    let z = 14.22 - 21.5 * t;
    const hop = out(t / 0.346);
    b.root.at(0, 1.07 + 8 * hop, 1.021);
    b.air = 1;
    b.root.rotation.z = t * 2.62;
    w.cam(0.355 * sin(8 * t), 2.21 + 0.274 * sin(t * 6.116), z, 0, 2.219, z - 11.7, 49, 0.086 * sin(t * 6.25));
    w.fx.streak = 0.18 + 0.382 * sin(p * 4 * PI) ** 2;
    w.fx.flash = 0.84 * smooth(0.877, 1, p);
  });
}
export function freefall(w) {
  const r = w.rand;
  w.haze = [37, 112];
  w.span = 27;
  meadow(w, 81, 66, 0, -2);
  for (let i = -21; i <= 21; i++) {
    const x = -12 + 1.213 * sin(i * 0.361);
    w.box(x, 0.049, i * 1.24, 4.21, 0.207, 1.262, 0x23bae6);
    w.box(x + r(-1.453, 1.377), 0.179, i * 1.24, 1.4, 0.079, 0.151, 0xa0eafa);
  }
  for (let i = 0; i < 115; i++) {
    let x = r(-35, 35),
      z = r(-27, 27);
    if (x * x + z * z < 105 || abs(x + 12) < 2.688) continue;
    if (i % 3 === 1) tree(w, x, 0, z, r(0.46, 0.863), peaches, 0.129);
    else fir(w, x, 0, z, r(0.597, 1.14));
  }
  for (let i = 0; i < 117; i++) {
    const a = (TAU * i) / 117;
    w.box(sin(a) * 8.741, 0.195, cos(a) * 8.741, 0.568, 0.412, 0.715, i % 2 ? 0xfff4c1 : colors[i % 6], 0, a);
    if (i % 3 === 0) mini(w, sin(a) * 9.45, 0.037, cos(a) * 9.45, 0.581);
  }
  const field = w.node(0, 0.193, 0).rot(-PI / 2);
  glyph(field, '你', 0, 0, 0, 12.117, { led: true, stroke: false, face: 0xff9446, bottom: 0xd55c1e, lit: 0.23 });
  const passAt = lettering(5, 4, 0);
  const layers = Array.from('稳稳地接住', (c) => {
    const n = w.node().rot(-PI / 2);
    glyph(n, c, 0, 0, 0, 5.757, {
      face: 0xfffafa,
      bottom: 0xfffded,
      stroke: true,
      rim: 0x3b74a8,
      depth: 0.117,
      lit: 0.594,
    });
    return n;
  });
  for (let i = 0; i < 141; i++) {
    let a = r(0, TAU),
      d = r(8.8, 24.55);
    w.box(
      sin(a) * d,
      r(9, 32),
      cos(a) * d,
      r(1, 4.579),
      r(0.391, 1.213),
      r(1.318, 3.982),
      0xf8fcff,
      0,
      0,
      0,
      0.762
    );
  }
  const a = duo(w, -3.112, 18, 0, 1.09);
  a.set({ air: 1, happy: true });
  w.tick((t, p) => {
    const z = smooth(0.1, 0.971, p);
    let altitude = 37.068 - 19.352 * z;
    const dist = 14.37 + 2.58 * smooth(0.65, 0.944, p);
    a.group
      .at(
        -3.283 + 3.275 * smooth(0.581, 0.911, p),
        altitude - dist,
        0.44 * cos(p * 6) + 1.773 * (1 - smooth(0.564, 0.941, p))
      )
      .rot(-PI * 0.49, p * 0.249, 0.284 * sin(p * TAU) + TAU * smooth(0.567, 0.922, p));
    a.group.size(0.837 - 0.446 * smooth(0.56, 1, p));
    a.g.root.rotation.z = 0.39;
    a.b.root.rotation.z = -0.45;
    layers.forEach((n, i) => {
      const age = t - passAt[i];
      const away = smooth(passAt[i + 1] - 0.16, passAt[i + 1] - 0.012, t);
      n.visible = age > -0.16 && away < 1;
      n.at(2.7 + away * 8.91, altitude - 14 + clip(age * 2) * 2, 0);
      n.size(max(0.001, pop((age + 0.16) / 0.276) * 0.778));
      n.rotation.z = 0.107 * sin(t * 3 + i);
    });
    w.cam(0.867 * sin(p * 4), altitude, 1.754, 0, 0, 0, 37, 0.177 * cos(1.24 * PI * p));
    w.fx.streak = 0.23 + 0.181 * sin(t * 11);
    w.fx.flash = 0.657 * (1 - out(p / 0.211) + smooth(0.91, 1, p));
  });
}
