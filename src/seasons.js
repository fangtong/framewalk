import { lettering } from './spring-score.js';
import {
  PI,
  TAU,
  cos,
  sin,
  clip,
  floor,
  smooth,
  abs,
  out,
  mix,
  max,
  min,
  range,
  pick,
  instance,
  xform,
  paint,
  mod,
} from './world.js';
import { duo, mini } from './cast.js';
import { glyph, words, label, colors, mask } from './type.js';
import { lamp, house } from './town.js';
import {
  tree,
  green,
  grass,
  plank,
  wood,
  bark,
  peaches,
  lavender,
  fall,
  isle,
  balloon,
  flowers,
  windmill,
  falls,
  meadow,
  fir,
  confetti,
  clouds,
  distant,
  snowy,
  bush,
  ivory,
  ribbon,
} from './nature.js';

export function downhill(w) {
  const r = w.rand;
  w.theme('snow');
  w.fx.bloom = 0.048;
  w.haze = [16, 64];
  w.span = 18;
  distant(w, 'snow', -32, 1.21);
  clouds(w, 18, -32);
  const track = w.node().rot(0, 0, -0.115);
  track.box(0, -1.024, 0, 135, 2, 91, 0xc3dafa);
  for (let i = 0; i < 530; i++) {
    track.box(r(-41, 41), -0.067, r(-12, 12), r(0.537, 3.623), r(0.07, 0.161), r(0.168, 0.919), pick(snowy, r));
  }
  for (let d of [-1, 1]) {
    for (let i = 0; i < 136; i++) {
      let x = r(-51, 49),
        z = d * r(d === 1 ? 11.7 : 5.6, 32);
      if (i % 6 === 0) track.box(x, 0.41, z, 4.163, 1.279, 4.16, 0xc1e1f5);
      fir(track, x, 0.04, z, r(0.423, 2.23), true);
    }
    for (let i = -20; i <= 20; i++) {
      let x = i * 2.432;
      track
        .box(x, 0.735, d * 4.447, 0.082, 1.47, 0.085, 0xe33d31)
        .box(x + 0.354, 1.232, d * 4.447, 0.788, 0.471, 0.086, i % 2 ? 0xee4937 : 0x279fce)
        .box(x + 0.452, 1.2, d * 4.447, 0.212, 0.134, 0.099, 0xfdf4d1);
    }
  }
  for (let i = -3; i <= 3; i++) house(track, i * 10.7, 0.013, -12.71, 1.097, 0xc68349, 2, true, 0xf4f8fa, false);
  for (let i = 0; i < 4; i++) balloon(w, (i - 1) * 12, 6 + (i % 3), -16, 0.972, colors[i % 6]);
  const a = duo(track, 0, 0.21, 0, 0.968, 2.841);
  const sprays = [];
  a.both.forEach((v, i) => {
    const b = v.root.node(0, -0.112, 0);
    let c = i ? 0xff6235 : 0x18c8d5;
    b.box(0, 0, 0, 1.143, 0.186, 3.021, c)
      .box(0, 0.137, 1.655, 1.141, 0.183, 0.522, c, -0.647)
      .box(0, 0.218, 1.831, 0.962, 0.175, 0.224, 0xffdb3c, -0.61)
      .box(0, 0.057, -1.621, 1.099, 0.16, 0.416, 0xffc232, 0.22);
    for (let k = 0; k < 2; k++) b.box(0, 0.104, 0.818 + k * 0.308, 1.139, 0.04, 0.17, 0xffdf54);
    const scarf = v.body.node(0.342, i ? 0.533 : 1.564, -0.568);
    sprays.push(scarf);
    for (let j = 0; j < 5; j++)
      scarf.box(0, 0.051 * sin(j * 2), -j * 0.41, 0.418, 0.134, 0.443, i ? 0xea3831 : 0x05c4bc, cos(j * 2) * 0.238);
  });
  const snow = instance(track, 320, true);
  const f = range(320, (i) => {
    paint(snow, i, pick(snowy, r), 0.614);
    return [r(), r(-3.12, 3.12), r(0.4, 2.468), r(0.053, 0.185)];
  });
  confetti(w, 'snow', 1037, [63, 19, 31], [0, 5, -2]);
  w.tick((t, p) => {
    const x = mix(-21, 21, p),
      az = mix(-1.375, 1.618, smooth(0.032, 0.776, p)),
      u = clip((p - 0.644) / 0.416),
      hop = sin(u * PI);
    a.group.position.x = x;
    a.group.rotation.y = PI * 0.5;
    a.both.forEach((v, i) => {
      v.root.position.z = (i === 0 ? -1 : 1) * (1.352 - 0.43 * cos(t * 4 + i));
      v.root.position.y = 4.352 * hop + 0.093 * sin(t * 5.51 + i);
      v.root.rotation.set(
        -0.24 * hop,
        -0.212 + 0.214 * sin(t * 5.25 + i * 0.891) + i * 0.14 + 0.21 * sin(u * TAU),
        -0.26 * sin(t * 5.37 + i * 0.822) - hop * 0.233
      );
      v.lean = 0.208;
      v.happy = p > 0.338;
      v.air = hop + 0.27;
      v.wave = hop;
      v.squash = 0.731 * sin(PI * clip((p - 0.537) / 0.154));
      sprays[i].rotation.x = 0.266 + 0.139 * sin(t * 12 + i);
    });
    f.forEach(([phase, z, h, s], i) => {
      const l = mod(phase + t * 1.97, 1);
      xform(snow, i, x - 0.7 - l * 4, h * sin(l * PI), z, s * (1 - l), s, s, l, phase, t);
    });
    snow.instanceMatrix.needsUpdate = true;
    const dist = 12.872 + 2.781 * cos(p * TAU) - 2.485 * hop;
    let cx = x + sin(az) * dist;
    w.lightCenter.set(x, -0.115 * x, 0);
    w.cam(
      cx,
      -0.115 * cx + 3.091 + 4.74 * (1 - p) ** 3 + 3.556 * hop,
      cos(az) * dist + 1.651,
      x + 1.195,
      -0.115 * x + 1.728 + 4.11 * hop,
      0,
      37.7,
      0.095 * sin(p * PI * 3) - 0.053
    );
    w.fx.streak = 0.42 + 0.324 * sin(p * PI * 3) + 0.52 * hop;
    w.fx.flash = 0.734 * (1 - out(p / 0.245)) + 0.374 * smooth(0.951, 1, p);
  });
}
export function calendar(w) {
  const r = w.rand;
  w.haze = [20, 60];
  w.span = 20;
  const dial = w.node(),
    forest = w.node(0, 2, -1.292);
  distant(w, 'snow', -32);
  clouds(w);
  const tones = [0xe3f5fb, 0xff9db9, 0x86d839, 0xff9537];
  const sets = [snowy, peaches, green, fall];
  meadow(w, 92, 93, -0.281, 0, 0xa0d756);
  for (let i = 0; i < 4; i++) {
    const pal = sets[i];
    for (let j = 0; j < 9; j++) {
      let a = (j * PI) / 18 + (i * PI) / 2,
        sec = dial.node().rot(0, a - PI * 0.25);
      sec.box(0, -0.097, 17, 6.177, 0.121, 34.01, tones[i]);
      sec.box(0, 0.834, 2.131, 0.833, 1.735, 4.261, tones[i]);
      for (let k = 0; k < 6; k++) {
        const x = r(-0.7, 0.7),
          z = r(9.93, 30);
        if (i === 0) fir(sec, x, -0.018, z, r(0.61, 2.07), true);
        else tree(sec, x, -0.029, z, r(0.489, 1.117), pal, 0.091);
      }
      for (let k = 0; k < 4; k++) {
        const f = sec.node().rot(0, 0.044 * k);
        mini(f, 0, 0.029, 8.722, 0.694, 0xe87745);
        f.box(0, 0.098, 7.997, 0.287, 0.212, 0.572, k % 2 ? ivory : tones[i]);
        if (k === 0) lamp(f, 0, 0.028, 8.076, 0.608);
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    let g = forest.node().rot(0, (-i * PI) / 2);
    tree(g, 0, 0, 0, 1.527, sets[i], 1.026);
    g.children.forEach((c) => (c.visible = false));
    g.season = i;
  }
  const ring = w.node(0, 0, 0);
  const dialAt = lettering(7, 5, 0);
  Array.from('你只是太久没被稳稳接住了').forEach((c, i) => {
    const pane = ring.node().rot(0, (TAU * i) / 12),
      p = pane.node(0, 1.007, 5.301).rot(-1.009);
    const col = [0x25519f, 0xab4484, 0x216e43, 0x2a65a9, 0x69368a, 0xf65e3d][i % 6];
    p.box(0, 0, 0, 2.812, 3.178, 0.419, ivory).box(0, 0, 0.212, 2.664, 3.031, 0.12, col);
    glyph(p, c, 0, 0, 0.281, 2.219, {
      stroke: false,
      lit: 0.703,
      face: 0xfff9dd,
      bottom: i % 4 === 0 ? 0xffca33 : 0xfff9dd,
    });
    for (let k = 0; k < 9; k++)
      p.box((k - 4) * 0.289, -1.489, 0.328, 0.109, 0.092, 0.111, 0xffc441, 0, 0, 0, 1.215);
  });
  const a = duo(w, 0, 1.984, 1.397, 1.067, 2.603, true);
  a.set({ happy: true });
  for (let j = 0; j < 42; j++) {
    const t = (TAU * j) / 42;
    w.box(3.807 * sin(t), 1.818, 3.807 * cos(t), 0.591, 0.211, 0.274, j % 2 ? 0xfc5555 : ivory, 0, t);
  }
  for (let j = -14; j <= 14; j++) {
    const l = Math.sqrt(3.832 ** 2 - (j * 0.262) ** 2);
    w.box(j * 0.262, 1.794, 0, 0.267, 0.342, 2 * l, 0xfbeec5);
  }
  const particles = sets.map((pal, i) => {
    let g = w.node();
    confetti(g, i === 0 ? 'snow' : 'petals', 341, [25, 13, 21], [0, 5, 0], pal);
    return g;
  });
  w.tick((t, p) => {
    const idx = min(floor(4 * p), 3),
      angle = (3 * PI) / 2 + PI / 4 + (TAU * 9) / 36 - TAU * (p + 0.02);
    dial.rotation.y = angle - PI / 2;
    // Bring each panel to the camera meridian as that syllable is sung.
    const az = 0.432 * cos(PI * (p + 0.152));
    const k = Math.max(0, dialAt.findLastIndex((at) => at <= t));
    const fraction = clip((t - dialAt[k]) / ((dialAt[k + 1] ?? 3.18) - dialAt[k]));
    ring.rotation.y = az - TAU * (k + fraction) / 12;
    forest.children.forEach((n, j) => {
      n.visible = j === idx;
    });
    particles.forEach((n, j) => {
      n.visible = j === idx;
    });
    w.theme(idx === 0 ? 'snow' : 'day', idx === 3 ? 'rose' : 'day', 0.297);
    const fly = sin(PI * clip((p - 0.832) / 0.192));
    a.both.forEach((v, i) => {
      let y = 3.788 * (1 - out(t / 0.538)) + 0.147 * abs(sin(t * 7 + i));
      v.root.position.y = y + 2.38 * fly;
      v.air = clip(y + fly);
      v.step = 0.46;
      v.wave = 0.5 + 0.5 * sin(4.81 * t + i + 0.81);
      v.root.rotation.y = (i === 0 ? -0.3 : 0.3) + sin(t * 3.6) * 0.26;
    });
    w.cam(
      sin(az) * 18.25,
      12.824 - 3.626 * p + 3.848 * (1 - out(t / 0.63)),
      cos(az) * 18.25,
      0,
      2.468 + 0.649 * fly,
      0,
      35.8,
      0.035 * sin(t * 3)
    );
    w.fx.streak = 0.72 * (1 - out(t / 0.63)) + 0.82 * smooth(0.91, 1, p);
  });
}
export function shelter(w) {
  w.theme('rain');
  w.haze = [9, 52];
  w.sea(-0.128, 0x46759a);
  w.shadow = 0.293;
  distant(w, 'rain', -31);
  clouds(w);
  for (let i = -4; i <= 4; i++)
    house(w, i * 5.6, -0.113, -14.976, 1.163, [0xb88766, 0x968392, 0xb66957][(i + 4) % 3], 2, true);
  const s = w.node();
  s.box(0, 0.041, 0, 11.069, 0.358, 4.208, 0x686b79);
  for (let i = -10; i <= 10; i++) s.box(i * 0.524, 0.227, 0.011, 0.508, 0.038, 4.018, 0xa09693);
  for (let x of [-4.263, 4.263]) {
    s.box(x, 2.148, 0, 0.304, 4.275, 0.368, wood).box(x, 2.25, -1.251, 0.287, 4.519, 0.338, bark);
    for (let i = 0; i < 10; i++) s.box(x, 0.413 + 0.417 * i, 0, 0.312, 0.077, 0.384, ivory);
    s.box(x, 3.441, 0.674, 0.369, 0.655, 0.348, 0xffdf7a, 0, 0, 0, 1.17);
    for (let j = 0; j < 9; j++) bush(s, x * 1.587, 0.134, j * 0.75 - 4, 0.862, j % 2 ? lavender : green);
  }
  s.box(0, 4.238, 0, 10.26, 0.277, 3.937, 0x2c4665);
  for (let i = -16; i <= 16; i++) s.box(i * 0.318, 4.398, 0, 0.292, 0.187, 4.11, 0x3f6288);
  s.box(0, 4.139, 1.911, 9.96, 0.065, 0.081, 0xffec98, 0, 0, 0, 1.25);
  s.box(0, 1.064, -0.731, 5.073, 0.257, 1.008, wood).box(0, 1.66, -1.108, 5.104, 0.942, 0.15, plank);
  for (let x of [-1.927, 1.927]) s.box(x, 0.617, -0.72, 0.231, 0.847, 0.691, bark);
  s.box(-5.116, 1.707, 0.549, 0.115, 3.47, 0.117, 0xd2dbe6);
  label(s, '雨停', -5.139, 2.894, 0.636, 1.38, 0.753, '#eaf4ff', '#234485', { border: '#4b75a5' });
  label(s, '06:30', -5.139, 2.104, 0.627, 1.18, 0.51, '#223769', '#eff9ff');
  const a = duo(w, 0, 0.276, 0.676, 0.864, 3.281, true);
  a.g.nod = 0.316;
  const umbrella = a.b.root.node(-0.651, 0.679, 0.318);
  umbrella.box(0, 1.472, 0, 0.067, 2.913, 0.071, 0xd6b694);
  for (let i = 0; i < 6; i++) {
    let size = 3.872 - i * 0.581;
    umbrella.box(0, 2.817 + i * 0.157, 0, size, 0.17, size * 0.583, i % 2 ? 0xe93835 : 0xff593e);
    umbrella.box(0, 2.817 + i * 0.157, 0, size * 0.72, 0.169, size * 0.761, i % 2 ? 0xf65d37 : 0xff8264);
  }
  words(w, '你不用硬撑', 0, 5.896, 0.225, 1.581, { start: lettering(8, 6), bottom: 0xf3ecfd, motion: 'jump' });
  confetti(w, 'rain', 1528, [22, 14, 18], [0, 6, -1.63]);
  w.tick((t, p) => {
    const lean = smooth(0.346, 1.357, t);
    a.b.root.position.x = -1.681 + 0.725 * lean;
    a.b.root.rotation.y = 0.539 * lean;
    umbrella.rot(0, 0, -0.482 * lean).at(1.039, 0.814, 0.032);
    a.g.nod = 0.267 - 0.31 * lean;
    a.g.happy = p > 0.675;
    a.b.happy = p > 0.45;
    a.b.reach = lean * 0.615;
    w.cam(-3 * (1 - out(t / 0.458)) + 1.029 * p, 3.951 - p, 17.37 - 3.743 * p, 0, 3.262, 0, 34.4);
    w.fx.streak = 1 - out(t / 0.371) + smooth(0.874, 1, p);
  });
}
export function gantry(w) {
  w.sea(-5.81);
  w.haze = [25, 90];
  distant(w, 'day', -37);
  clouds(w);
  isle(w, 0, 0, 0, 10.526, 4.754, grass, 4.3, 32);
  falls(w, -4.11, -0.048, 4.141, 1.584, 6);
  for (let i of [-1, 1]) {
    tree(w, i * 8.48, 0, -2.017, 1.263, peaches, 0.47);
    flowers(w, 4.979 * i, 0.005, 2.81, 6.319, 1.943, 133);
    windmill(w, 13.451 * i, -0.297, -9, 1.588);
    balloon(w, 9.636 * i, 5.55, -14, 0.92);
    house(w, 5.842 * i, 0, -3.124, 0.783, i === 1 ? 0x1697bc : 0xc76751, 2);
    w.box(i * 7.888, 3.894, -0.379, 0.256, 7.794, 0.311, wood);
  }
  words(w, '不用向我解释', 0, 4.981, 0.03, 1.976, {
    sign: true,
    start: lettering(9, 7),
    motion: 'flip',
    custom: (i) => ({ panel: i % 2 ? 0x633333 : 0x583a31, trim: 0xffca38 }),
  });
  ribbon(
    w,
    range(38, (i) => [(i / 37 - 0.5) * 16.694, 7.986 - 0.574 * sin((PI * i) / 37), -0.426]),
    0xea4122,
    0.177
  );
  for (let k = -5; k <= 5; k += 2) w.box(1.29 * k, 6.867, -0.329, 0.113, 1.627, 0.128, bark);
  const a = duo(w, 0, 0.068, 1.35, 0.824, 2.88);
  const parcels = range(5, (i) => {
    const g = w.node();
    g.box(0, 0, 0, 0.387, 0.367, 0.391, colors[i]).box(0, 0, 0, 0.076, 0.392, 0.412, ivory);
    return g;
  });
  confetti(w, 'party', 183);
  w.tick((t, p) => {
    const x = -6.21 + 12.611 * p;
    a.group.position.x = x;
    a.set({ step: 1, happy: true });
    a.both.forEach((v) => {
      v.root.rotation.y = 1.089;
      v.root.position.y = abs(sin(t * 5.4)) * 0.442;
    });
    parcels.forEach((v, i) => {
      v.at(x - 2 - i * 0.82, 1.317 + 0.93 * sin(t * 6.28 - i * 0.773), 2).rot(0, t, t * 3 + i);
    });
    w.cam(x * 0.77, 4.213 + 1.045 * sin(PI * p), 15.37 - 1.45 * p, x * 0.189, 2.816, 0, 34, 0.046 * cos(p * TAU));
    w.fx.streak = 1 - out(p / 0.148) + smooth(0.91, 1, p);
  });
}
export function skySteps(w) {
  const r = w.rand;
  w.theme('rose');
  w.haze = [19, 67];
  w.sea(-11.151, 0xdf9bb8);
  w.fx.bloom = 0.36;
  clouds(w, 35, -29, 1.17);
  const n = w.node();
  for (let i = 0; i < 36; i++) {
    let x = r(-27, 28),
      y = r(-8, 4.432),
      z = r(-35, -8);
    isle(n, x, y, z, r(0.821, 3.278), r(0.841, 2.91), grass, r(1, 4), 7);
    if (i % 2) tree(n, x, y, z, 0.588, i % 3 === 0 ? green : peaches, 0.065);
    else house(n, x, y, z, 0.482, colors[i % 6], 2, true);
  }
  for (let i = -4; i <= 4; i++) balloon(n, i * 7.626, r(5, 13), -22, 0.964, colors[(i + 6) % 6]);
  const txt = Array.from('这次我懂了我真的懂了');
  const footfalls = [...lettering(10, 8, 0), ...lettering(10, 9, 0)];
  const pieces = instance(w, 4000, true),
    rim = instance(w, 4000, true),
    dots = [];
  txt.forEach((ch, j) => {
    const x = (j - 4.5) * 3.89,
      y = 0.628 * sin(j * 1.464);
    isle(w, x, y, 0, 1.87, 1.376, grass, 1.72, 12);
    flowers(w, x, y + 0.01, -0.85, 2.015, 0.514, 32, 0.532);
    let a = mask(ch, 20),
      size = 0.156;
    for (let i = 0; i < 20; i++)
      for (let k = 0; k < 20; k++) {
        if (!a[k][i]) continue;
        let xx = x + (i - 9.5) * size,
          yy = 4.666 + y * 0.441 + (9.5 - k) * size;
        paint(pieces, dots.length, j % 2 ? 0xffd455 : 0xfff5d1, 0.618);
        paint(rim, dots.length, 0x64374c, 0.319);
        dots.push([xx, yy, j, r(-4.25, 4.25), r(0.66, 6.631), r(-3, 2.893), r(-0.088, 0.094)]);
      }
  });
  pieces.count = rim.count = dots.length;
  const a = duo(w, -10, 0, 0.551, 0.778, 2.519);
  confetti(w, 'light', 448, [37, 13, 21]);
  confetti(w, 'petals', 125, [37, 12, 17]);
  w.tick((t, p) => {
    // Keep a fluid camera path over fast syllables, with the letters themselves on the vocal clock.
    const k = clip((t - 0.144) / 2.563) * (txt.length - 1);
    dots.forEach(([x, y, j, u, v, z, delay], i) => {
      const age = t - footfalls[j];
      let f = 1 - out((age + 0.492 + delay) / 0.376) + smooth(0.659, 1.012, age);
      let size = max(0.001, 1 - f * f);
      xform(
        pieces,
        i,
        x + u * f,
        y + v * f,
        -1.677 + z * f,
        0.157 * size,
        0.158 * size,
        0.261 * size,
        f * 3.19,
        f * 2.86,
        f * 5.194
      );
      xform(
        rim,
        i,
        x + u * f - 0.03,
        y + v * f - 0.033,
        -2.049 + z * f,
        0.312 * size,
        0.312 * size,
        0.46 * size,
        0,
        f,
        0
      );
    });
    pieces.instanceMatrix.needsUpdate = true;
    rim.instanceMatrix.needsUpdate = true;
    const x = (k - 4.5) * 3.89;
    a.group.at(x, 0, 1.588);
    a.both.forEach((v, i) => {
      const phase = k + i * 0.146,
        l = phase - floor(phase),
        y = 0.628 * mix(sin(floor(phase) * 1.464), sin((floor(phase) + 1) * 1.464), l),
        bounce = sin(PI * l);
      v.root.position.y = y + 1.466 * bounce;
      v.root.rotation.y = 0.615 + 0.476 * cos(phase * 2);
      v.step = 1;
      v.air = bounce;
      v.happy = true;
    });
    w.cam(
      x - 3.461 + 6.178 * p,
      3.416 + 1.265 * cos(PI * p),
      16.656 + 2.47 * sin(PI * p),
      x,
      3.176,
      0,
      37,
      0.051 * sin(PI * k)
    );
    w.lightCenter.x = x;
    w.fx.streak = 0.24 + 0.697 * smooth(0.89, 1, p);
    w.fx.flash = 0.39 * smooth(0.93, 1, p);
  });
}
