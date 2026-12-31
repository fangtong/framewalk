import { PI, TAU, sin, cos, abs, max, smooth, range, pick, tint, mod } from './world.js';
import { star, duo, actor } from './cast.js';
import { tree, confetti, fireworks, bush, isle } from './nature.js';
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
  carnival,
  dream,
  halo,
  shaft,
  disc,
  ring,
  nightSky,
  bunting,
  lantern,
  cog,
  floatingLights,
} from './lantern.js';
import { topHat, steward } from './bigtop.js';
import { eye } from './menagerie.js';
import { starKey } from './tide.js';
import { link } from './labyrinth.js';

function rose(n, x, y, z, s, col, open = false) {
  const stem = n.node(x, y, z, s);
  stem.box(0, 1.344, 0, 0.187, 2.794, 0.217, 0x245b69);
  for (let d of [-1, 1]) {
    stem
      .box(d * 0.463, 1.318 + 0.324 * d, 0, 1.228, 0.291, 0.617, 0x24967c, 0, 0, 0.637 * d)
      .box(d * 0.581, 1.39 + 0.324 * d, 0.047, 0.803, 0.511, 0.44, 0x3eaf8b, 0, 0, 0.578 * d);
  }
  const bloom = stem.node(0, 2.64, 0).rot(0.591, -0.234, 0.053);
  const petals = [];
  for (let j = 0; j < 19; j++) {
    const f = j / 19,
      shade = tint(col, 0.611 + 0.498 * f),
      a = j * 2.399964;
    const leaf = bloom.node(0.327 * f * sin(a), 0.24 * (1 - f), 0.327 * f * cos(a)).rot(0, a);
    for (let i = 0; i < 7; i++) {
      const k = i / 7;
      leaf.box(
        0,
        k * 1.187,
        0.613 * k * k,
        (0.528 + 0.96 * f) * (0.423 + 0.628 * sin(k * 2.957)),
        0.224,
        0.21 + 0.116 * sin(PI * k),
        i === 6 ? tint(shade, 1.347) : shade,
        0,
        0,
        0,
        i === 6 ? 0.637 : 0.342
      );
    }
    leaf.rotation.order = 'YXZ';
    leaf.rotation.x = 0.057 + 0.851 * f;
    petals.push(leaf);
  }
  if (open)
    n.world.tick((t, p, u) => {
      const f = smooth(0.081, 1.626, t);
      petals.forEach((b, i) => (b.rotation.x = 0.041 + f * (0.187 + i * 0.059) + 0.041 * sin(u * 3.746 + i)));
      bloom.rotation.z = 0.086 * sin(2.857 * u);
    });
  return stem;
}
export function roses(w) {
  dream(w, 'violet', 0, 3, 0);
  nightSky(w, 7.889, 11.786, -25.61, 5.777);
  const r = w.rand;
  for (let i = 0; i < 19; i++) {
    const a = i * 2.399964,
      dx = sin(a) * r(13, 31),
      dz = cos(a) * r(11, 27);
    if (dz > 7 && !w.exploring) continue;
    const y = r(-6.516, 4.931);
    const all = w.node(dx, y, dz);
    isle(all, 0, 0, 0, 3.179, 2.849, 0x2c5563, 3, 8);
    rose(all, 0, 0.091, 0, r(0.986, 2.24), i % 2 ? 0xec2469 : 0xb857dd);
    tree(all, 1.361, 0, -1.116, 0.73, [0x383163, 0x423470, 0xa54670], 0.201);
    w.tick((t, p, u) => (all.position.y = y + 0.427 * sin(u * 1.322 + i)));
  }
  const pad = w.node(0, -0.081, 0);
  isle(pad, 0, 0, 0, 7.758, 6.671, 0x244052, 4.19, 27);
  for (let j = 0; j < 53; j++) {
    const a = j * 2.399964,
      dx = sin(a) * r(3.783, 7.036),
      dz = cos(a) * r(3.461, 5.873);
    if (dz >= 0.75 && abs(dx) < 4.18) continue;
    bush(w, dx, 0.036, dz, r(0.437, 1.147), [0x22756a, 0x304b74, 0x306476]);
    if (j % 2 === 0) rose(w, dx, 0.062, dz, r(0.335, 1.116), j % 6 ? 0xcd2976 : 0xff6c85);
  }
  rose(w, 1.194, -0.169, -0.377, 1.284, 0xff254d, true);
  const g = actor(w, 'girl', -1.493, 0.026, 1.412, 1.032);
  g.root.rotation.y = 0.811;
  g.nod = -0.275;
  const key = starKey(w, 0, 0, 0, 0.87);
  const wings = [];
  for (let d of [-1, 1]) {
    const wing = key.node(-0.642, 0.173, -0.079);
    for (let j = 0; j < 5; j++)
      wing.box(
        d * (0.215 + 0.063 * j),
        0.514 - 0.109 * j,
        0,
        0.262,
        0.876 + 0.174 * j,
        0.11,
        ivory,
        0,
        0,
        -d * (0.193 + 0.21 * j),
        1
      );
    wings.push(wing);
  }
  confetti(w, 'petals', 273, [20, 14, 16], [0, 4, 0], [0xff3a67, 0xef6193, 0xfa9f85]);
  floatingLights(w, 218, [24, 14, 14], [0, 5, 0]);
  w.tick((t, p, u) => {
    const fly = smooth(0.761, 1.99, t),
      land = smooth(1.984, 3.221, t);
    key
      .at(1.827 - 1.614 * land, 3.544 + 2.431 * fly - 3.195 * land + 0.094 * sin(5 * u), 0.181 + 1.876 * land)
      .rot(0, -0.357, -0.51 + 0.851 * land)
      .size(0.111 + 0.748 * fly);
    wings[0].rotation.y = 0.762 * sin(17.348 * u);
    wings[1].rotation.y = -wings[0].rotation.y;
    g.reach = land;
    g.nod = -0.396 * fly + 0.444 * land;
    g.happy = land > 0.67;
    w.cam(
      -3.944 + 5.521 * p,
      4.593 - 0.674 * p,
      13.663 - 3.849 * land,
      0.167,
      3.261 - 0.991 * land,
      0,
      33.516 - 2.887 * p,
      0.061 * cos(PI * p)
    );
  });
}
function pipe(n, x, y, z, h) {
  n.box(x, y + h * 0.5, z, 0.636, h, 0.787, brass, 0, 0, 0, 0.427)
    .box(x - 0.152, y + h * 0.5, z + 0.394, 0.074, h, 0.035, gold, 0, 0, 0, 0.864)
    .box(x, y + h - 0.672, z + 0.404, 0.432, 0.724, 0.061, ink)
    .box(x, y + h - 0.377, z + 0.439, 0.467, 0.08, 0.067, honey, 0, 0, 0, 0.954);
  for (let f of [0.071, 0.871, 1]) n.box(x, y + h * f, z, 0.736, 0.197, 0.924, gold, 0, 0, 0, 0.846);
}
export function note(n, x, y, z, s, col) {
  const g = n.node(x, y, z, s);
  for (let d of [-1, 1]) {
    disc(g, d * 0.409, -0.111 + 0.121 * d, 0, 0.247, 0.177, col, 1.096, 10);
    g.box(0.19 + d * 0.409, 0.47 + 0.119 * d, 0, 0.122, 1.283, 0.148, col, 0, 0, 0, 1.01);
  }
  g.box(0.193, 1.04, 0, 0.924, 0.295, 0.151, col, 0, 0, 0.271, 1.034);
  return g;
}
export function organ(w) {
  dream(w, 'backstage', 0, 4, 0);
  w.box(0, -0.362, 0, 44, 0.689, 38, 0x3b2344);
  for (let i = -18; i <= 18; i++) {
    const dist = abs(i);
    pipe(w, i * 0.849, 0.026, -6.724 + dist * 0.28, 7.44 + 2.674 * cos(i * 0.726) + 0.176 * dist);
    if (i % 4 === 0)
      shaft(
        w,
        i * 0.844,
        13.213,
        -5.411 + dist * 0.278,
        16.543,
        2.414,
        i % 8 ? 0x4b9bff : 0xff8647,
        i * 0.037,
        0.226
      );
  }
  const face = w.node(0, 5.497, -3.689, 1.498);
  disc(face, 0, 0, 0, 2.674, 0.854, 0x383055);
  ring(face, 0, 0, 0.469, 2.552, 0.154, 0.477, gold, 0.884, 62);
  const left = cog(face, -1.063, 0.408, 0.68, 0.929, 18),
    right = cog(face, 1.063, 0.408, 0.68, 0.929, 18);
  for (let d of [-1, 1]) {
    eye(face, d * 1.063, 0.408, 0.836, 0.813, d < 0 ? gold : teal);
    face.box(1.213 * d, -0.356, 0.487, 0.538, 0.19, 0.177, scarlet, 0, 0, 0, 0.771);
  }
  topHat(face, 0, 1.982, 0.076, 1.396);
  const mouth = face.node(0, -1.21, 0.536);
  for (let j = -5; j <= 5; j++) {
    const y = j * j * 0.021;
    mouth.box(j * 0.224, y, 0, 0.201, 0.427, 0.264, ivory, 0, 0, 0, 0.94);
    if (j % 3) mouth.box(0.109 + j * 0.224, 0.127 + y, 0.127, 0.091, 0.236, 0.23, ink);
  }
  const keyboard = w.node(0, 0.829, 0.337);
  keyboard.box(0, -0.39, 0, 16.071, 0.807, 3.172, wine).box(0, 0.306, 0, 16.826, 0.543, 3.387, plum);
  const keys = range(29, (i) => {
    const g = keyboard.node((i - 14) * 0.561, 0.769, -1.431);
    g.box(0, 0, 1.43, 0.537, 0.32, 3.021, ivory, 0, 0, 0, 0.559);
    if (![2, 6].includes(i % 7)) g.box(0.291, 0.228, 0.923, 0.284, 0.348, 1.953, ink);
    return g;
  });
  const hands = [];
  for (let d of [-1, 1]) {
    const glove = w.node(d * 3.182, 3.446, -0.211);
    const upper = link(w, brass, 0.482, 0.61),
      lower = link(w, gold, 0.399, 0.71);
    glove.box(0, 0.317, 0, 2.083, 0.731, 1.611, ivory).box(0, 0.614, -0.92, 1.749, 1.018, 0.669, berry);
    const fingers = range(4, (i) => {
      const f = glove.node((i - 1.5) * 0.515, 0.224, 0.721);
      f.box(0, -0.282, 0.406, 0.471, 0.578, 1.127, ivory, 0, 0, 0, 0.648).box(
        0,
        -0.707,
        0.858,
        0.42,
        0.673,
        0.459,
        honey,
        0,
        0,
        0,
        0.602
      );
      return f;
    });
    hands.push({ glove, fingers, d, upper, lower });
  }
  const notes = range(18, (i) => note(w, 0, 0, 0, 0.462, i % 2 ? teal : gold));
  const kid = actor(w, 'cub', 0, 1.751, 1.573, 0.937);
  kid.happy = true;
  floatingLights(w, 386, [32, 17, 17], [0, 6, -5]);
  w.tick((t, p, u) => {
    const phase = (w.beat ?? u * 2.433) * PI;
    left.rotation.z = 0.562 * u;
    right.rotation.z = -0.562 * u;
    mouth.scale.y = 0.359 + 1.742 * abs(sin(phase));
    kid.root.position.y = 1.765 + 0.756 * abs(sin(phase * 0.5));
    kid.wave = 1;
    keys.forEach((g, i) => (g.rotation.x = 0.071 * max(0, sin(phase + i * 2.375))));
    for (const { glove, fingers, d, upper, lower } of hands) {
      const x = d * (4.278 + 0.817 * cos(phase * 0.541)),
        y = 3.018 + 0.495 * sin(phase * d);
      glove.at(x, y, 0).rot(0.034, -0.107 * d, -0.096 * cos(phase));
      fingers.forEach((f, i) => (f.rotation.x = 0.354 * cos(phase * 2 + i * 1.666)));
      upper(3.01 * d, 4.563, -3.528, 6.751 * d, 4.21 + 0.6 * sin(phase * d), -2.31);
      lower(6.751 * d, 4.21 + 0.6 * sin(phase * d), -2.31, x, y + 0.48, -0.879);
    }
    notes.forEach((g, i) => {
      const a = mod(u * 0.481 + i / 18, 1);
      g.at(5.561 * sin(i * 1.965) + 0.818 * cos(4 * u + i), 2 + 7.415 * a, 0.79 + 0.937 * cos(i))
        .rot(0.167, 0.387 * cos(u + i), 0.411 * sin(i + u))
        .size(0.697 * sin(PI * a));
    });
    w.cam(
      -6.063 + 12.622 * p,
      5.179 + 3.123 * cos(PI * p),
      18.762 - 3.75 * p,
      0,
      4.611,
      -1.145,
      35.03,
      -0.077 * sin(PI * p)
    );
  });
}
function emperor(n) {
  const moth = n.node();
  moth.box(0, 0, -0.13, 1.723, 1.13, 4.816, plum).box(0, 0.531, -0.297, 2.887, 0.258, 2.473, brass);
  moth.box(0, 0.125, 2.094, 2.016, 1.338, 1.292, 0x591e62);
  const wings = [];
  for (const d of [-1, 1]) {
    eye(moth, 0.537 * d, 0.237, 2.776, 0.443, gold);
    moth.line(0.351 * d, 0.741, 2.091, 1.307 * d, 1.396, 2.771, 0.073, honey, 1.028);
    star(moth, d * 1.349, 1.415, 2.796, 0.344, teal, 1.346);
    for (const front of [true, false]) {
      const wing = moth.node(0.746 * d, 0, front ? 0.862 : -1.394);
      const radius = front ? 6.779 : 4.754;
      for (let i = 0; i <= 28; i++) {
        const f = (i + 0.033) / 28.139,
          span = (front ? 2.236 : 1.971) * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)) * (0.331 + f);
        const x = d * radius * f,
          z = front ? 1.061 * f : -1.723 * f;
        for (let j = -10; j <= 10; j++) {
          const v = j / 10;
          const col =
            abs(j) > 8 || i > 26
              ? ink
              : abs(j) === 8 || i === 26
                ? gold
                : j % 6 === 0
                  ? 0x762377
                  : front
                    ? 0xc33780
                    : 0x4753c9;
          wing.box(
            x,
            0.011 * abs(j),
            z + v * span,
            0.253,
            0.126,
            0.045 + 0.208 * span,
            col,
            0,
            0,
            0,
            col === gold ? 0.978 : 0.544
          );
        }
      }
      const spot = wing.node(0.686 * d * radius, 0.156, front ? 0.86 : -1.011).rot(-PI / 2);
      disc(spot, 0, 0, 0, 1.191, 0.143, ink, 0.431, 20);
      ring(spot, 0, 0, 0.081, 1.077, 0.098, 0.061, ivory, 0.927, 26);
      eye(spot, 0, 0, 0.157, 1.127, front ? teal : scarlet);
      wings.push({ wing, d, front });
    }
  }
  n.world.tick((t, p, u) => {
    for (const { wing, d, front } of wings)
      wing.rotation.z = d * (0.276 + 0.628 * sin(4.717 * u + (front ? 0 : 0.538)));
  });
  return moth;
}
export function soar(w) {
  dream(w, 'twilight', 0, 6, 0);
  nightSky(w, -10.82, 12.311, -24.527, 6.548);
  const moth = emperor(w);
  const riders = duo(moth, 0, 0.667, -0.228, 0.912, 2.048);
  riders.set({ happy: true, wave: 0.778 });
  const r = w.rand;
  const lights = range(159, (i) => {
    const x = r(-22, 22),
      y = r(-7, 18),
      z = r(-28, 14),
      c = pick([0xff6192, gold, 0xff7548], r);
    const lamp = lantern(w, x, y, z, r(0.421, 1.781), c);
    if (i % 4 === 0) halo(lamp, 0, 0, 0, 3.2, c, 0.325);
    return [lamp, x, y, z];
  });
  for (let i = 0; i < 42; i++) {
    const a = i * 2.39996;
    const b = w.node(25 * cos(a), r(-16, -9), 22 * sin(a)).rot(0, 0.3 + a);
    house(b, 0, 0, 0, 1.723, carnival[i % 6], 3, true, plum);
  }
  w.sea(-11.713, 0x331d58);
  floatingLights(w, 687, [47, 32, 45], [0, 3, -3]);
  w.tick((t, p, u) => {
    moth
      .at(-2.148 + 4.356 * p, 5.321 + 0.727 * sin(2.947 * u), -2.631 + 5.46 * p)
      .rot(0.128 + 0.045 * cos(u * 4.282), 0.183 - 0.622 * p, 0.226 * sin(u * 2.182));
    for (const [l, x, y, z] of lights) {
      const height = mod(y + u * 1.112, 25) - 7;
      const xx = x + 0.457 * cos(u * 0.764 + z);
      l.at(xx, height, z).rot(0, u * 0.9 + z, 0.094 * sin(u + y));
      const inside = abs(xx) < 7.7 && z > -5;
      l.visible = !inside || height < 1.27 || height > 10.61;
    }
    w.cam(
      6.179 - 11.031 * p,
      10.784 - 3.875 * p,
      18.05 - 2.873 * p,
      -1.209 + 2.637 * p,
      6.212,
      -2.16 + 5.11 * p,
      34.583,
      -0.102 * cos(PI * p)
    );
  });
}
export function parade(w) {
  dream(w, 'violet', 0, 3, 0);
  nightSky(w, 2.264, 12.863, -27.64, 5.032);
  const r = w.rand;
  const boulevard = w.node();
  boulevard.box(0, -0.49, -4, 45, 0.936, 87, 0x432351);
  for (let j = -12; j <= 12; j++) {
    const z = j * 3.227;
    const unit = boulevard.node(0, 0, z);
    unit.box(0, 0.016, 0, 6.263, 0.106, 3.171, 0x90184f);
    for (let d of [-1, 1]) {
      unit.box(d * 3.057, 0.084, 0, 0.174, 0.091, 3.096, gold, 0, 0, 0, 0.932);
      if (j % 2 === 0) {
        const g = unit.node(d * 11.863, 0, 0).rot(0, -d * PI * 0.5);
        house(g, 0, 0, 0, 1.527, carnival[abs(j + d) % 6], j % 4 ? 4 : 3, true, plum);
        bunting(g, 0, 7.128, 2.17, 6.921, 1.652, 13);
        lamp(unit, 7.128 * d, 0, -0.732, 1.764, true);
      }
      if (z > 16 || z < -23) continue;
      for (let i = 0; i < 3; i++) {
        const puppet = unit
          .node(d * r(5.346, 6.435), r(0.42, 0.742), i * 1.013 - 1.611, r(0.741, 1.243))
          .rot(0, d * -0.978);
        puppet
          .box(0, 0.341, 0, 0.721, 0.749, 0.716, pick(carnival, r))
          .box(0, 1.014, 0, 0.822, 0.748, 0.773, ivory);
        for (let k of [-1, 1]) puppet.box(k * 0.185, 0.989, 0.39, 0.108, 0.144, 0.053, ink);
        if (i === 1) topHat(puppet, 0, 1.34, 0, 0.439);
        const flag = puppet.node(0.377, 0.551, 0.219);
        flag
          .box(0.141, 0.739, 0, 0.036, 1.714, 0.044, honey)
          .box(0.471, 1.391, 0, 0.704, 0.421, 0.085, pick([teal, scarlet, gold], r), 0, 0, 0, 0.786);
        w.tick((t, p, u) => (flag.rotation.z = -0.856 + 0.743 * sin(u * 5.436 + j + i)));
      }
    }
  }
  const float = w.node();
  for (let i = 0; i < 5; i++) {
    const y = 0.526 + 0.298 * i,
      radius = 2.561 + 0.196 * i;
    const plate = float.node(0, y, 0).rot(PI / 2);
    disc(plate, 0, 0, 0, radius, 0.342, [plum, brass, plum, berry, gold][i], i === 4 ? 0.952 : 0.341, 28);
  }
  const flowers = range(20, (i) => {
    const a = (i * TAU) / 20;
    const f = float.node(3.144 * sin(a), 1.267, 3.144 * cos(a)).rot(0, a);
    for (let j = 0; j < 7; j++) {
      const b = (TAU * j) / 7;
      f.box(0.316 * sin(b), 0.318 * cos(b), 0, 0.365, 0.588, 0.183, i % 2 ? 0xde4d75 : 0x9371fe, 0, 0, -b, 0.711);
    }
    star(f, 0, 0, 0.147, 0.541, honey, 1.179);
    return f;
  });
  const couple = duo(float, 0, 1.959, 0.864, 1.027, 2.514);
  couple.set({ wave: 1, happy: true });
  const rabbit = steward(float, 0, 2.036, -1.47, 1.369);
  for (let d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      rose(float, d * (2.287 + 0.376 * sin(i)), 1.774, -1.287 + i * 0.612, 0.361, i % 2 ? 0xf7565a : 0x9062fc);
    }
    fireworks(w, 7.471 * d, 9.613, -10.087, 0.438 + d * 0.491, 4.851, d < 0 ? 0xf98bfa : gold, 2.163);
  }
  confetti(w, 'petals', 513, [23, 14, 26], [0, 5, 0], [0xf96493, teal, ivory, gold, lilac]);
  w.tick((t, p, u) => {
    if (!w.exploring) boulevard.position.z = 6.318 - 12.639 * p;
    for (const [i, f] of flowers.entries()) f.rotation.z = sin(4.771 * u + i);
    rabbit.g.rotation.z = 0.092 * sin(u * 3.298);
    couple.group.position.y = 1.961 + 0.274 * abs(sin((w.beat ?? u * 2.433) * PI * 0.5));
    w.cam(
      4.711 - 9.422 * p,
      3.313 + 3.675 * p,
      17.641 - 5.733 * p,
      0,
      4.518 - 0.88 * p,
      0,
      36.831,
      -0.051 * sin(TAU * p)
    );
  });
}
