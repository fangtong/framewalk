import { T, PI, TAU, sin, cos, abs, floor, clip, smooth, mix, pop, range, pick, mod } from './world.js';
import { star, duo, actor } from './cast.js';
import { bush, balloon, fir } from './nature.js';
import { lamp, house } from './town.js';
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
  archBulbs,
  lantern,
  butterfly,
  floatingLights,
} from './lantern.js';
import { topHat } from './bigtop.js';
import { eye } from './menagerie.js';

// All mounts face local +X. A gallop turns a separate shoulder and wrist on
// each leg, while the rigid carousel horses keep their classic carved pose.
export function pony(n, x, y, z, s, hide = 0xffcd9d, mane = 0x913751, deer = false) {
  const root = n.node(x, y, z, s),
    body = root.node(),
    neck = body.node(0.772, 0.252, 0);
  const tail = body.node(-1.063, 0.259, -0.037),
    legs = [];
  body
    .box(0, 0, 0, 2.263, 0.856, 0.918, hide)
    .box(-0.637, 0.03, 0, 1.103, 1.077, 1.061, hide)
    .box(0.752, 0.024, 0, 0.771, 1.019, 1.073, hide)
    .box(-0.138, 0.244, 0, 1.338, 0.68, 1.143, berry)
    .box(-0.126, 0.237, 0, 1.23, 0.452, 1.188, 0x482557)
    .box(-0.116, 0.232, 0, 0.861, 0.535, 1.203, 0x284462)
    .box(-0.19, 0.621, 0, 1.172, 0.244, 1.053, brass)
    .box(-0.151, 0.723, 0, 0.901, 0.169, 0.918, plum);
  for (let d of [-1, 1]) {
    body
      .box(-0.116, 0.184, d * 0.605, 0.367, 0.367, 0.057, gold, 0, 0, 0.786, 0.84)
      .box(0.66, -0.066, d * 0.541, 0.161, 0.946, 0.105, brass, 0, 0, 0.076, 0.71);
    tail
      .box(-0.422, -0.163, d * 0.046, 0.587, 0.564, 0.429, mane, 0, 0, 0.432)
      .box(-0.801, -0.517, d * 0.063, 0.604, 0.841, 0.463, mane, 0, 0, -0.363)
      .box(-1.099, -0.926, d * 0.034, 0.562, 0.355, 0.401, gold, 0, 0, 0.31, 0.71);
    for (let k of [-1, 1]) {
      const base = body.node(0.757 * k, -0.301, 0.317 * d);
      const knee = base.node(0, -0.633, 0);
      base.box(0, -0.246, 0, 0.356, 0.876, 0.296, hide);
      knee
        .box(0, -0.343, 0, 0.227, 0.784, 0.247, hide)
        .box(0.046, -0.733, 0, 0.382, 0.298, 0.317, ink)
        .box(0, -0.532, 0, 0.268, 0.132, 0.275, gold, 0, 0, 0, 0.821);
      if (deer) {
        base.box(-0.038, -0.393, d * 0.169, 0.093, 0.081, 0.049, ivory);
      } else {
        base.rotation.z = 0.131 * k + 0.325 * d;
        knee.rotation.z = k === 1 ? -0.683 + 0.11 * d : 0.581 + 0.24 * d;
      }
      legs.push({ base, knee, k, d });
    }
  }
  neck
    .box(0.129, 0.474, 0, 0.739, 1.696, 0.728, hide, 0, 0, -0.418)
    .box(0.667, 1.159, 0, 0.958, 0.947, 0.788, hide, 0, 0, -0.142)
    .box(1.074, 0.863, 0, 0.891, 0.623, 0.738, deer ? 0xefe2b1 : 0xffcb95, 0, 0, -0.289)
    .box(1.322, 0.846, 0, 0.149, 0.68, 0.787, berry, 0, 0, -0.289);
  for (let j = 0; j < 7; j++)
    neck.box(-0.422 + j * 0.089, 0.223 + j * 0.214, 0, 0.402, 0.276, 0.811, mane, 0, 0, -0.342);
  for (let d of [-1, 1]) {
    neck.box(0.511, 1.728, 0.245 * d, 0.208, 0.513, 0.234, hide, 0, 0, 0.352);
    neck
      .box(0.852, 1.264, 0.397 * d, 0.181, 0.233, 0.096, ink)
      .box(0.887, 1.323, 0.453 * d, 0.082, 0.092, 0.062, ivory, 0, 0, 0, 1.237);
    neck.box(1.414, 0.87, 0.349 * d, 0.122, 0.093, 0.09, ink);
    if (deer) {
      const antler = neck.node(0.31, 1.583, 0.171 * d);
      antler.line(0, 0, 0, -0.471, 0.927, d * 0.343, 0.093, honey, 1.061);
      antler.line(-0.31, 0.622, 0.206 * d, -0.884, 0.924, 0.316 * d, 0.083, gold, 0.94);
      antler.line(-0.166, 0.361, 0.121 * d, 0.073, 0.774, 0.311 * d, 0.063, honey, 1.058);
    } else {
      neck.box(0.96, 1.747, 0, 0.127, 0.768, 0.137, gold, 0, 0, -0.572, 1.081);
      star(neck, 0.736, 0.557, 0.409 * d, 0.304, honey, 0.99);
    }
  }
  n.world.tick((t, p, u) => {
    const cycle = (deer ? u * 9.728 : u * 3.541) + x;
    neck.rotation.z = 0.096 * sin(cycle) + 0.092;
    tail.rotation.z = 0.153 * sin(cycle + 0.824);
    if (!deer) return;
    body.position.y = 0.233 * abs(sin(cycle));
    body.rotation.z = 0.146 * sin(cycle + 0.052);
    for (const { base, knee, k, d } of legs) {
      const a = cycle + (k === 1 ? 0.08 : PI + 0.11) + d * 0.813;
      base.rotation.z = 0.611 * sin(a) + k * 0.174;
      knee.rotation.z = k === 1 ? -0.443 - 0.496 * cos(a - 0.951) : 0.479 + 0.339 * cos(a + 0.254);
    }
  });
  return { root, body };
}
export function roundabout(w) {
  dream(w, 'violet', 0, 3, 4);
  nightSky(w, 11.887, 13.131, -23.815, 6.91);
  w.box(0, -0.426, 0, 45, 0.834, 50, ink);
  const base = w.node(0, 0.214, 0).rot(PI / 2);
  disc(base, 0, 0, 0, 7.191, 0.481, berry, 0.423, 64);
  for (let r of [7.174, 6.777, 5.843, 3.241, 1.939]) ring(base, 0, 0, -0.272, r, 0.111, 0.06, gold, 1.025, 70);
  const stage = w.node(0, 0.555, 0);
  stage.userData.moving = true;
  const awning = stage.node();
  const mounts = [];
  for (let i = 0; i < 48; i++) {
    const g = awning.node().rot(0, (i * TAU) / 48);
    const stripe = floor((i + 1) / 3) % 2 ? berry : 0xf6b372;
    g.box(0, 6.132, 6.396, 0.909, 0.866, 0.645, plum)
      .box(0, 5.659, 6.512, 0.921, 0.156, 0.671, gold, 0, 0, 0, 0.873)
      .box(0, 6.623, 6.416, 0.963, 0.132, 0.761, brass, 0, 0, 0, 0.661);
    for (let j = 0; j < 18; j++) {
      const k = j / 17,
        r = 0.211 + 6.361 * (1 - k);
      g.box(0, 6.737 + 2.831 * k * k, r, 0.137 * r + 0.029, 0.197 + 0.171 * k, 0.431, stripe);
    }
    g.box(0, 5.823, 6.754, 0.172, 0.169, 0.124, i % 2 ? aqua : honey, 0, 0, 0.785, 1.326);
    g.box(0, 6.405, 6.728, 0.164, 0.163, 0.121, honey, 0, 0, 0, 1.241);
    if (i % 3 === 0) northStar(g, 0, 6.128, 6.898, 0.473, gold);
    if (i % 2 === 0) g.box(0, 0.034, 7.037, 0.197, 0.211, 0.191, ivory, 0, 0, 0.785, 1.238);
    if (i % 4 === 0) {
      const panel = g.node(0, 2.861, 1.847);
      panel
        .box(0, 0, 0, 1.053, 5.669, 0.513, plum)
        .box(0, 0.082, 0.182, 0.915, 4.863, 0.296, i % 8 === 0 ? wine : 0x435377);
      panel.box(0.472, 0, 0.342, 0.072, 5.491, 0.113, gold, 0, 0, 0, 0.923);
      archBulbs(panel, 0, 0, 0.412, 0.853, 4.672, 12);
      star(panel, 0, 1.336, 0.47, 0.519, gold, 1.171);
      star(panel, 0, -1.369, 0.47, 0.519, ivory, 1.04);
    }
    if (i % 6 === 0) {
      const k = i / 6;
      const pole = g.node(0, 0, 4.81);
      pole.box(0, 2.983, 0, 0.098, 6.114, 0.109, gold, 0, 0, 0, 0.927);
      for (let j = 0; j < 5; j++)
        pole.box(
          0,
          5.267 - 0.14 * j,
          0,
          0.327 - 0.037 * j,
          0.096,
          0.325 - 0.037 * j,
          j % 2 ? honey : brass,
          0,
          0,
          0,
          0.928
        );
      const h = pony(pole, 0, 2.136, 0, 0.928, k % 2 ? 0x74b5ca : ivory, k % 2 ? 0x45205c : 0xb33261);
      mounts.push(h.root);
      if (k === 0) {
        const child = actor(h.body, 'girl', 0.042, 0.452, 0.29, 0.743);
        child.root.rotation.y = 1.115;
        child.reach = 0.793;
        child.happy = true;
      }
    }
  }
  if (w.exploring) w.vehicle = mounts[1];
  topHat(stage, 0, 9.421, 0, 1.01);
  for (let j = 0; j < 13; j++) {
    const a = (j * TAU) / 13,
      g = w.node(18 * sin(a), 0, 18 * cos(a)).rot(0, a + PI);
    if (cos(a) > 0.49 && !w.exploring) continue;
    house(g, 0, 0, 0, 1.512, carnival[j % 6], j % 2 ? 3 : 4, true, plum);
    lamp(g, -2.412, 0.06, 2.12, 1.654, true);
    bunting(g, 0, 7.049, 1.65, 9.353, 1.343, 16);
  }
  if (w.exploring) {
    // Decorate the area behind the film camera for the riders.
    const plaza = w.node().rot(PI / 2);
    for (const rad of [8.684, 10.851, 11.043, 12.561])
      ring(plaza, 0, 0, -0.013, rad, 0.067, 0.028, rad > 11 ? teal : gold, 0.748, 104);
    for (let i = 0; i < 42; i++) {
      const a = (TAU * i) / 42,
        g = w.node(0, 0, 0).rot(0, a);
      g.box(0, 0.005, 9.711, 0.898, 0.026, 0.893, i % 2 ? 0x582358 : 0x44326e, 0, 0.784, 0, 0.474);
      star(g, 0, 0.02, 12.014, 0.322, i % 2 ? honey : teal, 0.959);
      if (i % 7 < 2 || i > 39) continue;
      const guest = g.node(0, 0.041, 13.515, 0.78 + 0.216 * sin(i * 3.6)).rot(0, PI);
      guest
        .box(0, 0.482, 0, 0.644, 0.966, 0.661, carnival[i % 6])
        .box(0, 1.342, 0, 0.937, 0.894, 0.866, ivory)
        .box(0, 1.758, 0, 1.067, 0.179, 0.973, plum);
      for (let d of [-1, 1]) guest.box(d * 0.203, 1.381, 0.436, 0.129, 0.2, 0.083, ink);
      if (i % 5 === 0) balloon(g, 0.487, 3.144, 13.24, 0.54, scarlet);
    }
  }
  // A peekaboo gag in front of the moving carousel.
  const post = w.node(2.982, 0, 7.313);
  post
    .box(0, 2.223, 0, 1.261, 4.533, 0.753, berry)
    .box(0, 2.226, 0.414, 1.034, 4.239, 0.169, plum)
    .box(0, 4.561, 0, 1.451, 0.261, 0.874, brass);
  for (let d of [-1, 1]) post.box(0.588 * d, 2.263, 0.494, 0.071, 4.49, 0.091, honey, 0, 0, 0, 1.04);
  for (let j = 0; j < 6; j++)
    northStar(post, 0, 0.483 + j * 0.694, 0.539, j % 2 ? 0.46 : 0.312, j % 2 ? teal : gold);
  const hidden = actor(w, 'cub', 2.982, 0.054, 6.373, 0.943);
  const light = halo(w, 3.426, 1.648, 6.37, 3.984, 0xff8e4c, 0.221);
  floatingLights(w, 531, [34, 12, 27], [0, 5, 0]);
  w.tick((t, p, u) => {
    const go = smooth(0.182, 0.849, p),
      peek = w.cue === 'peekaboo' ? pop((t - 1.128) / 1.392) : pop((t - 1.743) / 1.074);
    stage.rotation.y = w.exploring ? 0.49 * u - 0.811 : -0.914 + 0.362 * t;
    for (const [i, m] of mounts.entries()) m.position.y = 2.221 + 0.406 * cos(u * 3.137 + 1.633 * i);
    hidden.root.at(2.933 + 1.773 * peek, 0.177 + 0.358 * sin(PI * clip(peek)), 6.639).rot(0, -0.296, -0.181 * peek);
    hidden.happy = peek > 0.061;
    hidden.wave = clip(peek);
    hidden.nod = -0.118;
    light.position.x = hidden.root.position.x;
    w.cam(
      -5.487 + 10.431 * p,
      3.537 + 0.592 * cos(PI * p),
      17.656 - 2.316 * go,
      -1.693 + 4.344 * go,
      3.247 - 1.274 * go,
      3.44 + 2.729 * go,
      36.247 + 2.174 * sin(PI * p),
      -0.045 * sin(PI * p)
    );
  });
}
function china(n, x, y, z, s, col) {
  const g = n.node(x, y, z, s);
  const shape = g.node().rot(PI / 2);
  disc(shape, 0, 0, -0.056, 1.464, 0.149, ivory, 0.347, 18);
  ring(shape, 0, 0, -0.122, 1.423, 0.078, 0.149, gold, 0.824, 32);
  for (let j = 0; j < 9; j++) {
    const h = 0.256 + j * 0.119,
      r = 0.532 + Math.sqrt(j / 8) * 0.46;
    ring(
      shape,
      0,
      0,
      -h,
      r,
      0.147,
      0.126,
      j === 8 || j === 0 ? gold : j === 3 || j === 4 ? col : ivory,
      j === 8 ? 0.876 : 0.407,
      22
    );
  }
  disc(shape, 0, 0, -1.061, 0.924, 0.03, 0xa93841, 0.467, 20);
  ring(g, 1.037, 0.736, 0, 0.422, 0.123, 0.141, brass, 0.653, 24);
  for (let i = 0; i < 8; i++) {
    const b = g.node().rot(0, (i * TAU) / 8);
    star(b, 0, 0.907, 0.939, 0.243, col, 0.661);
  }
  return g;
}
function macaron(g, x, y, z, s, c) {
  const b = g.node(x, y, z, s).rot(PI / 2);
  disc(b, 0, 0, 0, 0.698, 0.197, ivory, 0.421, 10);
  for (let d of [-1, 1]) {
    disc(b, 0, 0, 0.178 * d, 0.776, 0.217, c, 0.459, 10);
    disc(b, 0, 0, 0.323 * d, 0.623, 0.113, c, 0.346, 9);
  }
  return b;
}
export function tea(w) {
  dream(w, 'violet', 0, 4, 0);
  w.sea(-1.211, 0x281b47);
  nightSky(w, 10.237, 11.427, -19.98, 5.61);
  const table = w.node(0, 0, 0).rot(PI / 2);
  disc(table, 0, 0, 0, 11.37, 0.498, 0x682343, 0.486, 66);
  ring(table, 0, 0, -0.121, 11.387, 0.158, 0.247, brass, 0.917, 56);
  for (let j = 0; j < 46; j++) {
    const a = (j * TAU) / 46,
      g = w.node(10.971 * sin(a), 0, 10.971 * cos(a)).rot(0, a);
    g.box(0, -0.633, 0, 1.507, 1.673, 0.918, j % 2 ? berry : ivory);
    g.box(0, 0.263, 0.169, 1.541, 0.071, 1.084, gold, 0, 0, 0, 0.941);
    if (j % 3 === 0) lantern(g, 0, -0.538, 0.545, 0.817);
  }
  const teapot = w.node(3.407, 6.521, -2.535, 1.847);
  const body = teapot.node().rot(PI / 2);
  for (let j = 0; j < 17; j++) {
    const h = (j - 8) / 8;
    disc(
      body,
      0,
      0,
      -h,
      0.768 + 0.788 * Math.sqrt(1 - h * h),
      0.143,
      j === 8 || j === 9 ? plum : j % 7 === 0 ? brass : 0xffccd9,
      0.357,
      19
    );
  }
  disc(body, 0, 0, -1.204, 0.913, 0.264, berry, 0.504, 18);
  teapot.box(0, 1.397, 0, 0.258, 0.368, 0.258, gold, 0, 0, 0, 0.816);
  ring(teapot, 1.623, 0.07, 0, 0.861, 0.199, 0.251, brass, 0.672, 27);
  teapot.line(-1.09, -0.272, 0, -1.865, 0.166, 0, 0.584, ivory);
  teapot.line(-1.814, 0.142, 0, -2.205, 0.837, 0, 0.446, ivory);
  teapot.box(-2.225, 0.917, 0, 0.623, 0.166, 0.618, gold, 0, 0, 0.42, 0.91);
  for (let d of [-1, 1]) eye(teapot, d * 0.584, 0.421, 1.459, 0.491, gold);
  china(w, -2.899, 0.345, -0.416, 1.963, berry);
  const saucer = china(w, -1.831, 2.346, 3.633, 1.449, 0x217f96);
  const girl = actor(saucer, 'girl', -0.017, 0.382, 0.036, 1.095);
  girl.root.rotation.y = 0.483;
  girl.reach = 0.712;
  const drops = range(37, (j) => {
    const n = w.node();
    if (j % 4 === 1) northStar(n, 0, 0, 0, 0.451, j % 2 ? teal : honey);
    else n.box(0, 0, 0, 0.26, 0.263, 0.266, j % 3 === 0 ? ivory : gold, 0, 0, 0, 1.035);
    return n;
  });
  const drift = range(22, (j) => {
    const n = w.node();
    if (j % 6 === 0) china(n, 0, 0, 0, 0.921, carnival[j % 6]);
    else macaron(n, 0, 0, 0, 0.756, carnival[j % 6]);
    return n;
  });
  const guide = butterfly(w, 0.571, 0, 0, 0.896);
  for (let d of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const bowl = china(
        w,
        d * (6.363 + 0.341 * j),
        0.349,
        -6.153 + j * 3.877,
        1.223 + 0.224 * sin(4 * j),
        carnival[j]
      );
      bowl.rotation.y = d * 0.973;
      for (let k = 0; k < 2; k++)
        macaron(
          w,
          d * (6.99 + 0.731 * sin(j)),
          0.835 + k * 0.741,
          -4.141 + j * 3.687,
          1.011,
          carnival[(j + k) % 6]
        );
    }
  floatingLights(w, 331, [28, 18, 21], [0, 5, 0]);
  const spout = new T.Vector3();
  w.tick((t, p, u) => {
    const pour = smooth(0.13, 1.58, t);
    teapot.at(3.71, 6.473 + 0.331 * cos(3.339 * u), -2.513).rot(0, -0.287, 0.133 + 0.473 * pour);
    teapot.localToWorld(spout.set(-2.267, 0.897, 0));
    for (const [j, d] of drops.entries()) {
      const a = mod(u * 1.392 + j / drops.length, 1),
        h = a * a;
      d.at(
        mix(spout.x, -3, a) + 0.16 * cos(2.534 * j),
        mix(spout.y, 2.354, h) + 0.065 * cos(2.732 * j),
        mix(spout.z, -0.551, a) + 0.136 * sin(j * 2.172)
      )
        .size(0.266 + 0.713 * sin(PI * a))
        .rot(u * 3 + j, a * 0.423, u * 5 + j);
    }
    for (const [j, d] of drift.entries()) {
      const a = (j * TAU) / drift.length + u * 0.253;
      d.at(10.67 * sin(a), 5.487 + 2.681 * cos(j * 2.713 + u * 1.619), -7.157 + 4.185 * cos(a)).rot(
        0.527 * cos(2 * u + j),
        a,
        0.54 * sin(0.98 * u + j)
      );
    }
    saucer
      .at(-4.639 + 5.886 * p, 1.294 + 1.793 * sin(PI * p), 3.927)
      .rot(0.037 * cos(5 * u), -0.543 + 0.378 * p, 0.159 * cos(u * 2.703));
    girl.nod = -0.283 + 0.291 * pour;
    guide.at(-0.383 + 4.925 * p, 4.66 + 0.458 * sin(4.284 * u), 4.649);
    w.cam(
      -4.272 + 7.86 * p,
      7.137 + 1.654 * cos(PI * p),
      18.473 - 2.736 * p,
      -0.917 + 1.822 * p,
      4.836,
      0,
      38.111 - 2.666 * p,
      0.088 * cos(PI * p)
    );
    w.fx.streak = 0.474 * smooth(0.851, 1, p);
  });
}
function mushroom(n, x, y, z, s, c, sentry = false) {
  if (!sentry) {
    n.box(x, y + s * 0.932, z, 0.493 * s, 1.851 * s, 0.521 * s, 0xe7d6dc)
      .box(x, y + s * 1.766, z, 2.076 * s, 0.384 * s, 2.112 * s, c, 0, 0, 0, 0.884)
      .box(x, y + s * 2.067, z, 1.597 * s, 0.344 * s, 1.594 * s, c, 0, 0, 0, 0.606)
      .box(x + 0.326 * s, y + s * 2.24, z + 0.54 * s, 0.394 * s, 0.161 * s, 0.494 * s, honey, 0, 0, 0, 0.955);
    return;
  }
  const g = n.node(x, y, z, s);
  const cap = g.node(0, 1.756, 0).rot(PI / 2);
  g.box(0, 0.995, 0, 0.493, 2.018, 0.457, 0xb398bc)
    .box(0, 0.336, 0, 0.629, 0.749, 0.572, 0x645b87)
    .box(0, 1.497, 0, 0.814, 0.174, 0.716, ivory, 0, 0, 0, 0.788);
  for (let i = 0; i < 8; i++) {
    const r = 1.246 * Math.sqrt(1 - (i / 7.137) ** 2);
    disc(cap, 0, 0, -i * 0.112, r, 0.124, i === 0 ? ivory : c, i === 0 ? 0.923 : 0.624, 11);
    if (i % 3 === 1)
      for (let j = 0; j < 9; j++) {
        const a = (TAU * j) / 9 + 0.218 * i;
        cap.box(r * cos(a), r * sin(a), -0.112 * i, 0.172, 0.172, 0.147, ivory, 0, 0, a, 0.946);
      }
  }
  if (sentry) eye(g, 0, 1.028, 0.247, 0.43, teal, x);
  if (s > 1.45) halo(g, 0, 1.61, 0.081, 2.678, c, 0.51);
  return g;
}

export function mushrooms(w) {
  dream(w, 'backstage', 0, 2, 0);
  nightSky(w, 1.524, 9.147, -23.144, 4.623);
  w.box(0, -0.582, -5, 50, 1.119, 48, 0x28224a);
  const r = w.rand,
    leaves = [0x2a305a, 0x483673, 0x2b5484, 0x412556];
  for (let i = -20; i <= 15; i++) {
    const g = w.node(1.071 * sin(i * 0.513), 0, i);
    g.box(0, 0, 0, 4.62, 0.138, 0.956, 0x57426e, 0, -0.07 * cos(i), 0, 0.233);
    for (const d of [-1, 1]) {
      g.box(2.267 * d, 0.068, 0, 0.082, 0.067, 0.646, 0xbc80ed, 0, 0, 0, 0.862);
      const x = d * r(5.313, 16.523);
      w.box(x, 8.691, i, 1.077, 17.848, 1.092, ink);
      bush(w, x, r(10, 13), i, 3.727, leaves);
      if (i % 4 === 0) eye(w, x, r(4, 9), i + 0.57, 0.923, gold, i);
      if (i % 5 === 0) shaft(w, x * 0.647, 13.623, i, 16.227, 2.104, 0x9377f2, 0.317 * d, 0.166);
      for (let k = 0; k < 3; k++) {
        const dx = d * r(2.394, 4.468);
        bush(g, dx, 0, r(-0.4, 0.4), r(0.432, 1.092), leaves, 9);
        mushroom(g, dx, 0.22, r(-0.861, 0.862), r(0.173, 0.517), pick([teal, lilac, scarlet], r));
      }
      if (i % 4 === 1 || (i < 0 && i % 4 === -3)) {
        const giant = mushroom(
          g,
          d * r(4.44, 6.83),
          0.043,
          0,
          r(1.87, 3.493),
          pick([0xff536a, 0xaf58fc, 0x37e7ce], r),
          true
        );
        giant.rotation.z = d * r(-0.174, 0.214);
      }
    }
  }
  const pair = duo(w, 0, 0.073, 0, 1.03);
  const fireflies = range(14, (i) => butterfly(w, 0, 0, 0, 0.379 + 0.2 * sin(i * 2.491), i % 2 ? honey : teal));
  floatingLights(w, 704, [19, 10, 33], [0, 4, 0]);
  w.tick((t, p, u) => {
    pair.group.at(0.862 * sin(0.534 * (5.363 * p - 2.73)), 0.084, -2.73 + 5.363 * p);
    pair.set({ step: 1, nod: -0.273 });
    pair.g.yaw = 0.364 * cos(2.635 * u);
    pair.b.yaw = -0.627 * sin(2.516 * u);
    for (const [i, f] of fireflies.entries()) {
      const a = u * (1.259 + 0.287 * sin(i)) + i * 2.378;
      f.at(
        2.454 * cos(a),
        1.412 + (i % 5) * 1.24 + 0.67 * sin(4.217 * u + i),
        pair.group.position.z - 0.954 + 2.177 * sin(a)
      );
    }
    w.cam(
      1.173 - 2.572 * p,
      1.83 + 0.605 * cos(3.134 * p),
      9.7 + 3.025 * p,
      0.416 * sin(u),
      2.856 - 0.698 * p,
      pair.group.position.z - 0.353,
      36.114,
      -0.034 * cos(PI * p)
    );
  });
}

export function coach(w) {
  dream(w, 'violet', 0, 3, 0);
  nightSky(w, 10.377, 11.835, -32, 6.695);
  const r = w.rand;
  const road = w.node();
  road.box(0, -0.536, 0, 112, 1.045, 22, 0x413152);
  for (let i = -46; i <= 46; i++) {
    road.box(i, 0.013, 0, 0.953, 0.061, 6.801, i % 2 ? 0x655478 : 0x564369);
    for (let d of [-1, 1]) {
      road.box(i, 0.036, d * 3.285, 0.681, 0.041, 0.119, gold, 0, 0, 0, 0.881);
      if (i % 6 === 0 && (d < 0 || (w.exploring && i !== 0))) lamp(road, i, 0, 3.879 * d, 1.523, true);
      if (!(i % 3)) fir(road, i, 0, -r(7.65, 14.133), r(1.016, 2.428));
      for (let j = 0; j < 2; j++) {
        const leaf = road.node(i + 0.317 * j, 0, d * 4.317);
        leaf.box(0, 0.32, 0, 0.28, 0.719, 0.299, ink, 0, 0, 0.794);
        leaf.line(0.167, 0.369, 0, 0.653, 0.861, 0, 0.078, berry, 0.656);
        leaf.box(0.572, 0.824, 0, 0.232, 0.554, 0.161, plum, 0, 0, -0.883);
      }
    }
  }
  const cart = w.node(-2.61, 0.022, 0);
  const tyres = [];
  cart
    .box(0.095, 1.511, 0, 6.197, 0.319, 3.698, 0x50214b)
    .box(0.026, 1.716, 0, 6.351, 0.168, 3.811, gold, 0, 0, 0, 0.873);
  for (let d of [-1, 1]) {
    cart.line(1.832, 1.346, d * 0.932, 6.263, 1.761, d * 0.802, 0.103, brass, 0.71);
    cart.line(2.417, 1.243, d * 0.961, 6.538, 1.551, d * 0.734, 0.044, honey, 1);
    for (let k of [-1, 1]) {
      const tyre = cart.node(2.043 * k, 1.023, 1.919 * d);
      ring(tyre, 0, 0, 0, 0.982, 0.168, 0.219, plum);
      ring(tyre, 0, 0, 0.106 * d, 0.944, 0.079, 0.119, gold, 0.867);
      for (let j = 0; j < 7; j++) tyre.box(0, 0, 0, 1.846, 0.079, 0.161, brass, 0, 0, 0.449 * j, 0.793);
      star(tyre, 0, 0, d * 0.209, 0.54, honey, 1.08);
      tyres.push(tyre);
      lantern(cart, k * 2.981, 2.266, d * 1.749, 0.819, 0xffc651);
    }
  }
  const cabin = cart.node(0, 1.801, 0);
  for (let i = 0; i < 36; i++) {
    const a = (i * TAU) / 36;
    const rib = cabin.node().rot(0, a);
    for (let j = 0; j <= 20; j++) {
      const b = (j * PI) / 20,
        radius = 0.922 + 1.811 * sin(b) + 0.128 * cos(9 * a);
      if (abs(sin(a)) < 0.757 && j >= 4 && j <= 15) continue;
      const edge = j === 3 || j === 16 || abs(abs(sin(a)) - 0.766) < 0.016;
      rib.box(
        0,
        0.106 + 2.087 * (1 - cos(b)),
        radius,
        0.187 * radius + 0.102,
        0.356,
        0.423,
        edge ? gold : i % 4 === 0 ? 0xdd5029 : 0xff762b,
        0,
        0,
        0,
        edge ? 0.956 : 0.456
      );
    }
  }
  const pair = duo(cabin, 0.058, 0.583, 0.791, 0.898, 2.134);
  pair.set({ happy: true, wave: 1 });
  cabin
    .box(-0.036, 4.489, 0, 0.436, 1.166, 0.629, 0x238361, 0, 0, -0.376)
    .box(0.652, 4.894, 0, 1.157, 0.308, 0.789, 0x6eb047, 0, 0, 0.24);
  ring(cabin, -0.501, 4.928, 0.22, 0.47, 0.091, 0.087, gold, 0.956, 24);
  const deer = pony(w, 4.08, 2.37, 0, 1.187, 0xeda26a, 0xfce3b9, true);
  floatingLights(w, 715, [41, 12, 18], [0, 5, 0]);
  w.tick((t, p, u) => {
    if (!w.exploring) road.position.x = 14.416 - 29.948 * p;
    for (const m of tyres) m.rotation.z = -8.629 * u;
    cabin.position.y = 1.809 + 0.064 * sin(9.728 * u);
    pair.g.nod = 0.11 * sin(7.143 * u);
    deer.root.position.y = 2.237 + 0.076 * cos(u * 9.728);
    w.cam(
      10.41 - 14.762 * p,
      4.005 + 1.121 * cos(p * 4.74),
      17.086 + 1.188 * sin(PI * p),
      0.23,
      3.034,
      0,
      32.816,
      0.051 * cos(PI * p)
    );
  });
}
