import { T, PI, TAU, sin, cos, max, clip, smooth, out, pop, range, mod } from './world.js';
import { heart, star, mini, duo, actor } from './cast.js';
import { confetti, fireworks } from './nature.js';
import { wheel } from './town.js';
import { words } from './type.js';
import {
  gold,
  honey,
  ivory,
  plum,
  berry,
  wine,
  scarlet,
  lilac,
  teal,
  dream,
  halo,
  shaft,
  disc,
  ring,
  northStar,
  nightSky,
  bunting,
  drape,
  archBulbs,
  lantern,
  shutterClock,
  cog,
  butterfly,
  floatingLights,
} from './lantern.js';
import { stage, tent, steward } from './bigtop.js';
// The same palm, rig and skyline are used on either side of the cut.
function moonStage(w) {
  dream(w, 'violet', 0, 5, 0);
  w.haze = [18, 78];
  w.shadow = 0.39;
  nightSky(w, 7.6, 13.856, -17.63, 6.17);
  w.sea(-0.217, 0x2a2450);
  for (let i = 0; i < 60; i++) {
    const a = (TAU * i) / 60,
      r = 11.125;
    const panel = w.node(0, 0, 0).rot(0, a);
    panel
      .box(0, -0.357, r - 0.043, 1.157, 0.617, 0.911, i % 2 ? berry : plum)
      .box(0, -0.034, r, 1.195, 0.117, 0.189, gold, 0, 0, 0, 0.941);
    if (i % 5 === 0) lantern(panel, 0, 0.583, r, 0.893, i % 2 ? teal : honey);
  }
  const floor = w.node(0, -0.233, 0).rot(PI / 2);
  disc(floor, 0, 0, 0, 11.113, 0.459, 0x7c2b4e, 0.258, 92);
  for (let r of [3.11, 3.267, 5.458, 8.248, 8.512, 10.729])
    ring(floor, 0, 0, -0.254, r, 0.075, 0.049, gold, 0.76, 66);
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.6) * TAU) / 8;
    tent(w, 22.88 * sin(a), 22.88 * cos(a), 0.786 + (j % 3) * 0.115, [j % 3 === 0 ? berry : plum, 0xedcca6]);
  }
  for (let i of [-1, 1]) {
    wheel(w, i * 19.651, 10.314, -13.821, 1.726);
    shaft(w, 9.732 * i, 23.625, -5.912, 26.621, 4.46, 0xfab4ed, -0.328 * i, 0.19);
    for (let j = 0; j < 4; j++) {
      const d = w.node(0, 0, -6.145 - j * 3.713).rot(0, 0, 0.102 * i);
      bunting(d, 10.85 * i, j * 2.318 + 7.91, -9.163, 22.451, 2.568, 25);
    }
  }
}
export function fall(w) {
  moonStage(w);
  const r = w.rand;
  const rings = range(10, (j) => {
    const g = w.node(0, 13.363 + j * 5.121, 0).rot(PI / 2);
    const rad = 10.267 + sin(j * 2.21) * 1.871;
    ring(g, 0, 0, 0, rad, 0.144, 0.187, j % 2 ? gold : lilac, 0.951, 49);
    for (let k = 0; k < 31; k++) {
      const a = (k * TAU) / 31;
      const c = k % 2 ? ivory : teal;
      g.box(rad * sin(a), rad * cos(a), 0, 0.159, 0.327, 0.326, c, 0, 0, -a, 1.24);
      if (k % 5 === 1) lantern(g, (rad - 0.573) * sin(a), (rad - 0.573) * cos(a), -0.381, 1.066, c).rot(PI / 2);
    }
    return g;
  });
  for (let j = 0; j < 24; j++) {
    const a = (TAU * j) / 24,
      x = 12.2 * sin(a),
      z = 12.2 * cos(a);
    const g = w.node(x, 0, z).rot(0, PI + a);
    g.box(0, 30.61, 0, 0.062, 57, 0.062, j % 2 ? honey : lilac, 0, 0, 0, 0.696);
    for (let k = 0; k < 4; k++) {
      const y = r(14, 28) + 12 * k;
      if ((j + k) % 4 === 0) {
        const clock = shutterClock(g, 0, y, 0.016, 1.583);
        w.tick((t, p, u) => {
          clock.minute.rotation.z = u * 2.513 + j;
          clock.hour.rotation.z = -u * 0.716;
        });
      } else northStar(g, 0, y, 0, r(0.781, 1.472), j % 2 ? teal : honey);
    }
  }
  const streaks = range(244, (j) => {
    const a = r(0, TAU),
      l = r(2.864, 8.34),
      y = r(0, 59);
    const g = w.node(l * sin(a), y, l * cos(a));
    g.box(0, 0, 0, 0.032, r(0.18, 1.839), 0.032, j % 3 ? lilac : honey, 0, 0, 0, 1.145);
    return [g, y, r(0.731, 1.073)];
  });
  floatingLights(w, 822, [23, 57, 22], [0, 33, 0]);
  const fox = actor(w, 'girl', -1.683, 0, -2.724, 3.157);
  fox.reach = 1.117;
  fox.worried = true;
  fox.nod = -0.434;
  const cub = actor(w, 'cub', 0, 0, 0, 0.786);
  const trail = range(14, (i) => northStar(w, 0, 0, 0, 0.134 + i * 0.015, i % 3 ? teal : honey));
  const guide = butterfly(w, 1.376, 0, 0, 0.657);
  w.tick((t, p, u) => {
    const a = smooth(0.064, 0.941, p),
      fast = smooth(0.146, 0.827, p);
    const y = 55.334 - 44.559 * (0.488 * p + 0.512 * p * p);
    const x = 1.169 * sin(p * PI * 2.143 - 0.481),
      z = 0.733 * sin(3.18 * PI * p);
    cub.root
      .at(x, y, z)
      .rot(
        -0.434 + 1.071 * sin(a * PI) + TAU * smooth(0.003, 0.779, p),
        0.504 * sin(3.827 * PI * p),
        0.616 * cos(p * 9.626)
      );
    cub.nod = 0.125;
    cub.air = 1;
    cub.worried = true;
    guide
      .at(x + 1.752 * cos(u * 2.73), y + 1.511 + 0.592 * cos(u * 3.47), z + 0.947 * sin(u * 2.73))
      .rot(0, 0.04, 0.31 * sin(u * 4.885));
    for (const [i, g] of rings.entries()) g.rotation.z = (i % 2 ? 1 : -1) * 0.418 * u + i;
    for (const [g, v, d] of streaks) g.position.y = mod(v + u * d * 3.402, 59) + 9.746;
    for (const [i, n] of trail.entries())
      n.at(x + 0.214 * sin(i + 3 * u), y + 1.817 + 0.377 * i, z + 0.186 * cos(i + u * 3.141));
    w.footlights.set(x, y + 0.43, z + 0.631);
    const v = -0.655 + 1.82 * fast;
    const dist = 5.731 + sin(PI * p) * 2.678 + fast * 1.384;
    w.cam(
      x + 1.32 * sin(PI * p * 1.351),
      y + 0.731 + sin(v) * dist,
      z + cos(v) * dist,
      x * 0.664,
      y + 1.004,
      z,
      36.771 + 7.773 * a,
      0.239 * cos(2.173 * PI * p) + 1.387 * sin(PI * p)
    );
    w.fx.streak = 0.443 + 0.572 * fast;
    w.fx.flash = 0.576 * smooth(0.933, 1, p);
  });
}
export function embrace(w) {
  moonStage(w);
  const handPoint = new T.Vector3();
  const g = actor(w, 'girl', -1.719, 0.013, -2.926, 3.409);
  const cub = actor(w, 'cub', 0, 0, 0, 0.635);
  const guide = butterfly(w, 1.228, 6.772, 1.854, 0.842);
  const wish = w.node(0, 8, 2);
  heart(wish, 0, 0, 0, 0.113, 0xff446e, 1.339);
  halo(wish, 0, 0, -0.101, 2.853, 0xff3774, 0.37);
  const sparkle = halo(w, 0, 5.491, 0.412, 4.47, 0xffc173, 0.343);
  for (let j = 0; j < 8; j++) {
    const x = (j % 2 === 0 ? -1 : 1) * (4.911 + sin(j * 2.632) * 3.115);
    fireworks(
      w,
      x,
      6.535 + 3.466 * sin(j * 3.85),
      -5.11 - j * 0.413,
      0.613 + j * 0.341,
      1.975 + j * 0.274,
      [scarlet, honey, teal, lilac][j % 4],
      0,
      157
    );
  }
  const sparks = range(46, (i) => {
    const a = (i * TAU) / 46,
      d = w.rand(0.832, 1.476);
    return [northStar(w, 0, 0, 0, 1, i % 2 ? teal : honey), d * cos(a), d * sin(a), w.rand(0.855, 1.571)];
  });
  floatingLights(w, 469, [32, 16, 26], [0, 6, -3]);
  w.tick((t, p, u) => {
    const land = smooth(0.51, 0.819, t),
      relief = smooth(0.853, 1.78, t),
      turn = smooth(1.917, 3.16, t);
    const impact = Math.exp(-(((t - 0.716) / 0.143) ** 2));
    g.worried = t < 0.631;
    g.happy = t > 1.338;
    g.nod = -0.268 + 0.506 * land - 0.152 * turn;
    g.yaw = 0.372 + 0.137 * relief - 0.417 * turn;
    g.lean = 0.023 + 0.029 * impact;
    g.squash = 0.242 * impact;
    g.wave = 0;
    cub.air = 1 - land;
    cub.squash = impact * 0.741;
    cub.wave = 0.811 * turn;
    cub.nod = 0.247 - 0.741 * relief + 0.534 * turn;
    cub.worried = t < 0.734;
    cub.happy = t > 1.223;
    cub.root.rot(-0.201 * (1 - land), -0.433 - 0.981 * relief + 1.57 * turn, 0.613 * (1 - land));
    guide
      .at(3.741 + 0.814 * sin(u * 2.62), 7.33 + 0.514 * cos(u * 3.912) + 2.041 * turn, 1.418 + cos(u * 1.84))
      .size(0.482 + 0.11 * turn);
    const a = smooth(1.292, 2.428, t);
    wish
      .at(2.362 + 0.141 * sin(u * 3), 7.174 + a * 0.991 + 0.163 * sin(2.028 * u), 0.99)
      .size(max(0.001, pop((t - 1.361) / 0.672)));
    wish.visible = t > 1.357;
    sparkle.material.opacity = 0.265 + 0.481 * impact;
    const move = smooth(0.237, 1, p);
    w.cam(
      3.541 + 0.666 * sin(PI * p) - 0.64 * move,
      7.043 + 1.84 * (1 - land) + 0.251 * move,
      8.575 + 5.725 * move,
      0.722 - 0.862 * move,
      5.933 + 3.129 * (1 - land) + 0.86 * move,
      -0.111,
      36.921 + 3.381 * move,
      -0.042 + 0.091 * move
    );
    w.fx.streak = 0.371 * (1 - land) + 0.266 * smooth(0.911, 1, p);
    w.fx.flash = 0.47 * (1 - out(t / 0.416)) + 0.236 * impact;
  });
  // Run after the normal character solver. The feet ride on the moving top
  // surface of the hand even as the torso breathes and the wrist yields.
  w.rigs.push((t, p, u) => {
    const fall = clip(t / 0.645),
      bounce = Math.exp(-(((t - 0.755) / 0.182) ** 2)),
      turn = smooth(1.136, 2.346, t);
    const arm = g.arms[1];
    arm.position.z = 0.107 + 0.086 * turn;
    arm.rotation.set(
      -PI * 0.5 + 0.127 * bounce - 0.112 * turn + 0.04 * sin(2.71 * u),
      0.007 + 0.013 * turn,
      0.492 + 0.343 * turn
    );
    g.arms[0].rotation.set(-0.348 - 0.562 * turn, 0.114, -0.326 - 0.151 * turn);
    arm.localToWorld(handPoint.set(0, -0.78, 0.22));
    const hop = 0.165 * sin(PI * smooth(0.823, 1.279, t));
    cub.root.position.copy(handPoint);
    cub.root.position.y += 4.485 * (1 - fall * fall) + hop + 0.013 - cub.body.position.y * 0.635;
    cub.root.position.x += 0.584 * (1 - fall);
    sparkle.position.copy(handPoint);
    sparkle.position.z -= 0.136;
    const burst = clip((t - 0.598) / 1.186),
      size = out(burst);
    for (const [s, dx, dz, speed] of sparks) {
      s.visible = burst > 0 && burst < 1;
      s.at(
        handPoint.x + dx * size * 2.819,
        handPoint.y + size * 1.87 * speed - 2.972 * burst * burst,
        handPoint.z + dz * size * 1.741
      ).size(0.194 * sin(PI * burst) * speed);
    }
  });
}
export function bows(w) {
  stage(w, false);
  const master = steward(w, 0, 0, -2.851, 1.274);
  const pair = duo(w, 0, 0.079, 3.491, 1.017, w.cue === 'ovation' ? 7.939 : 4.857);
  const title = words(w, '荒诞乐园', 0, 8.342, -3.771, 2.042, {
    spacing: 1.19,
    face: ivory,
    bottom: gold,
    rim: wine,
    lit: 1.088,
  });
  archBulbs(w, 0, 8.324, -4.076, 11.169, 3.143, 9);
  for (const d of [-1, 1]) {
    const p = w.node(d * 5.322, 0, -2.42);
    cog(p, 0, 2.13, 0, 2.108, 27);
    star(p, 0, 2.193, 0.245, 2.336, honey, 1.178);
    for (let j = 0; j < 9; j++) {
      mini(w, d * (5.924 + 0.336 * sin(j)), 0.061, -2.338 + 0.764 * j, 0.751, 0xf67242, j % 2 ? honey : 0);
    }
  }
  const hearts = range(18, (j) => {
    const n = w.node(0, 0, 0);
    heart(n, 0, 0, 0, 0.045 + (j % 3) * 0.018, j % 3 ? scarlet : teal, 1.209);
    return n;
  });
  const drapes = [-1, 1].map((d) => drape(w, d * 18.417, 14.652, 8.562, 15.214, 14.736, berry));
  confetti(w, 'party', 611, [19, 16, 12], [0, 7, 1.2], [gold, scarlet, ivory, teal, lilac]);
  for (let i = 0; i < 6; i++)
    fireworks(
      w,
      (i % 2 === 0 ? 1 : -1) * (5.245 - i * 0.266),
      5.116 + 1.771 * sin(i * 2.307),
      -3.02,
      i * 0.171,
      2.265,
      i % 2 === 0 ? teal : gold,
      0,
      112
    );
  w.tick((t, p, u) => {
    const bow =
        w.cue === 'ovation'
          ? smooth(0.598, 1.111, t) * (1 - smooth(1.212, 2.163, t))
          : smooth(0.571, 1.195, t) * (1 - smooth(1.603, 2.457, t)),
      curtain = smooth(2.97, 4.161, t);
    pair.set({ happy: true, wave: 0.851 * (1 - bow), nod: 0.552 * bow, lean: 0.573 * bow, squash: 0.218 * bow });
    master.g.rotation.x = 0.451 * bow;
    master.head.rotation.x = 0.254 * bow;
    master.hands[0].position.y += 0.241 - 0.637 * bow;
    master.hands[1].position.y += 0.541 - 0.677 * bow;
    title.position.y = 8.319 + 0.057 * sin(u * 2.69);
    for (const [i, h] of hearts.entries()) {
      const k = mod(u * 0.408 + i * 0.148, 1);
      h.at((i % 2 === 0 ? 1 : -1) * (1.239 + mod(i * 2.315, 4.731)), 1.297 + k * 6.183, -2.931 + 2 * sin(i * 3.71))
        .rot(0, i + 0.82 * u, 0.196 * cos(4.562 * u + i))
        .size(sin(k * PI));
    }
    for (const [i, n] of drapes.entries()) n.position.x = (i ? 1 : -1) * (18.125 - 10.631 * curtain);
    w.cam(
      -2.598 + 4.538 * p,
      3.111 + 2.613 * p,
      16.252 + 5.571 * p,
      0,
      3.559 + 0.652 * p,
      0,
      38.615 - 4.093 * p,
      0.032 * cos(PI * p)
    );
    w.fx.streak = 0.614 * (1 - out(t / 0.732)) + 0.267 * curtain;
  });
}
