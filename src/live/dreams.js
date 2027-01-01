import { PI, TAU, sin, cos, smooth, mix, mod, range, clip, pop } from '../world.js';
import { ring, halo, shaft, disc, crescent, northStar } from '../lantern.js';
import { fir, tree, peaches, clouds } from '../nature.js';
import { star } from '../cast.js';
import { groupBatch, motes } from '../sky/motion.js';
import { petals } from './islands.js';
import { red, rose, cyan, white, mint, yellow, cream, violet, round, hoop, deck, starWall } from './rig.js';
export const digits = {
  0: ['01110', '11011', '10001', '10001', '10001', '11011', '01110'],
  2: ['11110', '00011', '00001', '00110', '01100', '11000', '11111'],
  6: ['01110', '11000', '10000', '11110', '10011', '11001', '01110'],
  7: ['11111', '00011', '00110', '00100', '01100', '01000', '01000'],
};
export function oldYear(o) {
  const { w } = o,
    r = w.rand;
  const list = [];
  for (const [i, c] of Array.from('2026').entries()) {
    for (const [y, line] of digits[c].entries())
      for (const [x, b] of Array.from(line).entries()) {
        if (b === '0') continue;
        list.push({
          x: (i * 6 + x - 11) * (w.portrait ? 0.314 : 0.449),
          y: (3 - y) * (w.portrait ? 0.327 : 0.463) + 5.587,
          z: -4.877,
          glow: 1.044,
          dx: r(-8, 8),
          dy: r(2, 7),
          dz: r(-5, 3),
          at: r(67.4, 67.914),
          angle: r(-4, 4),
          color: y < 3 ? white : 0x73eeff,
        });
      }
  }
  const blocks = groupBatch(w, list.length, (i) => list[i]);
  o.on(() => {
    blocks.render((b) => {
      const u = smooth(b.at, b.at + 0.897, o.raw);
      const dim = (w.portrait ? 0.285 : 0.417) * (1 - u * 0.992);
      return [
        b.x + b.dx * u,
        b.y - 0.834 + smooth(65.85, 67.32, o.raw) * 0.742 + u * b.dy,
        b.z + b.dz * u,
        dim,
        dim,
        0.236 * (1 - u),
        u * b.angle,
        u * 3,
        0,
      ];
    });
  });
}
export function ice(o) {
  const { w, id } = o,
    r = w.rand,
    flower = id === 'bloom';
  w.theme('ink');
  w.haze = [20, 79];
  w.glowTint = 0xaeffff;
  w.glowPower = 0.764;
  w.iris = 0.49;
  w.sea(-0.043, 0x194889);
  starWall(w, 0, 9, -22, 31, 8.4, 0x9fe7ff, 134);
  if (id === 'ice') crescent(w, -9.671, 7.096, -18.285, 3.41, 0.185);
  for (let i = 0; i < 48; i++) {
    const a = (i * TAU) / 48,
      d = r(14, 24),
      x = d * sin(a),
      z = d * cos(a);
    round(w, x, -0.507, z, r(1.9, 4.6), 1.341, 0xb2d7ea, 0.08, 14);
    fir(w, x, 0.117, z, r(1.265, 2.441), true);
    if (i % 3 === 1) star(w, x, r(2.744, 5.31), z + 0.818, 0.649, i % 4 ? cream : cyan, 1.344);
    if (flower) {
      const branch = w.node(x * 0.908, 0, z * 0.93);
      tree(branch, 0, 0, 0, r(0.928, 1.691), peaches, 0.264);
      o.on(() => branch.size(0.001 + smooth(70.719 + (i % 6) * 0.333, 72.97 + (i % 6) * 0.333, o.raw)));
    }
  }
  for (let j = 0; j < 51; j++) {
    const a = r(0, TAU),
      d = r(4, 15),
      g = w.node(d * sin(a), 0.02, d * cos(a));
    g.box(0, 0, 0, r(0.286, 1.517), 0.029, 0.065, j % 2 ? 0x67cdf8 : 0xe0f7ff, 0, a, 0, 0.533);
  }
  if (flower) {
    const bloom = petals(w, 0, 0.273, 0.031, 7.482, 0xf172cc, true, 16);
    const center = round(w, 0, -0.043, 0.088, 2.84, 0.164, 0x3189c1, 0.17);
    ring(center, 0, 0, 0.11, 2.546, 0.081, 0.093, 0xf9efbd, 1.326, 64);
    const lights = range(16, (i) => {
      const q = w.node();
      star(q, 0, 0, 0, 0.672, yellow, 1.35);
      return q;
    });
    o.on(() => {
      const f = smooth(70.9, 73.987, o.raw),
        a = 0.26 * o.live;
      w.theme('ink', 'twilight', f * 0.97);
      bloom.head.rot(-PI / 2, 0, a);
      bloom.leaves.forEach((q, i) => {
        const p = pop((o.raw - 71.692 - (i % 4) * 0.108) / 1.346);
        q.size(0.018 + 0.97 * p, 0.031 + 0.96 * p, 1);
        q.rotation.x = 0.259 + 0.063 * sin(o.ph * 0.7 + i) - 0.049 * f;
      });
      lights.forEach((q, i) => {
        const u = (TAU * i) / 16 + a,
          d = 4.687 + 1.356 * f;
        q.at(d * sin(u), 0.164 + 1.73 * f + sin(o.ph + i) * 0.399, d * cos(u))
          .rot(-1.166, 0, u)
          .size(0.01 + f);
      });
    });
  } else {
    hoop(w, 0, 0.004, 0.62, 2.491, 0.032, cyan, 0.846);
    hoop(w, 0, 0.003, 0.62, 2.53, 0.022, white, 0.672);
    shaft(w, 0, 11, 0.5, 11.571, 2.965, 0xd8fbff, 0, 0.114);
    if (id === 'calendar') oldYear(o);
  }
  const snow = motes(w, { total: 343, y: 0, w: 17, d: 14, h: 11, seed: 673 });
  o.on(() => snow(o.live, 0.74));
}
export function aurora(o, n, z = -13) {
  const colors = [0x85e8ff, 0x91ffd8, 0x4ab7dd, 0x6463c3, 0x4a62b1, 0x514490];
  const veil = groupBatch(n, 142 * 5, (i) => ({
    color: colors[i % 5],
    glow: [1.22, 0.815, 0.522, 0.391, 0.137][i % 5],
    row: i % 5,
    x: Math.floor(i / 5) - 71,
  }));
  o.on(() => {
    const t = o.live;
    veil.render(({ x, row }) => {
      const v = x * 0.149 + t * 1.36,
        dy = sin(v * 0.27) * 1.41 + sin(v) * 0.536;
      const h = 1.113 + 0.504 * sin(0.356 * v) + 0.34 * cos(0.722 * v);
      return [
        x * 0.347,
        4.711 + dy + row * h,
        z + 2.456 * cos(v * 0.497),
        0.316,
        h + 0.065,
        0.093,
        0,
        0,
        0.019 * sin(v),
      ];
    });
  });
}
function sweets(n, x, y, z, r, color) {
  const g = n.node(x, y, z, r);
  disc(g, 0, 0, 0, 1, 0.144, cream, 0.141, 28);
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 38; j++) {
      const v = j / 38 + 0.047,
        t = TAU * (i / 5 + v * 0.298);
      g.box(
        0.94 * v * sin(t),
        0.94 * v * cos(t),
        0.088,
        0.338 * v + 0.027,
        0.148,
        0.046,
        color,
        0,
        0,
        -t + v * 0.669,
        0.341
      );
    }
  }
  ring(g, 0, 0, 0.053, 0.981, 0.064, 0.176, white, 0.33, 38);
  return g;
}
export function moonStage(o) {
  const { w, id, deck: n } = o,
    sugar = id === 'sugar',
    candy = sugar || id === 'candy';
  w.theme(candy ? 'twilight' : 'ink');
  w.haze = [26, 84];
  w.iris = 0.708;
  w.glowPower = 0.682;
  starWall(w, 0, 8, -21, 37, 17, 0xffde90, 244);
  clouds(w, 18, -30, 1.51);
  const falling = motes(w, { total: candy ? 296 : 181, pink: candy, w: 14, y: -4, z: -8, d: 14, h: 22 });
  o.on(() => falling(o.live, 1.038));
  if (!candy) {
    const moon = crescent(w, -1.07, 3.973, -3.847, 5.168, 0.965);
    const platform = round(n, 0.745, -0.299, -0.513, 4.378, 0.562, 0x445985, 0.041);
    ring(platform, 0, 0, 0.291, 4.193, 0.084, 0.133, 0xffdc98, 1.24, 64);
    ring(platform, 0, 0, 0.3, 3.793, 0.034, 0.065, cyan, 0.941, 64);
    for (let i = 0; i < 15; i++) {
      const a = (i * TAU) / 15;
      const q = northStar(w, 5.548 * sin(a), 4.576 + 5.47 * cos(a), -3.271, 0.463, i % 3 ? cream : cyan);
      o.on(() => (q.rotation.z = o.live * 0.474 + i));
    }
    if (id === 'aurora') {
      moon.position.x = -9.218;
      moon.position.z = -7.05;
      aurora(o, w);
    }
    return;
  }
  deck(o, { face: 0x9b5ab0, band: rose, rim: 0xffeda1 });
  const main = sweets(n, -1.693, 4.69, -6.916, 4.731, 0xff5280);
  const turns = range(12, (i) => {
    const s = i % 2 ? 1 : -1,
      x = s * (5.175 + (i % 6) * 1.496),
      y = 2.019 + (i % 5) * 0.938,
      z = -3.515 - i * 0.911;
    const g = sweets(w, x, y, z, 1.411 + 0.468 * cos(i), [rose, mint, violet, red][i % 4]);
    w.box(x, y * 0.44, z, 0.235, y * 1.338, 0.262, cream);
    return g;
  });
  const drops = range(79, (i) => {
    const r = w.rand,
      x = (i % 2 ? 1 : -1) * r(2.511, 11.81);
    const n = w.node(),
      sz = r(0.093, 0.537);
    if (i % 3 === 0) star(n, 0, 0, 0, sz * 1.84, yellow, 1.063);
    else n.box(0, 0, 0, sz, sz, sz, [yellow, rose, cream][i % 3], 0, 0, 0, 0.596);
    return { x, z: r(-7.48, 3.472), a: r(0, 13), f: r(2.942, 6.571), g: n };
  });
  o.on(() => {
    const amt = sugar ? smooth(129.932, 130.574, o.raw) : 0.19;
    main.rotation.z = o.live * 0.476;
    main.rotation.y = sugar ? 0 : mix(-1.42, 0, smooth(126.74, 127.978, o.raw));
    turns.forEach((a, i) => (a.rotation.z = o.live * (i % 2 ? 0.788 : -0.674)));
    for (const q of drops) {
      q.g
        .at(q.x, mod(q.a - q.f * o.live, 13) - 1.5, q.z)
        .rot(o.live * 0.886, q.a + o.live * 0.82, o.live * 1.422)
        .size(0.11 + amt);
    }
  });
  if (sugar) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      const g = w.node();
      star(g, 0, 0, 0, 0.676, yellow, 1.17);
      halo(g, 0, 0, 0.143, 1.914, 0xff8b22, 0.47);
      o.on(() => {
        const u = clip((o.raw - 130.078 - i * 0.071) / 1.161);
        g.at((2.31 + u * 1.773) * sin(a), 7.56 - 7.045 * u * u, cos(a) * 1.771)
          .rot(0, o.live * 3, o.live * 4 + i)
          .size(0.066 + 0.955 * sin(PI * u));
      });
    }
  }
}
