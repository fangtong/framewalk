import { PI, TAU, sin, cos, abs, floor, max, smooth, out, range, pick, mod } from './world.js';
import { star, mini, duo, actor } from './cast.js';
import { ribbon, fireworks } from './nature.js';
import { lamp, house } from './town.js';
import { label } from './type.js';
import {
  gold,
  honey,
  brass,
  ivory,
  ink,
  plum,
  berry,
  wine,
  scarlet,
  lilac,
  teal,
  aqua,
  carnival,
  dream,
  halo,
  shaft,
  disc,
  ring,
  northStar,
  nightSky,
  bunting,
  drape,
  lantern,
  shutterClock,
  cog,
  ticket,
  butterfly,
  floatingLights,
} from './lantern.js';
import { tent, topHat } from './bigtop.js';
import { link } from './labyrinth.js';

export function eye(n, x, y, z, s = 1, color = teal, seed = 0) {
  const g = n.node(x, y, z, s);
  const lid = g.node();
  for (let i = -8; i <= 8; i++) {
    const a = i / 8,
      dy = 0.069 * i,
      b = 1 - a * a;
    lid.box(0, dy, 0, 0.512 + 1.014 * b, 0.074, 0.108, ink, 0, 0, 0, 0.214);
    if (Math.abs(i) < 7) lid.box(0, dy, 0.05, 0.414 + 1.018 * b, 0.073, 0.098, color, 0, 0, 0, 1.138);
  }
  const pupil = lid.node();
  pupil
    .box(0, 0, 0.138, 0.227, 0.644, 0.063, 0x130e22, 0, 0, 0, 0.331)
    .box(0, 0, 0.149, 0.349, 0.416, 0.078, 0x130e22, 0, 0, 0, 0.331)
    .box(-0.091, 0.194, 0.204, 0.146, 0.135, 0.046, 0xfff8c5, 0, 0, 0, 1.367)
    .box(0.101, -0.147, 0.21, 0.067, 0.057, 0.032, ivory, 0, 0, 0, 1.119);
  n.world.tick((t, p, u) => {
    const blink = mod(u + seed, 3.877);
    lid.scale.y = 1 - 0.948 * Math.exp(-((blink - 2.935) ** 2) / 0.0036);
    pupil.position.x = 0.218 * sin(2.174 * u + seed);
  });
  return g;
}
export function catHead(n, x, y, z, s = 1) {
  const g = n.node(x, y, z, s);
  g.box(0, 0.149, 0, 3.731, 2.732, 2.33, ink)
    .box(0, -0.216, 0.192, 4.227, 1.796, 1.735, 0x261b40)
    .box(0, -1.136, 0.124, 3.154, 0.551, 1.98, plum);
  for (const d of [-1, 1]) {
    const ear = g.node(d * 1.235, 1.146, 0);
    for (let i = 0; i < 7; i++) {
      ear.box(d * 0.048 * i, 0.191 * i, 0, 1.395 - 0.175 * i, 0.211, 1.155 - 0.088 * i, ink);
      if (i < 6)
        ear.box(
          d * 0.048 * i,
          0.191 * i,
          0.557 - 0.044 * i,
          1.054 - 0.173 * i,
          0.212,
          0.116,
          i % 2 ? 0xbd4260 : berry
        );
    }
    eye(g, d * 0.907, 0.339, 1.165, 0.854, d < 0 ? gold : teal);
    g.box(0.469 * d, -0.553, 1.197, 0.848, 0.497, 0.417, 0xe2b4c0)
      .box(0.232 * d, -0.938, 1.274, 0.192, 0.438, 0.163, ivory)
      .box(0.242 * d, -0.68, 1.418, 0.48, 0.082, 0.061, ink, 0, 0, 0.331 * d);
    for (let j = -1; j <= 1; j++)
      g.line(0.833 * d, -0.411 + j * 0.115, 1.281, 2.789 * d, -0.563 + j * 0.516, 1.421, 0.051, honey, 0.816);
    g.box(1.378 * d, -0.379, 1.183, 0.521, 0.188, 0.084, berry, 0, 0, 0, 0.724);
    n.world.tick((t, p, u) => (ear.rotation.z = -d * (0.112 + 0.075 * sin(4 * u + d))));
  }
  g.box(0, -0.287, 1.468, 0.303, 0.273, 0.176, 0xff8685, 0, 0, 0.785, 0.75);
  g.box(0, -1.389, 0, 3.329, 0.328, 2.177, berry).box(0, -1.542, 0, 3.189, 0.085, 2.119, gold, 0, 0, 0, 0.96);
  ring(g, 0, -1.464, 1.261, 0.315, 0.115, 0.158, brass, 0.762, 24);
  const bell = g.node(0, -1.553, 1.341);
  bell
    .box(0, -0.274, 0, 0.569, 0.526, 0.468, gold, 0, 0, 0, 0.941)
    .box(0, -0.545, 0, 0.753, 0.137, 0.538, honey, 0, 0, 0, 1.114)
    .box(0, -0.681, 0, 0.18, 0.174, 0.233, berry);
  n.world.tick((t, p, u) => (bell.rotation.z = 0.28 * sin(6.672 * u)));
  return g;
}
function car(n, z, index) {
  const g = n.node(0, 0, z),
    paint = index % 2 ? 0x632265 : 0x275777;
  g.box(0, 1.149, 0, 3.686, 1.54, 6.483, paint)
    .box(0, 1.922, 0, 3.759, 0.174, 6.592, brass)
    .box(0, 3.842, 0, 3.852, 0.553, 6.558, paint)
    .box(0, 4.238, 0, 4.051, 0.302, 6.723, ink)
    .box(0, 4.459, 0, 3.746, 0.216, 6.53, plum)
    .box(0, 4.623, 0, 2.721, 0.136, 6.124, brass)
    .box(0, 0.587, 0, 3.866, 0.131, 6.593, gold, 0, 0, 0, 0.753);
  for (let s of [-1, 1]) {
    g.box(0, 2.747, 3.181 * s, 3.664, 1.755, 0.154, ink);
    for (let j = -2; j <= 2; j++) g.box(1.746 * s, 2.763, j * 1.582, 0.212, 1.829, 0.211, brass);
    for (let j = 0; j < 4; j++) {
      const d = (j - 1.5) * 1.582;
      if (index || s < 0) {
        g.box(1.514 * s, 2.806, d, 0.087, 1.596, 1.462, (j + index) % 3 ? 0xffab55 : 0xffe7a3, 0, 0, 0, 1.126);
        if (j % 3 === 0) g.box(1.657 * s, 2.293, d, 0.173, 0.677, 0.636, ink);
      }
      g.box(1.882 * s, 3.918, d, 0.114, 0.194, 0.176, honey, 0, 0, 0, 1.224);
    }
    for (let j = -1; j <= 1; j++) g.box(1.858 * s, 1.263, j * 2.013, 0.145, 0.361, 0.366, gold, 0.785, 0, 0, 0.732);
    for (let j of [-1, 1]) {
      const axle = g.node(1.631 * s, 0.421, j * 2.261).rot(0, (PI / 2) * s);
      const gear = cog(axle, 0, 0, 0.086, 0.648, 18);
      disc(axle, 0, 0, 0, 0.71, 0.23, ink, 0.13, 15);
      n.world.tick((t, p, u) => (gear.rotation.z = 4.913 * u * s));
    }
  }
  if (index === 0) {
    const panel = g.node(1.887, 1.194, 0).rot(0, PI * 0.5);
    label(panel, '午 夜 号', 0, 0, 0.143, 2.755, 0.746, '#281336', '#ffdb84');
  }
  return g;
}
export function tram(w) {
  dream(w, 'violet', 0, 5, 0);
  nightSky(w, -11.33, 13.514, -26, 6.488);
  const r = w.rand;
  for (let i = -7; i <= 7; i++) {
    for (let d of [-1, 1]) {
      const h = r(1.1, 4.961);
      const b = w.node(d * r(8.82, 15.24), -2.46, i * 4.936).rot(0, (-d * PI) / 2);
      house(b, 0, 0, 0, 1.083, carnival[mod(i + 3 * d, 6)], Math.round(h * 0.67), true, 0x2a1b50);
      if (i % 2 === 0) bunting(b, 0, 3.682, 1.161, 5.356, 1.113, 8);
      if (i % 3 === 0) tent(w, d * 22.924, i * 4.756, 0.766, [wine, ivory]);
    }
  }
  w.sea(-1.849, 0x423264);
  const viaduct = w.node(0, 3.44, 0);
  viaduct.box(0, -0.561, 0, 5.443, 0.856, 77, 0x351c40);
  for (let j = -57; j <= 57; j++) {
    viaduct.box(0, -0.081, j * 0.672, 5.138, 0.159, 0.294, j % 2 ? 0x9a5643 : 0x6b3a43);
    if (j % 9 === 0) {
      viaduct
        .box(0, -3.279, 0.672 * j, 3.241, 6.248, 0.932, 0x391e4f)
        .box(0, -1.584, 0.672 * j, 4.718, 1.253, 1.216, 0x573558);
      for (let d of [-1, 1]) lantern(viaduct, d * 2.838, -0.601, j * 0.672, 1.012);
    }
  }
  for (let d of [-1, 1]) {
    viaduct
      .box(1.613 * d, 0.074, 0, 0.163, 0.24, 77, brass)
      .box(1.613 * d, 0.195, 0, 0.141, 0.04, 77, honey, 0, 0, 0, 1.196)
      .box(2.718 * d, -0.358, 0, 0.117, 0.127, 77, lilac, 0, 0, 0, 1.088);
  }
  const engine = viaduct.node();
  engine.userData.moving = true;
  const carriage = car(engine, -3.72, 0);
  car(engine, -10.792, 1);
  car(engine, -17.735, 2);
  const head = catHead(engine, 0, 2.331, 0.386, 1.174);
  const cap = topHat(head, 0, 1.454, 0.652, 0.84).rot(-0.121, 0, -0.1);
  const passengers = duo(carriage, 1.559, 1.439, 0, 0.684, 4.683);
  passengers.group.rotation.y = PI / 2;
  const exhaust = range(14, (j) => {
    const n = engine.node();
    n.box(0, 0, 0, 0.958, 0.721, 0.931, 0xb387c7).box(0.411, 0.17, 0.076, 0.752, 0.612, 0.653, 0xc297c7);
    return n;
  });
  const chimney = engine.node(0, 4.372, -1.533);
  chimney.box(0, 0.562, 0, 0.782, 1.062, 0.781, plum).box(0, 1.084, 0, 0.997, 0.234, 0.986, gold);
  for (let i = 0; i < 3; i++) {
    const portal = viaduct.node(0, 3.567, -19.366 - i * 5.73);
    ring(portal, 0, 0, 0, 5.914, 0.497, 0.533, i === 0 ? berry : ink, 0.58, 44);
    ring(portal, 0, 0, 0.255, 5.959, 0.066, 0.217, gold, 1.168, 44);
    for (let j = 0; j < 34; j++) {
      const a = (j * TAU) / 34;
      northStar(portal, 5.64 * sin(a), 5.64 * cos(a), 0.44, 0.208, j % 2 ? aqua : honey);
    }
  }
  if (w.exploring) {
    w.box(5.131, 3.244, -1.121, 4.942, 0.731, 25.513, plum);
    for (let j = -12; j <= 10; j++) {
      w.box(5.122, 3.537, j * 1.11, 4.911, 0.209, 1.086, j % 2 ? 0x7f4161 : 0x58294c).box(
        2.882,
        3.656,
        j * 1.11,
        0.133,
        0.072,
        1.09,
        honey,
        0,
        0,
        0,
        0.823
      );
      if (j % 5 === 0) lamp(w, 7.273, 3.639, j * 1.11, 1.237, true);
    }
    w.vehicle = engine;
  }
  floatingLights(w, 553, [21, 12, 59], [0, 6, 0]);
  w.tick((t, p, u) => {
    const z = w.exploring ? 1.993 : -10.746 + 23.681 * p;
    engine.position.z = z;
    engine.position.y = 0.418 + 0.062 * cos(u * 13.811);
    head.rotation.z = 0.047 * sin(u * 4);
    cap.rotation.z = -0.141 + 0.156 * sin(4.168 * u);
    passengers.set({ happy: true, wave: 1 });
    passengers.g.yaw = -0.264 + 0.253 * p;
    exhaust.forEach((n, i) => {
      const a = mod(0.496 * u + i / 14, 1);
      n.at(0.645 * sin(a * 4.124 + i), 5.562 + 4.994 * a, -1.48 - a * 11.39)
        .size(1.169 * sin(a * PI) + 0.091)
        .rot(a, i + u, a);
    });
    const k = smooth(0.03, 0.959, p);
    w.footlights.set(2.64, 4.783, z + 1.37);
    w.cam(
      2.991 + 8.569 * k,
      7.738 + 0.83 * sin(4 * p),
      z + 13.997 - 12.473 * k,
      0.264,
      6.318,
      z + 0.324 - 2.657 * k,
      39.674 - 5.766 * k,
      0.057 - 0.114 * k
    );
    w.fx.streak = 0.625 * (1 - out(t / 0.678)) + 0.278 * smooth(0.831, 1, p);
  });
}
function checker(w, color = 0x51203c, warm = 0x915065, y = 0) {
  w.box(0, y - 0.313, 0, 46, 0.576, 40, ink);
  for (let i = -12; i <= 12; i++)
    for (let j = -10; j <= 10; j++)
      w.box(i * 1.378, y - 0.071, j * 1.374, 1.376, 0.144, 1.364, (i + j) % 2 ? color : warm);
}
export function turnstile(w) {
  dream(w, 'backstage', 0, 1.613, 1.538);
  checker(w);
  const maw = w.node(0, 0.125, -1.446, 1.236);
  const jaw = maw.node(0, 3.257, -2.251);
  for (let k = 0; k < 11; k++) {
    const a = k * 0.594,
      wid = 8.687 - 0.027 * k * k;
    jaw
      .box(0, 0.229, a, wid, 1.543, 0.611, k % 2 ? 0x1f595a : 0x277476)
      .box(0, -0.574, a, wid + 0.156, 0.319, 0.625, 0xac4756)
      .box(0, 1.062, a, wid - 0.457, 0.236, 0.612, k % 2 ? 0x4c9991 : 0x298580);
    maw
      .box(0, 0.464, a - 2.251, wid, 0.817, 0.608, 0x21595b)
      .box(0, 0.924, a - 2.251, wid + 0.169, 0.193, 0.615, 0xc1635d);
    if (k < 8) for (let d of [-1, 1]) maw.box(wid * 0.5 * d, 2.068, a - 2.26, 0.176, 2.278, 0.655, wine);
  }
  maw.box(0, 2.387, -2.534, 8.796, 4.744, 0.528, ink);
  maw.box(0, 1.013, 2.039, 4.111, 0.318, 3.91, 0xc83157);
  for (let d of [-1, 1]) {
    const socket = jaw.node(d * 1.853, 1.955, 5.486);
    socket.box(0, 0, 0, 1.941, 1.811, 1.567, 0x318686).box(0, 0.969, 0, 1.711, 0.233, 1.315, 0x37756c);
    eye(socket, 0, 0.037, 0.788, 0.958, d === 1 ? teal : gold);
    socket.box(0.067 * d, 0.723, 0.793, 1.564, 0.171, 0.159, ink, 0, 0, 0.206 * d);
    jaw
      .box(d * 1.28, 1.167, 5.712, 0.868, 0.558, 0.747, 0x236067)
      .box(d * 1.28, 1.44, 5.741, 0.457, 0.116, 0.365, ink);
    for (let j = 0; j < 3; j++)
      jaw.box(d * (1.935 + j * 0.275), 0.23, 6.277, 0.151, 0.173, 0.066, honey, 0, 0, 0.785, 0.992);
  }
  for (let j = -5; j <= 5; j++) {
    const x = 0.554 * j;
    for (let i = 0; i < 4; i++) {
      const width = 0.509 - 0.114 * i;
      jaw.box(x, -0.761 - i * 0.153, 5.864, width, 0.171, 0.433 - 0.067 * i, ivory, 0, 0, 0, 0.527);
      if (abs(j) > 1)
        maw.box(x - 0.236, 1.077 + 0.123 * i, 3.67, width, 0.146, 0.424 - 0.079 * i, ivory, 0, 0, 0, 0.548);
    }
  }
  topHat(jaw, 0, 2.232, 4.472, 1.041).rot(0, 0, -0.186);
  for (let d of [-1, 1]) {
    drape(w, d * 8.581, 12.31, -2.496, 6.283, 12.417, berry);
    for (let j = 0; j < 4; j++) {
      const q = w.node(d * (5.916 + 0.637 * j), 3.976 + j * 1.138, -0.931 - 1.04 * j);
      star(q, 0, 0, 0, 0.682, gold, 1.047);
    }
    for (let j = 0; j < 6; j++) {
      const post = w.node(d * 4.717, 0.126, 3.278 + j * 2.273);
      post.box(0, 1.01, 0, 0.128, 2.023, 0.131, brass).box(0, 0.124, 0, 0.653, 0.351, 0.669, plum);
      lantern(post, 0, 2.302, 0, 0.753);
      if (j < 5)
        ribbon(
          post,
          [
            [0, 1.9, 0],
            [0, 1.38, 1.147],
            [0, 1.9, 2.273],
          ],
          scarlet,
          0.131
        );
    }
  }
  drape(w, 0, 14.3, -8.17, 29, 14.385, 0x402058);
  const price = w.node(0, 0.579, 3.531);
  label(price, '一 人 一 口', 0, 0, 0.075, 3.834, 0.787, '#351735', '#ffdc81');
  const paper = ticket(w),
    pair = duo(w, 0, 0.011, 5.56, 0.842, 7.266);
  pair.group.rotation.y = PI;
  const signal = halo(w, 0, 2.413, 3.055, 6.566, 0xf74f6e, 0.267);
  floatingLights(w, 358, [19, 14, 21], [0, 5, 0]);
  for (let j = 0; j < 5; j++)
    fireworks(w, 0, 2.75, 3.839, 1.705 + j * 0.1, 1.866 + j * 0.262, j % 2 ? gold : teal, 0, 82);
  w.tick((t, p, u) => {
    const send = smooth(0.26, 1.709, t),
      bite = smooth(1.357, 1.771, t),
      chew = smooth(2.063, 2.975, t);
    jaw.rotation.x = -0.128 - 0.143 * send + 0.311 * bite - 0.171 * chew - 0.027 * cos(u * 4.3);
    paper
      .at(0.334 * sin(4 * t), 3.47 + sin(PI * send) * 0.692 - 0.941 * send, 6.193 - 5.112 * send)
      .rot(-0.141 - 0.884 * send, 0.103 + PI * 2 * send, -0.247 + 0.242 * send)
      .size(0.626 * (1 - bite) + 0.01);
    paper.visible = bite < 0.989;
    pair.set({ nod: -0.374, air: bite - chew, happy: true, reach: 1 - send });
    pair.group.position.y = 0.128 + 0.632 * sin(PI * smooth(1.711, 2.619, t));
    pair.b.root.rotation.y = 0.526;
    pair.g.root.rotation.y = -0.526;
    signal.material.opacity = 0.464 * sin(PI * bite) + 0.182;
    w.cam(
      1.903 - 3.413 * p,
      4.971 + 0.771 * sin(PI * p),
      19.446 - 3.432 * send + 3.196 * chew,
      0,
      4.526 + 0.504 * send - 0.821 * bite,
      2.174,
      36.683 + 5.126 * sin(PI * p),
      -0.041 * sin(p * 6.29)
    );
    w.fx.flash = 0.286 * Math.exp(-(((t - 1.754) / 0.071) ** 2));
  });
}
function parasol(n, x, y, z, s) {
  const g = n.node(x, y, z, s);
  g.box(0, 1.332, 0, 0.057, 3.441, 0.063, brass).box(0, -0.213, 0, 0.109, 0.712, 0.092, gold, 0, 0, 0, 0.743);
  for (let j = 0; j < 20; j++) {
    const panel = g.node().rot(0, (TAU * j) / 20);
    const len = 1.962,
      col = floor(j / 2) % 2 === 0 ? berry : ivory;
    for (let k = 0; k < 9; k++) {
      const r = ((k + 0.5) * len) / 9,
        h = 2.933 - r * r * 0.195;
      panel.box(0, h, r, 0.323 * r + 0.04, 0.111, 0.244, col, 0.35 * r, 0, 0, 0.34);
      if (j % 2 === 0) panel.box(0.156 * r, h + 0.067, r, 0.031, 0.049, 0.265, gold, 0.35 * r, 0, 0, 0.827);
    }
    panel
      .box(0, 2.162, 1.954, 0.611, 0.126, 0.113, brass)
      .box(0, 2.037, 1.965, 0.114, 0.133, 0.137, honey, 0, 0, 0, 1.133);
  }
  northStar(g, 0, 3.286, 0, 0.507, honey);
  return g;
}
export function highwire(w) {
  dream(w, 'violet', 0, 7, 0);
  nightSky(w, -7.229, 13.213, -21.826, 5.134);
  w.sea(-2.216, 0x372563);
  for (let j = 0; j < 30; j++) {
    const a = (TAU * j) / 30;
    const g = w.node(17.863 * sin(a), 0, 17.863 * cos(a)).rot(0, a + PI);
    g.box(0, 1.141, -1.286, 4.042, 6.572, 3.165, j % 2 ? berry : plum);
    g.box(0, 4.541, -0.788, 3.928, 0.287, 3.251, brass)
      .box(0, 3.177, 0.272, 4.031, 0.143, 0.137, brass)
      .box(0, 4.589, 0.849, 3.937, 0.129, 0.235, gold, 0, 0, 0, 0.873);
    for (let i = -2; i <= 2; i++) {
      mini(g, 0.743 * i, 4.706, 0.293, 0.485 + 0.073 * cos(5.372 * i + j), i % 2 === 0 ? 0xf36c3a : 0xffb386);
      g.box(i * 0.777, 3.733, 0.282, 0.179, 0.173, 0.137, ivory, 0, 0, 0.785, 1.131);
    }
    if (j % 2 === 0) tent(g, 0, -4.224, 0.738, [iColor(j), 0xe7b596]);
    else {
      g.box(0, 7.981, -2.843, 0.14, 8.603, 0.174, brass);
      star(g, 0, 12.49, -2.843, 0.859, ivory, 1.2);
    }
  }
  function iColor(j) {
    return j % 4 ? plum : wine;
  }
  for (let d of [-1, 1]) {
    const mast = w.node(d * 9.737, 0, 0);
    for (let i = 0; i < 18; i++) {
      const h = 0.895 * i,
        width = i < 11 ? 1.037 : 0.438;
      mast.box(0, h, 0, width, 0.899, width, i % 2 ? berry : ivory);
    }
    mast.box(0, 9.221, 0, 3.633, 0.361, 4.023, plum).box(0, 9.032, 0, 3.779, 0.146, 4.136, gold, 0, 0, 0, 0.813);
    const ring = mast.node(0, 14.625, 0);
    shutterClock(ring, 0, 0.083, 0, 1.472);
    bunting(mast, 0, 13.671, -11.356, 19.694, 3.266, 26);
    shaft(mast, 0, 15.421, 0, 21.353, 3.12, d < 0 ? 0xf072b5 : 0xffd274, -d * 0.697, 0.143);
    for (let j = 0; j < 4; j++)
      mast.line(
        0,
        11.08,
        0,
        4.612 * sin(PI / 4 + (PI * j) / 2),
        -1.942,
        4.612 * cos(PI / 4 + (PI * j) / 2),
        0.055,
        brass
      );
  }
  const girl = actor(w, 'girl', 0, 0, 0, 0.929);
  const cub = actor(w, 'cub', 0, 0, 0, 0.87);
  const umbrella = parasol(girl.body, 0.815, 1.279, 0.121, 0.946);
  const ropes = range(45, (_) => link(w, 0xd99061, 0.088, 0.78));
  const lamps = range(21, (j) => lantern(w, 0, 0, 0, 0.416, j % 2 ? honey : teal));
  floatingLights(w, 461, [29, 14, 17], [0, 8, 0]);
  w.tick((t, p, u) => {
    const k = sin(PI * p),
      x = -5.741 + 9.632 * p;
    const height = (q) => 9.417 - (1.611 + 0.088 * sin(u * 6.421)) * (1 - (q / 9.719) ** 2);
    for (let j = 0; j < 45; j++) {
      const a = -9.719 + j * 0.432,
        b = a + 0.432;
      ropes[j](a, height(a), 0, b, height(b), 0);
    }
    for (let j = 0; j < 21; j++) {
      const a = (j - 10) * 0.823;
      lamps[j].at(a, height(a) - 0.279, 0).rot(0, 0.037, 0.272 * cos(u * 3.931 + j));
    }
    const jump = sin(PI * smooth(0.176, 0.932, p)),
      b = x + 2.772 + 0.267 * cos(p * 7.22);
    girl.root.at(x, height(x) + 0.027, 0).rot(0, 1.171, -0.173 * sin(PI * p * 4.11));
    girl.yaw = -0.28;
    girl.air = 0.34;
    girl.step = 0.632;
    girl.happy = p > 0.685;
    girl.nod = -0.312 * jump;
    cub.root.at(b, height(b) + 0.051 + 2.433 * jump, 0.104).rot(0, -0.417, 0.487 * sin(p * 8.929));
    cub.air = 0.85;
    cub.step = 0.71 * (1 - jump);
    cub.nod = 0.298 * jump;
    cub.happy = true;
    umbrella.rot(-0.13, 2.929 * u, 0.136 + 0.142 * sin(PI * p * 4.2));
    w.footlights.set(x + 1.477, 8.773, 2);
    w.cam(
      x - 2.721 + 6.336 * p,
      12.442 - 5.371 * p,
      13.921 - 3.614 * k,
      x + 1.383,
      9.767 + 0.581 * k,
      0,
      36.891 + 2.436 * k,
      0.049 * cos(p * PI)
    );
  });
}
function tome(n, x, y, z, s, col) {
  const g = n.node(x, y, z, s),
    pages = [];
  g.box(0, 0, 0, 0.202, 0.45, 2.931, col).box(0, 0.24, 0, 0.089, 0.125, 2.763, gold, 0, 0, 0, 0.925);
  for (let d of [-1, 1]) {
    const wing = g.node();
    wing
      .box(1.08 * d, 0, 0, 2.167, 0.116, 3.016, col)
      .box(1.048 * d, 0.154, 0, 2.039, 0.22, 2.841, 0xffce93)
      .box(1.052 * d, 0.285, 0, 2.027, 0.055, 2.763, ivory, 0, 0, 0, 0.633);
    for (let j = 0; j < 9; j++) {
      const k = 1.48 - 0.231 * sin(j * 4.125);
      wing.box(d * (0.259 + k * 0.49), 0.322, j * 0.218 - 0.827, k, 0.012, 0.066, j % 3 ? plum : berry);
    }
    for (let v of [-1, 1]) wing.box(1.861 * d, 0.072, 1.399 * v, 0.517, 0.094, 0.218, gold, 0, 0, 0, 0.557);
    pages.push(wing);
  }
  return { g, pages };
}
export function library(w) {
  dream(w, 'backstage', 0, 6, 0);
  const r = w.rand;
  const count = 22,
    radius = 17.77;
  for (let j = 0; j < count; j++) {
    const a = (j * TAU) / count;
    const section = w.node(radius * sin(a), -3.763, radius * cos(a)).rot(0, a + PI);
    section.box(0, 10, -0.296, 5.2, 26, 0.783, 0x24102c);
    for (let h = 0; h < 16; h++) {
      const y = h * 1.453;
      section
        .box(0, y, 0.493, 5.147, 0.13, 1.317, 0x512342)
        .box(0, y + 0.011, 1.117, 5.181, 0.064, 0.13, gold, 0, 0, 0, 0.573);
      let x = -2.414;
      while (x < 2.19) {
        const dx = r(0.134, 0.472),
          dy = r(0.737, 1.311);
        section.box(x + dx / 2, y + 0.052 + dy / 2, 0.645, dx - 0.011, dy, 0.686, pick(carnival, r));
        if (r() > 0.48)
          section.box(x + dx / 2, y + dy * 0.786, 1.003, dx - 0.044, 0.063, 0.051, gold, 0, 0, 0, 0.698);
        x += dx;
      }
    }
    section.box(-2.483, 10, 0.941, 0.328, 25, 1.117, 0x813e3f);
    for (let k = 0; k < 3; k++) {
      const q = section.node(0, 3.713 + k * 7.214, 1.223, 1.296);
      disc(q, 0, 0, 0, 1.186, 0.247, plum, 0.441, 19);
      ring(q, 0, 0, 0.128, 1.104, 0.132, 0.154, brass, 0.701, 32);
      eye(q, 0, 0, 0.142, 1.213, (k + j) % 2 ? gold : teal, j * 0.71 + k * 0.405);
    }
    if (j % 2 === 1) lantern(section, 1.903, 14.137, 2.602, 1.683);
  }
  checker(w, 0x231433, 0x5a2654, -3.191);
  const clock = shutterClock(w, 0, 9.661, -13.625, 5.231, true);
  const magic = eye(w, 0, 9.661, -11.538, 3.816, 0xff6a5e, 1.648);
  const flight = range(33, (j) => {
    const b = tome(w, 0, 0, 0, r(0.32, 0.749), carnival[j % 6]);
    return { ...b, d: r(6.159, 13.04), h: r(-0.257, 18.771), a: r(0, TAU) };
  });
  const book = tome(w, 0, 0, 0, 1.267, wine);
  const heroine = actor(book.g, 'girl', -0.298, 0.424, 0, 0.988);
  const guide = butterfly(w, 0, 0, 0, 0.908);
  for (let d of [-1, 1])
    shaft(w, d * 8.414, 22.152, -2.563, 26.241, 5.214, d < 0 ? 0xe98aff : 0x80a7ff, -d * 0.48, 0.17);
  floatingLights(w, 649, [30, 20, 26], [0, 7, 0]);
  w.tick((t, p, u) => {
    clock.minute.rotation.z = u * 2.651;
    magic.rotation.z = 0.137 * cos(u * 3.131);
    for (const [j, b] of flight.entries()) {
      const a = b.a + (0.451 + 0.237 * sin(j * 6.31)) * u;
      b.g
        .at(
          b.d * sin(a),
          b.h +
            0.732 * cos(u * 2.782 + j) +
            (cos(a) > 0.1 && b.h > 4.6 && b.h < 12.422 ? 9 * smooth(0.1, 0.536, cos(a)) : 0),
          b.d * cos(a)
        )
        .rot(0.161, a + 1.571, 0.322 * sin(j + u * 2.862));
      b.pages.forEach((wing, k) => {
        wing.rotation.z = (k ? 1 : -1) * (0.26 + 0.284 * sin(j + 6.346 * u));
      });
    }
    const x = -3.834 + 6.571 * p,
      y = 5.192 + 1.171 * sin(2.93 * p),
      z = -5.344 + 10.937 * p;
    book.g.at(x, y, z).rot(0.105 * cos(u * 3), 0.412 + 0.841 * (1 - p), 0.228 * sin(TAU * p));
    book.pages.forEach((wing, k) => (wing.rotation.z = (k ? 1 : -1) * (0.082 + 0.112 * sin(u * 6.421))));
    heroine.air = 0.738;
    heroine.worried = true;
    heroine.yaw = -0.433 + 0.771 * p;
    guide.at(x + 2.286, y + 3.063 + 0.382 * sin(u * 3.263), z + 0.324).rot(0, 0.172, 0.467 * sin(u * 3.812));
    w.footlights.set(x, y, z);
    w.cam(
      x + 6.313 - 9.941 * p,
      y + 4.461 - 0.866 * p,
      z + 10.919,
      x + 0.431,
      y + 2.125,
      z - 0.691,
      40.121 + 8.814 * sin(p * PI),
      0.084 * cos(PI * p)
    );
    w.fx.streak = 0.13 + 0.479 * smooth(0.815, 1, p);
  });
}
export function rainCat(n, x, y, z, scale = 1) {
  const g = n.node(x, y, z, scale),
    body = g.node(),
    head = catHead(body, 0, 3.195, 0, 0.724);
  body
    .box(0, 1.733, 0, 1.496, 1.625, 1.34, ink)
    .box(0, 1.658, 0.583, 0.959, 1.227, 0.386, ivory)
    .box(0, 1.224, 0, 1.676, 0.714, 1.353, ink);
  const tail = body.node(-0.092, 1.427, -0.517);
  tail.line(0, 0, 0, -1.291, 0.253, -1.196, 0.278, ink);
  tail.line(-1.236, 0.219, -1.176, -1.647, 1.356, -1.363, 0.283, ink);
  tail.box(-1.651, 1.393, -1.366, 0.341, 0.371, 0.339, ivory);
  const limbs = [];
  for (let d of [-1, 1]) {
    const leg = g.node(d * 0.493, 1.186, 0);
    leg
      .box(0, -0.513, 0, 0.432, 1.176, 0.484, ink)
      .box(0, -0.639, 0, 0.723, 0.862, 0.722, 0xffb524, 0, 0, 0, 0.552)
      .box(0, -0.909, 0.259, 0.726, 0.486, 1.268, 0xffc333, 0, 0, 0, 0.6)
      .box(0, -1.13, 0.249, 0.771, 0.113, 1.341, 0xe95136)
      .box(0, -0.251, 0, 0.829, 0.159, 0.877, honey, 0, 0, 0, 0.73);
    const arm = body.node(d * 0.792, 2.106, 0.102);
    arm
      .box(d * 0.099, -0.343, 0.072, 0.467, 0.934, 0.581, ink, 0, 0, 0.19 * d)
      .box(d * 0.18, -0.858, 0.075, 0.467, 0.419, 0.571, ivory, 0, 0, 0.133 * d);
    limbs.push({ arm, leg, d });
  }
  const pose = { root: g, body, head, speed: 7.633, swim: false, hold: false };
  n.world.tick((t, p, u) => {
    const phase = u * pose.speed;
    head.rotation.z = 0.071 * sin(phase);
    body.at(0, 0.099 * abs(cos(phase)), 0).rot(0, 0.068 * cos(phase), 0.078 * sin(phase));
    tail.rotation.y = 0.432 * sin(phase * 0.861);
    for (const { leg, arm, d } of limbs) {
      const walk = d * cos(phase);
      leg.rotation.x = (pose.swim ? 0.452 : 0) + 0.589 * walk;
      leg.position.y = 1.186 + 0.189 * max(0, sin(phase) * d);
      arm.rotation.x = pose.hold && d === 1 ? -1.415 : pose.swim ? -1.837 + 0.524 * walk : -0.293 - 0.728 * walk;
      arm.rotation.z = pose.swim ? d * (0.667 + 0.441 * sin(phase)) : 0.203 * d;
    }
  });
  return pose;
}
