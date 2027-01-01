import { PI, TAU, cos, sin, mod, mix, pop, smooth, range } from '../world.js';
import { tree, meadow, clouds, distant, balloon, peaches, green, flowers, windmill, isle } from '../nature.js';
import { flags, lightHouse, house } from '../town.js';
import { drape, disc, ring, halo, shaft } from '../lantern.js';
import { star } from '../cast.js';
import { words } from '../type.js';
import { groupBatch } from '../sky/motion.js';
import {
  dark,
  iron,
  cream,
  cyan,
  red,
  yellow,
  rose,
  mint,
  peach,
  white,
  sides,
  inks,
  round,
  emblem,
  deck,
  speaker,
  monitors,
  stageSides,
  marquee,
  dust,
  cannons,
  audience,
} from './rig.js';

export function petals(n, x, y, z, r, c, flat = false, num = 14) {
  const head = n.node(x, y, z, r / 4.681);
  const leaves = range(num, (i) => {
    const a = (i * TAU) / num;
    const q = head.node().rot(0, 0, a);
    const petal = q.node(0, 1.593, -0.127);
    const colors = [c, 0xf79014, 0xffdb44];
    for (let j = 0; j < 7; j++) {
      const w = [0.453, 0.863, 1.127, 1.326, 1.18, 0.847, 0.417][j];
      petal
        .box(0, 0.246 + j * 0.403, -j * 0.05, w, 0.436, 0.409, c, 0, 0, 0, 0.14)
        .box(
          0,
          0.23 + j * 0.409,
          0.084 - j * 0.05,
          w * 0.403,
          0.415,
          0.297,
          flat ? white : colors[(i + j) % 2 ? 2 : 1],
          0,
          0,
          0,
          0.213
        );
    }
    return petal;
  });
  if (!flat) {
    disc(head, 0, 0, 0, 1.88, 0.768, 0x8b3e2d, 0.079);
    ring(head, 0, 0, 0.391, 1.68, 0.126, 0.092, cream, 0.38);
    for (let j = 0; j < 38; j++) {
      const a = (j * TAU) / 38;
      head.box(1.532 * sin(a), 1.532 * cos(a), 0.401, 0.103, 0.1, 0.144, yellow, 0, 0, a, 0.689);
    }
    emblem(head, 0, 0, 0.473, 1.264);
  }
  return { head, leaves };
}
function curtain(o, day) {
  const { w } = o;
  for (const s of sides) {
    const g = drape(w, s * 6.268, 10.84, -0.519, 12.6, 12.2, day ? 0xe2444d : 0x882044);
    g.box(-s * 6.211, -5.625, 0.59, 0.101, 11.72, 0.237, yellow, 0, 0, 0, 0.8);
    o.on(() => {
      const delta = day ? 0.28 + 10.838 * pop((o.raw - 1.81) / 1.17) : 0.33 * smooth(1.34, 1.81, o.raw);
      g.position.x = s * (6.274 + delta);
      g.rotation.z = s * 0.034 * smooth(1.41, 2.31, o.raw);
    });
  }
}
function sunrise(o) {
  const { w, id } = o,
    r = w.rand;
  w.theme('day');
  w.haze = [21, 88];
  w.shadow = 0.637;
  w.dream = 0;
  w.sun.set(-0.53, 0.968, 0.563).normalize();
  w.fx.bloom = 0.234;
  clouds(w, 32, -36, 1.441);
  distant(w, 'day', -53, 1.344);
  if (['daisy', 'wind', 'boss', 'keys'].includes(id)) {
    meadow(w, 63, 54, -1.195, 1);
    for (let i = 0; i < 41; i++) {
      const a = (i * TAU) / 41,
        d = r(15, 29);
      tree(w, d * sin(a), -1.296, d * cos(a), r(0.736, 1.671), i % 2 ? peaches : green, 0.304);
      if (i % 2) flowers(w, d * 0.733 * sin(a), -1.153, d * 0.733 * cos(a), 4.511, 3.418, 45, 1.042);
    }
    for (const s of sides) {
      for (let j = 0; j < 3; j++)
        flowers(w, s * (5.883 + j * 0.573), -1.17, -5.002 + 4.722 * j, 3.522, 3.784, 65, 1.772);
      flags(w, s * 8, 6.421, -5.072, 13.211, 1.604, 17, true);
    }
    audience(o, id === 'daisy' ? 8 : 4, {
      radius: 6.76,
      angle: 1.717,
      gap: 1.05,
      floor: -1.21,
      rise: 0.138,
      size: 0.803,
    });
  }
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? 1 : -1) * r(7.234, 29);
    balloon(w, x, r(5.842, 14.31), r(-34, -11), r(0.849, 1.794), inks[i % 6]);
  }
}
function heartArc(n, x, y, z, size, c) {
  const g = n.node(x, y, z, size);
  const point = (t) => [
    Math.pow(sin(t), 3),
    0.8125 * cos(t) - 0.3125 * cos(t * 2) - 0.125 * cos(t * 3) - 0.0625 * cos(t * 4),
    0,
  ];
  for (let j = 0; j < 76; j++) {
    const a = point((TAU * j) / 76),
      b = point(((j + 1) * TAU) / 76);
    g.line(...a, ...b, 0.103, c, 0.58);
    g.box(a[0], a[1], 0.057, 0.037, 0.036, 0.043, white, 0, 0, 0, 1.58);
  }
  return g;
}
export { heartArc };
function ship(o) {
  const { w, deck: n } = o;
  w.sea(-1.637, 0x159bbf);
  for (const s of sides) {
    const land = w.node(s * 18, -1.267, -13.43);
    isle(land, 0, 0, 0, 9, 5);
    lightHouse(land, -s * 3.637, 0, 0, 1.677);
    for (let i = 0; i < 3; i++) house(land, s * (1.545 + i * 2.888), 0, -0.897, 0.621, i % 2 ? red : mint, 2);
    o.on(() => (land.position.z = -16.176 + o.p * 12.351));
  }
  for (let i = 0; i < 21; i++) {
    const z = (i - 10) * 0.651;
    const l = 6.25 - Math.pow((i - 10) / 10, 4) * 5.341;
    n.box(0, -0.711, z, l * 2, 1.396, 0.662, i % 2 ? 0xeea65b : 0xe59845).box(
      0,
      -1.41,
      z,
      l * 2 + 0.063,
      0.424,
      0.682,
      red
    );
    for (const s of sides) n.box(s * l, -0.324, z, 0.263, 0.676, 0.677, white);
  }
  n.box(0, 5.93, -5, 0.241, 12.341, 0.294, 0x6c392d);
  for (const s of sides) {
    for (let j = 0; j < 18; j++) {
      const l = (18 - j) * 0.374;
      n.box(
        s * (0.384 + l / 2),
        2.433 + j * 0.482,
        -4.91 + 0.886 * sin(j * 0.189),
        l,
        0.516,
        0.23,
        j % 6 < 2 ? (s < 0 ? red : mint) : cream
      );
    }
    n.line(0, 11.916, -5, s * 5.584, 0.038, 0.63, 0.079, dark);
    speaker(n, 4.715 * s, 0.022, -2.243, 0.974, cyan);
    flags(n, s * 3.81, 9.271, -3.513, 7.424, 1.288, 12);
  }
  emblem(n, 0, 6.742, -3.383, 1.637, yellow);
  for (let j = 0; j < 11; j++) n.box(1.876 - j * 0.161, 11.996, -4.948, 0.201, 0.081 + j * 0.071, 0.158, red);
  const r = w.rand;
  const foam = groupBatch(w, 464, (i) => ({
    color: i % 4 ? cream : cyan,
    glow: 0.384,
    x: r(0, 1),
    s: r(0.076, 0.354),
    z: r(-18, 13),
    side: i % 2 ? 1 : -1,
  }));
  o.on(() => {
    n.position.y = 0.12 * sin(o.live * 2.56);
    n.rotation.z = 0.038 * sin(o.ph * 0.796);
    foam.render((q) => {
      const z = mod(q.z - o.live * 9.55, 29) - 19;
      return [q.side * (6.52 + q.x * 1.399 + 0.23 * Math.max(0, -z)), -1.583 + q.s * 0.72, z, q.s, 0.097, q.s * 3];
    });
  });
  monitors(n);
}
function speakers(o) {
  const { deck: n } = o;
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 3; j++) speaker(n, (i - 3) * 1.982, 0.047 + j * 1.893, -5.19, 0.635, j % 2 ? rose : yellow);
  n.box(0, 4.257, -4.187, 10.799, 6.115, 0.44, dark);
  for (const s of sides) {
    speaker(n, s * 3.941, 1.154, -3.131, 1.52, yellow);
    disc(n, s * 2.134, 5.01, -3.399, 1.382, 0.551, iron, 0.18);
    for (let j = 0; j < 3; j++)
      ring(n, s * 2.134, 5.01, -3.022, 1.364 - 0.192 * j, 0.084, 0.084, j % 2 ? red : cyan, 0.756, 32);
    disc(n, s * 2.134, 5.01, -2.934, 0.731, 0.175, dark, 0.02);
    n.box(s * 2.134 - 0.186, 5.264, -2.803, 0.263, 0.272, 0.149, cream, 0, 0, 0, 1.17);
    const brow = n.node(s * 2.047, 6.37, -2.852);
    brow.box(0, 0, 0, 2.169, 0.236, 0.315, yellow, 0, 0, 0, 1.161);
    o.on(() => (brow.rotation.z = mix(0.379, -0.242, smooth(17.62, 18.45, o.raw)) * s));
  }
  const dots = range(17, (i) =>
    n.node((i - 8) * 0.222, 3.55, -2.747).box(0, 0, 0, 0.217, 0.224, 0.211, red, 0, 0, 0, 1.372)
  );
  o.on(() =>
    dots.forEach((q, i) => {
      q.position.y = 3.081 + mix(-1, 1, smooth(17.452, 18.486, o.raw)) * (Math.pow((i - 8) / 8, 2) * 0.859 - 0.279);
    })
  );
}
function giantKeys(o) {
  const { deck: n } = o;
  const tiles = range(23, (i) => {
    const g = n.node((i - 11) * 0.681, -0.185, -0.63);
    g.box(0, 0, 0, 0.661, 0.347, 9.663, cream).box(0, -0.171, 4.834, 0.587, 0.116, 0.049, red, 0, 0, 0, 0.58);
    if (![2, 6].includes(i % 7)) g.box(0.32, 0.366, -3.67, 0.464, 0.379, 3.235, dark);
    return g;
  });
  const taps = range(9, (i) => {
    const q = n.node((i - 4) * 1.511, 3.76, -6.725);
    disc(q, 0, 0, 0, 0.669, 0.3, 0xe67916, 0.46);
    disc(q, 0, 0, 0.133, 0.575, 0.139, yellow, 0.61);
    ring(q, 0, 0, 0.236, 0.518, 0.061, 0.051, white, 0.84, 22);
    star(q, 0, 0, 0.27, 0.623, cream, 1.06);
    return q;
  });
  o.on(() => {
    const f = smooth(20.757, 23.214, o.raw);
    tiles.forEach((q, i) => (q.position.y = -0.185 - 0.214 * Math.exp(-((i - f * 22) ** 2) * 0.65)));
    taps.forEach((q, i) => {
      q.position.y = 3.678 + 1.171 * Math.exp(-((i - f * 8) ** 2) * 0.78) + 0.331 * cos(o.ph * 0.521 + i);
      q.rotation.y = 0.43 * sin(o.ph + i * 0.564) + f * PI * 2;
    });
  });
  stageSides(o, { x: 7.955, h: 6.809, z: -5.732, c: red });
}
function basket(o) {
  const { w, deck: n } = o;
  w.sea(-19.8, 0x3fa7ca);
  for (let i = 0; i < 21; i++) {
    const a = (TAU * i) / 21;
    isle(w, sin(a) * 18, -9.6 + 2 * sin(i * 1.194), cos(a) * 18, 3.5, 2.7);
  }
  for (let i = 0; i < 6; i++)
    n.box(0, -0.19 - i * 0.263, -1, 11.622 - i * 0.349, 0.284, 7.708 - i * 0.178, i % 2 ? 0xa05134 : 0xcd7641);
  n.box(0, -0.082, -1, 11.883, 0.203, 7.877, 0xeda358);
  for (let i = -8; i <= 8; i++) n.box(0.567 * i, -0.838, 2.724, 0.177, 1.421, 0.183, 0xffce6c);
  emblem(n, 0, -0.788, 2.974, 0.802);
  for (const v of sides)
    for (const s of sides) {
      n.line(s * 5.597, 0, -1 + v * 3.539, s * 6.722, 7.638, -1 + v * 4.667, 0.131, 0x934625);
      n.line(s * 5.597, 0, -1 + v * 3.539, s * 9.672, 8.661, -1 + v * 2.431, 0.071, cream);
      balloon(n, s * 6.724, 7.799, -1 + v * 4.666, 3.003, s * v === 1 ? red : yellow);
      balloon(n, s * 9.674, 8.799, -1 + v * 2.431, 1.743, v < 0 ? cyan : rose);
    }
  flags(n, 0, 5.677, -4.913, 12.217, 1.456, 21, true);
  o.on(() => {
    n.position.y = 4.2 * o.p;
    n.rotation.z = 0.037 * sin(o.ph * 0.526);
  });
}
export function festival(o) {
  const { w, deck: n, id } = o;
  if (id === 'mic') {
    w.theme('backstage');
    w.haze = [9, 37];
    deck(o, { face: dark, rim: yellow });
    curtain(o, false);
    shaft(w, 0, 9.173, 1, 9.841, 2.083, cyan, 0.028, 0.191);
    const shine = halo(w, 0, 2.119, -0.189, 5.482, cyan, 0.81);
    o.on(() => {
      shine.material.opacity = 0.18 + 0.66 * smooth(1.182, 1.762, o.raw);
    });
    dust(o, 196, [cream, yellow], [4, 8, 5], 0, 0.528);
    return;
  }
  sunrise(o);
  if (id === 'sail') return ship(o);
  if (id === 'air') return basket(o);
  if (id === 'keys') return giantKeys(o);
  if (id === 'duet') {
    w.sea(-0.84, 0x18c2da);
    w.theme('day', 'rose', 0.556);
    for (const s of sides) lightHouse(w, s * 19, -0.671, -16.35, 1.359);
    deck(o, { radius: 4.762, face: 0xff9783, band: 0x993d68, rim: cream });
    const arc = heartArc(n, 0, 3.111, -4.527, 4.397, red);
    for (const s of sides) speaker(n, 3.535 * s, 0, -1.749, 0.799, rose);
    dust(o, 251, [cream, rose, 0xff747e], [8, 12, 7]);
    o.on(() => {
      arc.size(4.397 * (0.927 + 0.075 * o.kick) * Math.max(0.01, pop(o.p * 3.33)));
    });
    return;
  }
  if (id === 'boss') {
    deck(o, { face: 0x1ba6bf, band: red, rim: cream });
    speakers(o);
    monitors(n);
    return;
  }
  if (id === 'flag') {
    w.theme('sky', 'rose', 0.294);
    isle(w, 0, -2.1, -0.396, 10.883, 8.337);
    for (const v of sides) {
      for (let j = 0; j < 2; j++) speaker(n, v * 5.239, 0.053 + j * 3.007, -3.053, 1, v === -1 ? cyan : red);
      n.box(v * 4.535, 4.674, -5.628, 0.112, 9.383, 0.112, dark);
      flags(n, v * 5, 7.815, -6.346, 9.414, 1.745, 19, true);
    }
    n.box(0, -1.073, -0.812, 11.387, 2.141, 8.272, yellow).box(0, -0.202, -0.812, 11.664, 0.294, 8.59, red);
    words(n, '1', 0, -1.157, 3.459, 1.565, { face: cream, stroke: false, depth: 0.16 });
    const banner = n.node(0, 5.2, -5.091);
    banner.box(0, 0, 0, 7.758, 2.043, 0.212, red);
    marquee(banner, '第一名', 0, 0, 0.129, 4.851, '#fff0b5', '#d63041');
    cannons(o, 4.41, -1.32, 6);
    return;
  }
  const daisy = id === 'daisy';
  deck(o, { face: 0xf18b51, band: 0xe04557, rim: cream });
  for (const s of sides) {
    windmill(w, s * (daisy ? 14.91 : 8.74), -1.12, daisy ? -12.849 : -8.114, daisy ? 2.173 : 3.267);
    for (let i = 0; i < 5; i++) flowers(n, 5.39 * s, -0.18, -3.321 + i * 1.294, 2.234, 2.223, 19, 0.828);
  }
  if (daisy) {
    curtain(o, true);
    const bloom = petals(n, 0, 4.597, -6.299, 5.061, yellow);
    for (const v of sides) {
      const g = petals(n, v * 6.138, 4.419, -5.871, 2.981, v > 0 ? rose : peach);
      g.head.rotation.z = v * 0.272;
      n.box(v * 6.18, 1.931, -5.927, 0.333, 4.694, 0.413, mint);
    }
    stageSides(o, { x: 6.26, bar: false, h: 4.43, z: -1.569, beam: false });
    o.on(() => {
      const a = pop((o.raw - 1.82) / 1.524);
      bloom.head.rotation.z = 0.126 * o.live;
      bloom.leaves.forEach((q, i) => q.rot(1.377 * (1 - a) + 0.092 * sin(o.ph + i * 0.577), 0, 0));
      w.fx.flash = 0.074 * (1 - smooth(1.815, 2.11, o.raw));
    });
    dust(o, 496, [0xffcea9, cream, yellow, 0xff8988], [16, 12, 11], -0.411, 1.659);
  } else {
    round(w, 0, -0.861, -0.63, 4.862, 0.544, iron);
    const pole = w.node(0, -0.831, -0.63);
    for (let i = 0; i < 9; i++) pole.box(0, 0.312 + i * 0.593, 0, 4.76, 0.601, 4.596, i % 2 ? red : white);
    flags(n, 0, 6.397, -6.281, 14, 1.755, 28, true);
    speaker(n, -4.66, 0, -2.72, 1.069, red);
    speaker(n, 4.66, 0, -2.72, 1.069, red);
    o.on(() => {
      const up = smooth(6.809, 8.954, o.raw);
      n.position.y = 5.11 * up;
      pole.size(1, 0.018 + up * 0.951, 1);
      w.lightCenter.y = 2 + n.position.y;
    });
    cannons(o, 4.611, 0.141, 7.716, [yellow, cream, rose], 4);
  }
  monitors(n);
}
