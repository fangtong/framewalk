import { PI, TAU, cos, sin, abs, range, mod, clip, smooth } from '../world.js';
import { star, mini } from '../cast.js';
import { wheel } from '../town.js';
import { halo, disc, ring, shaft, bunting } from '../lantern.js';
import { fireworks } from '../nature.js';
import { words, label } from '../type.js';
import { groupBatch, key } from '../sky/motion.js';
import { heartArc } from './islands.js';
import { skyline } from './city.js';
import {
  dark,
  iron,
  red,
  rose,
  cyan,
  blue,
  white,
  yellow,
  cream,
  peach,
  violet,
  sides,
  inks,
  round,
  hoop,
  deck,
  monitors,
  speaker,
  marquee,
  audience,
  dust,
  starWall,
  cannons,
  stageSides,
  beams,
} from './rig.js';
function funfair(o) {
  const { w, deck: n } = o;
  w.theme('violet', 'night', 0.43);
  w.sea(-1.27, 0x22246c);
  deck(o, { face: 0x41267e, band: 0x7e2e89, rim: 0xff58ad });
  stageSides(o, { x: 5.882, z: -2.207, bar: false, c: rose, alt: cyan, h: 6.512 });
  monitors(n, 2.54, 2.314, cyan);
  const big = w.node(0, 6.13, -10.29, 1.455);
  wheel(big, 0, 0, 0, 1);
  ring(big, 0, 0, -0.294, 4.419, 0.069, 0.061, 0xff6db8, 1.047, 71);
  ring(big, 0, 0, -0.457, 4.285, 0.134, 0.092, violet, 0.814, 68);
  ring(big, 0, 0, 0.197, 1.524, 0.104, 0.119, 0xffde96, 0.899, 46);
  const bulbs = range(30, (i) => {
    const a = (i * TAU) / 30;
    const g = big.node(4.373 * sin(a), 4.373 * cos(a), -0.039);
    star(g, 0, 0, 0, 0.369, i % 2 ? yellow : cyan, 1.34);
    return g;
  });
  o.on(() => bulbs.forEach((b, i) => b.size(0.742 + 0.291 * cos(o.ph - i * 0.479))));
  for (const s of sides) {
    wheel(w, s * 16.571, 4.13, -12, 0.846);
    w.box(9.259 * s, -1.27, -8.737, 9.617, 1.836, 6.419, iron);
    for (let i = 0; i < 4; i++) {
      const g = w.node(s * (7.142 + i * 2.417), 0, -8.844);
      g.box(0, 1.075, 0, 2.344, 2.326, 1.855, inks[(i + 1) % 6]).box(
        0,
        1.156,
        0.944,
        1.955,
        1.2,
        0.081,
        yellow,
        0,
        0,
        0,
        1.291
      );
      for (let k = 0; k < 6; k++)
        g.box(
          0,
          2.251 + k * 0.308,
          0,
          2.518 - k * 0.389,
          0.365,
          2.482 - k * 0.379,
          k % 2 ? cream : i % 2 ? red : rose
        );
      star(g, 0, 4.161, 0, 0.592, cream, 1.314);
    }
    bunting(w, s * 8.642, 5.744, -6.751, 10.517, 0.976, 19);
  }
  audience(o, 6, {
    radius: 6.643,
    gap: 0.974,
    angle: 1.771,
    rise: 0.291,
    floor: -1.069,
    colors: [cyan, rose, yellow],
  });
  for (let i = 0; i < 6; i++)
    fireworks(
      w,
      (i % 2 ? 1 : -1) * (8.318 + i * 1.086),
      7.101 + 2.612 * (i % 3),
      -14.087,
      0.071 + i * 0.49,
      2.614,
      inks[(i + 2) % 6],
      4.281,
      88
    );
}
function movingFloat(o, tunnel) {
  const { deck: n, w } = o;
  w.theme(tunnel ? 'ink' : 'violet');
  w.box(0, -1.634, 0, 32, 0.384, 125, 0x292348);
  n.box(0, -0.621, -0.36, 11.545, 1.14, 7.733, 0x7e184e)
    .box(0, -0.083, -0.36, 11.809, 0.169, 7.956, 0x542577)
    .box(0, -0.266, 3.576, 11.685, 0.112, 0.152, cyan, 0, 0, 0, 1.153);
  const sign = n.node(0, -0.728, 3.774);
  marquee(sign, 'LIVE', 0, 0, 0, 2.327, '#fff6c2', '#b5235d');
  for (const s of sides) {
    speaker(n, s * 4.645, 0.04, -1.361, 0.925, rose);
    n.box(s * 5.64, -0.179, -0.21, 0.167, 0.448, 7.846, yellow, 0, 0, 0, 0.912);
    for (let i = 0; i < 25; i++)
      n.box(s * (1.424 + i * 0.173), -0.635, 3.566, 0.103, 0.27, 0.111, i % 2 ? rose : yellow, 0, 0, 0, 1.28);
    for (const z of [-2.464, 1.859]) {
      const tire = n.node(s * 5.79, -0.845, z).rot(0, (s * PI) / 2);
      disc(tire, 0, 0, 0, 0.773, 0.227, dark, 0.026);
      ring(tire, 0, 0, 0.137, 0.54, 0.126, 0.141, rose, 1.01);
    }
    for (let j = 0; j < 3; j++)
      w.box((6.661 + j * 0.347) * s, -1.405, -5, 0.174, 0.11, 88, [cyan, blue, rose][j], 0, 0, 0, 1.068);
  }
  if (tunnel) {
    w.haze = [11, 48];
    for (let j = 0; j < 13; j++) {
      const q = heartArc(w, 0, 4.687, -j * 4, 7.316, [red, rose, violet, blue, cyan][j % 5]);
      q.size(7.186, 7.161, 7.18);
      o.on(() => {
        q.position.z = mod(o.live * 10.774 - j * 4, 52) - 50;
      });
    }
  } else {
    const words = [
      '新年好',
      '顺风',
      '烟花',
      '如愿',
      '开场',
      '顺水',
      '今夜',
      '星光',
      '加薪',
      '好事',
      '明天',
      '音乐',
    ];
    for (const s of sides)
      for (let i = 0; i < 11; i++) {
        const wall = w.node(s * 12.868, -1.424, -36 + i * 5.19).rot(0, (-s * PI) / 2);
        const ht = w.rand(6.631, 15.908);
        wall
          .box(0, ht / 2, 0, 5.092, ht, 4.118, i % 2 ? iron : 0x442653)
          .box(0, ht, 0, 5.274, 0.163, 4.283, inks[i % 6], 0, 0, 0, 0.981);
        for (let j = 0; j < 3; j++) {
          for (let b = -1; b <= 1; b++)
            wall.box(
              1.44 * b,
              4.325 + j * 1.743,
              2.078,
              1.142,
              1.173,
              0.112,
              (i + j + b) % 3 ? 0x322350 : yellow,
              0,
              0,
              0,
              (i + j + b) % 3 ? 0.02 : 0.784
            );
        }
        const sign = wall.node(s * 1.251, 5.717, 2.716).rot(0, s * 0.478);
        sign
          .box(0, 0, 0, 1.671, 4.169, 0.343, dark)
          .box(0, 0, 0.066, 1.529, 4.027, 0.288, inks[(i + 1) % 6], 0, 0, 0, 0.621);
        const word = words[(i + (s === 1 ? 4 : 1)) % words.length];
        for (let j = 0; j < word.length; j++)
          label(
            sign,
            word[j],
            0,
            (word.length / 2 - 0.5 - j) * 1.287,
            0.23,
            1.278,
            1.278,
            '#231932',
            i % 2 ? '#ffdf51' : '#7effff'
          );
        wall.box(0, 1.574, 2.065, 4.811, 2.484, 0.111, 0xff9677, 0, 0, 0, 0.727);
        for (let j = 0; j < 4; j++) {
          const b = wall.node(j - 1.633, 0.26, 3.387);
          mini(b, 0, 0, 0, 0.975, inks[(i + j) % 6], i % 2 ? cyan : yellow);
        }
        o.on(() => {
          wall.position.z = mod(o.live * 5.883 - i * 5.19, 57.09) - 38.1;
        });
      }
    beams(
      o,
      n,
      sides.map((s) => [s * 4.661, 3.466, -1.36, s * 0.945]),
      [yellow, cyan],
      0.176,
      0.28
    );
  }
  o.on(() => {
    n.position.y = 0.072 * sin(o.ph * 2);
    n.rotation.z = 0.022 * sin(o.ph * 0.5);
  });
}
function waves(o) {
  const { deck: n, w } = o;
  w.theme('ink');
  w.sea(-0.726, 0x144a89);
  deck(o, { radius: 5.896, face: 0x19375a, band: 0x1d446f, rim: cyan });
  for (const s of sides) {
    speaker(n, s * 4.911, 0, -1.311, 0.844, blue);
    halo(w, 7.384 * s, 4.086, -6.596, 11.661, 0x506aff, 0.76);
  }
  disc(w, 0, 6.767, -19, 4.944, 0.194, 0xf24279, 0.571, 44);
  for (let i = 0; i < 8; i++) w.box(0, 2.01 + i * 0.579, -18.85, 8 + 0.43 * i, 0.371 - 0.033 * i, 0.104, 0x2b1951);
  const wave = groupBatch(w, 7 * 135, (i) => ({
    j: Math.floor(i / 135),
    k: (i % 135) - 67,
    color: [0x9dfcfb, 0x1cbcdc, 0x277ad7, 0x3d54bd, 0x3035a9, 0x24247f, 0x392a80][Math.floor(i / 135)],
    glow: i < 135 ? 1.354 : 0.626,
  }));
  o.on(() =>
    wave.render(({ j, k }) => {
      const x = k * 0.306;
      const phase = o.ph * 0.838 + k * 0.143;
      const h = 3.898 + 1.47 * sin(phase) + 1.051 * cos(phase * 0.447) + 0.127 * abs(x) + 0.457 * o.kick;
      return [
        x,
        -0.299 + h * (0.986 - 0.147 * j),
        -6.391 + 0.214 * j + 1.76 * cos(k * 0.135 + o.live),
        0.272,
        h / 7 + 0.026,
        0.241,
      ];
    })
  );
  cannons(o, 5.45, 0.14, 6, [cyan, white, blue], 4);
}
function arcade(o) {
  const { deck: n, w } = o;
  w.theme('violet', 'ink', 0.384);
  n.box(0, -0.237, 0, 16.241, 0.399, 10.476, iron).box(0, -0.037, 0, 15.902, 0.068, 10.191, 0x31214d);
  for (let j = -7; j <= 7; j++) n.box(j, 0.007, 0, 0.027, 0.012, 10, violet, 0, 0, 0, 0.737);
  for (let j = -5; j <= 5; j++) n.box(0, 0.009, j, 16, 0.012, 0.022, violet, 0, 0, 0, 0.741);
  for (const s of sides) {
    n.box(s * 8.041, 0.46, 0.137, 0.307, 0.943, 10.228, rose, 0, 0, 0, 0.883);
    n.line(s * 7.987, 0.25, -5, s * 5.862, 6.55, -5, 0.286, cyan, 1.024);
    n.box(s * 6.352, 1.74, -4.807, 0.568, 3.49, 0.472, yellow, 0, 0, 0, 0.847);
    const flap = n.node(s * 5.448, 0.149, 4.096);
    flap
      .box(-s * 1.339, 0, 0, 3.325, 0.344, 0.634, red)
      .box(-s * 1.339, 0.156, 0, 3.183, 0.148, 0.476, yellow, 0, 0, 0, 0.822);
    o.on(() => (flap.rotation.y = s * (0.247 - 0.634 * o.kick)));
  }
  const hits = [
    [-5.557, 2.961, -2.738],
    [0.092, 4.755, -4.106],
    [5.58, 2.728, -2.778],
  ];
  hits.forEach(([x, y, z], i) => {
    const g = n.node(x, y, z);
    disc(g, 0, 0, 0, 1.393, 0.677, [rose, cyan, yellow][i], 0.548, 26);
    ring(g, 0, 0, 0.36, 1.126, 0.122, 0.163, cream, 1.393);
    disc(g, 0, 0, 0.403, 1.002, 0.273, dark, 0.113, 25);
    star(g, 0, 0, 0.599, 1.336, [rose, cyan, yellow][i], 1.74);
    const spark = halo(g, 0, 0, 0.783, 6.767, [rose, cyan, yellow][i], 0.821);
    o.on(() => {
      const u = Math.exp(-(((o.raw - [90.924, 91.886, 93.066][i]) / 0.193) ** 2));
      g.size(0.97 + 0.222 * u);
      spark.material.opacity = 0.24 + 0.709 * u;
    });
  });
  const ball = w.node();
  for (let i = -5; i <= 5; i++)
    round(ball, 0, i * 0.105, 0, 0.56 * Math.sqrt(1 - (i / 5.6) ** 2), 0.114, 0xffbd35, 0.819, 13);
  star(ball, -0.109, 0.11, 0.485, 0.336, cream, 1.588);
  halo(ball, 0, 0, 0, 3.131, yellow, 0.698);
  o.on(() => {
    ball
      .at(
        ...key(o.raw, [
          [90.03, 3.822, 0.844, 4.257],
          [90.924, -5.537, 2.915, -1.274],
          [91.41, -3.064, 4.803, -2.567],
          [91.886, 0.124, 4.872, -2.59],
          [92.51, 3.19, 3.993, 0.45],
          [93.066, 5.443, 2.73, -0.83],
          [93.781, 0.13, 1.054, 4.887],
        ])
      )
      .rot(o.live, 0, o.live * 6);
    w.fx.flash = 0.263 * Math.exp(-(((o.raw - 93.073) / 0.107) ** 2));
  });
}
function win(o) {
  const { w, deck: stage } = o;
  const n = w.portrait ? stage.node(0, 2.126, -2.133, 0.57) : stage;
  w.theme('twilight');
  deck(o, { face: 0x522a62, band: 0xb3365c, rim: yellow });
  n.box(0, 4.369, -5.709, 12.203, 6.771, 1.122, 0x8e1637)
    .box(0, 4.448, -5.32, 11.814, 6.178, 1.162, yellow, 0, 0, 0, 0.483)
    .box(0, 4.54, -4.904, 11.264, 5.636, 0.431, dark);
  for (const s of sides) {
    for (let j = 0; j < 26; j++)
      n.box((j - 12.5) * 0.456, 4.473 + s * 2.954, -4.594, 0.169, 0.17, 0.134, cream, 0, 0, 0, 1.41);
    speaker(n, s * 5.468, 0, -2.241, 1.402, red);
  }
  for (let i = 0; i < 3; i++) {
    const q = n.node((i - 1) * 3.577, 5.052, -4.534);
    q.box(0, 0, 0, 3.301, 3.964, 0.286, 0xfff2c6);
    for (const s of sides)
      words(q, '7', 0, 0.05, s * 0.228, 2.972, { face: 0xef2c3d, stroke: false, depth: 0.131 }).rot(
        0,
        s > 0 ? 0 : PI
      );
    o.on(() => {
      const f = clip((o.raw - 93.731) / (1.814 + 0.428 * i));
      q.rotation.x = PI * 6 * (1 - f) ** 1.31;
    });
  }
  cannons(o, 4.201, -0.926, 7, [yellow, cream, peach], 4);
}
function spire(o) {
  const { w, deck: n } = o;
  w.theme('night');
  skyline(o, { base: -24, height: 28, ring: true, d: 26 });
  w.haze = [32, 91];
  w.sea(-19.283, 0x292467);
  deck(o, { face: 0x383263, band: red, rim: cyan });
  for (const s of sides)
    for (const z of [-1, 1]) {
      n.line(s * 2.635, -0.294, 2.631 * z, 4.471 * s, -18.926, 4.476 * z, 0.241, red);
      for (let i = 0; i < 8; i++) {
        n.line(
          s * (2.659 + i * 0.211),
          -0.641 - i * 2.38,
          2.606 * z,
          -s * (2.671 + i * 0.23),
          -3.086 - i * 2.38,
          2.606 * z,
          0.164,
          i % 2 ? red : white
        );
      }
    }
  for (let i = 0; i < 8; i++) {
    const y = 0.751 + i * 1.213,
      d = 2.1 - i * 0.211;
    n.box(0, y, -5.037, d, 1.222, d, i % 2 ? white : red);
    n.box(0, y + 0.537, -5.037, d + 0.474, 0.139, d + 0.463, red, 0, 0, 0, 0.452);
  }
  star(n, 0, 10.727, -5.039, 1.617, yellow, 1.142);
  halo(n, 0, 10.626, -5.019, 9.944, 0xff632a, 0.721);
  for (let j = 0; j < 3; j++) {
    const g = hoop(n, 0, 10.743, -5.085, 1, 0.036, cyan, 1.381);
    o.on(() => g.size(0.056 + mod(o.beat + j * 1.333, 4) * 1.866));
  }
}
function runway(o) {
  const { w } = o;
  w.theme('backstage');
  deck(o, { face: 0x211731, band: 0x881934, rim: rose });
  stageSides(o, { x: 5.381, alt: yellow, c: red, h: 7.313 });
  for (let i = 0; i < 7; i++) {
    w.box(0, -0.233, 3.838 + i * 1.578, 4.839, 0.388, 1.543, iron);
    for (const s of sides) w.box(s * 2.395, 0.005, 3.863 + i * 1.578, 0.137, 0.089, 1.551, red, 0, 0, 0, 1.172);
  }
  audience(o, 6, { radius: 6.53, angle: 2.383, gap: 2.665, colors: [rose, yellow, red] });
  const beam = shaft(w, 0, 10.115, 0, 10.481, 2.417, 0xffe3a2, 0.02, 0.248);
  o.on(() => {
    beam.rotation.z = -0.331 * smooth(101.483, 102.795, o.raw);
  });
}
export function parade(o) {
  const { w, id } = o;
  w.iris = 0.731;
  w.fx.bloom = 0.414;
  w.glowTint = 0xd7f8ff;
  w.glowPower = 1.558;
  starWall(w, 0, 8, -27, 40, 16, cream, 215);
  if (id === 'wheel') funfair(o);
  if (id === 'float' || id === 'tunnel') movingFloat(o, id === 'tunnel');
  if (id === 'surf') waves(o);
  if (id === 'pinball') arcade(o);
  if (id === 'slots') win(o);
  if (id === 'tower') spire(o);
  if (id === 'run') runway(o);
  dust(o, 218, [cream, cyan, yellow, rose], [21, 17, 12], -1, 0.917);
}
