import { PI, TAU, sin, cos, abs, floor, max, min, clip, smooth, out, pick, tint } from './world.js';
import { star, mini, duo } from './cast.js';
import { flowers, tree, fireworks, bush } from './nature.js';
import { wheel, lamp, house } from './town.js';
import { words, label } from './type.js';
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
  ring,
  crescent,
  northStar,
  nightSky,
  bunting,
  drape,
  archBulbs,
  lantern,
  shutterClock,
  cog,
  ticket,
  butterfly,
  floatingLights,
} from './lantern.js';

export function tent(n, x, z, s = 1, pair = [0x922247, 0xffcb98], doors = false) {
  const g = n.node(x, 0, z, s);
  const parts = 36;
  // Segmented fabric courses create a curved, pleated silhouette.
  for (let i = 0; i < parts; i++) {
    const a = (i * TAU) / parts,
      b = g.node().rot(0, a);
    const cloth = pair[floor((i + 1) / 3) % 2];
    if (!doors || min(i, parts - i) > 2) {
      b.box(0, 2.977, 5.581, 1.023, 5.95, 0.273, cloth);
      b.box(0, 0.434, 5.667, 1.024, 0.829, 0.326, ink);
      b.box(0, 0.87, 5.766, 1.026, 0.084, 0.19, gold, 0, 0, 0, 0.706);
    }
    b.box(0, 5.92, 5.683, 1.149, 0.34, 0.634, ink);
    b.box(0, 6.015, 5.926, 1.157, 0.163, 0.286, gold, 0, 0, 0, 0.51);
    const h = i % 3 === 0 ? 0.447 : 0.831;
    b.box(0, 5.822 - h * 0.5, 5.998, 1.11, h, 0.126, tint(cloth, 0.853));
    b.box(0, 5.815 - h, 6.032, 1.05, 0.121, 0.16, gold, 0, 0, 0, 0.747);
    b.box(0, 5.678 - h, 6.053, 0.124, 0.177, 0.102, honey, 0, 0, 0, 1.37);
    for (let j = 0; j < 23; j++) {
      const k = j / 22;
      const r = 0.244 + 5.912 * Math.pow(1 - k, 1.541);
      b.box(0, 6.19 + 5.28 * k, r, 2.035 * r * Math.tan(PI / parts) + 0.023, 0.27, 0.531, cloth);
      if (i % 3 === 1) b.box(0.01, 6.26 + 5.28 * k, r + 0.25, 0.056, 0.279, 0.167, brass, 0, 0, 0, 0.601);
    }
  }
  g.box(0, 12.02, 0, 0.14, 1.313, 0.131, brass);
  const pennant = g.node(0, 12.476, 0);
  for (let i = 0; i < 14; i++)
    pennant.box(0.12 * i, 0.049 * sin(i * 0.63), 0, 0.125, 0.867 - i * 0.056, 0.067, scarlet, 0, 0, 0, 0.438);
  star(g, 0, 12.947, 0, 0.559, gold, 1.13);
  n.world.tick((t, p, u) => {
    pennant.rotation.y = sin(u * 1.822 + x) * 0.26;
  });
  if (doors) {
    const front = g.node(0, 0, 5.852);
    for (const i of [-1, 1]) {
      front.box(2.352 * i, 2.562, 0, 0.268, 5.386, 0.473, brass);
      drape(front, 2.041 * i, 5.453, 0.377, 0.913, 5.381, wine);
      lantern(front, i * 1.56, 4.633, 0.512, 0.694);
    }
    front.box(0, 5.032, 0.395, 4.653, 0.559, 0.339, berry);
    front.box(0, 4.728, 0.397, 3.732, 0.106, 0.348, brass);
    front.box(0, 0.04, -4.7, 11.35, 0.163, 10.522, plum);
    front.box(0, 2.53, -4.691, 10.75, 5.177, 0.217, ink);
    crescent(front, 0, 3.196, -4.01, 1.39);
  }
  return g;
}

export function topHat(n, x, y, z, s = 1) {
  const g = n.node(x, y, z, s);
  g.box(0, 0, 0, 2.111, 0.152, 1.535, ink)
    .box(0, 0.128, 0, 1.236, 0.186, 1.076, brass)
    .box(0, 0.711, 0, 1.379, 1.272, 1.112, 0x29133d)
    .box(0, 1.318, 0, 1.518, 0.149, 1.179, 0x391f50)
    .box(0, 0.267, 0, 1.443, 0.328, 1.164, berry)
    .box(0, 0.439, 0, 1.449, 0.056, 1.185, gold, 0, 0, 0, 0.661);
  g.box(-0.422, 0.856, 0.563, 0.076, 0.737, 0.046, 0x714887);
  northStar(g, 0, 0.28, 0.639, 0.349, gold);
  return g;
}
export function steward(n, x, y, z, s = 1) {
  const g = n.node(x, y, z, s),
    body = g.node(0, 1.767, 0),
    head = body.node(0, 1.374, 0);
  const hands = [],
    ears = [];
  for (let j = 0; j < 8; j++) {
    const width = 1.141 + j * 0.156;
    body.box(0, 0.247 - j * 0.271, -0.283, width, 0.304, 1.163 + j * 0.116, j === 7 ? brass : 0x4d1d4b);
    body.box(0, 0.22 - j * 0.237, 0.15, 1.04 + j * 0.071, 0.274, 0.893, 0x271735);
    if (j < 4) body.box(0, 0.121 - j * 0.245, 0.628, 0.113, 0.125, 0.075, gold, 0, 0, 0.79, 0.826);
  }
  for (let d of [-1, 1]) {
    body.box(d * 0.691, -0.523, 0.614, 0.284, 1.877, 0.198, berry, 0, 0, 0.304 * d);
    body.box(0.278 * d, 0.27, 0.724, 0.441, 0.324, 0.148, scarlet, 0, 0, d * 0.298, 0.316);
    const hand = body.node(1.43 * d, -0.348, 0.94, 0.93);
    hands.push(hand);
    hand.box(0, 0, -0.037, 0.437, 0.462, 0.4, 0xffeac7).box(0, -0.27, 0, 0.527, 0.132, 0.427, gold);
    hand.box(0.259 * d, 0.114, 0.119, 0.134, 0.322, 0.144, ivory, 0, 0, -0.263 * d);
    for (let j = 0; j < 3; j++)
      hand.box(0.143 * (j - 1), 0.236, 0.131, 0.119, j === 1 ? 0.322 : 0.276, 0.17, ivory);
    hand.box(0, -0.418, 0, 0.371, 0.191, 0.329, ink);
    const ear = head.node(0.49 * d, 0.768, -0.058).rot(-0.13, 0, -0.215 * d);
    ears.push(ear);
    for (let j = 0; j < 7; j++) {
      const k = 0.204 + 0.218 * sin((PI * (j + 0.3)) / 7);
      ear.box(0, 0.112 + j * 0.202, 0, k, 0.226, 0.266, ivory);
      if (j > 0 && j < 6) ear.box(0, 0.12 + j * 0.202, 0.113, k * 0.55, 0.219, 0.067, j < 4 ? 0xcd5e89 : 0xfd9c8d);
    }
  }
  head.box(0, 0.021, -0.127, 1.776, 1.455, 1.189, ink);
  head.box(0, 0.165, 0.211, 1.646, 1.356, 1.07, ivory).box(0, -0.45, 0.29, 1.214, 0.464, 0.99, 0xffddb9);
  head.box(0, -0.687, 0.209, 0.697, 0.182, 0.911, ivory);
  for (const d of [-1, 1]) {
    head.box(0.425 * d, 0.212, 0.754, 0.449, 0.572, 0.093, 0x250f32, 0, 0, -0.14 * d);
    head.box(0.425 * d, 0.192, 0.812, 0.139, 0.315, 0.066, d === 1 ? teal : gold, 0, 0, 0, 1.72);
    head.box(0.425 * d, 0.302, 0.856, 0.076, 0.087, 0.044, 0xfffcea, 0, 0, 0, 1.5);
    head.box(0.448 * d, -0.243, 0.757, 0.167, 0.174, 0.083, scarlet, 0, 0, 0.788, 0.375);
    head.box(0.127 * d, -0.431, 0.818, 0.274, 0.043, 0.076, ink, 0, 0, 0.291 * d);
    head.box(0.731 * d, -0.16, 0.687, 0.143, 0.828, 0.145, brass);
  }
  head.box(0, -0.218, 0.817, 0.158, 0.128, 0.099, plum, 0, 0, 0.776);
  ring(head, 0.422, 0.201, 0.835, 0.363, 0.038, 0.062, gold, 0.827, 24);
  for (let i = 0; i < 15; i++)
    head.box(0.781 + 0.047 * sin(i * 0.49), 0.202 - 0.078 * i, 0.815, 0.043, 0.06, 0.053, gold, 0, 0, 0, 0.634);
  const hat = topHat(head, -0.162, 0.742, 0.466, 0.627).rot(0, 0, 0.154);
  star(body, 0, 0.246, 0.884, 0.338, gold, 0.937);
  const watch = shutterClock(body, 0.713, -0.697, 0.697, 0.255);
  n.world.tick((t, p, u) => {
    body.position.y = 1.864 + 0.091 * sin(u * 2.44);
    handMotion(u);
    head.rotation.z = 0.067 * sin(u * 1.861);
    head.rotation.y = 0.076 * cos(u * 1.79);
    hat.rotation.z = 0.191 + 0.077 * sin(u * 2.08);
    watch.minute.rotation.z = -u * 3.498;
    watch.hour.rotation.z = -u * 0.441;
    ears.forEach((v, i) => {
      v.rotation.z = (i ? -0.211 : 0.211) + 0.081 * cos(u * 2.54 + i);
    });
  });
  function handMotion(u) {
    for (const [i, h] of hands.entries())
      h.at(
        (i ? 1 : -1) * (1.25 + 0.152 * cos(u * 2.29 + i * 2)),
        0.067 + sin(u * 3.17 + i * 1.7) * 0.31,
        1.241
      ).rot(0.106, 0.16, i ? 0.184 : -0.184);
  }
  return { g, body, head, hands };
}
function kiosk(n, x, z, a, s = 1) {
  const g = n.node(x, 0, z, s).rot(0, a);
  g.box(0, 0.646, 0, 3.152, 1.32, 1.899, berry)
    .box(0, 1.312, 0, 3.388, 0.174, 2.154, brass)
    .box(0, 0.712, 0.991, 2.822, 0.854, 0.116, plum);
  for (let i of [-1, 1]) g.box(1.47 * i, 2.57, 0, 0.122, 2.85, 0.164, gold);
  for (let j = -6; j <= 6; j++)
    g.box(0.275 * j, 3.76 - 0.054 * abs(j), 0, 0.279, 0.291, 2.44, j % 2 ? 0xf5c598 : 0xae2350)
      .box(0.275 * j, 3.501 - 0.054 * abs(j), 1.181, 0.268, 0.389, 0.144, j % 2 ? ivory : berry)
      .box(0.275 * j, 3.236 - 0.054 * abs(j), 1.23, 0.113, 0.126, 0.081, honey, 0, 0, 0, 1.35);
  for (let j = -3; j <= 3; j++) g.box(j * 0.354, 1.59, 0.722, 0.301, 0.381, 0.34, carnival[(j + 3) % 6]);
  mini(g, 0.218, 1.462, 0.114, 1.214, 0xe89166);
  label(g, '售 票 处', 0, 0.735, 1.068, 2.37, 0.62, null, '#ffda85');
}
function redWalk(w) {
  const r = w.rand;
  w.box(0, -0.436, 0, 54, 0.818, 48, ink);
  for (let j = -18; j <= 20; j++) {
    const z = j * 1.12;
    for (let i = -14; i <= 14; i++) {
      const x = i * 1.11;
      w.box(x, -0.073, z, 1.101, 0.146, 1.109, tint((i + j) % 2 ? 0x362244 : 0x57355b, r(0.84, 1.1)));
    }
    w.box(0, 0.014, z, 5.003, 0.074, 1.128, tint(wine, r(0.9, 1.17)));
    for (const s of [-1, 1]) {
      w.box(s * 2.274, 0.062, z, 0.063, 0.038, 1.13, gold, 0, 0, 0, 0.465);
      if (j % 4 === 0) {
        w.box(s * 2.062, 0.064, z, 0.169, 0.042, 0.169, gold, 0, 0.78, 0, 0.56);
        if (w.exploring && j === 4) continue;
        lamp(w, s * 3.199, 0, z, 0.992, true);
        halo(w, s * 3.199, 2.899, z, 1.72, 0xff7931, 0.324);
      }
    }
  }
}
export function fair(w) {
  dream(w, 'violet', 0, 1, 0);
  w.haze = [22, 90];
  nightSky(w, 12.75, 14.2, -26, 5.716);
  redWalk(w);
  tent(w, 0, -13.47, 1.235, [0xa51e4c, 0xffc9a3], true);
  for (let i of [-1, 1]) {
    tent(w, i * 10.11, -10.476, 0.736, [i === 1 ? 0x433785 : 0xa42250, 0xd6a5ae]);
    tent(w, i * 18.322, -0.162, 0.91, [0x3a3873, 0xce7194]);
    wheel(w, i * 14.289, 8.751, -7.977, i === 1 ? 1.246 : 1.761);
    for (let k = 0; k < 4; k++) {
      kiosk(w, i * (7.713 + 0.27 * k), 3.088 + k * 5.382, -i * PI * 0.349, 1.064);
      for (let j = 0; j < 4; j++)
        mini(
          w,
          i * (4.53 + 0.213 * sin(j * 5)),
          0.071,
          2.83 + k * 5.362 + j * 0.85,
          0.512 + 0.165 * cos(k + j),
          j % 2 === 0 ? 0xfa8756 : 0xbb7b99
        );
      const g = w.node(i * 11.954, 0, 3.21 + k * 4.279).rot(0, (-i * PI) / 2);
      house(g, 0, 0, 0, 0.941, carnival[k], 4, true, ink);
    }
    for (let j = 0; j < 4; j++) {
      const z = -4.2 - j * 2.12;
      bush(w, 4.456 * i, 0, z, 1.17, [plum, berry, 0xaa4062]);
      flowers(w, 4.159 * i, 0, z, 1.466, 1.552, 16, 1.513, [0x98407a, 0x772597, 0xff763f, 0x8e7cef]);
    }
    tree(w, i * 9.21, 0.014, -2.137, 1.457, [0x472653, 0x973984, 0x7a2567, 0x33173d], 0.314);
  }
  const gate = w.node(0, 0, -2.244);
  for (const side of [-1, 1]) {
    const p = gate.node(side * 5.187, 0, 0);
    for (let k = 0; k < 19; k++) {
      p.box(0, 0.24 + 0.438 * k, 0, 1.07, 0.441, 0.988, k % 2 ? ink : berry);
      for (let d of [-1, 1]) p.box(0.507 * d, 0.24 + 0.438 * k, 0.49, 0.102, 0.444, 0.106, brass, 0, 0, 0, 0.671);
      p.box(0, 0.24 + 0.438 * k, 0.543, 0.122, 0.147, 0.124, honey, 0, 0, 0.797, 1.387);
    }
    p.box(0, 0.417, 0, 1.542, 0.839, 1.55, brass).box(0, 0.895, 0, 1.356, 0.208, 1.34, ink);
    p.box(0, 7.198, 0, 1.597, 0.251, 1.65, brass);
    for (let k = 0; k < 9; k++)
      p.box(0, 8.221 + 0.27 * k, 0, 1.674 - 0.167 * k, 0.299, 1.581 - 0.137 * k, k % 2 ? wine : plum);
    northStar(p, 0, 10.59, 0, 0.688, gold);
    lantern(p, 0, 4.252, 0.897, 1.51);
    for (let j = 0; j < 5; j++) {
      p.box(-side * (j + 0.673) * 0.49, 5.488 - 0.841 / (j + 0.64), -0.25, 0.523, 1.451, 0.53, brass);
    }
    const sh = shaft(p, 0.087, 7.68, -1.7, 10.62, 1.368, side === 1 ? 0x7ac2fc : 0xf9a1ff, side * 0.46, 0.108);
    w.tick((t, p, g) => (sh.rotation.z = side * (0.462 + 0.168 * cos(g * 1.765))));
  }
  gate
    .box(0, 6.998, 0, 10.657, 3.318, 0.831, ink)
    .box(0, 6.998, 0.396, 10.379, 3.001, 0.228, brass)
    .box(0, 6.998, 0.506, 10.114, 2.844, 0.136, 0x3c1848, 0, 0, 0, 0.261);
  archBulbs(gate, 0, 6.998, 0.666, 10.384, 3.069, 11);
  const name = words(gate, '荒诞乐园', 0, 6.979, 0.798, 2.058, {
    spacing: 1.162,
    face: 0xfff4c7,
    bottom: 0xffac51,
    rim: 0x631e33,
    lit: 1.087,
  });
  // The lyric takes over the gate itself when we cut out of the model.
  // Returning to the clean plate restores the original park sign.
  if (w.cue === 'sign') {
    const sung = words(gate, '游乐园', 0, 6.98, 0.81, 2.145, {
      spacing: 1.225,
      face: 0xfff9d4,
      bottom: 0xffc357,
      rim: 0x56152f,
      lit: 1.09,
      res: 25,
    });
    const stars = [-1, 1].map((d) => northStar(sung, d * 4.227, 0, 0.22, 0.749, honey));
    w.tick(() => {
      name.visible = !w.singing;
      sung.visible = !!w.singing;
      if (!w.singing) return;
      sung.letters.forEach((n, i) => {
        const beat = w.songTime - w.singing.strikes[8 + i];
        const hop = sin(PI * clip((beat + 0.04) / 0.28)),
          enter = out((w.beat - 4.475 - i * 0.179) / 0.475);
        n.size(0.013 + enter * (1 + 0.076 * hop));
        n.position.y = 0.082 * hop;
        n.position.z = hop * 0.492;
        n.rotation.x = (1 - enter) * -1.131;
      });
      stars.forEach((n, i) => n.rot(0, 0, 0.24 * sin(w.beat * 3 + i)).size(0.667 + 0.124 * cos(w.beat * 4)));
    });
  }
  const clock = shutterClock(gate, 0, 9.682, 0.19, 1.126, true);
  for (let d of [-1, 1])
    for (let j = 0; j < 4; j++)
      northStar(gate, d * (1.626 + j * 0.687), 9.37 - 0.177 * j, 0.46, 0.402 - 0.045 * j, j % 2 ? teal : honey);
  for (let z of [-8.749, 2.257, 9.793, 16.866]) {
    const y = z < 1 ? 8.66 : 10.929 + z * 0.282;
    bunting(w, 0, y, z, 23, z < 1 ? 0.57 : 1.868, 35);
  }
  const dj = steward(w, w.exploring ? 3.794 : 3.433, 0.17, -2.091, 0.751);
  const pair = duo(w, 0, 0.088, 6.712, 1.011, w.exploring ? 3.096 : 2.281);
  ticket(pair.b.arms[1], 0, -0.86, 0.164, 0.177).rot(0, 0.1, 0.16);
  for (let j = -3; j <= 3; j++) house(w, j * 4.158, -0.18, -24.179, 0.978, carnival[(j + 3) % 6], 4, true, plum);
  if (w.exploring)
    for (let j = -4; j <= 4; j++)
      house(w.node(j * 4.572, 0.05, 21.8).rot(0, PI), 0, 0, 0, 1.069, carnival[(j + 4) % 6], 3, true, ink);
  floatingLights(w, 724, [34, 16, 38], [0, 6.3, -0.76]);
  w.tick((t, p, g) => {
    clock.hour.rotation.z = -0.147 * sin(g);
    clock.minute.rotation.z = g * 1.396;
    dj.g.rotation.y = -0.687;
    dj.hands[0].rotation.z = 0.653 + 0.29 * cos(g * 5);
    const go = smooth(0.56, 3.955, t),
      push = smooth(0.712, 1, p);
    pair.group.position.z = w.exploring ? 0.403 : 5.45 - go * 11.715;
    pair.set({ step: w.exploring ? 0 : clip(go * 5), happy: true, wave: w.exploring ? 0.821 : 0 });
    pair.group.rotation.y = w.exploring ? 0 : PI;
    pair.g.nod = -0.345;
    pair.b.nod = -0.24;
    name.rotation.z = sin(t * 2) * 0.008;
    const x = -3.195 + 4.804 * smooth(0, 1, p);
    w.cam(
      x,
      5.383 + 0.522 * cos(PI * p) - 2.296 * push,
      21.427 - 8.522 * p + 1.91 * sin(p * PI) - 13.39 * push,
      -0.089,
      4.484 - 2.243 * push,
      -0.823 - 8.112 * p,
      39.125 + 3.196 * sin(p * PI),
      0.035 * cos(p * PI)
    );
    w.fx.streak = 0.51 * (1 - out(t / 0.687)) + push * 1.273;
  });
}

export function stage(w, show = true) {
  dream(w, 'backstage', 0, 1.35, 2.116);
  const r = w.rand;
  w.box(0, -0.644, 0, 45, 1.113, 44, 0x2d1333);
  const radius = 9.62;
  for (let j = -38; j <= 38; j++) {
    const h = Math.sqrt(radius * radius - (j * 0.249) ** 2);
    w.box(j * 0.249, -0.095, 0, 0.249, 0.208, h * 2, tint(j % 4 === 0 ? 0x853454 : 0x762441, r(0.948, 1.095)));
  }
  for (let i = 0; i < 90; i++) {
    const a = (TAU * i) / 90;
    for (const size of [8.771, 9.148, 5.73])
      w.box(size * sin(a), 0.028, size * cos(a), size * 0.072, 0.04, 0.064, gold, 0, a, 0, 0.727);
    if (i % 3 === 0) w.box(6.092 * sin(a), 0.038, 6.092 * cos(a), 0.194, 0.038, 0.188, gold, 0, a + 0.788, 0, 0.74);
  }
  // Ring of velvet loges. The front section is a landing for the moving camera.
  for (let j = 0; j < 60; j++) {
    const a = (TAU * j) / 60;
    if (cos(a) < -0.62) continue;
    const col = pick(carnival, r);
    if (cos(a) > 0.697 && !w.exploring) continue;
    const b = w.node().rot(0, a);
    b.box(0, 7.15, 18.48, 1.947, 16, 1.327, j % 2 ? 0x3f1536 : 0x260e31);
    b.box(0, 7.22, 17.795, 2.013, 0.181, 0.563, brass);
    for (let i = 0; i < 4; i++) {
      b.box(0, 0.666 * i - 0.21, 10.635 + i * 1.621, 1.268 + i * 0.24, 0.98, 1.731, i % 2 ? wine : plum);
      b.box(0, 0.666 * i + 0.189, 9.789 + i * 1.62, 1.207 + i * 0.251, 0.045, 0.129, gold, 0, 0, 0, 0.463);
      for (let d of [-1, 1])
        mini(b, d * 0.431, 0.666 * i + 0.315, 10.535 + i * 1.617, 0.53 + sin(i + j) * 0.06, col, 0xffcb73);
    }
    if (j % 4 === 0) lantern(b, 0, 6.695, 17.19, 1.44);
  }
  drape(w, 0, 16, -10.516, 33, 16.15, 0x341136);
  for (let k = 0; k < 3; k++) {
    const z = -9.668 + k * 3.524;
    for (const d of [-1, 1])
      drape(w, d * (10.853 + k * 0.521), 14.712, z, 6.33, 14.881, k % 2 === 0 ? 0x9a1c45 : 0x651333);
    bunting(w, 0, 11.461 + k * 0.539, z + 0.324, 21.167, 1.646 + k * 0.348, 34);
  }
  if (show) {
    ring(w, 0, 5.115, -8.961, 4.23, 0.232, 0.264, brass, 0.623);
    ring(w, 0, 5.115, -8.718, 4.611, 0.074, 0.11, honey, 0.936);
    for (let j = 0; j < 44; j++) {
      const a = (TAU * j) / 44;
      northStar(w, 4.231 * sin(a), 5.116 + 4.231 * cos(a), -8.619, j % 4 ? 0.191 : 0.472, j % 2 ? lilac : honey);
    }
    crescent(w, 0, 5.15, -8.197, 3.383, 0.774);
  }
  for (const d of [-1, 1]) {
    const shaft1 = shaft(w, d * 6.97, 13.884, 1.2, 15.994, 3.749, d < 0 ? 0xffacd3 : 0xbdb9ff, -d * 0.398, 0.223);
    w.tick((t, p, g) => (shaft1.rotation.z = -d * (0.462 + 0.193 * sin(g * 1.12))));
    for (let j = 0; j < 9; j++) {
      const g = w.node(d * (7.243 - 0.31 * sin(j * 4)), 0.54 + 1.093 * j, -5.816);
      star(g, 0, 0, 0, j % 3 ? 0.268 : 0.527, j % 2 ? gold : lilac, 0.92);
    }
  }
  for (let i = -7; i <= 7; i++) {
    const a = i * 0.135;
    const x = sin(a) * 8.85,
      z = cos(a) * 8.85;
    w.box(x, 0.171, z, 0.553, 0.336, 0.437, ink, 0, a);
    w.box(x, 0.369, z, 0.465, 0.132, 0.334, 0xffbb62, 0, a, 0, 1.429);
  }
  floatingLights(w, 383, [20, 13, 18], [0, 5, 0]);
}
export function reveal(w) {
  stage(w);
  const ringmaster = steward(w, 0, 0.064, -1.13, 1.557);
  const sideDrapes = [-1, 1].map((d) => drape(w, d * 5.085, 12.54, 1.74, 10.385, 12.586, 0x991743));
  const both = duo(w, 0, 0.075, 5.54, 0.688, 6.54);
  both.group.rotation.y = PI;
  const stub = ticket(ringmaster.hands[0], 0, 0.331, 0.271, 0.49);
  for (let j = 0; j < 6; j++) {
    const c = cog(
      w,
      (j % 2 ? -1 : 1) * (4.878 + 0.826 * sin(j * 3.69)),
      2.1 + floor(j / 2) * 2.147,
      -6.776,
      1.14 + 0.316 * cos(j * 4),
      20
    );
    w.tick((t, p, g) => (c.rotation.z = (j % 2 ? 1 : -1) * g * 0.361));
  }
  w.tick((t, p, g) => {
    const open = out(t / 1.648),
      lean = smooth(1.428, 3.266, t),
      wink = sin(PI * smooth(1.85, 3.71, t));
    sideDrapes.forEach((b, i) => {
      b.position.x = (i ? 1 : -1) * (5.107 + open * 6.973);
    });
    ringmaster.g.rotation.x = 0.242 * wink;
    ringmaster.head.rotation.x = -0.124 * wink;
    ringmaster.hands[0].position.y = 0.218 + 0.551 * lean + 0.105 * sin(g * 3);
    ringmaster.hands[0].position.x -= 0.582 * lean;
    ringmaster.hands[0].position.z = 1.658 + lean * 0.42;
    ringmaster.hands[1].position.y = 0.146 + 0.911 * wink;
    stub.rotation.z = 0.074 + 0.112 * sin(g * 2);
    both.g.nod = both.b.nod = -0.531;
    both.g.root.rotation.y = 0.229;
    both.b.root.rotation.y = -0.229;
    const x = 1.72 - 4.93 * p;
    w.cam(
      x,
      2.65 + 1.973 * p,
      20.33 - 10.571 * smooth(0.051, 1, p),
      -1.337 * lean,
      3.434 + 1.247 * lean,
      -0.112,
      38 - 0.414 * lean,
      -0.073 * sin(PI * p)
    );
    w.fx.streak = 0.845 * (1 - open) + 0.446 * smooth(0.916, 1, p);
  });
}
export function vanish(w) {
  stage(w);
  const rabbit = steward(w, 0, 0.066, -3.112, 1.327);
  const pair = duo(w, -0.193, 0.091, 2.45, 0.857, 5.072);
  const cap = topHat(w, 1.8, 1.112, 3.914, 1.63);
  const moth = butterfly(w, 1.55, 1.277, 2.858, 0.811);
  const magic = cog(w, 2.055, 1.224, 1.812, 1.822, 23);
  const handle = halo(w, 2.15, 1.27, 2.62, 5.77, 0xf82a92, 0.1);
  for (let j = 0; j < 4; j++)
    fireworks(w, 1.926, 1.36, 2.56, 1.483 + 0.131 * j, 1.719, j % 2 ? teal : gold, 0, 109);
  w.tick((t, p, g) => {
    const down = smooth(0.241, 1.366, t),
      pop = smooth(1.23, 1.784, t),
      up = smooth(1.851, 2.731, t),
      pursue = smooth(2.473, 3.771, t);
    cap.at(1.983, 4.798 - 4.385 * down + 4.169 * up, 2.69).rot(0, TAU * down, -0.236 * (1 - down) - 0.406 * up);
    cap.size(1.592 + down * 0.238 - up * 0.46);
    pair.g.root.rotation.y = 1.139 - 0.714 * pursue;
    pair.g.nod = -0.343 + 0.662 * down - 0.27 * up;
    pair.g.worried = t > 1.092;
    pair.b.worried = t > 1.05;
    pair.g.reach = 0.91 * up;
    pair.g.step = pursue;
    pair.g.root.position.x = -2.56 + 1.2 * pursue;
    pair.b.root.size(max(0.001, 1 - pop));
    pair.b.root.position.y = 0.18 + sin(PI * pop) * 0.319;
    pair.b.air = 0.683 * pop;
    pair.b.happy = t < 1.05;
    pair.b.root.visible = t < 1.785;
    moth.visible = t > 1.63;
    moth
      .at(
        1.98 - 0.54 * up - 2.711 * pursue,
        0.417 + 1.37 * up + 0.767 * pursue + 0.135 * cos(g * 4.853),
        2.87 + 2.931 * pursue
      )
      .rot(0, -0.132, sin(g * 5) * 0.32);
    rabbit.hands[1].position.y += 1.835 - 1.421 * down + up;
    magic.size(1.782 * sin(PI * smooth(0.729, 2.65, t)) + 0.003);
    magic.rotation.z = t * 2.1;
    handle.material.opacity = 0.51 * sin(PI * pop) + 0.13 * up;
    w.cam(
      4.841 - 7.118 * p,
      2.838 - 0.915 * down + 1.339 * up,
      12.266 - 1.795 * down - 2.237 * pursue,
      0.214 + 0.694 * down - 1.886 * pursue,
      2.112 - 0.662 * down + 1.049 * up,
      2.412,
      36 + 6 * sin(PI * p),
      -0.097 * sin(TAU * p)
    );
    w.fx.flash = 0.594 * Math.exp(-((t - 1.553) ** 2) / 0.008) + 0.451 * smooth(0.935, 1, p);
    w.fx.streak = smooth(0.8, 1, p);
  });
}
