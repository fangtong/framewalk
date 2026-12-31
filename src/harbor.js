import { lettering } from './spring-score.js';
import {
  PI,
  TAU,
  cos,
  sin,
  smooth,
  abs,
  mod,
  mix,
  clip,
  out,
  range,
  pick,
  instance,
  paint,
  xform,
  blend,
} from './world.js';
import { mini, duo, heart } from './cast.js';
import { colors, words, glyph, label, mono } from './type.js';
import { tree, bush, flowers, wood, bark, confetti, green, fireworks, lavender, ivory } from './nature.js';
import { town, street, flags } from './town.js';
function lanterns(n, border = 3, total = 166) {
  const r = n.world.rand;
  for (let i = 0; i < total; i++) {
    const x = r(-13, 13),
      z = r(-14, 10),
      d = r(0.196, 0.537);
    if (abs(x) < border && z > -6.45) continue;
    n.box(x, 0.05, z, d * 1.064, 0.113, d * 1.068, wood)
      .box(x, 0.391 * d + 0.052, z, d * 0.803, d * 0.845, d * 0.802, i % 5 ? 0xffcd68 : 0xff7554, 0, 0, 0, 1.24)
      .box(x, d * 0.838 + 0.052, z, d * 0.882, 0.053, d * 0.881, 0xe57739, 0, 0, 0, 0.541);
    if (i % 5 === 1) n.box(x, 0.061, z + 0.455, d * 2.11, 0.082, d * 1.392, 0x4f9840);
  }
}
function dock(n, y = 0.37, z = 0, w = 5.1, d = 2.427) {
  for (let j = -8; j <= 8; j++)
    n.box((j * w) / 17, y - 0.117, z, w / 17 - 0.009, 0.226, d, j % 3 ? 0x915036 : 0x995c39);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      n.box(i * (w * 0.5 - 0.37), y - 0.456, z + j * (d * 0.5 - 0.281), 0.235, 1.073, 0.206, bark);
}
function skyHeart(w, x, y, z, sz, start = 0, duration = 1.08) {
  const g = w.node(x, y, z, sz),
    mesh = instance(g, 152, true);
  for (let i = 0; i < 152; i++) paint(mesh, i, i % 6 === 0 ? 0xfffcea : i % 3 ? 0xff365d : 0xffad2b, 1.237);
  w.tick((t, p, g) => {
    const f = clip((t - start) / duration);
    mesh.count = Math.floor(f * 152);
    for (let i = 0; i < mesh.count; i++) {
      const a = (TAU * i) / 152,
        l = 0.055 + 0.017 * cos(i * 1.58 + g * 8);
      xform(
        mesh,
        i,
        sin(a) ** 3,
        (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2) / 16,
        0.021 * sin(3 * a),
        l,
        l,
        l,
        a,
        g,
        a
      );
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
}
export function canal(w) {
  w.sea(0, 0x2b698a);
  w.haze = [23, 83];
  w.fx.bloom = 0.46;

  town(w, true);
  lanterns(w, 2.728, 228);
  dock(w, 0.672, -0.765, 6.247, 3.137);
  for (let k = 0; k < 4; k++) {
    const x = -4.487 - k * 0.784;
    bush(w, x, 0.01, -0.489, 0.66);
    flowers(w, x, 0.097, -0.121, 0.814, 1.148, 16, 1.302, lavender);
  }
  const a = duo(w, 0, 0.675, -0.298, 0.901, 2.486, true);
  const gift = w.node();
  heart(gift, 0, 0, 0, 0.168, 0xff3754, 0.775);
  const thread = instance(w, 133, true);
  for (let i = 0; i < 133; i++) paint(thread, i, 0xff2f23, 0.642);
  function path(q) {
    const v = 4.014 * q;
    return [
      mix(-7.812, -1.394, q),
      0.467 + 2.785 * abs(sin(PI * v)) * (1 - q * 0.487) + 1.137 * q ** 13,
      mix(6.012, 0.399, q),
    ];
  }
  const tiles = words(w, '你愿意', -3.591, 0.897, 3.443, 1.171, {
    sign: true,
    start: lettering(11, 10),
    motion: 'jump',
    custom: () => ({ panel: 0x243864, trim: 0x415287, bulbs: false }),
  });
  tiles.rot(-0.355, 0.327, 0.084);
  [-1, 1].map((s) =>
    words(w, s < 0 ? '我很' : '感激', 5.07 * s, 5.624, -3.2, 1.94, {
      stroke: false,
      face: 0xffffae,
      bottom: 0xffd33e,
      lit: 1.042,
      led: true,
      start: lettering(11, 11, 0.167).slice(s < 0 ? 0 : 2),
      motion: 'tilt',
    })
  );
  skyHeart(w, 0, 5.284, -2.6, 2.31, 2.038, 0.931);
  fireworks(w, -6.867, 5.172, -7, 1.692, 2.351, 0x9dfaff);
  fireworks(w, 6.792, 5.428, -6, 2.449, 2.543, 0xff9e49);
  confetti(w, 'light', 139, [21, 12, 17], [0, 4, -3]);
  w.tick((t, p) => {
    const f = clip(t / 1.664),
      sun = smooth(0.079, 0.674, p),
      forward = smooth(0.946, 1, p);
    w.theme('rose', 'night', sun);
    w.waterColor = blend(0x49aebb, 0x203479, sun);
    a.g.happy = t > 1.624;
    a.g.nod = 0.082 + 0.149 * sin(t * 3.26);
    a.b.happy = t > 1.595;
    a.b.reach = 0.959 * smooth(1.122, 1.614, t);
    a.g.reach = 0.48 * a.b.reach;
    const j = clip((t - 1.717) / 0.489);
    a.b.squash = sin(PI * j);
    a.b.root.rotation.y = -0.68 + 0.666 * smooth(0.53, 1.693, t);
    let xyz = path(f);
    gift.at(...xyz);
    gift.rotation.y = TAU * f;
    gift.size(1.08 - 0.341 * j + 0.063 * sin(t * 6));
    thread.count = Math.floor(f * 133);
    for (let i = 0; i < thread.count; i++) {
      const [x, y, z] = path(i / 133),
        [nx, ny, nz] = path((i + 1) / 133),
        h = 1 - smooth(1.776, 2.212, t);
      xform(
        thread,
        i,
        x,
        y,
        z,
        0.088 * h,
        Math.hypot(nx - x, ny - y, nz - z) + 0.051,
        0.093 * h,
        0,
        0.731,
        -Math.atan2(Math.hypot(nx - x, nz - z), ny - y)
      );
    }
    thread.instanceMatrix.needsUpdate = true;
    thread.visible = t < 2.209;
    tiles.position.y = 0.912 - 2.712 * smooth(1.423, 1.898, t);
    const pull = out(t / 0.718),
      pan = smooth(0.262, 2.344, t);
    w.cam(
      -7.551 + 7.69 * pan,
      8.617 - 4.794 * pull - 1.117 * pan,
      11.11 + 3.043 * pull - 7 * forward,
      -4.07 + 4.07 * pan,
      1.846 + 1.491 * pan - forward * 1.308,
      1.982 - 2.022 * pan,
      36,
      0.164 * (1 - pull)
    );
    w.fx.streak = 0.846 * (1 - pull) + 1.11 * forward;
    w.fx.flash = (1 - pull) * 0.436;
  });
}
export function burst(w, x, y, z, start, color = 0xffdb44, power = 1, count = 244) {
  const r = w.rand,
    g = w.node(x, y, z);
  const mesh = instance(g, count, true);
  const particles = range(count, (i) => {
    const a = r(0, TAU),
      s = r(0.18, 1.3),
      size = r(0.04, 0.313);
    paint(mesh, i, i % 4 ? color : pick([0xfff7d6, 0xffd13d, 0xff5a9b, 0x6bcdfa], r), r(0.481, 1.137));
    return [cos(a) * s, sin(a) * s, r(-1.066, 1.04), size, r(0.436, 1.317)];
  });
  w.tick((t) => {
    let age = t - start;
    g.visible = age > 0 && age < 1.317;
    if (!g.visible) return;
    particles.forEach(([a, b, c, k, u], i) => {
      let h = power * 7.411 * (1 - Math.exp(-age * 2.27)),
        l = k * (1 - smooth(0.141, u, age));
      xform(mesh, i, a * h, b * h - age * age * 7.06, c * h, l, l * 0.63, l, age * 6, a * age * 8, c * h);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
}
export function neon(w) {
  w.sea(0, 0x39345e);
  w.haze = [22, 69];
  w.theme('blue');
  w.fx.bloom = 0.437;
  street(w, -38, 24, true, 9.314);
  const r = w.rand;
  for (let j = 0; j < 7; j++) {
    let z = -34 + j * 8;
    flags(w, 0, 8.093, z, 15, 0.88, 28, true);
    for (let side of [-1, 1]) {
      let n = w.node(7.507 * side, 5.474, z);
      n.box(0, 0, 0, 1.465, 2.913, 0.381, 0x272759);
      for (let i of [-1, 1])
        n.box(i * 0.702, 0, 0.203, 0.08, 2.917, 0.069, j % 2 ? 0xff4278 : 0x33f6fb, 0, 0, 0, 1.226);
      words(n, j % 2 ? '星' : '灯', 0, 0.06, 0.245, 0.935, { stroke: false, face: 0xffe963, lit: 1.16 });
      for (let i = 0; i < 5; i++) mini(w, side * (4.766 + (i % 2) * 0.47), 0.106, z - i * 0.953, 0.466, 0xff7844);
    }
  }
  for (let j = 0; j < 50; j++) {
    w.box(0, 0.018, 20 - j, 0.104, 0.073, 1.002, 0xff462a, 0, 0, 0, 0.763);
  }
  const walls = [];
  const shatter = [...lettering(12, 12, 0), ...lettering(12, 13, 0)];
  Array.from('躲藏绕逃躲藏绕逃').forEach((c, j) => {
    const time = shatter[j * 2 + 1];
    // Trigger on contact with the front of the runners, before the sign clips their faces.
    const z = 11.736 - time * 9.61 - 1.03,
      x = j % 2 === 0 ? -0.78 : 0.78;
    const g = w.node(x, 3.482, z);
    g.box(0, 0, 0, 3.214, 7, 0.501, 0x151141);
    for (const i of [-1, 1])
      for (let k = 0; k < 24; k++)
        g.box(i * 1.519, (k - 11.5) * 0.285, 0.285, 0.127, 0.126, 0.08, 0xfff6da, 0, 0, 0, 1.05);
    for (let k of [0, 1])
      glyph(g, k ? c : '不', 0, k ? -1.368 : 1.341, 0.287, 2.44, {
        stroke: false,
        lit: 1.13,
        bottom: k ? colors[j % 4] : 0xfffdec,
      });
    if (j >= 5) g.rotation.y = PI;
    walls.push([g, time]);
    burst(w, x, 2.914, z, time, colors[1 + (j % 4)], 0.91, 223);
  });
  label(w, 'return ♥', 0, 6.502, -18, 8.131, 1.043, '#38235c', '#fff596', { family: mono }).rotation.y = PI;
  const a = duo(w, 0, 0.159, 11.882, 0.838, 2.782);
  a.set({ step: 1 });
  const splashes = instance(w, 231, true);
  const streak = range(231, (i) => {
    paint(splashes, i, i % 4 ? 0xdffaff : 0x70baff, 0.803);
    return [r(), r(-0.9, 0.9), r(0.481, 1.347), r(0.03, 0.137)];
  });
  confetti(w, 'party', 577, [17, 13, 50], [0, 4, -8]);
  w.tick((t, p) => {
    const q = smooth(0.01, 1.21, t),
      turn = smooth(1.344, 2.602, t),
      dist = 11.675 + 1.723 * cos(t * 4.15);
    const z = 11.736 - t * 9.61;
    a.group.at(0, 0.167, z).rot(0, PI);
    let jig = 0;
    for (let [g, time] of walls) {
      let d = t - time;
      g.visible = d <= 0 && d > -0.332;
      g.position.y = 3.435 + 0.191 * cos(t * 6 + time);
      jig += Math.exp(-abs(d) * 15.14);
    }
    a.both.forEach((v, i) => {
      v.root.position.y = 0.334 * abs(sin(t * 5.84 + i * 0.91));
      v.lean = 0.146;
      v.air = 0.487 * jig;
      v.root.rotation.y = (i === 0 ? 0.25 : -0.35) + 0.18 * sin(4 * t);
      v.happy = turn > 0.6;
    });
    streak.forEach(([ph, x, h, s], i) => {
      let k = mod(ph + t * 2.9, 1),
        l = s * (1 - k);
      xform(
        splashes,
        i,
        (i % 2 ? -1.18 : 1.18) + x * k,
        0.082 + sin(PI * k) * h * 0.68,
        z + 4.02 * k,
        l,
        l,
        l,
        k * 5,
        k * 4,
        ph
      );
    });
    splashes.instanceMatrix.needsUpdate = true;
    w.lightCenter.z = z;
    const side = -3.919 * sin(t * 1.761) * (1 - turn),
      follow = smooth(1.326, 2.142, t);
    const cx = mix(-3.7, side, q) * (1 - sin(PI * follow)) + sin(PI * follow) * 4.991;
    const cz = mix(z + dist * 0.836, z - dist, follow);
    // Track alongside the runners and arc into a head-on view.
    w.cam(
      cx,
      2.367 + 1.026 * follow + 3.077 * sin(PI * follow),
      cz,
      0,
      1.97 + 0.548 * follow,
      z - 1.372 * (1 - follow),
      42 + 21 * sin(PI * follow),
      0.039 * sin(11 * t) + 0.055 * jig
    );
    w.theme('blue', 'night', p);
    w.fx.streak = 0.215 + 0.355 * jig;
    w.fx.flash = 0.264 * jig;
  });
}
export function crossing(w) {
  w.theme('night');
  w.haze = [20, 83];
  w.fx.bloom = 0.403;
  w.sea(0, 0x242b61);
  town(w, true);
  lanterns(w, 3.467, 126);
  for (let d of [-1, 1]) {
    tree(w, d * 8.259, 0.15, -1.54, 0.941, green, 0.415);
    for (let i = 0; i < 8; i++) {
      const x = d * (5.259 + 0.357 * sin(i));
      bush(w, x, 0.036, 3.52 - i, 0.611, i % 3 ? green : lavender, 7);
      flowers(w, x, 0.168, 3.52 - i, 0.921, 0.64, 19, 1.052);
    }
    w.box(d * 3.36, 0.044, -1, 0.044, 0.046, 23.74, 0xffcd63, 0, 0, 0, 0.761);
  }
  for (let i = 0; i < 6; i++) w.box(0, 0.081, 4.955 + i * 0.494, 10, 0.042, 0.242, 0xa9cdde, 0, 0, 0, 0.42);
  w.box(0, 0.094, 2.86, 0.126, 0.058, 16, 0xff552d, 0, 0, 0, 0.76);
  const a = duo(w, 0, 0.115, 0.424, 0.923, 2.231);
  const train = w.node(0, 0.342, 2.786);
  for (let j = -2; j <= 2; j++) {
    const n = train.node(j * 9.483, 0, 0);
    n.box(0, 1.938, 0, 9.337, 3.657, 2.172, 0x1f3d86)
      .box(0, 2.987, 0, 9.368, 1.645, 2.2, 0xffe3b5)
      .box(0, 3.856, 0, 9.313, 0.29, 2.314, 0x373a55)
      .box(0, 0.445, 0, 9.341, 0.128, 2.191, 0xe89145);
    for (let i = -3; i <= 3; i++) {
      n.box(i * 1.25, 3.022, 1.123, 1.073, 1.176, 0.149, 0x252753)
        .box(i * 1.25, 3.022, 1.191, 0.884, 1.017, 0.106, 0xffb94c, 0, 0, 0, 1.207)
        .box(i * 1.25, 3.236, 1.252, 0.912, 0.071, 0.051, ivory);
    }
    words(n, j >= -1 ? '我就在' : '就在', 0, 1.354, 1.147, 1.291, { stroke: false, led: true, lit: 1.19 });
  }
  words(w, '稳稳地接住你', 0, 5.474, -2.69, 1.849, {
    start: lettering(13, 16),
    lit: 1.184,
    led: true,
    stroke: false,
    motion: 'tilt',
    face: 0xfffff3,
    bottom: 0xffdf81,
  });
  fireworks(w, -6.727, 6.173, -9.743, 0.635, 2.16, 0x68f9ff);
  fireworks(w, 7.45, 5.653, -6.287, 1.81, 1.97, 0xffcc36);
  fireworks(w, -0.596, 5.29, -7.137, 2.274, 2.77, 0xff669b);
  confetti(w, 'light', 194, [21, 11, 19], [0, 3, -2]);
  const receiveAt = lettering(13, 16, 0)[4];
  const parcel = w.node();
  parcel.box(0, 0, 0, 0.804, 0.783, 0.751, 0xffaa34).box(0, 0, 0, 0.124, 0.811, 0.771, 0xff3f2d);
  heart(parcel, 0, 0.069, 0.39, 0.069, 0xff3956, 0.95);
  w.tick((t, p) => {
    train.position.x = -8.765 + t * 34.187;
    train.visible = t < 1.25;
    const come = smooth(0.339, 1.427, t),
      receive = smooth(receiveAt - 1.032, receiveAt, t),
      hop = sin(receive * PI);
    a.group.position.z = come * 0.966 - 0.316;
    a.g.root.rotation.y = 0.278 + 0.419 * receive;
    a.g.reach = hop * 0.943;
    a.b.reach = receive;
    a.b.root.rotation.y = -0.831 + 0.546 * receive;
    a.set({ happy: t > receiveAt });
    a.b.squash = sin(PI * clip((t - receiveAt) / 0.291));
    parcel
      .at(-0.957 + 2.063 * receive, 1.371 + hop * 1.912 - 0.566 * receive, 1.654)
      .rot(0, TAU * receive, hop * 0.675);
    const pull = out(t / 1.035),
      push = smooth(3.087, 3.317, t);
    w.cam(
      2.121 * (1 - pull) - 0.462,
      1.255 + 0.84 * pull,
      13.913 - 0.437 * pull - 5.135 * push,
      0,
      2.176 + pull * 0.715 - 0.992 * push,
      0,
      34.7
    );
    w.fx.streak = 1 - pull + push * 0.921;
    w.fx.flash = 0.582 * push;
  });
}
