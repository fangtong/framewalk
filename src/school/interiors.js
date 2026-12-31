import { PI, sin, cos, mod, range, rng, tint } from '../world.js';
import { words, label } from '../type.js';
import { s, key, bell, lerp, worldAt, motes, groupBatch } from '../sky/motion.js';
import { clock, bird, flower, sun } from '../sky/props.js';
import { skyline, tree, clouds } from '../sky/campus.js';
import { bag, student } from '../sky/players.js';
import { adult } from './adult.js';
import { deskLamp, files, laptop } from './office.js';
import { paperPlane, pencil, pencilInk, sidePocket } from './tokens.js';
import { exercise } from './paper.js';

const cream = 0xffedcc,
  blue = 0x3b7084,
  wood = 0x96503b,
  trim = 0xc77c47;
export function chair(n, x, y, z, old = false) {
  const stool = n.node(x, 0, z),
    c = old ? 0x29334c : 0xb26638;
  stool.name = 'seat';
  stool
    .box(0, y, 0, 1.472, 0.158, 1.446, c)
    .box(0, y + 0.979, -0.629, 1.381, 0.609, 0.135, c)
    .box(0, y + 1.242, -0.611, 1.511, 0.161, 0.18, old ? 0x343f58 : 0xd9985a);
  for (const d of [-1, 1]) {
    for (const k of [-1, 1]) stool.box(0.584 * d, y / 2, 0.593 * k, 0.085, y, 0.091, 0x495356);
    stool.box(0.586 * d, y + 0.679, -0.651, 0.094, 1.391, 0.108, 0x494e57);
  }
  return stool;
}
export function table(n, x, height, z, width, depth, old = false) {
  const top = n.node(x, height, z);
  top.name = 'desk';
  top
    .box(0, -0.093, 0, width, 0.165, depth, old ? 0x705054 : 0xd79451)
    .box(0, -0.178, 0, width - 0.047, 0.034, depth - 0.017, old ? 0x392e42 : 0x7e4a34)
    .box(0, -0.343, depth * 0.431, width - 0.192, 0.367, 0.099, old ? 0x4c3d50 : 0x975338);
  for (const d of [-1, 1])
    for (const k of [-1, 1]) {
      top.box(
        (width / 2 - 0.173) * d,
        -height * 0.548,
        (depth / 2 - 0.118) * k,
        0.107,
        height * 0.902,
        0.117,
        0x414552
      );
    }
  return top;
}
export function room(w, night, timeAt = [-2.096, 3.923]) {
  const r = rng(247);
  w.haze = [7.8, 43];
  w.span = 9.713;
  w.fx.vignette = night ? 0.526 : 0.361;
  w.fx.bloom = night ? 0.237 : 0.146;
  w.dream = night ? 0.37 : 0.18;
  w.shadow = 0.619;
  w.palette = night
    ? [0x0c1637, 0x634968, 0x333250, 0x87bcea, 0x6d7293, 0.124, 0.877, 0.54]
    : [0x3f9bdf, 0xffedd5, 0xffedcc, 0xffdd99, 0xb1bacb, 0.374, 0, 0];
  w.sun.set(night ? -0.528 : 0.942, 0.746, night ? 0.25 : 0.467).normalize();
  w.footlights.set(0, 1.813, 0);
  const upper = night ? 0x434867 : 0xf2d4a3,
    lower = night ? 0x302b48 : 0x36948d;
  const rear = w.node(0, 0, -3.979);
  rear
    .box(-4.354, 3.203, 0, 10.68, 6.47, 0.356, upper)
    .box(8.529, 3.203, 0, 4.566, 6.47, 0.356, upper)
    .box(3.574, 0.568, 0, 5.361, 1.128, 0.356, upper)
    .box(3.581, 5.733, 0, 5.319, 1.431, 0.355, upper)
    .box(0, 0.544, 0.157, 19.41, 1.111, 0.124, lower)
    .box(0, 1.169, 0.188, 19.497, 0.148, 0.131, night ? 0x826151 : 0xe6a85c)
    .box(0, 0.106, 0.229, 19.516, 0.201, 0.113, night ? 0x32273b : 0x7e422f);
  const sash = night ? 0x36445c : cream;
  for (let i = 0; i < 4; i++) {
    const x = 1.009 + 1.718 * i;
    rear
      .box(x, 3.09, 0.164, 0.123, 3.953, 0.246, sash)
      .box(x - 0.054, 3.081, 0.29, 0.057, 3.957, 0.031, night ? 0x567496 : 0xfbd299, 0, 0, 0, 0.166);
  }
  for (const y of [1.255, 3.928, 5.011]) {
    rear.box(3.631, y, 0.228, 5.424, 0.134, 0.327, sash);
  }
  rear.box(3.632, 1.237, 0.314, 5.597, 0.163, 0.767, night ? 0x615164 : 0xcca672);
  for (let i = 0; i < 6; i++)
    rear.box(
      5.536 + i * 0.162,
      3.14,
      0.462,
      0.168,
      4.234 + 0.108 * cos(i),
      0.233,
      tint(night ? 0x373956 : 0x4bbaa8, 0.928 + 0.102 * cos(i * 3.12))
    );
  for (const d of [-1, 1]) {
    w.box(d * 7.863, 3.012, 0, 0.377, 6.024, 8.159, upper).box(d * 7.713, 0.571, 0, 0.231, 1.184, 8.171, lower);
  }
  for (let i = -6; i < 7; i++)
    for (let j = -4; j < 8; j++)
      w.box(i * 1.331, -0.109, j * 1.259, 1.322, 0.212, 1.251, tint(night ? 0x4b3846 : 0xb88763, r(0.872, 1.081)));
  const city = skyline(w, night, night ? -6 : -11, 25);
  if (!night) tree(w, 8.337, -2.1, -9.991, 1.427, 17);
  const cloud = clouds(w, 7);
  const dust = motes(w, { total: night ? 35 : 63, w: 6, d: 4, h: 5, warm: !night, seed: 419 });
  const time = clock(rear, ...timeAt, 0.29, 0.651);
  const rain = night
    ? groupBatch(w, 407, (i) => ({
        x: r(0.973, 6.028),
        y: r(0, 5.2),
        z: r(-5.535, -4.292),
        color: 0x8bc1ff,
        glow: r(0.29, 0.677),
        f: r(0.756, 1.311),
      }))
    : null;
  return (t, now) => {
    dust(now, 0.186);
    cloud(now);
    time.hand.rotation.z = -0.441 - t * 0.156;
    time.short.rotation.z = -1.501;
    if (night) {
      time.hand.rotation.z = -0.18 * t - 16.122 * s(t, 94.88, 96.738);
      time.short.rotation.z = 0.967 - 1.39 * s(t, 94.88, 96.738);
      rain.render((q) => [q.x, mod(q.y - 6.14 * q.f * now, 5.411), q.z, 0.011, 0.23 * q.f, 0.011, 0, 0, 0.116]);
    }
  };
}
export function desk(o) {
  const { w, id } = o,
    background = room(w, false);
  const board = w.node(-3.149, 2.326, -3.671);
  board
    .box(0, 0, 0, 6.163, 2.326, 0.218, wood)
    .box(0, 0, 0.14, 5.994, 2.157, 0.094, 0x235551)
    .box(0, -1.11, 0.143, 6.187, 0.118, 0.362, trim);
  const chalk = { ...pencilInk, face: 0xffecc1, bottom: 0xfff4dc, lit: 0.431 };
  words(board, '今天的作业', 0.38, 0.68, 0.203, 0.302, chalk);
  for (let i = 0; i < 3; i++) {
    board
      .box(0.39, 0.282 - i * 0.384, 0.214, 2.891 - i * 0.374, 0.022, 0.016, 0x80b9ac)
      .box(-1.483, 0.295 - i * 0.384, 0.22, 0.182, 0.177, 0.029, 0xe1cf92);
    for (let k = 0; k < 4; k++)
      board.box(-0.857 + k * 0.438, 0.412 - 0.384 * i, 0.212, 0.19, 0.057, 0.018, 0xb7cdbc);
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const x = d * 4.574,
        z = -1.057 + i * 3.117;
      table(w, x, 1.17, z + 0.791, 2.627, 1.487);
      chair(w, x, 0.742, z - 0.492);
      exercise(w)
        .at(x - 0.234, 1.278, z + 0.671)
        .rot(0, 0.214 * d)
        .size(0.347);
    }
  }
  const light = sun(w, 5.379, 4.539, -8.471, 0.472);
  const g = student(o);
  const stool = w.node(-0.1, 0, -0.691);
  stool.name = 'seat';
  stool.box(0, 0.48, 0, 0.887, 0.117, 0.84, 0xb26638);
  for (const d of [-1, 1])
    for (const side of [-1, 1]) stool.box(d * 0.379, 0.219, 0.343 * side, 0.081, 0.434, 0.078, 0x495356);
  table(w, 0, 1.166, 1.148, 3.445, 1.551);
  exercise(w).at(-0.171, 1.232, 1.132).rot(0, 0.056).size(0.475);
  // The thighs rest horizontally, with just enough clearance for the boots to swing.
  for (const [i, n] of g.feet.entries()) {
    const d = i ? 1 : -1;
    const thigh = w.node(-0.113 + d * 0.2, 0.658, -0.331);
    thigh.name = 'foot' + i;
    thigh.box(0, 0, 0, 0.242, 0.203, 0.653, 0x273359);
    w.add(n);
    n.size(0.739).at(-0.113 + d * 0.2, 0.65, -0.043);
  }
  const pen = pencil(w);
  const bush = w.node(1.419, 1.194, 0.92);
  bush.box(0, 0.15, 0, 0.397, 0.34, 0.371, 0xaf5132).box(0, 0.316, 0, 0.454, 0.096, 0.422, 0xe68b4c);
  bush.name = 'sunflower';
  const plant = flower(bush, 0, 0.331, 0, 0.447);
  const birds = range(3, (i) => bird(w, 1.658 + i * 0.734, 1.332, -3.426, 0.842));
  return (t, now) => {
    const { j } = o;
    background(t, now);
    const tired = s(t, 66.967, 68.632),
      look = s(t, 68.814, 69.534),
      nap = s(t, 71.426, 72.677);
    const tap = sin(t * 15.64) * (1 - tired);
    light.play(t);
    plant.play(t, 1 - 0.901 * tired, 0.064, 0, t < 67.741);
    const lean = 0.128 + 0.084 * tired + 0.198 * nap;
    const prop = s(t, 70.9, 71.93);
    g.at(-0.113, 0.146 + 0.095 * nap, -0.552, {
      scale: 0.89,
      bag: false,
      lean,
      turn: -0.16 + 0.398 * look - 0.24 * nap,
      nod: 0.062 + 0.103 * tired - 0.165 * look + 0.064 * nap,
      tilt: -0.044 - 0.062 * tired - 0.055 * nap,
      sad: t < 69.296,
      shut: t > 72.368,
      blink: false,
    });
    g.hair[1].rotation.z += 0.267;
    g.feet.forEach((n, k) => n.rot(-0.172 + 0.12 * (1 - nap) * sin(t * 3.221 + PI * k), 0, 0));
    // Land the low side lock on the page. Solve in world space so breathing
    // can't push the cheek through the book, even during backwards scrubbing.
    g.head.position.y = 1.83;
    g.head.position.z = -0.199 * nap;
    const corner = worldAt(g.head, 0.823, -0.254, 0.744);
    g.head.position.y += (nap * (1.295 - corner[1])) / g.body.matrixWorld.elements[5];
    const fall = s(t, 67.237, 68.16);
    const release = s(t, 67.33, 67.904);
    const tip = [
      -0.43 + 0.098 * tap - 0.027 * fall,
      1.246 + 0.028 * fall + 0.011 * Math.abs(tap),
      1.073 + 0.287 * fall,
    ];
    pen
      .at(...tip)
      .rot(0.314 * (1 - fall), 0, 0.473 + 1.0978 * fall)
      .size(0.659);
    const hold = worldAt(pen, -0.104, 0.421, -0.005);
    const rest = [-1.032, 1.302, 0.748 + 0.16 * nap];
    g.touch(0, lerp(hold, rest, release), 0.72 - 0.52 * release, -0.105, 0.24 * (1 - release), 0.07, {
      elbow: [-1.081, 1.369, 0.319],
    });
    g.touch(
      1,
      [1.011 - 0.863 * prop, 1.321 + 0.115 * prop, 0.79 + 0.383 * prop],
      0.19,
      -lean - 0.021,
      0.043,
      -1.316 * prop,
      { elbow: [1.065, 1.324, 0.024 + 0.303 * prop] }
    );
    birds.forEach((b, i) => {
      const hop = bell(t, [70.354, 70.693, 71.034][i], 0.104);
      b.at(1.694 + i * 0.734, 1.342 + hop * 0.318, -3.422);
      b.play(t, hop, hop, 0.091 * sin(t * 4 + i));
    });
    if (id === 'rig')
      o.cam([1.031, 2.221, 4.687, 0.047, 2.051, 0.178, 36], [0.402, 2.003, 4.191, 0.008, 1.846, 0.312, 35]);
    else if (!j)
      o.cam(
        [-0.417, 2.31, 6.813, -1.247, 2.25, -0.039, 35],
        [1.824, 2.516, 6.438, -0.711, 2.251, -0.212, 36],
        s(t, 64.024, 65.763)
      );
    else if (j === 1)
      o.cam([0.758, 1.962, 4.783, 0.612, 1.693, 0.715, 36], [1.738, 1.641, 3.45, 1.028, 1.912, 0.937, 34]);
    else o.cam([1.726, 1.694, 0.55, 2.381, 1.822, -3.401, 33], [2.78, 2.027, 0.079, 2.419, 1.762, -3.549, 32]);
  };
}
function digital(n, x, y, z, text) {
  const b = n.node(x, y, z);
  b.box(0, 0, 0, 1.198, 0.523, 0.474, 0x1c2643).box(0, 0, 0.243, 1.121, 0.431, 0.03, 0x15203e);
  label(b, text, 0, 0, 0.278, 1.01, 0.356, null, '#ff926f', { family: 'Menlo,monospace', weight: 700 });
  b.box(-0.319, 0.281, -0.043, 0.406, 0.062, 0.261, 0x787485);
}
// Keep the same full, articulated figure when the lens pulls out or a
// visitor walks around the bed. The pillow, wrist and quilt meet at the cheek.
export function bed(o) {
  const { w } = o;
  w.dream = 0.063;
  w.palette = [0x131942, 0x35405c, 0x576181, 0x9bc1fc, 0x7978a5, 0.084, 0.845, 0.73];
  w.fx.bloom = 0.252;
  w.fx.vignette = 0.472;
  w.span = 8.963;
  w.sun.set(0.746, 0.437, 0.453).normalize();
  const a = adult(o, { sleepwear: true });
  w.box(0, 1.566, -1.494, 14, 4.586, 0.326, 0x363952);
  const bed = w.node();
  bed.name = 'bed';
  for (let i = -6; i <= 9; i++) {
    bed.box(0.384 * i + 0.13, 1.028, -1.262, 0.373, 1.986, 0.109, 0x543443);
  }
  bed.box(0.679, 2.043, -1.259, 6.247, 0.117, 0.211, 0x966056);
  for (let i = 0; i < 3; i++) {
    const x = -1.623 + i * 0.471;
    bed
      .box(x, 2.718, -1.284, 0.317, 0.467, 0.038, [0x956f85, 0x658c9d, 0xc58d85][i], 0, 0, 0.13 * cos(i * 3.5))
      .box(x, 2.961, -1.252, 0.13, 0.074, 0.033, 0xeac29b);
  }
  for (let j = 0; j < 3; j++) bed.box(1.31 + j * 0.963, 2.967, -1.308, 0.841, 1.704, 0.031, 0x5a6391, 0, 0, -0.267);
  bed
    .box(1.236, 0.394, 0, 5.619, 0.769, 2.49, 0x533a44)
    .box(1.236, 0.749, 0, 5.616, 0.299, 2.48, 0xabbadb)
    .box(1.237, 0.663, 1.243, 5.62, 0.044, 0.044, 0xe7e0da)
    // The pillow is compressed beneath her temple. Only the two
    // unoccupied edges rise back to the height of the piping.
    .box(-0.522, 0.913, -0.023, 1.997, 0.042, 2.094, 0xf4dfd6)
    .box(-1.339, 1.019, -0.023, 0.356, 0.246, 2.094, 0xf4dfd6, 0, 0, -0.058)
    .box(-0.774, 1.027, 0.874, 1.466, 0.261, 0.336, 0xf4dfd6)
    .box(-0.774, 1.048, 1.043, 1.466, 0.096, 0.029, 0xdab8c1)
    .box(-2.226, 0.549, 0.054, 1.48, 1.098, 1.723, 0x674043)
    .box(-2.226, 1.111, 0.054, 1.571, 0.143, 1.854, 0x8a534a)
    .box(-2.246, 0.827, 0.93, 1.359, 0.327, 0.077, 0x935146)
    .box(-2.254, 0.854, 1.017, 0.235, 0.072, 0.092, 0xcea073);
  digital(w, -2.187, 1.449, 0.54, '03:17');
  // A hollow cover arches over both legs. The folded hem reveals a
  // continuous sleeve and two hands outside the fabric.
  const quilt = w.node();
  quilt.name = 'quilt';
  for (const [x, width, col] of [
    [1.439, 0.189, 0xb3cdda],
    [1.63, 0.191, 0x537ca5],
    [1.775, 0.095, 0xded8d3],
    [2.907, 2.168, 0x38668a],
  ]) {
    quilt
      .box(x, 2.273, 0, width, 0.143, 1.529, col)
      .box(x, 2.164, 0.772, width, 0.222, 0.324, col, -0.585)
      .box(x, 1.827, 0.943, width, 0.673, 0.131, col, 0.2)
      .box(x, 1.194, 1.071, width, 0.686, 0.14, col, -0.515)
      .box(x, 1.641, -0.822, width, 1.273, 0.157, col, -0.147);
  }
  for (let i = 0; i < 5; i++) {
    const x = 1.934 + i * 0.456;
    quilt
      .box(x, 2.334, 0, 0.079, 0.081, 1.493, 0x5080a3)
      .box(x, 1.754, 0.999, 0.079, 0.675, 0.075, 0x5682a2, 0.202);
  }
  quilt.box(3.99, 1.533, 0, 0.158, 1.493, 2.061, 0x376687);
  return (t, now) => {
    const breath = 0.019 * sin(now * 2.872);
    const wake = s(t, 73.003, 73.254);
    const take = s(t, 73.241, 74.412);
    // Rotate the whole rig onto the pillow. The neck stays connected to
    // the spine even at the head and tail of the matching cut from class.
    a.at(3.648, 1.709 + breath, 0.043, {
      tilt: -0.383 + 0.081 * take,
      nod: -0.076,
      turn: 0.074 * take,
      shut: 1 - wake,
      sad: 0.762,
      wet: 0.47 * wake,
      drop: 0.255 * take,
      gaze: -0.635 * take,
      blink: false,
      breath: 0.679,
    });
    a.root.rotation.z = PI / 2;
    a.touch(0, [0.094, 1.318 + 0.018 * take, 0.973], 0.43, 0.024, -1.523, -0.05, { elbow: [0.978, 1.172, 0.814] });
    a.touch(1, [0.669 - 0.047 * take, 1.869 + breath, 0.859], 0.573 + 0.124 * take, 0.178, -1.038, 0.291, {
      elbow: [1.143, 2.267 + breath, 0.946],
    });
    quilt.scale.y = 1.118;
    quilt.position.y = breath - 0.104;
    o.lamp([-1.687, 1.566, 0.969], 0.797, 0xff8666);
    w.iris = 0.852;
    w.muted = 0.121;
    o.cam([0.337, 2.53, 5.169, -0.494, 1.798, 0.351, 33.5], [-0.544, 2.351, 5.998, -0.348, 1.782, 0.121, 34]);
  };
}

// The homework desk and the late-night computer face the same window.
export function roomAtNight(o) {
  const { w, id } = o,
    background = room(w, true, [-4.614, 4.219]),
    a = adult(o);
  const deck = table(w, 0, 1.599, 1.316, 6.887, 2.158, true);
  const rolling = chair(w, -0.131, 0.681, -0.551, true);
  // A standing visitor is lower than the overhead lens. Tilt the hinge
  // towards the room so the screen doesn't hide her hands and shoulders.
  const type = laptop(deck, { opening: w.exploring ? 0.948 : 0.331, screenHeight: 0.814 });
  files(deck, -2.774, -0.011, -0.461, 5).rot(0, -0.066).size(0.788);
  files(deck, -1.616, -0.012, 0.483, 3).rot(0, 0.019).size(0.82);
  const box = deck.node(1.93, 0.025, -0.337, 0.934);
  box.name = 'carton';
  box
    .box(0, 0, 0, 1.514, 0.062, 1.246, 0xb2815a)
    .box(0, 0.546, 0.581, 1.502, 1.083, 0.085, 0xb08254)
    .box(0, 0.546, -0.59, 1.505, 1.083, 0.085, 0xaf7349)
    .box(0, 0.468, 0.63, 0.696, 0.31, 0.021, 0xefd2a4);
  label(box, '小学', 0, 0.46, 0.654, 0.527, 0.217, null, '#673638');
  const covers = [-1, 1].map((d) => {
    box.box(0.713 * d, 0.546, 0, 0.046, 1.083, 1.144, 0x97603c);
    return box.node(0.723 * d, 1.106, 0).box(-d * 0.358, 0, 0, 0.714, 0.04, 1.232, 0xc58b56);
  });
  const contents = box.node();
  const pack = bag(contents);
  sidePocket(pack, id === 'go');
  const book = exercise(contents);
  const wing = paperPlane(contents).write();
  const mug = deck.node(-2.056, -0.006, -0.603);
  mug.name = 'mug';
  mug
    .box(0, 0.273, 0, 0.366, 0.537, 0.366, 0xbac8d3)
    .box(0, 0.537, 0, 0.321, 0.015, 0.317, 0x47262d)
    .box(-0.223, 0.269, 0, 0.198, 0.259, 0.104, 0xbac8d3)
    .box(0, 0.336, 0.183, 0.371, 0.096, 0.047, 0x46869c);
  deskLamp(deck, -3.194, 0.002, 0.755).rot(0, 1.244).size(0.812);
  const led = w.node(-4.173, 1.533, -0.587);
  for (let i = 0; i < 3; i++) {
    led.box(0, 0.093 + i * 0.939, 0, 2.572, 0.114, 0.779, 0x724d45);
    for (let k = 0; k < 10; k++) {
      const c = [0x6a6788, 0xb46356, 0x58869c, 0xbf9276][(k + i) % 4];
      const h = 0.517 + 0.213 * cos(i + k * 7);
      led
        .box(0.201 * k - 0.982, 0.147 + i * 0.939 + h * 0.5, 0, 0.182, h, 0.574, c)
        .box(0.201 * k - 0.982, 0.145 + i * 0.939 + h * 0.74, 0.293, 0.098, 0.069, 0.025, 0xe9dfc3);
    }
  }
  const wall = w.node(-0.783, 2.517, -3.646);
  for (let i = 0; i < 3; i++)
    wall.box(i * 0.542, 0, 0, 0.457, 0.471, 0.036, [0xf0a868, 0x8fbac7, 0xe5d585][i], 0, 0, -0.173 * cos(3 * i));
  return (t, now) => {
    background(t, now);
    const uncover = s(t, 97.346, 97.955),
      lift = s(t, 97.678, 98.914);
    const up = s(t, 103.827, 105.377);
    const eye = s(t, 96.614, 97.612),
      tired = bell(t, 94.342, 0.67);
    const b = ((t - 93.448) * Math.PI) / 0.334,
      r = -cos(b),
      l = cos(b),
      pause = s(t, 96.726, 97.346);
    const typing = 1 - pause;
    rolling.position.z = -0.632 - 1.17 * s(t, 103.827, 104.936);
    a.at(-0.131, 0.018, -0.122 - 0.345 * up, {
      yaw: 0.282 * eye,
      seat: 1 - up,
      lean: 0.139 + 0.106 * tired + 0.033 * eye - 0.163 * up,
      turn: -0.18 + 0.346 * eye - 0.397 * up,
      nod: 0.119 + 0.101 * tired + 0.046 * eye - 0.329 * up,
      tilt: 0.036 + 0.071 * tired - 0.061 * eye,
      smile: 0.917 * bell(t, 94.794, 0.311),
      sad: 0.537 - 0.269 * tired + 0.193 * eye - 0.249 * bell(t, 94.795, 0.333),
      shut: bell(t, 94.809, 0.116) + bell(t, 98.809, 0.117),
      blink: false,
      wet: 0.752 * s(t, 103.251, 104.665),
      left: [0.492, 0.634, 0.574, 0.417],
      right: [-0.471, 0.441, 0.451, 0.516],
    });
    // Two fingers land in alternation. The same clock drives both the
    // pressed key and the hand, including the last accented tap.
    const strike = (d, q) => {
      const i = (d < 0 ? -3 : 3) + Math.round(0.93 * sin(t * 3.2 + d)),
        j = 1 + Math.round(0.8 * cos(3.32 * t + d)),
        pressure = Math.max(0, -q) ** 4 * typing;
      const p = [
        -0.206 + i * 0.115 + 0.034 * d,
        1.893 + 0.049 * (1 + q) - 0.017 * pressure,
        1.082 - 0.116 + j * 0.119 - 0.249,
      ];
      return { p, key: (i + 7) * 4 + j, pressure };
    };
    const right = strike(-1, r),
      left = strike(1, l);
    type(t, [right, left]);
    covers.forEach((n, i) => (n.rotation.z = (i ? -1 : 1) * 2.851 * uncover));
    contents.visible = true;
    const [bx, by, bz, ry] = key(t, [
      [97.981, 0, 0.629, -0.034, -0.028],
      [98.794, 0, 1.577, -0.058, -0.084],
      [99.207, -0.327, 1.662, -0.148, -0.157],
      [103.251, -0.123, 1.564, -0.098, -0.089],
      [104.334, -0.297, 1.747, -0.197, -0.156],
      [105.968, -1.252, 1.687, -0.056, -0.088],
    ]);
    pack
      .at(bx, by, bz)
      .rot(-0.026, ry, 0.039 * lift)
      .size(0.704);
    book.at(-0.02, 0.085, 0.009).rot(0, 0.047, 0).size(0.316);
    wing.visible = id !== 'go';
    wing.at(0.09, 0.203, 0.042).rot(0.035, 0.083, 0).size(0.352);
    const j0 = { elbow: [-1.027, 1.963, 0.286] },
      j1 = { elbow: [0.631, 1.996, 0.258] };
    const elbow = key(t, [
      [96.796, ...j1.elbow],
      [97.378, 1.281, 2.465, -0.062],
      [97.917, 1.288, 2.551, -0.164],
      [98.17, 1.514, 2.704, -0.118],
      [98.827, 1.584, 3.217, -0.144],
      [99.21, 1.536, 3.241, -0.182],
      [103.25, 1.558, 3.199, -0.148],
      [104.651, 1.563, 3.372, -0.275],
      [105.861, 1.368, 3.506, 0.493],
    ]);
    const lid = worldAt(covers[0], 0.384, 0.104, -0.824);
    const grip = worldAt(pack, 0, 0.755, -0.056);
    const hold = s(t, 97.793, 98.196);
    const target = lerp(lid, grip, hold);
    // Route the wrist over the rim of the box while switching grips.
    target[1] += 0.471 * 4 * hold * (1 - hold);
    target[2] -= 0.241 * 4 * hold * (1 - hold);
    const lp = lerp(left.p, target, pause);
    lp[1] += 0.267 * 4 * pause * (1 - pause);
    lp[2] -= 0.227 * 4 * pause * (1 - pause);
    lp[0] += 0.126 * 4 * pause * (1 - pause);
    const rp = lerp(right.p, [-0.438, 1.931, 0.721], pause);
    const support = s(t, 103.659, 105.939);
    const catchBag = worldAt(pack, -0.814, -0.097, -0.126);
    const rp2 = lerp(rp, catchBag, support);
    rp2[0] -= 0.274 * 4 * support * (1 - support);
    rp2[2] += 0.083 * 4 * support * (1 - support);
    rp2[1] += 0.244 * 4 * support * (1 - support);
    const near = a.pos(-1.029, 0.445, 0.998);
    a.touch(0, rp2, 0.045 + 0.41 * support, 0.15 - 0.423 * support, -0.036 + 0.545 * support, 0.077, {
      elbow: lerp(j0.elbow, near, support),
    });
    a.touch(1, lp, 0.038 + 0.615 * pause, 0.163 - 0.247 * pause, -0.025 - 0.237 * pause, -0.084, {
      elbow,
      axis: [1, 0.16, 0.31],
    });
    w.muted = 0.299 - 0.248 * up;
    w.iris = 1.013;
    o.lamp([-0.291, 2.39, 2.379], 1.446 + 0.223 * r * typing, 0x7ccfff);
    if (t >= 96.801) o.lamp([1.18, 2.879, 1.326], 0.476 + 0.291 * lift, 0xffac56);
    w.fx.flash = 0.433 * s(t, 106.51, 107.027);
    if (id === 'ember') {
      if (!o.j)
        o.cam([-1.493, 3.254, 0.647, -0.15, 1.948, 1.062, 35], [-1.293, 2.744, 0.821, -0.208, 1.864, 1.075, 36]);
      if (o.j === 1)
        o.cam([-2.483, 3.393, 2.929, -0.174, 2.885, 0.178, 39], [-2.153, 3.405, 3.097, -0.134, 2.894, 0.259, 39]);
      if (o.j === 2)
        o.cam([-3.928, 4.976, 5.267, -0.106, 2.396, 0.311, 36], [-4.789, 6.009, 8.326, 0.082, 2.269, 0.411, 38]);
    } else if (id === 'home') {
      o.cam([-2.478, 5.687, 4.951, 0.802, 2.601, 0.387, 34], [-0.449, 5.463, 4.788, 0.879, 2.691, 0.594, 37]);
    } else {
      o.cam([1.662, 4.958, 5.527, 0.718, 2.794, 0.823, 36], [1.17, 4.347, 5.873, 0.354, 3.413, 0.719, 38]);
    }
  };
}
