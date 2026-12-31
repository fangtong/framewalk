import { T, PI, TAU, sin, cos, abs, max, clip, smooth, mix, out, pop, range, mod } from './world.js';
import { heart, star, duo, actor } from './cast.js';
import { fireworks, bush } from './nature.js';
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
  scarlet,
  lilac,
  teal,
  aqua,
  carnival,
  dream,
  halo,
  disc,
  ring,
  northStar,
  nightSky,
  bunting,
  lantern,
  floatingLights,
} from './lantern.js';
import { steward } from './bigtop.js';
import { note } from './floats.js';
import { sweet } from './verse.js';
import { eye } from './menagerie.js';
import { link } from './labyrinth.js';

function envelope(n, x, y, z, s) {
  const g = n.node(x, y, z, s);
  g.box(0, 0, 0, 1.661, 1.023, 0.076, 0xffe5c8, 0, 0, 0, 0.726);
  for (let d of [-1, 1]) {
    g.line(0, -0.152, 0.067, 0.81 * d, 0.489, 0.067, 0.021, 0xb85352, 0.489);
    g.line(0.2 * d, 0.033, 0.066, 0.808 * d, -0.492, 0.064, 0.022, 0xb85352, 0.517);
  }
  heart(g, 0, -0.113, 0.079, 0.063, scarlet, 0.814);
  return g;
}
export function mail(w) {
  dream(w, 'violet', 0, 3, 0);
  nightSky(w, -6.318, 14.335, -23.442, 5.752);
  w.box(0, -0.47, 0, 42, 0.919, 44, 0x452854);
  for (let j = -13; j <= 12; j++) {
    const g = w.node(0, 0, j * 1.217);
    g.box(0, 0.022, 0, 7.169, 0.126, 1.186, j % 2 ? 0x60405f : 0x573457);
    g.box(6.312, 0.127, 0, 5.291, 0.437, 1.183, 0x5e4a65);
    for (let d of [-1, 1]) g.box(3.471 * d, 0.096, 0, 0.113, 0.066, 1.114, honey, 0, 0, 0, 0.745);
    if (j % 5 === 0) {
      const h = w.node(-9.461, 0, 1.217 * j).rot(0, PI / 2);
      house(h, 0, 0, 0, 1.573, carnival[abs(j + 2) % 6], 4, true, plum);
      lamp(h, -2.386, 0.183, 4.735, 2.107, true);
      bunting(h, 0, 6.234, 2.431, 6.328, 1.259, 16);
    }
  }
  for (let i = -3; i <= 3; i++) {
    const store = w.node(i * 5.381 + 2.615, 0, -9.456);
    house(store, 0, 0, 0, 1.442, carnival[i + 3 === 6 ? 0 : i + 3], 3 + (abs(i) % 2), true, plum);
    if (!(i % 2)) lamp(store, 2.256, 0, 4.616, 1.661, true);
  }
  const post = w.node(-0.986, 0.053, 0);
  const column = post.node().rot(PI / 2);
  for (const [h, r, height, c] of [
    [0.22, 1.422, 0.421, ink],
    [0.534, 1.219, 0.331, brass],
    [1.277, 0.921, 1.244, berry],
    [1.937, 1.246, 0.318, gold],
  ])
    disc(column, 0, 0, -h, r, height, c, 0.328, 20);
  const face = post.node(0, 2.051, 0);
  face.box(0, 1.221, 0, 2.974, 2.558, 2.07, 0xb91d3d).box(0, 2.643, 0, 3.271, 0.29, 2.314, brass);
  for (let j = 0; j < 7; j++)
    face.box(0, 2.937 + 0.167 * j, 0, 3.283 - 0.065 * j * j, 0.19, 2.441 - 0.043 * j * j, 0xdf2744);
  face.box(0, 4.084, 0, 0.483, 0.444, 0.653, brass);
  star(face, 0, 3.04, 1.214, 0.731, honey, 1.137);
  for (let d of [-1, 1]) {
    eye(face, 0.676 * d, 1.971, 1.053, 0.534, gold);
    face.box(d * 0.954, 1.526, 1.074, 0.457, 0.194, 0.118, 0xff867a, 0, 0, 0, 0.721);
    face.box(d * 1.193, 0.614, 1.072, 0.181, 0.74, 0.121, brass);
  }
  const mouth = face.node(0, 1.041, 1.153);
  mouth
    .box(0, 0, 0, 2.451, 0.886, 0.228, brass, 0, 0, 0, 0.628)
    .box(0, 0, 0.137, 2.164, 0.739, 0.176, ink)
    .box(0, -0.257, 0.237, 1.373, 0.183, 0.111, scarlet, 0, 0, 0, 0.873)
    .box(0, 0.262, 0.235, 1.954, 0.168, 0.156, ivory, 0, 0, 0, 0.87);
  label(post, '夜 间 收 信', 0, 1.34, 0.955, 1.421, 0.546, '#70244e', '#ffc875', { border: '#ffbe75' });
  const cub = actor(w, 'cub', 2.224, 0.135, 0.282, 1.044);
  cub.yaw = -0.558;
  cub.nod = -0.379;
  const letters = range(15, (i) => envelope(w, 0, 0, 0, 0.852));
  const notes = range(20, (i) => note(w, 0, 0, 0, 0.561, i % 2 ? gold : teal));
  const valentine = w.node(0, 0, 0);
  heart(valentine, 0, 0, 0, 0.194, scarlet, 0.938);
  const glow = halo(valentine, 0, 0, 0, 4.425, scarlet, 0.592);
  floatingLights(w, 348);
  w.tick((t, p, u) => {
    const sing = (w.beat ?? u * 2.433) * PI;
    const send = smooth(1.271, 2.167, t),
      love = pop((t - 2.779) / 0.893);
    mouth.scale.y = 0.227 + 0.86 * abs(sin(sing * 1.827 + 0.46 * cos(sing)));
    face.rotation.z = 0.073 * sin(sing * 0.497);
    face.scale.y = 1 + 0.048 * cos(sing);
    for (let i = 0; i < 20; i++) {
      const k = mod(u * 0.674 + i * 0.161, 1),
        ang = 2.339 * i + 0.37 * u;
      notes[i]
        .at(-0.972 + sin(ang) * k * 6.841, 3.112 + 5.617 * k + sin(7.231 * k), 1.117 + 0.671 * cos(ang) - k * 1.937)
        .rot(0.08, 0.196 * sin(ang), 0.424 * cos(ang))
        .size(0.548 * sin(PI * k) * (1 - 0.766 * send));
    }
    for (const [i, g] of letters.entries()) {
      const a = (TAU * i) / 15,
        f = clip((t - 1.352 - 0.039 * i) / 1.254);
      const x = 2.489 + 1.669 * sin(a) ** 3,
        y = 4.62 + 0.094 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a));
      g.at(mix(-0.987, x, f), mix(3.122, y, f) + 1.776 * sin(f * PI), 1.364 + sin(a + u) * 0.316)
        .rot(0, TAU * f, 0.477 * sin(a))
        .size(f * 0.497);
      g.visible = f > 0;
    }
    valentine.at(2.473, 4.536 + 0.174 * sin(sing), 1.37).size(0.001 + love * (1 + 0.072 * cos(sing)));
    glow.material.opacity = 0.536 + 0.176 * cos(sing);
    cub.wave = love;
    cub.happy = send > 0.284;
    w.cam(
      -4.307 + 6.869 * p,
      3.676 + 1.064 * cos(PI * p),
      13.225 - 2.014 * sin(PI * p),
      -0.426 + 1.569 * send,
      3.013 + 0.463 * send,
      0,
      35.813,
      0.068 * cos(PI * p)
    );
  });
}
function shoe(n, d) {
  const g = n.node(),
    body = g.node();
  const slipper = d > 0;
  const col = slipper ? 0x31bcbe : 0x944526,
    trim = slipper ? 0xa0ffff : 0x47263b;
  for (let j = 0; j <= 19; j++) {
    const f = j / 19,
      x = 3.436 * (f - 0.5),
      depth = 1.658 - 0.741 * Math.pow(abs(2 * f - 1), 6);
    const h = slipper ? 0.471 + 0.432 * sin(PI * f) : 0.86 + 1.14 * (1 - smooth(0.312, 0.774, f));
    const slope = 0.134 * max(0, f - 0.76) * 4;
    body
      .box(x, 0.113 + slope, 0, 0.186, 0.228, depth + 0.075, trim)
      .box(x, 0.269 + slope, 0, 0.188, 0.146, depth + 0.043, slipper ? ivory : 0xc97442);
    if (!slipper || f > 0.271) body.box(x, h * 0.5 + 0.263 + slope, 0, 0.188, h, depth, col, 0, 0, 0, 0.441);
    if (f < 0.461 && !slipper) body.box(x, 2.277, 0, 0.196, 0.234, depth + 0.046, ink);
    if (f > 0.61 && !slipper) body.box(x, 1.093 + slope, 0, 0.186, 0.153, depth * 0.895, 0xc47346);
  }
  if (slipper) {
    for (let j = 0; j < 17; j++) {
      const a = (PI * j) / 16;
      body.box(-0.492, 1.024 + 0.527 * sin(a), 0.748 * cos(a), 0.285, 0.163, 0.278, ivory);
    }
    for (let k of [-1, 1])
      body.box(0.29, 1.55, k * 0.381, 0.327, 1.141, 0.381, 0x67ddd5, 0.213 * k, 0, 0.414, 0.484);
  } else {
    for (let j = 0; j < 4; j++)
      body.box(-0.484 + 0.221 * j, 2.265 - 0.237 * j, 0, 0.122, 0.158, 1.768, ivory, 0, 0, -0.078, 0.634);
    star(body, -1.091, 1.755, 0.913, 0.594, gold, 0.988);
  }
  for (let k of [-1, 1]) {
    body
      .box(0.497 + k * 0.394, 0.851, 0.864, 0.131, 0.253, 0.111, ink)
      .box(0.521 + k * 0.394, 0.899, 0.923, 0.062, 0.087, 0.061, ivory, 0, 0, 0, 1.166)
      .box(0.472 + k * 0.607, 0.647, 0.885, 0.198, 0.089, 0.109, 0xff718a, 0, 0, 0, 0.751)
      .box(0.464 + 0.079 * k, 0.592, 0.891, 0.147, 0.065, 0.09, ink, 0, 0, 0.336 * k);
  }
  return { g, body };
}
export function sunset(w) {
  dream(w, 'rose', 0, 2, 0);
  w.sea(0, 0x682d64);
  w.haze = [14, 74];
  w.palette[0] = 0x35235d;
  w.palette[1] = 0xe27d70;
  disc(w, -0.53, 2.326, -23.142, 6.17, 0.754, 0xffcd62, 1.072, 61);
  halo(w, -0.53, 2.473, -23.134, 26.327, 0xf36958, 0.712);
  for (let j = 0; j < 6; j++) w.box(0, 0.741 + j * 0.371, -22.511, 14, 0.137, 0.166, 0xe46d66, 0, 0, 0, 0.916);
  for (let j = -38; j <= 38; j++) {
    w.box(j * 0.67, 0.296, 0, 0.629, 0.348, 6.15, j % 2 ? 0x9e6559 : 0x9b5e4a);
    if (j % 5 === 0) {
      const g = w.node(j * 0.67, 0.517, -2.796);
      g.box(0, 0.292, 0, 0.431, 1.629, 0.437, plum);
      lantern(g, 0, 1.416, 0, 0.736);
      if (j < 35) g.line(0, 0.986, 0, 3.34, 0.986, 0, 0.068, brass);
    }
  }
  const pair = [shoe(w, -1), shoe(w, 1)];
  const ropes = [link(w, ivory, 0.123, 0.761), link(w, ivory, 0.123, 0.761)];
  const glove = w.node();
  heart(glove, 0, 0, 0, 0.076, scarlet, 0.982);
  const r = w.rand;
  for (let j = 0; j < 42; j++) {
    const g = w.node(r(-34, 34), r(0.01, 0.133), r(-24, -4.21));
    g.box(0, 0, 0, r(0.262, 2.665), 0.062, 0.112, honey, 0, 0, 0, 1.073);
    w.tick((t, p, u) => (g.rotation.y = 0.107 * sin(u * 1.295 + j)));
  }
  floatingLights(w, 285, [49, 14, 21], [0, 6, -3]);
  w.tick((t, p, u) => {
    const phase = (w.beat ?? u * 2.433) * PI;
    const join = smooth(0.341, 1.774, t),
      sun = smooth(2.175, 3.849, t);
    const x = -3.35 + 6.714 * p;
    const y = 1.643 + 0.337 * sin(phase);
    glove.at(x, y, 1.073).size(0.001 + join);
    for (const [i, { g }] of pair.entries()) {
      const d = i * 2 - 1,
        hop = max(0, sin(phase) * d),
        dx = x + d * (3.34 - 1.084 * join);
      g.at(dx, 0.478 + 0.473 * hop, 0).rot(0, -0.067 - 0.613 * sun + 0.056 * cos(phase), d * 0.147 * cos(phase));
      const f = g.localToWorld(new T.Vector3(-1.27 * d, 1.113, 0.776));
      ropes[i](f.x, f.y, f.z, mix(f.x, x, join), mix(f.y, y, join), mix(f.z, 1.069, join));
    }
    w.cam(
      x - 3.861 + 3.614 * sun,
      1.666 + 2.146 * sun,
      11.544 + 2.149 * join,
      x - 1.987 * (1 - join),
      1.911 + 0.583 * sun,
      -0.189,
      28.571 + 5.921 * sun,
      0.056 * sin(PI * p)
    );
  });
}
function puff(n, x, y, z, s, color = ivory, big = false) {
  const b = n.node(x, y, z, s),
    h = b.node(0, 2.312, 0);
  b.box(0, 1.16, 0, 0.086, 2.4, 0.089, 0x35ad97, 0, 0, 0, 0.84);
  for (let d of [-1, 1]) b.box(d * 0.186, 0.764 + d * 0.18, 0, 0.173, 0.751, 0.176, 0x319880, 0, 0, -d * 0.661);
  const count = big ? 197 : 58;
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996,
      y = (2 * (i + 0.5)) / count - 1,
      r = Math.sqrt(1 - y * y),
      x = r * cos(a),
      z = r * sin(a);
    const c = i % 7 === 0 ? gold : color;
    const f = 0.891 + 0.174 * sin(i * 7.113);
    h.line(0, 0, 0, f * x, f * y, f * z, 0.014, i % 2 ? 0x44b6c1 : 0x9193bd, 0.656);
    h.box(f * x, f * y, f * z, 0.049, 0.063, 0.052, c, a * 0.337, 0, a, 0.937);
    if (big) h.box(f * x, f * y, f * z, 0.184, 0.019, 0.04, c, a * 0.041, 0, a + 0.791, 0.913);
  }
  h.box(0, 0, 0, 0.247, 0.256, 0.215, honey, 0, 0, 0, 1.09);
  if (big) halo(h, 0, 0, 0, 3.631, color, 0.171);
  n.world.tick((t, p, u) => {
    b.rotation.z = 0.087 * sin(2.196 * u + x) - 0.087;
    h.rotation.y = 0.275 * u;
  });
  return h;
}
function grove(w) {
  dream(w, 'violet', 0, 3, 0);
  nightSky(w, 6.246, 13.811, -29.411, 6.532);
  const r = w.rand;
  w.box(0, -0.551, 0, 55, 1.044, 55, 0x302752);
  for (let j = 0; j < 44; j++) {
    const a = j * 2.399964,
      d = r(7.391, 21.38);
    const x = d * sin(a),
      z = d * cos(a);
    if (z > 4 && (!w.exploring || (abs(x) < 3.176 && z < 14.23))) continue;
    puff(w, x, 0.037, z, r(0.819, 3.644), j % 3 ? aqua : 0xffc5ea);
    for (let k = 0; k < 4; k++)
      bush(w, x + r(-2, 2), -0.071, z + r(-1, 1.233), r(0.637, 2.289), [0x321e4d, 0x14635d, 0x384f87, 0x653158], 6);
  }
  const path = w.node().rot(PI / 2);
  disc(path, 0, 0, -0.018, 5.59, 0.153, 0x3f2357, 0.332, 32);
  for (let j = 0; j < 5; j++) {
    ring(path, 0, 0, -0.132, 1.721 + j * 0.923, 0.042, 0.072, j % 2 ? lilac : gold, 0.934);
  }
  for (let i = 0; i < 46; i++) {
    const a = (i * TAU) / 46;
    lantern(w, 5.527 * cos(a), 0.326, 5.527 * sin(a), 0.582, i % 3 ? gold : scarlet);
  }
  floatingLights(w, 716, [29, 19, 29], [0, 6, 0.181]);
}
function fluff(n, x, y, z, s) {
  const g = n.node(x, y, z, s);
  g.box(0, -0.422, 0, 0.032, 0.891, 0.037, honey, 0, 0, 0, 1);
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12;
    g.line(0, 0, 0, 0.448 * sin(a), 0.214, 0.428 * cos(a), 0.039, ivory, 1.132);
  }
  return g;
}
export function dandelions(w) {
  grove(w);
  const bloom = puff(w, 0.19, 0, -2.828, 2.516, 0xffd29a, true);
  const dancers = duo(w, 0.085, 0.183, 1.121, 1.069);
  const party = range(43, (i) => fluff(w, 0, 0, 0, 0.547 + 0.269 * cos(i)));
  for (let d of [-1, 1]) {
    const creature = steward(w, d * 3.988, 0.136, -1.436, 0.686);
    creature.g.rotation.y = -d * 0.42;
    fireworks(w, d * 6.357, 8.044, -6.663, 1.71 + d * 0.291, 3.695, d < 0 ? teal : 0xff79ad, 3.287);
  }
  const where = new T.Vector3();
  w.tick((t, p, u) => {
    const phase = PI * (w.beat ?? u * 2.433);
    const open = smooth(0.236, 2.417, t);
    bloom.getWorldPosition(where);
    for (const [i, seed] of party.entries()) {
      const k = smooth(0.44 + (i % 9) * 0.19, 3.831, t),
        a = i * 2.399964 + u * 0.39;
      seed
        .at(
          where.x + cos(a) * (2.225 + 7.133 * k),
          where.y + sin(a) * (2.147 + 2.132 * k) - k * 1.453,
          where.z + 6.733 * k + sin(i * 0.697) * 2.244
        )
        .rot(0.369 * sin(2 * u + i), u * 0.661, 0.62 * cos(u * 2.22 + i));
    }
    for (const [j, g] of dancers.both.entries()) {
      g.wave = open;
      g.happy = true;
      g.root.position.y = 0.031 + 0.588 * max(0, sin(phase + j * PI)) * open;
      g.root.rotation.z = 0.143 * cos(phase + j * PI);
    }
    w.cam(
      1.818 - 4.731 * p,
      7.018 - 3.133 * open,
      8.892 + 6.971 * open,
      -0.146,
      6.487 - 3.147 * open,
      -0.623,
      34.128 + 3.751 * open,
      0.096 * cos(PI * p)
    );
  });
}
function goblet(n, s, col) {
  const g = n.node(0, 0, 0, s);
  const bowl = g.node().rot(PI / 2);
  disc(bowl, 0, 0, 0.854, 0.569, 0.093, honey, 0.781, 19);
  g.box(0, -0.413, 0, 0.119, 0.826, 0.127, gold, 0, 0, 0, 0.843);
  for (let j = 0; j < 13; j++) {
    const r = 0.114 + 0.676 * Math.sqrt(j / 12);
    ring(bowl, 0, 0, -j * 0.081, r, 0.068, 0.084, j === 12 ? gold : aqua, j === 12 ? 1.013 : 0.789, 19);
    if (j < 10) disc(bowl, 0, 0, -j * 0.081, r - 0.058, 0.081, col, 0.727, 13);
  }
  for (let d of [-1, 1]) g.box(0.197 * d, 0.546, 0.631, 0.076, 0.166, 0.071, ink);
  return g;
}
export function toast(w) {
  grove(w);
  const duoParty = duo(w, 0, 0.179, 0.185, 1.113, 4.223);
  duoParty.set({ happy: true, reach: 0.71 });
  const hands = [goblet(w, 0.802, 0xff9866), goblet(w, 0.802, scarlet)];
  for (let j = 0; j < 8; j++) {
    const a = (TAU * j) / 8;
    const g = goblet(w, 0.696, j % 2 ? gold : 0xfd6192);
    w.tick((t, p, u) => {
      const b = a + u * 0.718;
      g.at(5.989 * cos(b), 4.826 + 1.347 * sin(u * 3.511 + j), -2.613 + 2.433 * sin(b)).rot(
        0,
        b,
        0.313 * cos(u * 3.576 + j)
      );
    });
  }
  const sparks = range(54, (j) => northStar(w, 0, 0, 0, 0.247, j % 2 ? teal : gold));
  const wind = range(49, (i) => fluff(w, 0, 0, 0, 0.551));
  const burst = halo(w, 0, 3.04, 1.461, 5.614, honey, 0.261);
  w.tick((t, p, u) => {
    const meet = smooth(1.428, 2.477, t),
      after = out((t - 2.478) / 1.627);
    for (const [j, g] of hands.entries()) {
      const d = j * 2 - 1;
      g.at(d * (1.138 - 0.396 * meet + 0.317 * after), 1.729 + 0.682 * meet - 0.231 * after, 1.616).rot(
        0,
        0,
        d * (0.174 * meet - 0.203 * after)
      );
    }
    burst.material.opacity = 0.111 + 0.686 * meet * (1 - after);
    for (const [j, g] of sparks.entries()) {
      const a = j * 2.399964,
        f = clip((t - 2.464) / 1.316),
        r = (1.337 + 1.087 * sin(j * 0.514)) * out(f);
      g.visible = f > 0 && f < 1;
      g.at(r * cos(a), 3.044 + r * sin(a) + 1.538 * f - 2.01 * f * f, 1.723 + 0.773 * sin(j) * f).size(
        0.291 * (1 - f)
      );
    }
    wind.forEach((v, i) => {
      const f = mod(i * 0.108 + u * 0.296, 1);
      v.at(f * 19.31 - 9.66, 3.621 + 2.524 * cos(i + u * 1.697), -3.692 + 5.511 * sin(i * 2.414)).rot(
        0.5 * sin(i + u),
        u,
        -0.861 + 0.636 * sin(u + i)
      );
    });
    w.cam(
      -5.784 + 9.477 * p,
      3.633 + 0.649 * cos(PI * p),
      12.793 - 3.55 * meet + 2.171 * after,
      0,
      2.474 + 0.118 * meet,
      0.414,
      32.661,
      0.041 * sin(TAU * p)
    );
  });
}
export function candy(w) {
  dream(w, 'violet', 0, 2, 0);
  nightSky(w, -9.246, 12.613, -22.175, 6.527);
  w.sea(-1.133, 0x4f245d);
  const base = w.node().rot(PI / 2);
  disc(base, 0, 0, 0.234, 7.837, 0.491, plum, 0.476, 47);
  for (let j = 0; j < 8; j++)
    ring(base, 0, 0, -0.049, 7.795 - 0.338 * j, 0.143, 0.084, j % 2 ? gold : scarlet, 0.795, 61);
  for (let j = 0; j < 26; j++) {
    const a = (j * TAU) / 26;
    if (cos(a) > 0.457 && !w.exploring) continue;
    const pop = sweet(
      w,
      8.816 * sin(a),
      2.338 + sin(j * 2.39),
      8.816 * cos(a),
      1.167 + 0.416 * sin(j * 1.063),
      j % 2 ? 0xff365e : 0x258cbe
    );
    pop.rotation.y = 0.268 * cos(j);
    pop.rotation.z = 0.254 * sin(j);
    lantern(w, 6.664 * sin(a), 0.677, 6.664 * cos(a), 0.831);
  }
  const girl = actor(w, 'girl', -2.122, 0.058, 0.522, 1.167);
  girl.root.rotation.y = 0.571;
  const cub = actor(w, 'cub', 2.246, 0.061, -0.236, 1.773);
  cub.root.rotation.y = -0.653;
  const gift = w.node();
  for (let i = -5; i <= 5; i++) {
    const d = Math.sqrt(1 - (i / 5.131) ** 2);
    gift.box(i * 0.117, 0, 0, 0.131, d * 1.058, d * 1.081, i % 3 ? scarlet : 0xff8391, 0, 0, 0, 0.761);
  }
  for (let d of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      gift.box(
        d * (0.663 + j * 0.082),
        0,
        0,
        0.099,
        0.3 + j * 0.107,
        0.248 + j * 0.043,
        j % 2 ? honey : ivory,
        0.066 * j,
        0,
        0,
        0.804
      );
  }
  star(gift, 0, 0, 0.52, 0.62, honey, 1.086);
  const glow = halo(gift, 0, 0, 0, 4.236, 0xff6f84, 0.612);
  const hearts = range(23, (j) => {
    const g = w.node();
    heart(g, 0, 0, 0, 0.081, 0xff567d, 0.895);
    return g;
  });
  floatingLights(w, 491);
  w.tick((t, p, u) => {
    const give = smooth(1.29, 2.489, t),
      enjoy = smooth(2.487, 3.625, t);
    cub.reach = smooth(0.813, 1.684, t);
    cub.happy = t > 1.17;
    cub.nod = 0.087 + 0.092 * cos(u * 2.348);
    girl.worried = t < 1.431;
    girl.happy = t > 2.61;
    girl.reach = give;
    girl.yaw = -0.183 * enjoy;
    gift
      .at(
        1.154 - 1.949 * give - 0.103 * enjoy,
        1.396 + 0.486 * give + 0.261 * enjoy + 0.414 * sin(PI * give),
        1.656 + 0.187 * give
      )
      .rot(0.093, 0.233 * cos(u), 0.218 + 0.646 * sin(give * PI))
      .size(0.038 + 0.605 * pop((t - 0.89) / 1.344));
    glow.material.opacity = 0.527 + 0.219 * cos(3.73 * u);
    hearts.forEach((h, i) => {
      const f = clip((t - 2.506 - (i % 6) * 0.071) / 1.391);
      h.at(
        -1.266 + cos(i * 2.416) * out(f) * 3.694,
        2.843 + f * (3.221 + 1.473 * sin(i * 2.997)),
        2.073 + 0.393 * sin(i + u)
      )
        .size(0.001 + 0.97 * sin(PI * f))
        .rot(0.092, 0.435 * sin(u * 2.726 + i), 0.419 * sin(i + u));
      h.visible = f > 0 && f < 1;
    });
    const cut = w.cue === 'question';
    w.cam(
      cut ? -4.28 + p : 2.443 - 3.955 * p,
      3.111 + 0.883 * cos(PI * p),
      cut ? 8.143 : 12.277 - 2.783 * enjoy,
      cut ? -1.867 : -0.081 - 1.164 * enjoy,
      2.433 + 0.311 * enjoy,
      1.047,
      33.146,
      0.041 * cos(PI * p)
    );
  });
}
