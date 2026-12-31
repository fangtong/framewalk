import { sin, cos, abs, tint, mod, rng } from './world.js';

const INK = 0x332037,
  CREAM = 0xfff7dc,
  HAIR = 0xd96632,
  HONEY = 0xffac48,
  COPPER = 0x9e391f,
  SKY = 0x1eaaa9,
  NAVY = 0x253057,
  BOOT = 0x49293d,
  PINK = 0xff8275,
  SKIN = 0xffdbb3;

// Both puppets face +Z. Their origin is midway between the feet.
export function face(n, z, y, delta, bot) {
  const open = n.node(0, y, z),
    smile = n.node(0, y, z),
    blink = n.node(0, y, z),
    a = bot ? 0.105 : 0.078;
  for (const s of [-1, 1]) {
    const x = s * delta;
    open
      .box(x, 0, 0, 2.45 * a, 3.32 * a, 0.055, INK)
      .box(x - s * 0.83 * a, 1.46 * a, 0.003, 1.82 * a, 0.67 * a, 0.055, INK)
      .box(x, -a * 0.68, 0.032, 1.9 * a, 1.24 * a, 0.017, bot ? 0x583347 : 0x95411f)
      .box(x - a * 0.54, 0.66 * a, 0.05, a * 0.9, a * 0.92, 0.02, CREAM, 0, 0, 0, 0.86)
      .box(x + a * 0.49, -0.78 * a, 0.044, 0.61 * a, 0.58 * a, 0.018, bot ? 0xffac73 : 0xffcd55, 0, 0, 0, 0.65);
    if (!bot) open.box(x + s * 1.43 * a, 1.52 * a, 0.002, 1.55 * a, 0.8 * a, 0.049, BOOT, 0, 0, s * 0.15);
    smile
      .box(x, a * 0.45, 0, a * 1.91, a, 0.045, INK)
      .box(x - a * 1.33, -a * 0.32, 0, a, a * 1.48, 0.045, INK)
      .box(x + a * 1.33, -a * 0.32, 0, a, a * 1.48, 0.045, INK);
    blink.box(x, 0, 0, a * 3.7, a * 0.83, 0.047, INK, 0, 0, -s * 0.11);
    n.box(x + s * a * 1.67, y - 1.55 * a, z - 0.018, a * 2.17, a * 1.06, 0.03, bot ? 0xffb59b : 0xff9687);
    n.box(
      x + s * a * 1.6,
      y - 1.56 * a,
      z + 0.001,
      a * 0.45,
      a * 0.68,
      0.017,
      bot ? 0xff8c72 : 0xff776b,
      0,
      0,
      -0.2
    );
  }
  const mouth = n.node(0, y - 2.12 * a, z);
  mouth.box(0, -0.12 * a, 0, a * 1.85, a * 0.67, 0.044, 0x853f43);
  for (let s of [-1, 1]) mouth.box(s * a * 1.15, 0.24 * a, 0.001, a * 0.58, a * 0.55, 0.043, 0x853f43);
  const laugh = n.node(0, y - 2.16 * a, z);
  laugh
    .box(0, -0.03, 0, a * 2.1, 1.47 * a, 0.035, 0x892f43)
    .box(0, -a * 0.81, 0.024, a * 1.32, 0.62 * a, 0.022, PINK);
  const worry = n.world.dream ? n.node(0, y, z) : null;
  if (worry)
    for (const d of [-1, 1]) {
      worry.box(d * delta, 2.22 * a, 0.062, a * 2.641, 0.518 * a, 0.028, INK, 0, 0, -d * 0.369);
      worry.box(d * (delta + 1.06 * a), -1.28 * a, 0.061, 0.75 * a, 0.716 * a, 0.026, 0x89f3ff, 0, 0, 0, 0.925);
    }
  return (t, happy, worried, asleep, downturned = false) => {
    const closing = asleep || mod(t + (bot ? 1.17 : 0), 3.51) < 0.12;
    if (worry) {
      worry.visible = worried && !happy && !asleep;
      mouth.rotation.z = worry.visible || downturned ? Math.PI : 0;
    }
    blink.visible = closing;
    open.visible = !happy && !closing;
    smile.visible = !!happy && !closing;
    mouth.visible = !happy;
    laugh.visible = !!happy;
  };
}
export function heart(n, x, y, z, s, color = 0xff4978, em = 0.65) {
  const shape = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 7; i++)
      if (+shape[j][i])
        n.box(
          x + (i - 3) * s,
          y + (2.5 - j) * s,
          z,
          s * 1.005,
          s * 1.005,
          s * 1.52,
          j === 1 && i === 1 ? 0xffd6d0 : color,
          0,
          0,
          0,
          em
        );
}
export function star(n, x, y, z, s, c = 0xffd155, e = 0.7) {
  n.box(x, y, z, s * 0.43, s, s * 0.42, c, 0, 0, 0, e)
    .box(x, y, z, s, s * 0.42, s * 0.44, c, 0, 0, 0, e)
    .box(x, y, z + s * 0.14, s * 0.7, s * 0.7, s * 0.32, c, 0, 0, 0.785, e);
}
export function girl(node, detachableBag = false, plaits = false) {
  const body = node.node(),
    head = body.node(0, 1.83, 0),
    hair = [],
    arms = [],
    feet = [];
  const span = [
    [-0.43, 1.17, 1.06],
    [-0.32, 1.37, 1.17],
    [0.14, 1.46, 1.24],
    [0.57, 1.28, 1.1],
  ];
  for (const [y, w, d] of span) head.box(0, y + 0.5, -0.058, w, y == 0.14 ? 0.92 : 0.18, d, HAIR);
  head.box(0, 0.416, 0.124, 1.36, 1.08, 1.188, SKIN).box(0, -0.107, 0.152, 1.12, 0.136, 1.08, SKIN);
  const look = face(head, 0.733, 0.307, 0.338, false);
  head
    .box(0, 1.036, 0.048, 1.58, 0.38, 1.4, HAIR)
    .box(0, 1.25, 0.02, 1.42, 0.117, 1.21, 0xe87a32)
    .box(0, 1.324, 0.02, 1.03, 0.056, 0.99, 0xed873f);
  const r = rng(345);
  for (let i = -5; i <= 5; i++) {
    const len = [0.81, 0.67, 0.52, 0.65, 0.5, 0.58, 0.74, 0.59, 0.42, 0.56, 0.79][i + 5];
    const x = i * 0.132,
      y = 1.219 - len / 2,
      z = 0.73 - abs(i) * 0.008;
    head
      .box(x, y, z, 0.14, len, 0.184, tint(HAIR, r(0.94, 1.16)), 0, 0, -i * 0.03)
      .box(
        x,
        0.972 + cos(i * 0.83) * 0.062,
        z + 0.1,
        0.123,
        i % 2 ? 0.082 : 0.13,
        0.035,
        i % 3 ? 0xffac50 : 0xffd177
      )
      .box(x, 1.23 - len, z - 0.028, 0.131, 0.081, 0.175, 0xb44b20);
    head.box(x, 0.516, -0.687, 0.134, r(1.04, 1.32), 0.21, tint(HAIR, r(0.87, 1.11)));
  }
  const tuft = head.node(-0.072, 1.34, 0.19).rot(0, 0, -0.34);
  tuft.box(0, 0.096, 0, 0.168, 0.23, 0.19, HONEY).box(0.105, 0.2, 0, 0.23, 0.115, 0.15, 0xeb7428);
  for (const s of [-1, 1]) {
    const ear = head.node(0.595 * s, 1.14, -0.02).rot(-0.08, 0.23 * s, -s * 0.19);
    for (let j = 0; j < 5; j++) {
      ear
        .box(s * j * 0.018, j * 0.128, 0, 0.556 - j * 0.094, 0.146, 0.41 - j * 0.044, j >= 3 ? BOOT : COPPER)
        .box(s * j * 0.018, j * 0.128, 0.15, 0.495 - j * 0.089, 0.145, 0.18, j >= 3 ? 0x4b2732 : 0xff8d38);
      if (j < 3)
        ear.box(s * j * 0.018, 0.024 + j * 0.116, 0.253, 0.324 - j * 0.091, 0.128, 0.06, j == 0 ? CREAM : 0xffc1a0);
    }
    head
      .box(s * 0.78, 0.49, 0.11, 0.27, 1.28, 0.95, 0xc6572a)
      .box(s * 0.72, 0.4, 0.644, 0.228, 1.235, 0.245, 0xea7938, 0, 0, s * 0.045)
      .box(s * 0.719, -0.178, 0.631, 0.207, 0.152, 0.225, HONEY)
      .box(s * 0.873, 0.66, 0.436, 0.149, 0.54, 0.29, 0xf79839);
    const lock = head.node(s * 0.777, 0.476, -0.31);
    hair.push(lock);
    lock.box(0, 0, 0, 0.51, 0.34, 0.57, NAVY).box(s * 0.089, -0.122, 0.172, 0.295, 0.108, 0.31, 0xffb636);
    // The moving satchel needs a flexible lock. Leave the classic one-piece
    // hairstyle in other productions unchanged.
    if (plaits) {
      const mid = lock.node(0, -0.811, 0),
        end = mid.node(0, -0.596, 0);
      lock.joints = [mid, end];
      for (let j = -1; j <= 1; j++) {
        const c = tint(HAIR, 1.01 - j * 0.1),
          left = 1.72 + j * 0.118 + 0.16 - 1.407;
        lock.box(s * j * 0.145, -0.524, 0, 0.162, 0.758, 0.453, c);
        mid.box(s * j * 0.145, -0.301, 0, 0.162, 0.748, 0.453, c);
        end
          .box(s * j * 0.145, -0.5 * left + 0.025, 0, 0.162, left + 0.143, 0.453, c)
          .box(s * j * 0.145, -left - 0.02, 0, 0.166, 0.25, 0.446, HONEY)
          .box(s * j * 0.145, -left - 0.21, 0.013, 0.141, 0.146, 0.353, CREAM);
      }
    } else
      for (let j = -1; j <= 1; j++) {
        const len = 1.72 + j * 0.118;
        lock
          .box(s * j * 0.145, -len / 2 - 0.16, 0, 0.162, len, 0.453, tint(HAIR, 1.01 - j * 0.1))
          .box(s * j * 0.145, -len - 0.18, 0, 0.166, 0.25, 0.446, HONEY)
          .box(s * j * 0.145, -len - 0.37, 0.013, 0.141, 0.146, 0.353, CREAM);
      }
    const leg = body.node(s * 0.224, 0.837, 0);
    feet.push(leg);
    leg
      .box(0, -0.294, 0, 0.275, 0.557, 0.308, NAVY)
      .box(0, -0.452, 0, 0.292, 0.075, 0.32, CREAM)
      .box(0, -0.606, 0.04, 0.341, 0.289, 0.422, BOOT)
      .box(0, -0.714, 0.102, 0.348, 0.16, 0.57, 0x6e3440)
      .box(0, -0.8, 0.097, 0.368, 0.093, 0.593, 0xe58939)
      .box(0, -0.603, 0.26, 0.19, 0.087, 0.045, 0xfbbc42);
    const arm = body.node(s * 0.47, 1.414, 0.005);
    arms.push(arm);
    arm
      .box(0, -0.16, 0, 0.285, 0.492, 0.411, NAVY)
      .box(0, -0.485, 0.018, 0.34, 0.336, 0.448, CREAM)
      .box(0, -0.348, 0.019, 0.344, 0.074, 0.456, 0xffac31)
      .box(0, -0.634, 0.018, 0.35, 0.079, 0.45, SKY)
      .box(0, -0.772, 0.069, 0.257, 0.232, 0.29, SKIN)
      .box(-s * 0.106, -0.734, 0.223, 0.104, 0.136, 0.106, SKIN);
    body.box(0.276 * s, 1.23, 0.272, 0.11, 0.57, 0.119, CREAM, 0, 0, -s * 0.09);
    body.box(s * 0.167, 1.515, 0.389, 0.293, 0.164, 0.109, SKY, 0, 0.23 * s, s * 0.265);
  }
  star(head, 0.63, 0.784, 0.887, 0.39, 0xffc531, 0.44);
  head.box(0.648, 0.781, 0.993, 0.12, 0.125, 0.072, CREAM, 0, 0, 0.78, 0.6);
  head
    .box(-0.695, 0.683, 0.805, 0.267, 0.064, 0.091, CREAM, 0, 0, 0.52)
    .box(-0.687, 0.792, 0.802, 0.269, 0.066, 0.093, SKY, 0, 0, 0.52);
  body
    .box(0, 1.688, 0, 0.39, 0.34, 0.4, SKIN)
    .box(0, 1.331, 0, 0.818, 0.689, 0.625, NAVY)
    .box(0, 1.591, 0, 0.927, 0.116, 0.703, CREAM)
    .box(0, 1.068, 0, 0.836, 0.133, 0.703, 0x793440)
    .box(0, 1.05, 0.365, 0.235, 0.132, 0.09, 0xffb640)
    .box(0, 1.495, 0.45, 0.162, 0.142, 0.106, 0xffbb36, 0, 0, 0.78)
    .box(0, 1.327, 0.377, 0.096, 0.09, 0.058, 0xffca43);
  for (let i = 0; i < 3; i++) body.box(0, 0.973 - i * 0.135, 0, 0.928 + i * 0.113, 0.158, 0.717 + i * 0.115, NAVY);
  for (let i = -3; i <= 3; i++) {
    body.box(
      i * 0.149,
      0.815,
      0.448,
      0.141,
      0.349,
      0.093,
      abs(i) < 2 ? 0xffedbf : i % 2 ? 0x354064 : 0x303559,
      -0.283,
      0,
      i * 0.06
    );
  }
  body.box(0, 0.615, 0, 1.203, 0.09, 0.967, 0xf29031).box(0, 0.55, 0, 1.184, 0.079, 0.945, CREAM);
  if (!detachableBag) {
    body.box(0, 1.26, -0.448, 0.744, 0.798, 0.399, 0x803933).box(0, 1.468, -0.622, 0.79, 0.369, 0.221, 0xf39336);
    heart(body, 0, 1.276, -0.761, 0.052, 0xffc044);
  }
  const tail = body.node(0, 0.84, -0.416);
  for (let j = 0; j < 6; j++) {
    const side = 0.282 + 0.074 * (3 - abs(3 - j));
    tail.box(0, 0.051 * j * j, -j * 0.218, side, side, 0.334, j > 3 ? CREAM : HAIR);
  }
  return { body, head, look, arms, feet, hair, tail };
}
function cub(node) {
  const body = node.node(),
    head = body.node(0, 1.209, 0),
    arms = [],
    feet = [],
    hair = [];
  const c = 0xfa8044;
  head
    .box(0, 0, 0, 1.981, 1.338, 1.264, c)
    .box(0, 0.669, 0, 1.729, 0.164, 1.076, 0xff9352)
    .box(0, 0.741, 0, 1.432, 0.09, 0.864, 0xffa856)
    .box(0, -0.644, 0, 1.767, 0.176, 1.156, 0xf56f39)
    .box(0, -0.137, 0.615, 1.692, 0.963, 0.102, 0xff9a59)
    .box(0, -0.484, 0.638, 1.455, 0.242, 0.077, 0xffb272);
  for (const s of [-1, 1]) {
    head
      .box(0.891 * s, 0.578, -0.156, 0.358, 0.422, 0.353, COPPER, 0, 0, s * 0.136)
      .box(0.893 * s, 0.572, -0.014, 0.26, 0.274, 0.172, 0xffbe69)
      .box(0.94 * s, 0.048, -0.31, 0.168, 1.162, 0.827, 0xde532f)
      .box(s * 0.434, 0.55, 0.637, 0.561, 0.066, 0.018, 0xffb14e);
    const arm = body.node(s * 0.92, 0.993, 0);
    arms.push(arm);
    arm
      .box(0, -0.27, 0, 0.373, 0.66, 0.471, 0xf16a35)
      .box(0, -0.573, 0, 0.4, 0.221, 0.49, 0xffb362)
      .box(0, -0.694, 0, 0.305, 0.117, 0.376, CREAM);
    const leg = body.node(s * 0.549, 0.464, 0);
    feet.push(leg);
    leg
      .box(0, -0.213, 0, 0.376, 0.44, 0.467, 0xd94c26)
      .box(0, -0.348, 0.047, 0.397, 0.225, 0.579, 0xff9b4b)
      .box(0, -0.441, 0.049, 0.403, 0.094, 0.59, BOOT);
  }
  const look = face(head, 0.692, -0.024, 0.487, true);
  body.box(0, 0.511, 0, 1.802, 0.211, 1.182, 0x0a858d).box(0, 0.565, 0, 1.864, 0.153, 1.239, 0x29d1be);
  const tail = body.node(0.848, 0.602, -0.31);
  tail.box(0.423, 0, 0, 0.951, 0.177, 0.29, 0x16c5b7).box(0.888, 0, 0, 0.115, 0.177, 0.29, 0xffe77f);
  star(body, -0.49, 0.537, 0.65, 0.31, 0xffcf45);
  const stem = head.node(0.27, 0.765, -0.15);
  hair.push(stem);
  stem.box(0, 0.183, 0, 0.086, 0.41, 0.09, BOOT).box(0, 0.015, 0, 0.275, 0.092, 0.26, 0x924031);
  heart(stem, 0, 0.465, 0, 0.059, 0xff4561, 0.4);
  // Painted patches on the little radio's back.
  head.box(0, 0, -0.651, 1.39, 0.81, 0.07, 0xe26736);
  for (let i = 0; i < 5; i++) head.box(0.156 * i - 0.312, 0.034, -0.697, 0.073, 0.51, 0.027, 0x993e30);
  return { body, head, arms, feet, hair, tail, look };
}
export function actor(parent, kind, x = 0, y = 0, z = 0, s = 1) {
  const root = parent.node(x, y, z, s),
    isCub = kind === 'cub';
  const { body, head, arms, feet, hair, tail, look } = isCub ? cub(root) : girl(root);
  const act = {
    root,
    body,
    head,
    arms,
    feet,
    hair,
    tail,
    isCub,
    step: 0,
    wave: 0,
    reach: 0,
    yaw: 0,
    happy: false,
    worried: false,
    asleep: false,
    air: 0,
    lean: 0,
    nod: 0,
    squash: 0,
    phase: isCub ? 1.18 : 0,
  };
  if (parent.world.exploring) {
    root.userData.character = true;
    parent.world.cast.push(act);
  }
  parent.world.rigs.push((t, p, g) => {
    const a = act,
      ph = g * 7.54 + a.phase,
      run = a.step;
    const bounce = abs(sin(ph)),
      rise = 0.053 * (1 - cos(ph)) + 0.137 * bounce * run;
    body.position.y = rise;
    body.scale.y = 1 + 0.017 * sin(ph) - a.squash * 0.15;
    body.scale.x = 1 + a.squash * 0.065;
    body.rotation.set(a.lean + 0.135 * run - 0.055 * a.air, 0, 0.043 * sin(ph * 0.5) + 0.05 * run * cos(ph));
    head.rotation.set(
      a.nod + 0.058 * sin(ph + 0.83) - a.lean * 0.24,
      a.yaw + 0.054 * sin(ph * 0.51),
      0.045 * cos(ph * 0.5)
    );
    look(g, a.happy, a.worried, a.asleep);
    for (let j = 0; j < 2; j++) {
      const sign = j === 0 ? -1 : 1,
        signal = sign * sin(ph);
      arms[j].rotation.set(
        -run * signal * 0.885 - a.reach * 1.31 - a.air * 0.32,
        0,
        sign *
          ((isCub ? 0.68 : 0.24) +
            0.09 * cos(ph) +
            a.air * 0.82 +
            (j === 1 ? a.wave * (1.93 + 0.33 * sin(ph * 2)) : 0) +
            a.reach * 0.11)
      );
      feet[j].rotation.set(run * signal * 0.83 + sign * a.air * 0.51, 0, sign * (0.045 + 0.132 * a.air));
      feet[j].position.y = (isCub ? 0.464 : 0.837) + 0.115 * run * (1 - bounce);
    }
    if (isCub) {
      hair[0].rotation.z = 0.24 * sin(ph * 0.97) - 0.26 * run;
      tail.rotation.set(-0.15, -run * 1.06, 0.24 * sin(ph * 1.1) + 0.18);
    } else {
      for (let i = 0; i < 2; i++)
        hair[i].rot(
          0.09 + run * 0.38 + 0.155 * a.air + 0.067 * sin(ph - 0.8),
          0,
          (i === 1 ? 1 : -1) * (0.16 + 0.17 * a.air + 0.052 * cos(ph))
        );
      tail.rot(0.09 * sin(ph), -0.74 - 0.44 * sin(ph * 0.5), 0.07);
    }
  });
  return act;
}
export function duo(w, x = 0, y = 0, z = 0, scale = 1, gap = 2.43, swap = false) {
  const group = w.node(x, y, z, scale);
  const g = actor(group, 'girl', ((swap ? 1 : -1) * gap) / 2, 0, 0),
    b = actor(group, 'cub', ((swap ? -1 : 1) * gap) / 2, 0, 0.12);
  const both = [g, b];
  g.root.rotation.y = swap ? -0.22 : 0.22;
  b.root.rotation.y = swap ? 0.25 : -0.25;
  return {
    group,
    g,
    b,
    both,
    set(opts) {
      for (const a of both) Object.assign(a, opts);
    },
  };
}
// Low-poly members of the crowd share a batch, even in a stadium.
export function mini(n, x, y, z, s, c = 0xff8547, flags = 0) {
  const box = (a, b, d, w, h, l, col, glow = 0) =>
    n.box(x + a * s, y + b * s, z + d * s, w * s, h * s, l * s, col, 0, 0, 0, glow);
  box(0, 0.735, 0, 1.27, 0.889, 0.835, c);
  for (let i of [-1, 1]) {
    box(i * 0.34, 0.796, 0.427, 0.148, 0.192, 0.047, INK);
    box(i * 0.345, 0.168, 0, 0.248, 0.341, 0.314, COPPER);
    box(i * 0.691, 0.675 + (flags ? 0.241 : 0), 0, 0.182, 0.468, 0.27, c);
    if (flags) box(i * 0.71, 1.26, 0, 0.093, 0.434, 0.12, flags, 1.32);
  }
  box(0, 0.321, 0, 1.115, 0.136, 0.857, flags || SKY, 0.14);
}
