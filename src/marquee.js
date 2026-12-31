import { T, World, PI, TAU, sin, cos, clip, out, smooth, pop, range } from './world.js';
import { mask } from './type.js';
import { northStar } from './lantern.js';

// The travelling miniature stage sits in front of the main set. Positions
// are film-gate coordinates, with the origin at the top left. The letters
// are three-dimensional, and survive a background cut within a phrase.
// [first character, last (exclusive), x, y, em in px, style, tilt, curve, motif]
const layout = [
  [
    [0, 4, 0.187, 0.339, 98, 'gold', 0.145, 13, 'dream'],
    [4, 8, 0.211, 0.498, 92, 'ivory', 0.103, 7, 'dream'],
  ],
  [
    [0, 4, 0.5, 0.832, 110, 'ivory', 0.024, 16, 'step'],
    [4, 8, 0.523, 0.812, 142, 'card', -0.037, 14, 'magic'],
    [8, 11, 0.49, 0.813, 136, 'gold', 0.045, 20, 'taDa'],
  ],
  [
    [0, 2, 0.302, 0.788, 119, 'ice', -0.06, 4, 'train'],
    [2, 7, 0.566, 0.78, 111, 'gold', 0.056, 8, 'train'],
    [7, 10, 0.687, 0.743, 103, 'ivory', 0.067, 5, 'flight'],
    [10, 12, 0.789, 0.745, 141, 'ice', 0.069, 7, 'wing'],
  ],
  [
    [0, 4, 0.489, 0.809, 116, 'gold', -0.067, 16, 'step'],
    [4, 8, 0.37, 0.838, 145, 'tile', 0.019, 11, 'horse'],
    [8, 10, 0.671, 0.849, 117, 'ivory', 0.08, 0, 'peek'],
  ],
  [
    [0, 4, 0.536, 0.822, 113, 'ivory', -0.035, 15, 'step'],
    [4, 8, 0.496, 0.813, 116, 'ice', 0.042, 7, 'trick'],
    [8, 11, 0.245, 0.285, 155, 'card', 0.06, 19, 'magic'],
  ],
  [
    [0, 4, 0.516, 0.821, 113, 'gold', 0.031, 15, 'step'],
    [4, 9, 0.497, 0.802, 111, 'ivory', -0.021, 25, 'frown'],
    [9, 11, 0.77, 0.622, 103, 'ivory', 0.045, 0, 'change'],
    [11, 13, 0.801, 0.807, 145, 'gold', -0.02, 8, 'smile'],
  ],
  [
    [0, 4, 0.5, 0.826, 144, 'tile', -0.024, 0, 'chorus'],
    [4, 8, 0.378, 0.843, 103, 'ivory', 0.017, 12, 'oath'],
    [8, 11, 0.625, 0.839, 119, 'gold', 0.026, 13, 'ban'],
  ],
  [
    [0, 3, 0.353, 0.829, 103, 'ivory', -0.005, 8, 'world'],
    [3, 7, 0.601, 0.813, 120, 'ice', 0.053, 16, 'orbit'],
    'ticket',
  ],
];
// [start and end on the original short recording, first and last group]
// The three characters at the park entrance are built into the gate itself.
const phrases = [
  [0, 1.849, 0, 2],
  [3.328, 4.193, 0, 1],
  [4.193, 5.11, 1, 2],
  [5.11, 6.46, 2, 3],
  [6.494, 7.96, 0, 2],
  [7.96, 9.78, 2, 4],
  [9.821, 10.648, 0, 1],
  [10.648, 13.18, 1, 3],
  [13.216, 14.07, 0, 1],
  [14.07, 15.112, 1, 2],
  [15.112, 16.414, 2, 3],
  [16.443, 17.247, 0, 1],
  [17.247, 18.129, 1, 2],
  [18.129, 19.851, 2, 4],
  [19.893, 21.351, 0, 1],
  [21.351, 23.049, 1, 3],
  [23.092, 24.552, 0, 2],
  [24.552, 26.34, 2, 3],
];
const color = {
  chalk: [0xfffffb, 0xffe6b7, 0x74432c],
  honey: [0xffffda, 0xffbf3d, 0x9b421c],
  blue: [0xf9ffff, 0xa8e2fa, 0x234279],
  ivory: [0xfffcef, 0xffebc3, 0x642346],
  gold: [0xffffca, 0xffbe39, 0x972f46],
  ice: [0xe2ffff, 0x58f5ef, 0x44318a],
  tile: [0xffffe8, 0xffefb6, 0x33123e],
  card: [0xfffffa, 0xffeeb8, 0x311734],
  stamp: [0x8d2047, 0x510a32, 0x34092a],
};
const jewel = [0xb4275e, 0x177388, 0x7041a1, 0xb54040];
const dark = 0x260e2d;
// Rasterize the same pixel alphabet used on the daytime signboards.
// The counters are cut through to the background. Independent horizontal
// runs keep the amount of geometry modest even on a phone.
function letter(g, ch, style, strike) {
  const framed = style === 'tile' || style === 'card',
    resolution = 29;
  const a = mask(ch, resolution),
    [top, bottom, side] = color[style],
    mid = (resolution - 1) / 2;
  const on = (i, j) => !!a[j]?.[i];
  const near = (i, j) => on(i, j) || on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1);
  const edge = (i, j) => near(i, j) || near(i + 1, j) || near(i - 1, j) || near(i, j - 1) || near(i, j + 1);
  const unit = (framed ? 0.68 : 0.94) / resolution;
  const layer = (fn, r, z, depth, dy, col, e) => {
    for (let j = -r; j < resolution + r; j++) {
      for (let x = -r; x < resolution + r; ) {
        if (!fn(x, j)) {
          x++;
          continue;
        }
        const left = x++;
        while (x < resolution + r && fn(x, j)) x++;
        g.box(
          ((x + left - 1) * 0.5 - mid) * unit,
          (mid - j + dy) * unit,
          z,
          (x - left + 0.025) * unit,
          1.022 * unit,
          depth,
          typeof col === 'number' ? col : col(j),
          0,
          0,
          0,
          e
        );
      }
    }
  };
  if (!framed && style !== 'stamp') {
    layer(edge, 2, -0.092, 0.166, -1.01, dark, 0.25);
    layer(near, 1, -0.038, 0.111, -0.33, side, 0.53);
  }
  layer(
    on,
    0,
    framed ? 0.112 : 0.034,
    0.055,
    0,
    (j) => {
      const f = smooth(0.067, 0.977, j / resolution);
      return [16, 8, 0].reduce(
        (c, s) => c + (Math.round(((top >> s) & 255) * (1 - f) + ((bottom >> s) & 255) * f) << s),
        0
      );
    },
    3 + strike
  );
}
function placard(g, style, index) {
  const card = style === 'card',
    red = jewel[index % 4];
  g.box(0, -0.045, -0.091, 1.076, 1.107, 0.176, dark)
    .box(0, 0, -0.028, 1.039, 1.047, 0.118, 0xb96843, 0, 0, 0, 0.38)
    .box(0, 0, 0.018, 1.026, 1.026, 0.066, 0xffd477, 0, 0, 0, 0.69)
    .box(0, 0, 0.058, 0.956, 0.95, 0.041, red, 0, 0, 0, 0.48);
  for (const d of [-1, 1]) {
    if (!card) {
      for (let i = -3; i <= 3; i++) g.box(i * 0.139, 0.427 * d, 0.091, 0.04, 0.035, 0.034, 0xfff8c9, 0, 0, 0, 1.55);
    } else {
      for (const s of [-1, 1]) {
        g.box(d * 0.391, s * 0.391, 0.09, 0.074, 0.074, 0.042, index % 2 ? 0xb5fffe : 0xffdf86, 0, 0, PI / 4, 1.2);
        g.box(d * 0.392, s * 0.318, 0.085, 0.019, 0.091, 0.028, 0xffe6b7, 0, 0, 0, 0.827);
        g.box(d * 0.318, s * 0.392, 0.085, 0.091, 0.019, 0.028, 0xffe6b7, 0, 0, 0, 0.827);
      }
    }
  }
}
// The words actually ride their own little carriages. Reuse the same red
// underframe, brass rail, turquoise wheels and cross ties as the night ride.
function carriage(tile, i) {
  tile
    .box(0, -0.556, -0.111, 1.128, 0.133, 0.188, 0x310d30)
    .box(0, -0.563, 0.013, 1.061, 0.126, 0.13, i % 2 ? 0xa73061 : 0xb72144)
    .box(0, -0.519, 0.072, 1.039, 0.034, 0.06, 0xffcc68, 0, 0, 0, 1.12);
  for (const sign of [-1, 1]) {
    const hub = tile.node(0.321 * sign, -0.68, 0.065);
    hub
      .box(0, 0, 0, 0.229, 0.229, 0.09, 0x240d29)
      .box(0, 0, 0.061, 0.144, 0.144, 0.067, 0x51d3d6, 0, 0, 0, 1.13)
      .box(0, 0, 0.117, 0.079, 0.079, 0.046, 0x282049);
  }
}
function feather(group, d) {
  const plume = group.node();
  for (let k = 0; k < 3; k++) {
    const n = plume.node(0, -k * 0.139, 0).rot(0, 0, d * (0.404 - k * 0.135));
    for (let i = 0; i < 6 - k; i++) {
      const span = 0.292 - 0.029 * i;
      n.box(d * i * 0.138, i * 0.047, -0.082, 0.152, span + 0.074, 0.124, 0x241734).box(
        d * i * 0.138,
        0.038 + i * 0.047,
        0.008,
        0.146,
        span - 0.01,
        0.084,
        k % 2 ? 0x58becb : 0xe8fffb,
        0,
        0,
        0,
        0.72
      );
    }
  }
  return plume;
}
function note(g, d) {
  const c = d === -1 ? 0xffc262 : 0x63ebf4;
  g.box(-0.074, -0.243, 0, 0.42, 0.268, 0.155, dark, 0, 0, 0.227)
    .box(-0.074, -0.238, 0.041, 0.347, 0.217, 0.184, c, 0, 0, 0.247, 1.144)
    .box(0.079, 0.092, 0, 0.111, 0.724, 0.14, dark)
    .box(0.083, 0.083, 0.081, 0.071, 0.727, 0.094, c, 0, 0, 0, 1.116)
    .box(0.229, 0.39, 0.048, 0.331, 0.131, 0.169, c, 0, 0, -0.273, 1.15)
    .box(0.37, 0.287, 0.046, 0.095, 0.154, 0.154, c, 0, 0, 0, 1.083);
  return g;
}
// The camera keeps the ticket through three cuts. Each character is
// punched on a vocal accent, then the little heart lands on the brass hit.
function ticketStub(w, l) {
  const root = w.node();
  const paper = root.node();
  const wine = 0x701535,
    honey = 0xffd890,
    foil = 0xffb347;
  for (let j = -10; j <= 10; j++) {
    const h = Math.abs(j);
    const width = h === 10 ? 5.28 : h === 9 ? 5.49 : h < 2 ? 5.34 : h === 2 ? 5.54 : 5.73;
    paper
      .box(0, j * 0.087 - 0.036, -0.151, width + 0.161, 0.098, 0.192, 0x340f30)
      .box(0, j * 0.087, -0.069, width + 0.052, 0.089, 0.122, 0xad4f31)
      .box(0, j * 0.087, 0.018, width, 0.089, 0.091, h > 8 ? foil : honey);
  }
  paper.box(0, 0, 0.074, 3.731, 1.548, 0.029, wine).box(0, 0, 0.104, 3.644, 1.465, 0.038, 0xffe5a7);
  for (const d of [-1, 1]) {
    for (let j = -4; j <= 4; j++) paper.box(1.988 * d, j * 0.174, 0.114, 0.031, 0.087, 0.046, wine);
    for (let j = -2; j <= 2; j++) paper.box(j * 0.479, 0.648 * d, 0.169, 0.069, 0.069, 0.05, wine, 0, 0, PI / 4);
    for (const s of [-1, 1]) paper.box(s * 1.477, 0.646 * d, 0.166, 0.464, 0.028, 0.037, wine);
    for (const s of [-1, 1]) paper.box(s * 2.36, 0.646 * d, 0.092, 0.405, 0.031, 0.041, 0xa03a37);
  }
  const stars = [-1, 1].map((d) => northStar(paper, d * 2.352, 0.008, 0.129, 0.562, wine));
  const heart = paper.node(2.353, 0, 0.174);
  const symbol = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'];
  symbol.forEach((row, i) =>
    Array.from(row, (v, j) => {
      if (v === '1') heart.box((j - 3.5) * 0.083, (3 - i) * 0.083, 0, 0.085, 0.084, 0.067, 0xc82140);
    })
  );
  const marks = Array.from(l.text.slice(7), (ch, i) => {
    const m = paper.node((i - 1) * 1.137, 0, 0.188);
    letter(m, ch, 'stamp', l.strikes[i + 7]);
    return m;
  });
  const sparkles = range(14, (i) => northStar(root, 0, 0, 0, 0.2, i % 2 ? 0xffd572 : 0x7cfaf5));
  return (t, start, end, inset) => {
    const age = t - start;
    const arrive = out(age / 0.172);
    const kiss = t - (l.strikes[9] + 0.646);
    const hit = marks.map((m, i) => {
      const dt = t - l.strikes[i + 7];
      const r = clip((dt + 0.048) / 0.124);
      m.visible = r > 0;
      // Compensate for the perspective drop at the lower edge of the frame.
      // A stamp descends onto the paper without passing below the perforation.
      const lift = (1 - r) ** 2;
      m.at((i - 1) * 1.137, 0.371 * lift, 0.186 + 0.7 * lift)
        .rot(0, 0, (i - 1) * 0.104 * (1 - r))
        .size(1.027 + 0.142 * (1 - out(r)) - 0.082 * sin(PI * r));
      return Math.exp(-((dt - 0.028) ** 2) / 0.0011);
    });
    const thud = Math.max(...hit);
    root
      .at(0.687 * (1 - arrive), -3.524 - 0.541 * (1 - arrive) - 0.052 * thud + inset, 0.15)
      .rot(0.215 * (1 - arrive), 0.247 * (1 - arrive), -0.128 * (1 - arrive) + 0.032 * cos(age * 3.667) + 0.024)
      .size(0.544 + 0.456 * arrive);
    stars[1].visible = kiss < 0;
    heart.visible = kiss >= 0;
    heart.size(1 + 0.937 * (1 - out(kiss / 0.165))).rot(0, 0, -0.209);
    for (const [i, node] of sparkles.entries()) {
      const q = clip((age - 0.802) / 0.78),
        a = (TAU * i) / 14;
      node.visible = q > 0 && q < 1;
      const dist = 3.084 + 0.87 * out(q);
      node
        .at((i % 2 ? -1 : 1) * (dist + 0.213 * cos(a)), 1.262 * sin(a) * out(q), 0.19)
        .size(0.216 * sin(PI * q))
        .rot(0, 0, 3 * q);
    }
  };
}
function shape(w, l, spec) {
  if (spec === 'ticket') return ticketStub(w, l);
  const [a, b, x, y, h, style, tilt, arc, mode] = spec;
  const group = w.node();
  // The rolling train and carousel need adjoining carriages. Allow more
  // tracking on tilted words so the strokes stay separate at full bounce.
  const spacing = { dream: 1.239, wing: 1.243, peek: 1.249, orbit: 1.192, change: 1.192 };
  const width = h * (spacing[mode] ?? (style === 'tile' || style === 'card' ? 1.135 : 1.147));
  const glyphs = Array.from(l.text.slice(a, b)).map((ch, i) => {
    const tile = group.node();
    if (style === 'tile' || style === 'card') placard(tile, style, i);
    letter(tile, ch, style, l.strikes[a + i]);
    if (mode === 'train') carriage(tile, i);
    return { tile, time: l.strikes[a + i], dx: i - (b - a - 1) / 2 };
  });
  const feathers = mode === 'wing' ? [-1, 1].map((d) => feather(group, d)) : [];
  const notes = mode === 'chorus' ? [-1, 1].map((d) => note(group.node(), d)) : [];
  const schoolTiles = mode === 'hop' && a === 3;
  const underline = mode === 'line' ? group.node().box(0.5, 0, 0, 1, 0.045, 0.037, 0xff7641, 0, 0, 0, 0.91) : null;
  const beams =
    mode === 'rays'
      ? range(8, (i) => group.node().box(0, 0, 0, 0.052, i % 2 ? 0.139 : 0.247, 0.076, 0xffbd32, 0, 0, 0, 1.12))
      : [];
  const trimmed = ['taDa', 'smile', 'ban', 'oath', 'magic'].includes(mode);
  const accents = trimmed ? range(6, (i) => northStar(group, 0, 0, 0, 1, i % 3 === 1 ? 0x8efff6 : 0xffcf57)) : [];
  const smile = mode === 'smile' ? group.node() : null;
  if (smile) {
    for (let i = -8; i <= 8; i++) {
      const ang = i * 0.092;
      smile
        .box(sin(ang) * 0.976, 0.93 - 0.9 * cos(ang), 0, 0.115, 0.088, 0.06, dark, 0, 0, ang, 0.19)
        .box(sin(ang) * 0.976, 0.933 - 0.9 * cos(ang), 0.047, 0.094, 0.044, 0.041, 0xffbd49, 0, 0, ang, 1);
    }
  }
  return function pose(t, start, end, inset) {
    const n = b - a,
      age = t - l.strikes[a],
      entry = out((age + 0.079) / 0.194);
    const exit = smooth(end - 0.072, end + 0.034, t);
    const bar = clip((t - start) / (end - start));
    const left = x * 19.2 - 9.6,
      top = 5.4 - y * 10.8;
    const sway = (mode === 'dream' ? -1 : 1) * 0.055 * sin(PI * bar);
    const glide = smooth(0.042, 0.592, bar);
    const travel =
      mode === 'flight'
        ? 1.954 * (glide - 0.49)
        : mode === 'wing'
          ? 0.424 * (glide - 0.5)
          : mode === 'train'
            ? 0.68 * (bar - 0.5)
            : 0;
    const rise = mode === 'flight' ? -1.104 + 3.417 * glide : mode === 'wing' ? -0.142 + 0.511 * glide : 0;
    group
      .at(left + travel, top + sway + rise + (y > 0.56 ? inset : 0), 0.092 * sin(PI * bar))
      .rot(-0.074 + 0.038 * cos(4 * bar), -0.036 + (bar - 0.5) * 0.118, tilt + 0.018 * sin(4.82 * bar));
    if (underline) {
      const fraction = out((t - l.strikes[a] + 0.027) / Math.max(0.22, l.strikes[b - 1] - l.strikes[a]));
      const length = width * n * 0.00961;
      underline.at(-length / 2, -h * 0.00635, -0.143).size(Math.max(0.001, length * fraction), 1, 1);
    }
    beams.forEach((v, i) => {
      const dir = i < 4 ? -1 : 1,
        phi = ((i % 4) - 1.5) * 0.656;
      const u = clip((t - l.strikes[dir > 0 ? b - 1 : a] + 0.061) / 0.377);
      const q = sin(u * PI),
        dist = 0.175 + 0.327 * u;
      v.at(dir * (width * n * 0.005 + dist * cos(phi)), 0.064 + dist * sin(phi), 0.035)
        .rot(0, 0, dir * (phi - PI / 2))
        .size(Math.max(0.001, q));
    });
    const instant = mode === 'chorus' || schoolTiles;
    glyphs.forEach(({ tile, time, dx }, j) => {
      const launched = instant ? time - 0.062 : l.strikes[a] - 0.071 + j * 0.029;
      const motion = clip((t - launched) / (instant ? 0.19 : 0.168));
      tile.visible = t >= launched;
      const hop = sin(PI * clip((t - time + 0.065) / 0.259));
      const forward = 1 - out(motion),
        scale = pop(motion) * (1 - exit * 0.373);
      const phase = dx / Math.max(0.5, (n - 1) / 2);
      let height = arc * (0.5 - phase ** 2),
        drift = 0;
      let az = mode === 'magic' ? (j % 2 ? -0.126 : 0.088) : -phase * arc * 0.0042;
      let turn = mode === 'magic' || mode === 'horse' ? 1.28 * forward : 0;
      if (mode === 'wave') height += 9 * sin(j * 1.667 - 5.483 * bar);
      if (schoolTiles) height += 19 * hop;
      if (mode === 'knock') {
        az += 0.067 * (j % 2 ? 1 : -1) * hop;
        drift = 26 * forward;
      }
      if (mode === 'walk') height += 4.8 * cos(j * PI + bar * 8);
      if (mode === 'hush') az *= 0.17;
      const pitch = 0.035 * hop;
      if (mode === 'chorus') height += sin(j * 1.72 + bar * 7) * 21;
      if (mode === 'train') {
        const path = (a + j) * 0.93 + bar * 4.04;
        height += sin(path) * 15;
        az += cos(path) * 0.114;
        drift = -33 * forward;
      }
      if (mode === 'frown') height += -17 * phase ** 2 - 6 * hop;
      if (mode === 'smile') height += 10 * hop;
      if (mode === 'dream') az += 0.037 * cos(t * 4.3 + j * 1.96);
      if (mode === 'horse') height += sin(j * 1.349 + bar * TAU) * 11;
      if (mode === 'peek') drift = -67 * forward;
      const s = h * 0.01 * Math.max(0.001, scale) * (1 + hop * (instant ? 0.132 : 0.108));
      tile
        .at(
          (dx * width + drift) * 0.01,
          (height +
            hop * (instant ? 25 : 11) +
            forward * (mode === 'hush' ? -9 : mode === 'magic' ? 32 : -41) -
            12 * exit) *
            0.01,
          hop * 0.22 + sin(0.4 * j) * 0.041
        )
        .size(s)
        .rot(pitch, turn + 0.061 * phase, az + forward * (mode === 'hush' ? 0.044 : 0.291) * (j % 2 ? 1 : -1));
    });
    if (smile) smile.at(0, -1.152, -0.087).size(1.22 * pop((age - 0.093) / 0.349));
    feathers.forEach((n, i) => {
      const d = i ? 1 : -1;
      n.at(1.719 * d, 0.097, -0.183)
        .rot(0.186, 0, d * (0.086 + 0.32 * cos(age * 16.71)))
        .size(0.981 * entry);
    });
    notes.forEach((n, i) => {
      const k = clip((age - i * 0.423) / 0.867),
        d = i ? 1 : -1;
      n.at(d * (3.586 + 0.363 * k), -0.435 + 1.951 * k, -0.151)
        .size(1.239 * sin(PI * k))
        .rot(0, 0, d * 0.317 * sin(PI * k));
      n.visible = k > 0 && k < 1;
    });
    accents.forEach((star, i) => {
      const d = i % 2 === 0 ? -1 : 1,
        row = Math.floor(i / 2);
      const u = clip((t - l.strikes[d === 1 ? n - 1 + a : a] + 0.056) / 0.347);
      const shine = sin(PI * u);
      const s = (row === 0 ? 0.304 : 0.163) + shine * 0.152;
      const k = out((t - l.strikes[d === 1 ? n - 1 + a : a] + 0.069) / 0.146);
      star
        .at(
          d * (width * n * 0.005 + 0.172 + 0.092 * row + 0.081 * shine),
          [0.144, 0.524, -0.214][row] + 0.076 * sin(i + t * 4),
          0.1
        )
        .size(Math.max(0.001, s * (0.8 + 0.28 * sin(12 * t + i)) * k * (1 - exit)))
        .rot(0, 0, shine * 0.7);
      // Flank the whole last line, leaving the two adjacent phrases unobstructed.
      const outside = mode === 'oath' ? d < 0 : mode === 'ban' ? d > 0 : true;
      star.visible = outside && k > 0 && entry > 0;
    });
    group.visible = age >= -0.087 && t < end;
  };
}
const verseVertex = `
  attribute float glow;
  varying vec3 col, norm;
  varying float lamp;
  void main(){
    mat4 m = modelMatrix * instanceMatrix;
    vec4 p = m*vec4(position,1.);
    lamp = glow;
    col = instanceColor;
    norm = normalize(mat3(m)*normal);
    gl_Position=projectionMatrix*viewMatrix*p;
    // Reserve the very front of the depth range without a second MSAA buffer.
    gl_Position.z = (-.42 - .04*p.z) * gl_Position.w;
  }`;
const verseFragment = `
  varying vec3 col,norm;
  varying float lamp;
  uniform float clock;
  void main(){
    vec3 n = normalize(norm);
    float light = .73+.27*dot(n,normalize(vec3(-.23,.40,.89)));
    float shine = 0.;
    vec3 base = col;
    if (lamp > 2.){
      float age = clock - (lamp-3.);
      float lit = smoothstep(-.046,.016,age);
      float flash = 1. - smoothstep(.03,.185,abs(age-.045));
      vec3 pearl = vec3(1.,.969,.914);
      if(col.g>.46){
        base = mix(pearl,base,lit);
        base = mix(base,vec3(1.,.822,.30),flash*.42);
      }
      shine=.095*flash;
    } else {
      light += max(0.,lamp-.85)*.59;
      float edge = 1.-abs(n.z);
      base += edge*vec3(.095,.025,.045);
    }
    gl_FragColor = vec4(base*(light+shine),1.);
  }`;
export class Marquee {
  constructor(movie) {
    this.movie = movie;
    this.all = new Map();
    // Depth is bounded to a narrow strip of the existing multisample
    // buffer, keeping the characters sharp under the stage's warm light.
    this.cam = new T.PerspectiveCamera(32, 16 / 9, 0.1, 70);
    this.cam.position.z = 5.4 / Math.tan((16 * PI) / 180);
    this.cues =
      movie.marquee?.(movie.lyrics) ??
      phrases.map(([a, b, i, j]) => {
        const line = movie.lyrics.findLastIndex((l) => l.at <= movie.pickup + a + 0.0001);
        return { start: a + movie.pickup, end: b + movie.pickup, line, specs: layout[line].slice(i, j) };
      });
    this.material = new T.ShaderMaterial({
      vertexShader: verseVertex,
      fragmentShader: verseFragment,
      uniforms: { clock: { value: 0 } },
    });
  }
  load(i) {
    if (this.all.has(i)) return this.all.get(i);
    const cue = this.cues[i];
    const set = new World({ material: this.material }, 888);
    const entries = cue.specs.map((spec) => shape(set, this.movie.lyrics[cue.line], spec));
    set.finish();
    const group = { set, entries };
    this.all.set(i, group);
    return group;
  }
  prepare(t, inset = 0) {
    const i = this.cues.findIndex((c) => t >= c.start && t < c.end);
    this.active = null;
    if (i < 0) return;
    const { start, end } = this.cues[i];
    const { set, entries } = this.load(i);
    for (const beat of entries) beat(t, start, end, inset * 5.4);
    this.active = set;
    this.material.uniforms.clock.value = t;
    for (const [j, g] of this.all)
      if (j !== i && j !== i + 1) {
        g.set.free();
        this.all.delete(j);
      }
  }
  draw(r) {
    if (!this.active) return;
    const last = r.autoClear;
    r.autoClear = false;
    r.render(this.active.scene, this.cam);
    r.autoClear = last;
  }
  free() {
    this.material.dispose();
    for (const { set } of this.all.values()) set.free();
    this.all.clear();
  }
}
