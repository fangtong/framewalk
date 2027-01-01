import { PI, TAU, abs, sin, cos, smooth, mod, range } from '../world.js';
import { disc, ring, halo, shaft } from '../lantern.js';
import { groupBatch } from '../sky/motion.js';
import { star, heart } from '../cast.js';
import { label } from '../type.js';
export const dark = 0x201b3f,
  iron = 0x353460,
  cream = 0xfff2cf,
  cyan = 0x4affec,
  blue = 0x4795ff,
  red = 0xf0475c,
  yellow = 0xffc345,
  rose = 0xff5f9b,
  violet = 0x8c53ff,
  mint = 0x16b6a7,
  peach = 0xff9040,
  white = 0xfff5e7;
export const sides = [-1, 1],
  inks = [red, yellow, cyan, rose, blue, cream];
export function round(n, x, y, z, r, h, c, glow = 0, count = 28) {
  const q = n.node(x, y, z).rot(-PI / 2);
  disc(q, 0, 0, 0, r, h, c, glow, count);
  return q;
}
export function hoop(n, x, y, z, r, w, c, glow = 0.8, count = 56) {
  const q = n.node(x, y, z).rot(-PI / 2);
  ring(q, 0, 0, 0, r, w, w, c, glow, count);
  return q;
}
export function emblem(n, x, y, z, s, c = yellow) {
  const q = n.node(x, y, z, s);
  disc(q, 0, 0, 0, 0.97, 0.13, dark, 0.06);
  ring(q, 0, 0, 0.086, 0.93, 0.078, 0.057, c, 0.75, 34);
  heart(q, 0, 0.032, 0.138, 0.179, red, 0.93);
  star(q, 0.559, 0.51, 0.242, 0.268, cream, 1.1);
  return q;
}
export function deck(
  o,
  { radius = 5.95, face = dark, band = red, rim = yellow, center = true, plinth = true } = {}
) {
  const n = o.deck;
  const g = round(n, 0, -0.381, -0.63, radius, 0.703, band, 0.016, 44);
  disc(g, 0, 0, 0.336, radius + 0.035, 0.082, face, 0.025, 55);
  for (const gap of [0.17, 0.53]) ring(g, 0, 0, 0.39, radius - gap, 0.063, 0.042, rim, 0.819, 79);
  if (center) {
    ring(g, 0, -1.266, 0.392, 1.791, 0.051, 0.031, rim, 0.471, 40);
    ring(g, 0, -1.266, 0.395, 1.664, 0.028, 0.032, rim, 0.451, 40);
  }
  if (plinth) {
    disc(g, 0, 0, -0.484, radius - 0.235, 0.287, dark, 0.05, 38);
    for (let j = 0; j < 75; j++) {
      const a = (j * TAU) / 75;
      g.box(radius * sin(a), radius * cos(a), -0.011, 0.26, 0.084, 0.118, j % 2 ? cream : rim, 0, 0, -a, 1.08);
    }
  }
  return g;
}
export function speaker(n, x, y, z, s = 1, color = yellow) {
  const g = n.node(x, y, z, s);
  g.box(0, 1.468, 0, 1.789, 2.947, 1.239, dark)
    .box(0, 1.48, 0.647, 1.654, 2.779, 0.09, iron)
    .box(0, 1.484, 0.704, 1.537, 2.703, 0.061, 0x160f2d);
  for (const y of [0.821, 2.069]) {
    ring(g, 0, y, 0.736, 0.551, 0.093, 0.097, 0x60537b, 0.1, 22);
    ring(g, 0, y, 0.784, 0.473, 0.035, 0.062, color, 1.027, 24);
    disc(g, 0, y, 0.757, 0.441, 0.083, iron, 0.061, 13);
    disc(g, 0, y, 0.829, 0.23, 0.112, dark, 0.048, 11);
    for (const s of sides) g.box(0.765 * s, y + 0.529, 0.766, 0.04, 0.046, 0.033, cream);
  }
  g.box(0, 1.459, 0.787, 0.346, 0.076, 0.087, color, 0, 0, 0, 1.089);
  for (const v of sides)
    for (const u of sides) g.box(v * 0.827, 1.459 + u * 1.357, 0.124, 0.192, 0.203, 1.21, color);
  return g;
}
export function monitors(n, x = 2.38, z = 2.23, c = yellow) {
  for (const s of sides) {
    const g = n.node(s * x, 0.29, z).rot(-0.369, s * 0.142);
    g.box(0, 0, 0, 1.506, 0.676, 0.804, dark).box(0, 0, 0.421, 1.335, 0.567, 0.03, iron);
    for (let i = -5; i <= 5; i++) g.box(0.111 * i, 0, 0.452, 0.041, 0.403, 0.02, 0x15132f);
    g.box(0, -0.146, 0.483, 0.24, 0.057, 0.04, c, 0, 0, 0, 0.832);
  }
}
export function truss(n, x, y, z, length, rot = 0, c = iron, width = 0.544) {
  const g = n.node(x, y, z).rot(0, 0, rot),
    d = width * 0.486;
  for (const s of sides) {
    g.box(s * d, length * 0.5, 0, 0.105, length, 0.114, c).box(
      s * d,
      length * 0.5,
      -width,
      0.105,
      length,
      0.109,
      c
    );
  }
  const steps = Math.ceil(length / 0.683);
  for (let i = 0; i < steps; i++) {
    const ya = (length * i) / steps,
      yb = (length * (i + 1)) / steps,
      s = i % 2 ? 1 : -1;
    g.line(s * d, ya, 0, -s * d, yb, 0, 0.074, c);
    for (const m of sides) g.line(m * d, ya, 0, m * d, yb, -width, 0.072, c);
  }
  return g;
}
export function beams(o, n, locations, colors = [yellow, cyan, rose], power = 0.158, sweep = 0.32) {
  const list = locations.map(([x, y, z, angle = 0], i) => {
    const c = colors[i % colors.length],
      q = n.node(x, y, z);
    q.box(0, 0.198, 0, 0.526, 0.526, 0.536, iron).box(0, -0.086, 0, 0.427, 0.125, 0.434, c, 0, 0, 0, 1.54);
    const beam = shaft(q, 0, 0, 0, y * 1.452, Math.max(0.642, y * 0.138), c, 0, power);
    const light = halo(q, 0, -0.164, 0.164, 2.944, c, 0.62);
    return { q, angle, beam, light };
  });
  o.on(() =>
    list.forEach(({ q, angle, beam, light }, i) => {
      q.rot(-0.166 + 0.139 * cos(o.ph * 0.248 + i), 0, angle + sweep * sin(o.ph * 0.24 + i * 1.688));
      const k = 0.68 + 0.25 * cos(o.ph + i) + o.kick * 0.41;
      light.material.opacity = 0.609 * k;
      beam.children[0].material.uniforms.strength.value = power * k;
    })
  );
}
export function stageSides(
  o,
  { x = 6, z = -3.4, h = 7.63, c = yellow, alt = cyan, beam = true, speakers = true, bar = true } = {}
) {
  const n = o.deck;
  for (const s of sides) {
    truss(n, x * s, -0.669, z, h + 0.63);
    for (let j = 0; j < 6; j++)
      n.box(s * x, 0.456 + (j * (h - 0.333)) / 6, z + 0.097, 0.457, 0.193, 0.168, j % 2 ? alt : c, 0, 0, 0, 1.034);
    if (speakers) {
      speaker(n, s * (x - 0.432), 0, z + 0.832, 1.133, c).rot(0, -0.25 * s);
      speaker(n, s * (x - 0.432), 3.346, z + 0.832, 0.87, alt).rot(0, -0.25 * s);
    }
    if (bar) truss(n, x * s, h, z, x - 0.605, (PI / 2) * s);
  }
  if (beam)
    beams(
      o,
      n,
      sides.flatMap((s) => [
        [s * x, h - 0.336, z, -s * 0.573],
        [s * (bar ? x - 2.14 : x), bar ? h - 0.329 : h - 2.55, z + 0.396, s * 0.231],
      ]),
      [c, alt]
    );
}
export function starWall(n, x, y, z, w, h, c = yellow, count = 50) {
  const r = n.world.rand;
  for (let i = 0; i < count; i++) {
    const px = x + r(-w, w),
      py = y + r(-h, h),
      pz = z + r(-3, 3);
    if (i % 4) n.box(px, py, pz, 0.079, 0.079, 0.074, c, 0, 0, 0.72, 1.374);
    else star(n, px, py, pz, r(0.16, 0.621), i % 8 ? cream : c, 1.274);
  }
}
export function marquee(n, text, x, y, z, width, fg = '#ffdf76', bg = '#322346') {
  const h = width / (text.length * 0.86 + 0.951);
  n.box(x, y, z, width + 0.286, h + 0.306, 0.314, dark).box(
    x,
    y,
    z + 0.137,
    width + 0.13,
    h + 0.127,
    0.126,
    yellow,
    0,
    0,
    0,
    0.512
  );
  label(n, text, x, y, z + 0.211, width, h, bg, fg, { weight: 900 });
}
export function dust(o, count, colors, volume = [17, 13, 10], floor = -1, fall = 1.8) {
  const r = o.w.rand;
  const [width, height, d] = volume;
  const particles = groupBatch(o.w, count, (i) => ({
    color: colors[i % colors.length],
    glow: r(0.23, 0.88),
    s: r(0.027, 0.104),
    x: r(-width, width),
    y: r(0, height),
    z: r(-d, d * 0.69),
    f: r(0.654, 1.312),
    a: r(0, 6.2),
  }));
  o.on(() => {
    const t = o.live;
    particles.render((m) => {
      const a = t * m.f + m.a;
      return [
        m.x + 0.691 * sin(a * 2),
        floor + mod(m.y - a * fall, height),
        m.z + 0.549 * cos(a * 1.81),
        m.s * 0.579,
        m.s * 1.388,
        m.s * 0.188,
        a * 2,
        a * 2.71,
        a * 2.324,
      ];
    });
  });
}
export function cannons(o, x, z, h = 7, colors = [yellow, cream, peach], freq = 4, light = 1) {
  const r = o.w.rand;
  const particles = groupBatch(o.deck, 336, (i) => ({
    color: colors[i % colors.length],
    glow: r(0.711, 1.544),
    s: r(0.032, 0.113),
    sign: i % 2 ? 1 : -1,
    x: r(-0.63, 1.2),
    z: r(-1.6, 1.6),
    f: r(0.89, 1.12),
    a: r(0, 1),
    v: r(0.47, 1.2),
  }));
  o.on(() => {
    particles.render((m) => {
      const v = mod(o.beat / freq - m.a * 0.236, 1) / 0.787;
      if (v > 1) return;
      const d = v * m.f,
        s = m.s * Math.pow(1 - v, 0.33),
        t = o.live * 7;
      return [
        m.sign * (x + m.x * d * 1.84),
        h * m.v * 4 * d * (1.045 - d),
        z + m.z * d,
        s,
        s * (light ? 2.871 : 1),
        s * 0.535,
        t,
        t * m.x,
        m.sign * (t + m.a),
      ];
    });
  });
}
// Each row is a single static draw. Independent light sticks are a separate
// dynamic batch, so the wave can travel around the bowl from seat to seat.
export function audience(
  o,
  rows = 5,
  {
    radius = 7.4,
    z = -0.75,
    floor = -1.27,
    angle = 1.33,
    start = 0,
    step = 0.966,
    rise = 0.318,
    gap = 0.22,
    size = 0.697,
    full = false,
    tier = false,
    colors = inks,
  } = {}
) {
  const n = o.w,
    r = n.rand,
    sticks = [],
    bodies = [];
  for (let j = 0; j < rows; j++) {
    const d = radius + j * step,
      y = floor + j * rise,
      f = tier ? 1.51 : 0.96;
    const count = Math.floor((d * angle * 2) / size / f);
    for (let k = 0; k < count; k++) {
      const a = start + angle * ((2 * (k + 0.45)) / count - 1),
        x = sin(a) * d,
        zz = z + d * cos(a);
      if (!full && abs(x) < gap && cos(a) > 0.01) continue;
      const s = size * r(0.85, 1.083),
        hair = tier
          ? dark
          : [0xf78a54, 0xe97b4f, 0x58345c, 0x2c385b, 0xe5936a, 0xc03a66, 0x594597][(j + k * 3) % 7];
      const body = colors[(j + 2 * k) % colors.length],
        light = colors[Math.floor(r(0, colors.length))];
      const by = y + r(-0.069, 0.062);
      bodies.push({ x, y: by, z: zz, s, hair, a, body, j });
      if (!tier || k % 2) {
        sticks.push({
          x: x + cos(a) * s * 0.503,
          y: by + s * 1.02,
          z: zz - sin(a) * s * 0.501,
          a,
          s: s * r(0.92, 1.34),
          color: light,
          glow: r(0.972, 1.821),
          j,
          k,
        });
      }
    }
    if (tier || rise > 0.53) {
      const l = range(54, (k) => start + (angle * (k - 26.5)) / 27);
      for (const a of l) {
        const w = ((d * angle) / 27) * 1.024;
        n.box(d * sin(a), y - 0.431, z + d * cos(a), w, 0.868, step + 0.28, dark, 0, a);
        if (j % 3 === 0)
          n.box(
            (d - 0.58) * sin(a),
            y - 0.124,
            z + (d - 0.58) * cos(a),
            w,
            0.089,
            0.13,
            colors[j % colors.length],
            0,
            a,
            0,
            0.87
          );
      }
    }
  }
  const bands = range(tier ? 3 : 9, () => n.node());
  for (const [i, b] of bodies.entries()) {
    const { x, y, z, s, a, hair, body } = b,
      g = bands[Math.floor((a + PI) * 2.18 + 18 + b.j * 0.594) % bands.length];
    g.box(x, y + 0.419 * s, z, s * 0.674, s * 0.842, s * 0.61, body, 0, -PI + a);
    g.box(x, y + 1.165 * s, z, s * 0.873, s * 0.755, 0.696 * s, hair, 0, a);
    if (!tier) {
      const X = -sin(a) * s,
        Z = -cos(a) * s;
      g.box(
        x + 0.346 * X,
        y + 1.106 * s,
        z + 0.346 * Z,
        0.738 * s,
        0.505 * s,
        0.057 * s,
        i % 3 ? 0xffca96 : 0xffe4c4,
        0,
        a
      );
      for (const v of sides) {
        const l = v * 0.169 * s;
        g.box(
          x + 0.382 * X + l * cos(a),
          y + 1.137 * s,
          z + 0.382 * Z - l * sin(a),
          0.09 * s,
          0.114 * s,
          0.062 * s,
          dark,
          0,
          a
        );
        if (i % 3 === 0)
          g.box(
            x + l * cos(a) * 1.86,
            y + 1.56 * s,
            z - l * sin(a) * 1.86,
            0.161 * s,
            0.191 * s,
            0.251 * s,
            hair,
            0,
            a,
            v * 0.186
          );
      }
    }
  }
  const bars = groupBatch(n, sticks.length, (i) => sticks[i]);
  o.on(() => {
    const { ph, raw, id, kick, soft } = o;
    const fade = id === 'goodnight' ? smooth(166.48, 167.45, raw) : 0;
    bands.forEach((g, i) => (g.position.y = (soft ? 0.025 : 0.118) * (0.5 - 0.5 * cos(ph * 2 + i * 0.489))));
    bars.render(({ x, y, z, a, s, j, k }) => {
      const roll = sin(ph * 0.499 - a * 1.65 + j * 0.242);
      const wave = id === 'wave' || id === 'bowl' ? Math.exp(-((a + PI - TAU * o.p) ** 2) * 3.119) : 0;
      const up = soft ? 0.045 : 0.229;
      const len = s * (0.861 + 0.11 * kick + wave * 0.626) * (1 - fade);
      return [
        x + 0.26 * roll * cos(a),
        y + s * (0.645 + wave * 0.816) + up * abs(sin(ph * 0.5 + a + j * 0.234)),
        z - 0.286 * roll * sin(a),
        0.111 * len,
        len,
        0.113 * len,
        0.127,
        a,
        -0.599 * roll,
      ];
    });
  });
}
