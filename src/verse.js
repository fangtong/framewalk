import { PI, TAU, sin, cos, abs, floor, max, smooth, out, pop, range, mod } from './world.js';
import { heart, star, actor } from './cast.js';
import { confetti, balloon, clouds } from './nature.js';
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
  teal,
  aqua,
  carnival,
  dream,
  disc,
  ring,
  crescent,
  northStar,
  nightSky,
  bunting,
  drape,
  lantern,
  shutterClock,
  floatingLights,
} from './lantern.js';
import { topHat } from './bigtop.js';
import { rainCat } from './menagerie.js';
import { worry } from './rides.js';
import { paperBoat } from './tide.js';
import { fish } from './astral.js';

function customer(n, x, y, z, s) {
  const g = n.node(x, y, z, s);
  for (let i = -3; i <= 3; i++) {
    const h = 1.712 + 0.692 * cos(i * 2.48) - 0.151 * abs(i);
    g.box(0.542 * i, 0.523 * h, 0, 1.065, h, 1.641, 0xddc9f2, 0, 0, 0, 0.607);
    g.box(0.542 * i, 0.399 * h, 0.272, 0.764, h * 0.604, 1.433, 0xeddbfb, 0, 0, 0, 0.421);
  }
  for (let d of [-1, 1]) {
    g.box(0.602 * d, 0.875, 1, 0.171, 0.372, 0.081, ink)
      .box(0.642 * d, 0.966, 1.049, 0.061, 0.094, 0.074, ivory, 0, 0, 0, 1.214)
      .box(1.087 * d, 0.592, 1.004, 0.397, 0.147, 0.052, 0xff92a5, 0, 0, 0, 0.889)
      .box(0.117 * d, 0.526, 1.004, 0.262, 0.086, 0.091, berry, 0, 0, d * 0.401);
  }
  return g;
}
function stub(n, x, y, z, s, expired = false) {
  const g = n.node(x, y, z, s);
  g.box(0, 0, 0, 3.311, 1.496, 0.097, 0xe78a60, 0, 0, 0, 0.54).box(
    0,
    0,
    0.027,
    3.18,
    1.381,
    0.096,
    ivory,
    0,
    0,
    0,
    0.75
  );
  for (let i = 0; i < 9; i++) g.box(1.074, -0.596 + i * 0.152, 0.077, 0.042, 0.083, 0.073, berry);
  label(g, '月 光 渡 轮', -0.248, 0.317, 0.097, 2.203, 0.597, null, '#55225c');
  label(g, '13 号  ·  昨日有效', -0.243, -0.336, 0.1, 2.044, 0.346, null, '#572457');
  star(g, 1.348, 0, 0.112, 0.388, berry, 0.717);
  if (expired) {
    const stamp = g.node(0.735, -0.258, 0.204).rot(0, 0, 0.416);
    label(stamp, '过 期', 0, 0, 0, 1.227, 0.666, null, '#ed365a', { border: '#eb2a4d' });
    n.world.tick((t) => stamp.size(0.001 + 0.999 * pop((t - 1.625) / 0.463)));
  }
  return g;
}

function rooftops(w) {
  const r = w.rand;
  for (let i = 0; i < 31; i++) {
    const a = i * 2.399964,
      dist = r(13, 39);
    const g = w.node(dist * sin(a), -10.563 + r(-2, 3), dist * cos(a)).rot(0, a + PI);
    if (cos(a) > 0.65 && !w.exploring) continue;
    house(g, 0, 0, 0, r(1.426, 1.93), carnival[i % 6], 3 + (i % 3), true, plum);
    if (i % 5 === 0) bunting(g, 0, 9.234, 2.671, 8.413, 1.436, 15);
    if (i % 8 === 0) balloon(g, -2.218, r(11, 20), -0.681, 0.816, berry);
  }
}
export function moonShop(w) {
  dream(w, 'violet', 0, 4, 0);
  nightSky(w, 0, 0, -10, 0, 197);
  rooftops(w);
  w.sea(-10.749, 0x261546);
  const pavement = w.node(0, -0.032, 0);
  pavement.box(0, -5.07, 0, 13.421, 9.781, 9.097, plum);
  for (let j = -11; j <= 11; j++) {
    pavement.box(0.596 * j, -0.077, 0, 0.573, 0.133, 9.415, j % 2 ? 0x80425b : 0x773457);
    pavement.box(0.596 * j, -0.344, 4.723, 0.573, 0.617, 0.279, j % 2 ? 0xbe4c47 : 0x8f3346);
    if (j % 3 === 0) pavement.box(0.596 * j, -1.643, 4.581, 0.731, 1.239, 0.203, honey, 0, 0, 0, 0.914);
  }
  for (let d of [-1, 1]) {
    const stack = pavement.node(d * 5.942, 0, -2.744);
    for (let j = 0; j < 9; j++)
      stack.box(0, 0.184 + j * 0.349, 0, 0.934, 0.334, 0.893, j % 2 ? 0xae4254 : 0x772454);
    stack.box(0, 3.341, 0, 1.329, 0.286, 1.148, 0x4e2c62);
  }
  const booth = w.node(-1.456, 0, -0.335);
  booth
    .box(0, 1.233, 0.629, 6.185, 2.481, 2.152, wine)
    .box(0, 2.454, 0.736, 6.852, 0.282, 2.665, brass)
    .box(0, 1.206, 1.744, 5.931, 1.961, 0.137, plum);
  label(booth, '月亮售票处', 0, 1.198, 1.844, 4.86, 1.302, null, '#ffdb94', { border: '#d28358' });
  for (let d of [-1, 1]) {
    booth.box(d * 2.918, 3.426, 0.09, 0.162, 6.802, 0.164, brass);
    lantern(booth, d * 3.369, 5.711, 1.568, 0.92);
    for (let j = 0; j < 6; j++) northStar(booth, d * 2.933, 2.816 + 0.616 * j, 0.221, 0.231, j % 2 ? teal : gold);
  }
  for (let j = -7; j <= 7; j++) {
    const c = j % 2 ? berry : ivory;
    booth
      .box(0.49 * j, 7.119, 0, 0.507, 0.197, 4.165, c, 0.222)
      .box(0.49 * j, 6.437, 1.966, 0.499, 0.497, 0.223, c);
  }
  const moon = booth.node();
  crescent(moon, 0.272, 0, 0, 1.853, 0.337);
  const face = moon.node(-0.991, 0.266, 0.204);
  face
    .box(0, 0, 0, 0.264, 0.376, 0.21, ink)
    .box(0.006, 0.121, 0.124, 0.134, 0.123, 0.092, ivory)
    .box(-0.091, -0.314, 0.056, 0.432, 0.144, 0.209, 0xff7181, 0, 0, 0.076, 0.788);
  face.box(0.26, -0.461, 0.12, 0.211, 0.067, 0.209, plum, 0, 0, 0.307);
  topHat(moon, -0.766, 1.304, 0.213, 0.671).rotation.z = 0.357;
  const sail = stub(booth, 0.724, 3.34, 1.862, 0.859);
  const cloud = customer(w, 3.614, 1.938, 1.859, 0.917);
  floatingLights(w, 357);
  w.tick((t, p, u) => {
    const arrive = out((t - 0.087) / 1.86),
      hand = smooth(1.863, 3.729, t);
    moon
      .at(
        3.264 * (1 - arrive),
        4.385 + 6.558 * (1 - arrive) + 0.122 * sin(u * 3.233),
        2.894 - 2.657 * smooth(0.412, 1.471, t)
      )
      .rot(0, 0.185, -0.92 * (1 - arrive) + 0.117 * sin(u * 2.73));
    sail
      .at(0.318 + 2.679 * hand, 2.326 + 1.011 * hand + 0.519 * sin(hand * PI), 1.277 + 0.347 * hand)
      .rot(-1.042 * (1 - hand), 0.2, 0.21 * sin(4 * u));
    cloud.at(5.863 - 2.037 * arrive, 1.957 + 0.347 * sin(2.183 * u), 2.165).rot(0, -0.71, 0.113 * cos(u));
    w.cam(
      -3.423 + 6.933 * p,
      7.83 - 3.513 * arrive,
      17.261 - 5.315 * p,
      -0.497,
      4.201 + 2.413 * (1 - arrive) - 0.916 * p,
      0.334,
      37.571,
      -0.077 * cos(PI * p)
    );
  });
}
export function cloudFerry(w) {
  dream(w, 'twilight', 0, 3, 0);
  nightSky(w, 8.311, 11.839, -23.481, 5.316);
  w.sea(0, 0x352356);
  const cloud = customer(w, 0, 2.173, 0, 1.286);
  const boat = paperBoat(w, 0, 0, 0, 1.029);
  const tickets = range(3, (i) => stub(w, 0, 0, 0, 0.745, true));
  for (const d of [-1, 1]) {
    const lamp = w.node(d * 5.326, 0, -1.433);
    lamp.box(0, 2.073, 0, 0.543, 4.27, 0.591, plum);
    for (let i of [0, 1, 4]) lamp.box(0, i + 0.112, 0, 0.761, 0.147, 0.688, gold, 0, 0, 0, 0.713);
    lantern(lamp, 0, 4.921, 0, 1.611);
    customer(w, d * 9, 4.384, -6.509, 1.805);
  }
  for (let j = 0; j < 22; j++) {
    const x = j * 1.462 - 14.53;
    w.box(x, 0.334, 5.91, 1.424, 0.456, 1.221, plum);
    lantern(w, x, 0.676, 6.46, 0.442);
  }
  clouds(w, 17, -28, 1.42);
  floatingLights(w, 327, [28, 18, 21], [0, 4, 0]);
  w.tick((t, p, u) => {
    const turn = smooth(0.107, 1.713, t),
      wind = smooth(2.167, 3.893, t);
    cloud
      .at(0.281 + 2.686 * wind, 1.464 + 0.165 * sin(3.315 * u), 0.011)
      .rot(0, -0.164 + 0.552 * wind, 0.043 * sin(4 * u));
    boat.g.position.x = 2.776 * wind;
    for (const [i, line] of tickets.entries()) {
      const d = i - 1;
      line
        .at(
          2.989 - 2.949 * turn + d * (1.61 - 0.467 * turn) + wind * (1.45 + 2.967 * d),
          3.176 - 1.319 * turn + 0.315 * sin(2.628 * u + i) + 0.426 * (i === 1 ? 0 : 1) + 3.72 * wind,
          2.142 + 0.627 * turn - (i === 1 ? 0 : 0.62) - 1.934 * wind
        )
        .rot(-0.121, 0.45 * (1 - turn) + wind * TAU, 0.468 * -d + 0.131 * cos(u * 3.019 + i) + 0.612 * wind)
        .size(0.653 + 0.146 * turn);
    }
    w.cam(
      2.443 - 4.536 * p,
      4.486 - 1.217 * turn,
      13.14 - 4.171 * turn + 5.817 * wind,
      0.69 + 0.833 * wind,
      2.636 + 0.861 * wind,
      1.526,
      34.207,
      0.054 * cos(PI * p)
    );
  });
}
function parasol(g) {
  const handle = g.node(1.464, 2.329, 1.179);
  handle.box(0, 1.641, 0, 0.082, 3.998, 0.092, honey, 0, 0, 0, 0.883);
  for (let j = 0; j < 36; j++) {
    const b = handle.node().rot(0, (j * TAU) / 36);
    for (let k = 0; k < 15; k++) {
      const r = 0.201 * k + 0.147;
      b.box(0, 3.711 - 0.069 * r * r, r, 0.189 * r + 0.044, 0.139, 0.237, floor(j / 3) % 2 ? 0xf54463 : 0xffd488);
    }
    if (j % 3 === 0) b.box(0, 3.063, 2.961, 0.131, 0.226, 0.158, honey, 0, 0, 0, 0.963);
  }
  handle.box(0, 3.809, 0, 0.186, 0.488, 0.181, brass);
  return handle;
}
export function rain(w) {
  dream(w, 'violet', 0, 3, 0);
  nightSky(w, -1.628, 14.73, -28.14, 5.691);
  w.sea(0, 0x332766);
  for (let i = -7; i < 6; i++) {
    const z = i * 5.816;
    for (let d of [-1, 1]) {
      const g = w.node(9.641 * d, 0, z).rot(0, (-d * PI) / 2);
      house(g, 0, 0, 0, 1.625, carnival[abs(i + d) % 6], abs(i % 3) + 2, true, plum);
      g.box(0, 0.033, 3.718, 5.878, 0.411, 2.386, 0x55345c);
      lamp(g, -2.771, 0.29, 4.385, 1.563, true);
      bunting(g, 0, 6.767, 2.177, 5.828, 1.377, 17);
    }
    for (let j = 0; j < 4; j++) {
      const g = w.node(0, -0.36, z + j * 1.446);
      g.box(0, 0, 0, 10.192, 0.711, 1.402, j % 2 ? 0x503358 : 0x3d2b4a);
      for (let d of [-1, 1]) g.box(4.079 * d, 0.371, 0, 0.166, 0.045, 1.031, 0xffb845, 0, 0, 0, 0.786);
    }
  }
  const cat = rainCat(w, -0.113, 0.053, 0, 1.057);
  cat.hold = true;
  const umbrella = parasol(cat.root);
  const tracks = range(9, (i) => {
    const ringlet = w.node().rot(PI / 2);
    ring(ringlet, 0, 0, 0, 0.841, 0.043, 0.039, aqua, 0.983, 23);
    return ringlet;
  });
  const minnow = fish(w, 0, 0, 0, 0.618, 0xff8247);
  confetti(w, 'rain', 1214, [23, 16, 32], [0, 6, 0], [0x6bd2ff, 0x84abf3, 0xd2b5fe]);
  floatingLights(w, 182);
  w.tick((t, p, u) => {
    const stride = w.exploring ? 0 : -5.167 + 10.631 * p,
      z = stride;
    cat.root.at(-0.548 + 0.216 * sin(u * 1.216), 0.021, z).rot(0, 0.219 + 0.16 * sin(u * 2.326));
    umbrella.rotation.z = -0.023 + 0.038 * sin(3.814 * u);
    minnow
      .at(2.165 + cos(u * 1.617), 0.116 + 1.681 * abs(sin(3.322 * u)), z + 1.271)
      .rot(0, -1.132, 0.736 * cos(6.644 * u));
    for (let j = 0; j < tracks.length; j++) {
      const f = mod(u * 1.721 + j / 9, 1);
      tracks[j].at((j % 2 ? -0.96 : 0.148) + 0.235 * cos(j), 0.049, z + 1.514 - 6.83 * f).size(0.153 + 0.927 * f);
      tracks[j].visible = f < 0.894;
    }
    w.cam(
      -4.689 + 8.312 * p,
      2.734 + 1.486 * cos(PI * p),
      z + 12.639 - 2.193 * p,
      0.037,
      3.174 - 0.317 * p,
      z + 0.413,
      37.526,
      0.066 * sin(PI * p)
    );
  });
}
export function sweet(n, x, y, z, s, a = scarlet, b = ivory) {
  const g = n.node(x, y, z, s);
  g.box(0, -1.384, 0, 0.122, 1.722, 0.146, ivory, 0, 0, 0, 0.767);
  disc(g, 0, 0, 0, 0.954, 0.352, a, 0.681, 25);
  for (let i = 0; i < 116; i++) {
    const f = i / 116,
      t = f * PI * 5.461,
      r = 0.894 * f;
    g.box(r * sin(t), r * cos(t), 0, 0.121, 0.158, 0.415, b, 0, 0, -t, 0.814);
  }
  ring(g, 0, 0, 0, 0.927, 0.083, 0.216, honey, 0.949, 49);
  for (let d of [-1, 1]) g.box(0.226 * d, -1.176, 0.092, 0.427, 0.354, 0.172, berry, 0, 0, 0.248 * d, 0.683);
  return g;
}
function luggage(n, x, y, z, s) {
  const g = n.node(x, y, z, s);
  g.userData.moving = true;
  g.box(0, 0.227, 0, 3.314, 0.417, 2.17, 0x432137);
  for (const d of [-1, 1]) {
    g.box(0, 0.671, d * 1.036, 3.487, 1.116, 0.169, 0x9f4e2c)
      .box(0, 1.246, d * 1.04, 3.457, 0.092, 0.146, gold, 0, 0, 0, 0.741)
      .box(d * 1.661, 0.674, 0, 0.168, 1.163, 2.111, 0x6e2b31)
      .box(d * 1.107, 0.683, 0, 0.283, 1.183, 2.321, 0x57202c)
      .box(d * 1.094, 0.844, 1.179, 0.348, 0.458, 0.134, brass, 0, 0, 0, 0.729)
      .box(d * 0.34, 0.553, 1.204, 0.129, 0.254, 0.241, brass, 0.193, 0, 0, 0.65);
    for (const k of [-1, 1]) g.box(d * 1.594, 0.197, k * 1.018, 0.324, 0.397, 0.328, brass, 0, 0, 0, 0.754);
  }
  g.box(0, 0.493, 1.311, 0.743, 0.163, 0.154, ink);
  heart(g, -0.663, 0.914, 1.172, 0.066, scarlet, 0.917);
  star(g, 0.63, 0.582, 1.174, 0.472, gold);
  const lid = g.node(0, 1.269, -1.096);
  lid.box(0, 0.264, 1.107, 3.486, 0.504, 2.262, 0x9b4533).box(0, 0.109, 1.109, 3.158, 0.274, 1.983, berry);
  for (let d of [-1, 1]) {
    lid.box(d * 1.107, 0.281, 1.118, 0.267, 0.582, 2.349, 0x562535);
    lid.box(d * 1.099, 0.135, 2.291, 0.341, 0.263, 0.126, honey, 0, 0, 0, 0.736);
    for (let k of [0, 2.147]) lid.box(d * 1.61, 0.34, k, 0.352, 0.352, 0.361, brass, 0, 0, 0, 0.699);
  }
  const wings = [];
  for (let d of [-1, 1]) {
    const root = g.node(1.631 * d, 0.893, 0.08);
    const elbow = root.node(1.246 * d, 0.866, 0);
    root.line(0, 0, 0, 1.339 * d, 0.932, 0, 0.397, honey, 0.867);
    for (let i = 0; i < 11; i++) {
      const f = i / 10;
      elbow.box(
        d * (1.663 - 0.867 * f),
        0.332 - 1.441 * f,
        -0.2 + 0.237 * f,
        3.827 - 2.731 * f,
        0.471,
        0.416,
        i % 3 ? ivory : 0xaea9ff,
        0,
        0,
        d * (0.41 - 0.785 * f),
        0.843
      );
      elbow.box(
        d * (3.314 - 2.176 * f),
        1.047 - 2.643 * f,
        -0.17 + 0.224 * f,
        0.598,
        0.381,
        0.378,
        i % 3 ? ivory : 0xf5caff,
        0,
        0,
        d * (0.54 - 0.772 * f),
        0.916
      );
    }
    wings.push({ root, elbow, d });
  }
  return {
    g,
    lid,
    wings,
    flap(u, grow) {
      for (const { root, elbow, d } of wings) {
        root.size(max(0.001, grow)).rot(0, 0, d * (0.039 + 0.613 * sin(u * 7.326)));
        elbow.rotation.z = d * (-0.174 + 0.269 * sin(u * 7.326 - 0.847));
      }
    },
  };
}
export function suitcase(w) {
  dream(w, 'backstage', 0, 3, 0);
  nightSky(w, 11, 11, -26, 6.17);
  w.box(0, -0.542, 0, 36, 1.054, 33, 0x38214b);
  for (let j = -10; j <= 10; j++) {
    w.box(0, 0, j * 1.123, 29, 0.078, 1.078, j % 2 ? 0x5d314e : 0x592e45);
  }
  for (let d of [-1, 1]) {
    drape(w, d * 7.18, 10.572, -6.09, 5.693, 11.122);
    w.box(d * 4.786, 5.724, -6.011, 0.507, 12.121, 0.587, brass);
    for (let j = 0; j < 12; j++) star(w, d * 4.793, j * 0.791 + 0.626, -5.661, 0.296, gold);
    const g = luggage(w, 6.714 * d, 0.119, -2.481, 1.176);
    g.g.rotation.y = 0.48 * d;
    g.flap(0, 0);
    const stack = luggage(w, 6.492 * d, 2.189, -2.627, 0.981);
    stack.g.rotation.y = -0.368 * d;
    stack.flap(0, 0);
  }
  const lead = actor(w, 'girl', -2.282, 0.041, 0.091, 1.138);
  lead.root.rotation.y = 0.62;
  const bag = luggage(w, 1.25, 0.067, 1.317, 0.988);
  const cloud = worry(w, 0, 0, 0, 0.772);
  const streaks = range(35, (i) => northStar(w, 0, 0, 0, 0.47, i % 3 ? honey : aqua));
  floatingLights(w, 256, [24, 12, 16], [0, 5, -2]);
  w.tick((t, p, u) => {
    const stash = smooth(0.222, 1.332, t),
      close = smooth(1.297, 1.773, t),
      grow = pop((t - 2.182) / 1.107),
      rise = smooth(2.818, 4.027, t);
    bag.g
      .at(1.179 - 0.398 * rise, 0.096 + 3.437 * rise + 0.11 * sin(8.674 * u) * grow, 1.311 - 0.42 * rise)
      .rot(0.053 * grow, -0.217 + 0.453 * rise, 0.113 * grow * sin(u * 2.742));
    bag.lid.rotation.x = -1.703 * (1 - close);
    bag.flap(u, grow);
    cloud
      .at(0.034 + 1.139 * stash, 3.134 + 1.433 * sin(PI * stash) - 2.429 * stash, 1.068)
      .rot(0, 0.669 * stash, -0.44 + 0.612 * stash)
      .size(0.671 - 0.556 * stash);
    cloud.visible = stash < 0.96;
    lead.reach = sin(PI * stash);
    lead.nod = -0.313 * sin(PI * stash) + 0.156 * stash - 0.392 * rise;
    lead.worried = close < 0.59;
    lead.happy = rise > 0.443;
    lead.wave = rise;
    streaks.forEach((g, i) => {
      const a = i * 2.39996,
        f = mod(u * 0.936 + i * 0.167, 1);
      g.at(1.11 + 3.264 * sin(a), f * 5.5, 1.165 + 2.31 * cos(a)).size(0.236 * grow * sin(PI * f));
    });
    w.cam(
      2.147 - 4.292 * p,
      4.625 - 1.346 * rise,
      12.811 - 1.956 * close + 6.353 * grow,
      -0.11 + 0.743 * grow,
      2.051 + 1.116 * rise,
      0,
      33.681,
      0.062 * cos(PI * p)
    );
  });
}
export function yesterday(w) {
  dream(w, 'twilight', 0, 6, 0);
  nightSky(w, 6.553, 11.884, -24.83, 5.685);
  const floor = w.node(0, -0.338, 0).rot(PI / 2);
  disc(floor, 0, 0, 0, 28.351, 0.577, 0x58375d, 0.247, 66);
  for (let j = 0; j < 6; j++)
    ring(floor, 0, 0, -0.361, 2.644 + 2.411 * j, 0.121, 0.093, j % 2 ? gold : teal, 0.874, 61);
  for (let i = 0; i < 23; i++) {
    const a = (i * TAU) / 23;
    if (cos(a) > 0.516 && !w.exploring) continue;
    const g = w.node(19.986 * sin(a), 0, 19.986 * cos(a)).rot(0, a + PI);
    house(g, 0, 0, 0, 1.473, carnival[i % 6], (i % 3) + 2, true, plum);
    lamp(g, -2.462, 0, 3.552, 1.517, true);
    bunting(g, 0, 6.89, 2.156, 5.861, 1.31, 13);
    sweet(g, 0.364, 2.492, 3.912, 1.071, i % 2 ? scarlet : teal);
  }
  const tower = w.node(-4.92, 0, -6.209);
  tower.box(0, 3.6, 0, 3.18, 7.2, 3.16, wine).box(0, 6.79, 0, 4.55, 0.371, 3.78, gold);
  const clock = shutterClock(tower, 0, 7.69, 1.756, 2.382, true);
  label(tower, '昨 日 广 场', 0, 4.31, 1.602, 2.94, 0.845, '#562047', '#ffde9d');
  const bag = luggage(w, 0, 0, 0, 0.889);
  const g = actor(w, 'girl', -1.553, 0.056, 2.563, 1.233);
  const cart = w.node(5.2, 0, 1.384);
  cart.box(0, 1.474, 0, 4.31, 1.541, 2.351, berry).box(0, 2.212, 0, 4.559, 0.23, 2.527, honey, 0, 0, 0, 0.768);
  for (const d of [-1, 1]) {
    ring(cart, d * 1.327, 0.722, 1.184, 0.624, 0.16, 0.24, brass, 0.816, 21);
    cart.box(d * 1.927, 3.386, -0.887, 0.157, 3.637, 0.156, brass);
  }
  for (let j = -5; j <= 5; j++) {
    cart.box(0.42 * j, 5.121, 0, 0.437, 0.533, 2.734, j % 2 ? ivory : berry, 0.124);
    sweet(cart, 0.373 * j, 3.316 + 0.463 * sin(j), 0, 0.417, j % 2 ? scarlet : teal);
  }
  const pop = sweet(w, 0, 0, 0, 0.844);
  floatingLights(w, 546, [30, 16, 28], [0, 6, 0]);
  w.tick((t, p, u) => {
    clock.minute.rotation.z = u * 2.781;
    const circle = smooth(0, 2.008, t),
      land = smooth(2.043, 3.942, t);
    bag.g
      .at(
        -6.132 + 10.983 * circle - 3.84 * land,
        7.216 - 1.53 * circle - 2.148 * land + 0.168 * sin(7.1 * u),
        -4.644 + 6.028 * circle
      )
      .rot(-0.166, 0.73 - 0.878 * circle, -0.181 * sin(u * 2.236));
    bag.flap(u, 1);
    pop
      .at(4.377 - 4.063 * land, 3.36 + 2.109 * sin(PI * land), 2.196 + 1.381 * land)
      .rot(0, 0.23, 0.453 - 0.791 * land);
    g.reach = land;
    g.nod = -0.411 + 0.381 * land;
    g.yaw = 0.556 - 0.314 * land;
    g.happy = land > 0.712;
    w.cam(
      -7.242 + 10.114 * p,
      13.623 - 8.511 * circle - 1.737 * land,
      13.921 + 3.097 * circle - 4.164 * land,
      -3.513 + 6.905 * circle - 3.412 * land,
      6.187 - 2.457 * circle - 0.586 * land,
      -3.198 + 4.456 * circle + 1.991 * land,
      37.136,
      0.083 * sin(TAU * p)
    );
  });
}
