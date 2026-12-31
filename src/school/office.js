import { PI, sin, cos, rng, range } from '../world.js';

export function files(parent, x, y, z, pile = 4) {
  const n = parent.node(x, y, z);
  n.name = 'files';
  const r = rng(378);
  for (let i = 0; i < pile; i++) {
    const page = n.node(r(-0.061, 0.061), 0.074 + i * 0.128, r(-0.061, 0.061)).rot(0, r(-0.097, 0.098), 0);
    const c = [0x75a3ac, 0xa16657, 0xc69b69, 0x5683a1][i % 4];
    page
      .box(0, 0, 0, 0.863, 0.107, 1.111, 0xe1dfcd)
      .box(0, -0.052, 0, 0.904, 0.03, 1.15, c)
      .box(-0.426, -0.012, 0, 0.063, 0.119, 1.158, c)
      .box(-0.077, 0.057, -0.294, 0.557, 0.013, 0.091, 0x6b7690);
    for (let j = 0; j < 5; j++)
      page.box(-0.058, 0.058, j * 0.089 - 0.162, 0.498 + 0.13 * cos(j * 3), 0.011, 0.02, 0x74848b);
  }
  return n;
}
export function deskLamp(parent, x, y, z) {
  const n = parent.node(x, y, z);
  n.box(0, 0.073, 0, 0.521, 0.144, 0.443, 0x356370)
    .box(0, 0.739, 0, 0.062, 1.42, 0.062, 0x66898b)
    .box(0, 0.866, -0.064, 0.084, 1.664, 0.052, 0x556c72, 0, 0, -0.118);
  n.line(0.093, 1.69, 0, 0.795, 1.888, 0, 0.079, 0x476169);
  const shade = n.node(0.906, 1.644, 0).rot(0, 0, 0.398);
  for (let i = 0; i < 5; i++) shade.box(0, 0.084 * i, 0, 0.629 - i * 0.099, 0.091, 0.539 - i * 0.078, 0x238086);
  shade
    .box(0, -0.034, 0, 0.571, 0.043, 0.48, 0xffdd8e, 0, 0, 0, 1.145)
    .box(0, -0.074, 0, 0.281, 0.128, 0.299, 0xffedbe, 0, 0, 0, 1.258);
  return n;
}
export function laptop(parent, { opening = 0.179, screenHeight = 1 } = {}) {
  const pc = parent.node(-0.206, 0.056, -0.234);
  pc.name = 'computer';
  const lid = pc.node(0, 0.047, 0.402).rot(opening).size(1, screenHeight, 1);
  lid
    .box(0, 0.617, 0, 1.939, 1.244, 0.08, 0x233048)
    .box(0, 0.637, -0.044, 1.842, 1.134, 0.017, 0x284363, 0, 0, 0, 0.588)
    .box(0, 0.641, 0.041, 1.895, 1.176, 0.01, 0x3b4c65)
    .box(0, 0.619, 0.058, 0.173, 0.173, 0.019, 0x8097ae, 0, 0, 0.785, 0.26);
  const screen = lid.node(0, 0.604, -0.066).rot(0, PI);
  screen
    .box(0, 0.513, 0.004, 1.819, 0.082, 0.016, 0x56b0b7, 0, 0, 0, 0.873)
    .box(-0.759, 0, 0, 0.268, 0.903, 0.014, 0x365076, 0, 0, 0, 0.631);
  for (let i = 0; i < 8; i++) {
    screen.box(-0.732, 0.36 - i * 0.102, 0.016, 0.179, 0.027, 0.013, 0xb1dfff, 0, 0, 0, 0.652);
    for (let j = 0; j < 4; j++)
      screen.box(
        -0.414 + 0.353 * j,
        -0.164 - i * 0.044,
        0.017,
        0.144 + 0.101 * sin(i * 1.33 + 3 * j),
        0.021,
        0.013,
        0xc7e8ff,
        0,
        0,
        0,
        0.847
      );
  }
  const bars = range(14, (i) => {
    const b = screen.node(-0.52 + 0.101 * i, -0.069, 0.021);
    b.box(0, 0.224, 0, 0.076, 0.448, 0.031, i % 4 ? 0x67d2d9 : 0xffbe6d, 0, 0, 0, 1.004);
    return b;
  });
  pc.box(0, 0.009, 0, 1.941, 0.068, 0.906, 0x425c72).box(0, 0.057, -0.289, 0.597, 0.016, 0.204, 0x6a7885);
  const keys = [];
  for (let i = -7; i <= 7; i++)
    for (let j = 0; j < 4; j++) {
      const k = pc.node(0.115 * i, 0.071, -0.116 + j * 0.119);
      k.box(0, 0, 0, 0.101, 0.043, 0.102, 0x112943).box(0, 0.024, 0, 0.046, 0.01, 0.016, 0x89b1bf, 0, 0, 0, 0.622);
      keys.push(k);
    }
  return (t, hands) => {
    bars.forEach((b, i) => b.size(1, 0.556 + 0.328 * sin(i * 1.748 + t * 1.9) + 0.178 * sin(i + t * 4.18), 1));
    keys.forEach((k, i) => (k.position.y = 0.076 - 0.025 * (hands.find((h) => h.key === i)?.pressure ?? 0)));
  };
}
