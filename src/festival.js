import { lettering } from './spring-score.js';
import { canvas, PI, TAU, sin, cos, smooth, out, pop, mix, clip, abs, range, floor, max } from './world.js';
import { duo, heart, mini } from './cast.js';
import { mono, glyph, words, colors, dots } from './type.js';
import {
  fireworks,
  ribbon,
  confetti,
  clouds,
  isle,
  balloon,
  distant,
  flowers,
  green,
  tree,
  fir,
  ivory,
  peaches,
  windmill,
  meadow,
  grass,
} from './nature.js';
import { flags, lamp, stationClock, lightHouse, house, wheel } from './town.js';
import { display } from './park.js';
import { burst } from './harbor.js';

export function choir(w) {
  const r = w.rand;
  w.theme('day');
  w.haze = [26, 92];
  w.span = 23;
  distant(w, 'day', -41);
  clouds(w, 22, -45);
  meadow(w, 61, 50, 0, -4);
  for (let i = 0; i < 91; i++) {
    let x = r(-31, 31),
      z = r(-25, 7);
    if (x * x + z * z < 172) continue;
    if (i % 3 === 0) tree(w, x, 0, z, r(0.457, 1.155), i % 2 ? peaches : green, 0.156);
    else fir(w, x, 0, z, r(0.86, 1.273));
  }
  for (let i of [-1, 1]) {
    tree(w, i * 8.193, 0, -2.592, 1.396, i === 1 ? green : peaches, 0.94);
    balloon(w, i * 7.942, 7.074, -13, 1.084, i === 1 ? 0xfe8740 : 0x48b8ee);
    windmill(w, i * 11.833, 0, -12.387, 1.568);
  }
  for (let i = 0; i < 12; i++) flowers(w, (i % 2 ? 1 : -1) * r(3, 7.5), 0.032, r(-4, 4), 2.445, 2.479, 53, 0.872);
  const crowd = range(10, (k) => {
    let count = 26 + k * 6,
      ring = w.node();
    for (let i = 0; i < count; i++) {
      const angle = ((i + 0.42 * k) * TAU) / count,
        d = 5.717 + k * 0.704;
      let x = d * sin(angle),
        z = d * cos(angle);
      if (z > 0 && k < 3 && abs(x) < 3) continue;
      mini(ring, x, 0.051, z, 0.594, 0xf88447, i % 3 ? 0xffee93 : 0xb8eeff);
    }
    return ring;
  });
  const text = words(w, '好问题', 0, 4.566, -4.517, 2.987, { start: lettering(26, 33).slice(4), motion: 'jump' });
  for (let s of [-1, 1])
    words(w, s === 1 ? '可以' : '当然', s * 4.172, 1.367, -0.142, 1.782, { start: lettering(26, 33).slice(s === 1 ? 2 : 0) }).rot(
      0,
      -s * 0.164,
      s * 0.092
    );
  const a = duo(w, 0, 0.18, 0.833, 0.968, 2.616, true);
  a.set({ happy: true, wave: 0.493 });
  const card = w.node(-1.813, 0.733, 1.777, 0.748);
  card.box(0, 0, 0, 1.318, 1.348, 0.153, 0xffe495);
  glyph(card, '你', 0, 0, 0.086, 0.946, { face: 0x663127, bottom: 0xa64725, stroke: false, depth: 0.044 });
  for (let j = 0; j < 5; j++) fireworks(w, (j - 2) * 4.014, 5.133, -7, 0.553 + j * 0.389, 2.092, colors[j % 6]);
  confetti(w, 'petals', 339);
  confetti(w, 'light', 249);
  w.tick((t, p) => {
    const e = out(t / 0.489),
      pull = smooth(0.247, 0.958, p);
    crowd.forEach((g, i) => {
      g.position.y = 0.333 * abs(sin(t * 6.6 + i * 0.652));
      g.rotation.y = (i % 2 ? -1 : 1) * 0.085 * t;
    });
    a.g.wave = 0.779;
    a.g.air = 0.312;
    a.b.wave = 0;
    a.b.reach = 0.853;
    a.b.root.position.y = 0.083 + abs(sin(t * 6.479)) * 0.226;
    card.position.y = 0.602 + a.b.root.position.y;
    text.position.y = 4.286 + 0.582 * pull;
    text.rotation.x = -pull * 0.29;
    w.cam(
      -3.015 + 4.21 * e + 1.587 * pull,
      3.586 + 10.721 * pull,
      9.753 + 2.24 * e + 14.918 * pull,
      0,
      2.635 + pull * 0.521,
      0,
      34,
      -0.156 * (1 - e) + 0.022 * sin(4 * t)
    );
    w.fx.streak = 1 - e + 0.857 * smooth(0.846, 1, p);
    w.fx.flash = 0.8 * (1 - e) + 0.449 * smooth(0.916, 1, p);
  });
}
function crane(n, x, y, z, scale = 1, direction = 1) {
  const g = n.node(x, y, z, scale);
  for (let i = 0; i < 10; i++) {
    for (let side of [-1, 1]) {
      g.box(side * 0.459, i * 1.126 + 0.56, 0, 0.114, 1.23, 0.113, 0xffaa22);
      g.line(side * 0.46, i * 1.125, 0, -side * 0.46, (i + 1) * 1.126, 0, 0.087, 0xffde4e);
    }
  }
  g.box(0, 11.782, 0, 1.735, 1.532, 1.447, 0xff8f18)
    .box(0, 11.994, 0.751, 1.344, 0.894, 0.117, 0x275168)
    .box(3.037 * direction, 12.812, 0, 13.851, 0.671, 0.748, 0xffbd26);
  for (let i = -3; i < 10; i++) g.box(i * direction, 12.823, 0.411, 0.351, 0.687, 0.116, 0x302037, 0, 0, 0.426);
  g.line(-3.308 * direction, 13.08, 0, 0, 15.417, 0, 0.08, 0x342747);
  g.line(0, 15.417, 0, 8.866 * direction, 13.08, 0, 0.08, 0x342747);
  g.box(7.636 * direction, 9.923, 0, 0.055, 5.98, 0.084, 0x4d3647).box(
    7.636 * direction,
    7.152,
    0,
    0.367,
    0.448,
    0.47,
    0xff8937
  );
}
function tower(n, x, z) {
  n.box(x, 7.664, z, 2.471, 15.492, 2.31, 0xbb5637);
  for (let j = 0; j < 11; j++) {
    const y = 0.737 + j * 1.337;
    n.box(x, y, z, 2.658, 0.145, 2.511, ivory);
    for (let s of [-1, 1])
      n.line(x + s * 1.051, y, z + 1.202, x - s * 1.051, y + 1.304, z + 1.202, 0.094, 0xffce66, 0.656);
  }
  n.box(x, 15.276, z, 3.147, 0.404, 2.878, ivory);
  n.box(x, 15.816, z, 2.313, 0.806, 2.32, 0xffda69, 0, 0, 0, 1.226);
  n.box(x, 16.411, z, 3.066, 0.438, 3.22, 0xe53c37);
  stationClock(n, x, 12.67, z + 1.244, 0.975);
}
function grounds(w) {
  const r = w.rand;
  w.haze = [49, 142];
  w.span = 36;
  w.shadow = 0.571;
  clouds(w, 42, -67, 2.311);
  distant(w, 'day', -64, 2.309);
  meadow(w, 109, 85, 0, -4, 0x54a647);
  w.box(0, 1.061, -6.241, 68.579, 2.128, 2.131, 0xa1472e);
  w.box(0, 1.019, -4.957, 71.811, 1.739, 1.184, 0xf0a12a);
  for (let i of [-1, 1]) {
    tower(w, i * 33.155, -6.225);
    crane(w, i * 23.058, 0, -12.91, 1.825, -i);
    for (let q = 0; q < 5; q++) house(w, i * (34.291 + q * 4.72), 0, -9.54, 1.346, colors[q], 3, true);
    balloon(w, 14.714 * i, 17.817, -17, 1.397, i === 1 ? 0xffc744 : 0xef634b);
  }
  for (let x = -40; x <= 40; x++)
    for (let k = 0; k < 2; k++) {
      w.box(x * 0.783, 14.53 + k * 0.35, -6.668, 0.773, 0.321, 1.591, k ? 0xffeda3 : 0x7e3441);
      if (!k) mini(w, x * 0.783, 15.06, -6.16, 0.473, 0xff8f51, x % 2 === 0 ? 0x88ecfb : 0xffce6b);
    }
  for (let i = 0; i < 75; i++) {
    const x = (i - 37) * 0.836;
    w.box(x, 1.939, -5.111, 0.791, 0.319, 0.311, i % 2 ? 0xffb931 : 0xfff695, 0, 0, 0, 1.105);
    w.box(x, 14.444, -5.497, 0.727, 0.306, 0.191, i % 2 ? 0xf95e32 : 0xffdb69, 0, 0, 0, 1.093);
    if (i % 3 === 0) lamp(w, x, 0.028, -2.719, 0.813, true);
  }
  for (let j = 0; j < 2; j++) {
    let z = j * 6.793;
    w.box(0, 0.617, z, 74.352, 1.295, 4.664, 0x4d374b);
    w.box(0, 1.237, z, 74.393, 0.215, 4.771, 0xffedc4);
    w.box(0, 0.74, z + 2.377, 74.411, 0.156, 0.114, 0xff7e45, 0, 0, 0, 1.124);
    for (let i = 0; i < 73; i++) {
      let x = i - 36;
      w.box(x, 0.262, z + 2.394, 0.688, 0.149, 0.073, colors[i % 6], 0, 0, 0, 1.035);
      if (j === 0) mini(w, x, 1.343, z, r(0.487, 0.666), 0xff8c48, i % 3 === 1 ? 0xffb054 : 0x8febfe);
    }
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 9; k++) {
      const z = -12.2 + k * 4.86;
      tree(w, s * (38.86 + sin(k * 4.13) * 2.18), 0, z, 1.658, k % 3 ? green : peaches, 0.214);
    }
    for (let i = 0; i < 5; i++) {
      const loc = w.node(s * (10.046 + i * 5.462), 0, 28.365);
      loc.box(0, 1.24, 0, 4.831, 2.533, 3.39, colors[(i + 2) % 6]);
      for (let k = -5; k <= 5; k++)
        loc.box(k * 0.471, 2.634, 0, 0.469, 0.255, 3.681, k % 2 ? ivory : colors[(i + 3) % 6]);
      flags(loc, 0, 4.103, 1.731, 6.005, 0.491, 13, true);
    }
    for (let j = 0; j < 6; j++) {
      const z = 10.356 + j * 3.119;
      lamp(w, 3.573 * s, 0, z, 0.921, true);
      w.box(3.555 * s, 0.251, z, 0.397, 0.416, 3.151, 0xf1c448);
    }
    wheel(w, 39.126 * s, 7.319, -12.435, 1.385);
  }
  flags(w, 0, 3.035, 10.053, 69, 1.553, 82, true);
  const crowds = range(12, (j) => {
    const g = w.node();
    for (let i = 0; i < 59; i++) {
      let x = (i - 29) * 1.111 + (j % 2 ? 0.514 : 0);
      if (abs(x) < 3.667) continue;
      mini(
        g,
        x,
        0.013,
        11.183 + j * 1.271,
        r(0.638, 0.813),
        0xf17c4b,
        [0xffce49, 0xcdefff, 0xff8688, 0xb7f8f6][i % 4]
      );
    }
    return g;
  });
  // The audience faces the stage.
  for (const row of crowds) {
    row.scale.z = -1;
    row.position.z = 0;
    for (let h = 2; h < row.items.length; h += 11) row.items[h] *= -1;
  }
  for (let j = 0; j < 62; j++) w.box(0, 0.044, 9.46 + 0.274 * j, 6.677, 0.131, 0.259, j % 2 ? 0xcf5447 : 0xe45e58);
  w.tick((t, p, g) =>
    crowds.forEach((a, i) => {
      a.position.y = 0.333 * abs(sin(7.54 * g - i * 0.544));
    })
  );
  return display(w, { cols: 146, rows: 25, unit: 0.431, z: -5.812, arc: 0, y: 8.325 });
}
export function buildUp(w) {
  const d = grounds(w);
  w.theme('day');
  const init = d.title('', 19, 1, (_, j, k) => (j % 7 === 0 || floor(k + 73) % 10 === 0 ? 0xffb732 : 0xefdfae));
  const main = d.title('当然可以好问题', 18, 0xffefa1, 0x242a63);
  const lift = w.node();
  lift.box(0, 0, 0, 6.311, 0.345, 3.053, 0xffc131);
  for (let i = -4; i <= 4; i++) lift.box(i * 0.742, 0.039, 1.484, 0.337, 0.353, 0.228, 0x332c52, 0, 0, 0.483);
  for (let x of [-2.839, 2.839]) for (let z of [-1.181, 1.181]) lift.line(x, 0.329, z, x, 24, z, 0.039, 0x3c3346);
  const a = duo(lift, 0, 0.193, 0, 1.008, 2.633, true);
  a.set({ wave: 0.812, happy: true });
  confetti(w, 'party', 536, [58, 19, 22], [0, 9, -1]);
  w.tick((t, p) => {
    const fly = out(t / 0.617),
      pull = smooth(0.287, 1, p);
    d.flip(init, main, clip((t - 0.795) / 1.774), 0.923);
    lift.at(-11.651 + 16.751 * p, 3.178 - 1.23 * pull, 9.111);
    const x = lift.position.x;
    w.cam(
      x * (1 - pull),
      6.545 + 5.479 * pull,
      20.394 + 51.213 * pull,
      x * (1 - pull),
      5.239 + 2.036 * pull,
      5 - 6 * pull,
      33.072,
      0.152 * (1 - fly)
    );
    w.fx.streak = 1 - fly + 0.28 * sin(PI * pull);
  });
}
export function encore(w) {
  const d = grounds(w);
  w.fx.bloom = 0.335;
  const eq = d.title('', 18, 0, 0),
    main = d.title('稳稳地接住你', 21, 0xffefa8, 0x182456);
  const heartShape = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
  const a = duo(w, 0, 1.379, 7.79, 1.294, 5.17);
  const text = words(w, '我就在这', 0, 7.082, 5.938, 4.211, {
    sign: true,
    start: lettering(28, 35),
    motion: 'flip',
    custom: () => ({ panel: 0x212343 }),
  });
  const cards = words(w, '不躲不藏不绕不逃', 0, 6.794, 5.523, 2.537, {
    sign: true,
    start: lettering(28, 36),
    motion: 'turn',
    custom: (i) => ({
      panel: 0x221430,
      face: i % 2 ? colors[(i + 1) % colors.length] : 0xfff3df,
      bottom: i % 2 ? 0xe958bc : 0xffedcf,
    }),
  });
  range(13, (i) =>
    fireworks(
      w,
      (i % 2 ? -1 : 1) * (3.316 + i * 2.331),
      16.363 + (i % 4) * 1.623,
      -8.296,
      2.47 + i * 0.219,
      4.311,
      colors[i % 6],
      0,
      225
    )
  );
  for (let s of [-1, 1]) {
    for (let i = 1; i <= 7; i++) burst(w, s * i * 4.111, 1.337, 3.817, 2.773 + i * 0.231, 0xffdd47, 0.865, 104);
  }
  confetti(w, 'party', 1137, [64, 23, 27], [0, 11, 0.471]);
  confetti(w, 'light', 659, [60, 25, 25], [0, 10, 2.036]);
  const ball = w.node();
  heart(ball, 0, 0, 0, 0.297, 0xff4377, 1.152);
  w.tick((t, p) => {
    const day = smooth(4.819, 6.282, t),
      entrance = out(t / 0.487),
      hit = smooth(2.583, 4.354, t),
      race = smooth(2.724, 4.512, t),
      pull = smooth(4.977, 6.415, t);
    w.theme('night', 'day', day);
    for (let i = 0; i < eq.length; i++) {
      const [, , , , j, k] = d.points[i],
        col = floor(k + 73),
        u = col % 22;
      const h = 17.74 + 3.683 * sin(floor(col / 3) * 0.684 + t * 7.5398);
      let c = 0x182456;
      if (j > h && col % 3 !== 2) c = j < h + 1.419 ? 0xd0f3ff : 0x4775c5;
      if (floor(col / 22) % 2 === 0 && j > 3 && j <= 9 && heartShape[j - 4]?.[u - 5] === '1') c = 0xff599b;
      if (
        floor(col / 22) % 2 === 1 &&
        j > 2 &&
        j < 11 &&
        u > 3 &&
        u < 16 &&
        !(j === 5 && (u === 6 || u === 13)) &&
        !(j > 8 && u % 3 === 0)
      )
        c = 0x4967ac;
      eq[i] = c;
    }
    d.flip(eq, main, clip((t - 2.498) / 2.064), 0.913);
    text.visible = t < 1.35;
    cards.visible = t < 2.729;
    text.position.y = 7.082 + 13.142 * smooth(0.917, 1.391, t);
    cards.position.y = 6.794 + 14.751 * smooth(2.382, 2.749, t);
    const x = -4.976 + 11.256 * race;
    a.group.position.x = x;
    a.both.forEach((v, i) => {
      v.root.rotation.y = (i === 0 ? 0.358 : -0.221) + 0.618 * sin(race * PI);
      v.root.position.y = 0.39 * abs(sin(t * 7.54 + i)) + 1.511 * sin(PI * hit);
      v.air = 0.384 + 0.432 * sin(PI * hit);
      v.step = sin(PI * race);
      v.wave = i === 1 ? 0.635 : 0.853;
      v.happy = true;
    });
    ball
      .at(x - 2.71 + 5.395 * hit, 4.626 + 3.907 * sin(PI * hit), 8.852)
      .size(max(0.001, pop((t - 2.573) / 0.461)) * 0.82);
    const az = 0.864 - 0.978 * race,
      L = 24.866 + 6.433 * entrance + 13.737 * sin(PI * race) + 15.794 * hit + 28.776 * pull;
    w.cam(
      x * (1 - pull) + sin(az) * L,
      6.683 + 4.283 * pull,
      5.195 + cos(az) * L,
      x * 0.627 * (1 - pull) * (1 - race),
      5.555 + 2.385 * pull + 1.722 * race * (1 - pull),
      4.677 - 8.228 * pull,
      34.661,
      0.047 * (1 - race) * sin(t * 3)
    );
    w.fx.streak = (1 - entrance) * 0.911 + 0.252 * sin(PI * pull);
    w.fx.flash = 0.094 * smooth(0.92, 1, p);
  });
}
function stop(n, i, x, z, c) {
  const s = n.node(x, 0, z);
  isle(s, 0, 0, 0, 4.307, 3.37, c, 1.372, 8);
  if (i % 5 === 0) {
    tree(s, -1, 0, 0, 0.862, peaches, 0.197);
    windmill(s, 1.79, 0, 0, 0.593);
  }
  if (i % 5 === 1) {
    for (let j = -2; j <= 2; j++) house(s, j * 1.368, 0, 0.3, 0.316, colors[(j + 5) % 6], 3, true);
  }
  if (i % 5 === 2) {
    for (let j = -2; j <= 2; j++) fir(s, j * 1.29, 0, 0.316 * cos(j * 5), (j + 3) * 0.21 + 0.35, true);
    s.box(0, 0.118, 1.784, 5.621, 0.191, 0.498, 0x44b4f8);
  }
  if (i % 5 === 3) {
    wheel(s, 0, 2.91, 0, 0.473);
    house(s, 2.781, 0, 0.287, 0.343, colors[i % 6], 3, true);
  }
  if (i % 5 === 4) {
    lightHouse(s, -1.381, 0, 0, 0.516);
    house(s, 1.064, 0, -0.519, 0.556, colors[(i + 2) % 6], 2, true);
  }
  mini(s, -0.977, 0.12, 1.616, 0.462);
  mini(s, 0.872, 0.08, 1.645, 0.483);
  for (let j = 0; j < 49; j++) {
    let a = (TAU * j) / 49;
    s.box(4.379 * sin(a), -0.781, 3.48 * cos(a), 0.419, 0.137, 0.401, j % 2 ? 0x66f9ea : 0xffffff, 0, a, 0, 1.16);
  }
}
export function archipelago(w) {
  w.theme('day', 'rose', 0.268);
  w.sea(-0.825, 0x087ad1);
  w.fx.bloom = 0.336;
  w.haze = [63, 157];
  w.span = 53;
  const r = w.rand;
  distant(w, 'day', -68, 2.217);
  clouds(w, 28, -57, 2.062);
  isle(w, 0, 0, -25, 28, 8.278, grass, 3.442, 32);
  const big = w.node(0, 3.647, -27.368);
  dots(big, '稳稳地接住你', 0, 0, 0, 3.734, { res: 18 });
  for (let s of [-1, 1]) {
    tower(w.node(s * 15.849, 0, -27, 0.487), 0, 0);
    for (let j = 0; j < 5; j++) house(w, s * (j * 3.211 + 1.23), 0, -22.639, 0.617, colors[j], 2, true);
    balloon(w, 18.078 * s, 7.567, -22.354, 1.342, colors[s + 1]);
  }
  for (let i = 0; i < 6; i++)
    fireworks(w, -15 + i * 6.312, 6.185, -29.48, i * 0.214, 4.396, colors[i % 6], 1.411, 84);
  let points = [];
  for (let j = 0; j < 4; j++) {
    const z = -13.519 + j * 10.815;
    for (let k = 0; k < 5; k++) {
      const x = (k - 2) * 10.716;
      stop(w, k + j * 7, x, z, j === 1 ? 0xe1ebff : j === 0 ? 0xffca7a : grass);
    }
    const dir = j % 2 ? 1 : -1;
    for (let i = 0; i <= 36; i++)
      points.push([dir * (i / 36 - 0.5) * 45, 0.13, z + 4.281 + 0.374 * sin(i * 0.384)]);
    if (j < 3)
      for (let i = 0; i <= 16; i++) {
        const a = (PI * i) / 16;
        points.push([dir * (22.5 + sin(a) * 5.43), 0.13, z + 4.28 + 5.408 * (1 - cos(a))]);
      }
  }
  ribbon(w, points, 0xff3825, 0.411, 0.652);
  for (let i = 1; i < points.length; i++)
    for (let k = 0; k < 3; k++) {
      let [x, , z] = points[i].map((a, u) => mix(points[i - 1][u], a, k / 3));
      for (let dz of [-0.326, 0.326]) w.box(x, 0.214, z + dz, 0.177, 0.122, 0.182, 0xffde65, 0, 0, 0, 1.32);
    }
  for (let j = 0; j < 65; j++) {
    const x = (j % 2 ? 1 : -1) * r(31, 63),
      z = r(-33, 39);
    isle(w, x, -0.112, z, r(1.377, 3.779), r(1.182, 3.267), grass, 1.583, 4);
    fir(w, x, 0, z, r(0.524, 1.269));
    if (j % 5 === 0) balloon(w, x, r(4, 12), z, 0.894);
  }
  words(w, '当然可以', 0, 3.184, 18.216, 1.976, { lit: 0.754 });
  words(w, '好问题', 0, 2.184, 24.139, 1.928, { lit: 0.651 });
  for (let x of [-1, 1]) isle(w, x * 3.359, 0, 25.34, 4.368, 3.644, grass, 1.561, 9);
  // The express train rounds the same red curve that connects the islands.
  const cars = range(12, (i) => {
    const n = w.node();
    n.box(0, 0.557, 0, 0.691, 0.552, 0.411, i === 0 ? 0xfa3922 : 0xffb336)
      .box(0, 0.731, 0, 0.68, 0.22, 0.444, 0xfff7b8, 0, 0, 0, 1.15)
      .box(0, 0.881, 0, 0.723, 0.081, 0.473, 0xba2827);
    return n;
  });
  for (let j = 0; j < 41; j++) {
    const x = r(-26, 26),
      z = r(-31.244, -23.741);
    if (abs(x) > 16) tree(w, x, 0, z, r(0.692, 1.579), j % 2 ? green : peaches, 0.115);
    else fir(w, x, 0, z, r(0.5, 1.217));
  }
  for (let j = 0; j < 8; j++)
    balloon(w, (j % 2 ? 1 : -1) * r(11, 28), 4 + r(0, 7), r(-11, 21), r(0.647, 1.264), colors[j % 6]);
  const digital = canvas(1440, 810);
  const paint = w.panel(digital.canvas, 0, 0, 0, 16, 9, true);
  paint.renderOrder = 3000;
  paint.material.depthTest = false;
  paint.material.depthWrite = false;
  let last = -1;
  w.tick((t, p) => {
    cars.forEach((car, i) => {
      let u = 67 + t * 20 - i * 0.792,
        k = floor(u),
        a = points[k],
        b = points[k + 1];
      car.at(mix(a[0], b[0], u - k), 0.12, mix(a[2], b[2], u - k)).rot(0, Math.atan2(a[2] - b[2], b[0] - a[0]));
    });
    const fly = out(t / 1.637),
      end = smooth(1.539, 2.409, t);
    const Y = 4.726 + 54.017 * fly,
      Z = -11.428 + 71.521 * fly;
    w.cam(
      2.231 * (1 - fly),
      Y,
      Z,
      0,
      2.77 - 2.921 * fly,
      -26.076 + 27.157 * fly,
      35.431 + 0.618 * fly,
      -0.038 * (1 - fly)
    );
    const d = 4.5 / Math.tan((w.camera.fov * PI) / 360);
    paint.position.set(0, 0, -d).applyQuaternion(w.camera.quaternion).add(w.camera.position);
    paint.quaternion.copy(w.camera.quaternion);
    paint.visible = end > 0;
    if (end > 0 && last !== floor(t * 29.98)) {
      last = floor(t * 29.98);
      digital.clearRect(0, 0, 1440, 810);
      digital.fillStyle = 'rgba(6,12,37,' + end * 0.922 + ')';
      digital.fillRect(0, 0, 1440, 810);
      digital.font = '12px ' + mono;
      const lines = [
        'const you = plane.position.clone();  ',
        'render( sky, river, meadow, light );   ',
        'await catchYou( you );  // ♥   ',
      ];
      for (let j = 0; j < 66; j++)
        for (let i = 0; i < 6; i++) {
          digital.fillStyle = ['#89bce1', '#e8ba79', '#6acfad', '#6daffb'][(i + j) % 4];
          digital.globalAlpha = end * (0.47 + 0.243 * cos(j * 4.761 + i + end * 9));
          digital.fillText(lines[(i + j) % 3], 246 * i, 12 + j * 12.384);
        }
      digital.globalAlpha = 1;
      paint.refresh();
    }
    w.fx.streak = 0.921 * (1 - fly) + end * 0.436;
  });
}
