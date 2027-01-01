import { PI, TAU, cos, sin, abs, range, smooth, mod, blend } from '../world.js';

import { disc, halo, shaft } from '../lantern.js';
import { groupBatch } from '../sky/motion.js';
import {
  dark,
  iron,
  cream,
  cyan,
  blue,
  red,
  yellow,
  rose,
  mint,
  peach,
  white,
  sides,
  inks,
  round,
  hoop,
  deck,
  speaker,
  starWall,
  dust,
  cannons,
} from './rig.js';

function stack(o, pedal) {
  const { w, deck: n } = o;
  deck(o, { radius: 4.356, face: 0x251427, band: 0x892537, rim: 0xf54749 });
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      speaker(n, s * (2.171 + i * 1.961), 0, -2.564 - i * 0.297, 1.441, i % 2 ? peach : red).rot(0, -0.11 * s);
      speaker(n, s * (2.171 + i * 1.961), 4.265, -2.564 - i * 0.297, 1.051, i % 2 ? red : yellow).rot(0, -0.11 * s);
    }
    for (let j = 0; j < 6; j++) {
      n.box(
        s * (1.191 + j * 1.142),
        4.294,
        -3.845,
        0.132,
        10.222,
        0.149,
        j % 2 ? red : peach,
        0,
        0,
        -s * 0.417,
        1.231
      );
    }
  }
  const beam = shaft(n, 0.128, 10.638, -0.288, 11.214, 2.049, 0xff7831, 0.041, 0.273);
  const glare = halo(n, 0, 2.523, -2.597, 9.924, red, 0.583);
  o.on(() => {
    beam.rotation.z = 0.096 * sin(o.ph * 0.463);
    glare.material.opacity = 0.377 + 0.31 * o.kick;
    w.glowPower = 1.196 + 0.728 * o.kick;
  });
  if (pedal) {
    const cable = [
      [-0.68, 0.042, 0.81],
      [-1.162, 0.051, 0.86],
      [-1.72, 0.059, 0.489],
      [-2.146, 0.06, 0.788],
      [-2.098, 0.047, 1.36],
      [-1.375, 0.044, 1.926],
      [-1.257, 0.046, 2.347],
      [-2.783, 0.042, 4.346],
    ];
    for (let i = 1; i < cable.length; i++) n.line(...cable[i - 1], ...cable[i], 0.061, 0x697197);
    for (let i = 0; i < 3; i++) {
      const g = n.node(0.206 + i * 0.476, 0.016, 1.028);
      g.box(0, 0.061, 0, 0.402, 0.104, 0.629, [mint, yellow, blue][i])
        .box(0, 0.161, 0.129, 0.287, 0.082, 0.176, dark)
        .box(0, 0.143, -0.22, 0.256, 0.069, 0.061, cream, 0, 0, 0, 0.786);
    }
  }
}
function fingerboard(o) {
  const { w, deck: n } = o;
  w.haze = [12, 55];
  w.fx.bloom = 0.46;
  n.box(0, -0.211, 1, 5.282, 0.356, 66.353, 0x45233f);
  for (const s of sides) n.box(2.722 * s, -0.11, 1, 0.291, 0.283, 66.437, 0xd48a38);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.82;
    n.box(x, 0.032, 1, 0.031 + i * 0.009, 0.071, 66.312, i === 2 || i === 3 ? cream : yellow, 0, 0, 0, 1.457);
  }
  const frets = range(31, (i) => {
    const g = w.node(0, -0.04, 0);
    g.box(0, 0, 0, 5.372, 0.081, 0.117, 0xffbd9a, 0, 0, 0, 0.722);
    if (i % 3 === 0) round(g, 0, 0.014, 0.871, 0.189, 0.025, cream, 0.496, 12);
    for (const s of sides) {
      const k = 1.827 + 1.56 * sin(i * 0.62);
      g.box(s * 3.132, k / 2, 0, 0.214, k, 0.192, i % 2 ? 0xff453c : peach, 0, 0, 0, 1.164);
      g.box(s * 3.135, k * 0.73, 0, 0.485, 0.325, 0.211, iron);
      g.box(s * 3.135, k + 0.071, 0, 0.294, 0.296, 0.273, cream, 0, 0, 0, 1.42);
    }
    return g;
  });
  const lines = groupBatch(w, 172, (i) => ({
    color: [red, peach, yellow, rose][i % 4],
    glow: 1.241,
    side: i % 2 ? 1 : -1,
    x: w.rand(4, 25),
    y: w.rand(-10, 19),
    z: w.rand(-31, 28),
    length: w.rand(0.65, 4.771),
  }));
  o.on(() => {
    const t = o.live;
    frets.forEach((g, i) => {
      g.position.z = mod(i * 2.113 + t * 7.23, 65.503) - 33;
      g.scale.y = 0.419 + smooth(109.56, 112.463, o.raw) * 1.52 + 0.279 * o.kick;
    });
    lines.render((p) => [p.side * p.x, p.y, mod(p.z + t * 22.319, 64) - 35, 0.026, 0.029, p.length]);
  });
}
function saturn(o) {
  const { w, deck: n } = o;
  const planet = w.node(-1.672, 5.697, -9.598, 1).rot(0.062, -0.287, 0.276);
  for (let i = 0; i < 39; i++) {
    const v = i / 19.5 - 0.975;
    const d = 6.292 * Math.sqrt(1 - v * v);
    const c = blend(0xc84868, 0xffd361, 0.54 + sin(i * 0.718) * 0.25 + cos(i * 0.188) * 0.194);
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 8;
      planet.box(0, v * 6.315, 0, 1.847 * d, 0.374, 0.768 * d, c, 0, a, 0, 0.117);
      planet.box(0, v * 6.315, 0, 0.768 * d, 0.374, 1.847 * d, c, 0, a, 0, 0.117);
    }
  }
  for (let j = 0; j < 6; j++) {
    const q = hoop(
      planet,
      0,
      0.117 + j * 0.042,
      0,
      7.835 + j * 0.557,
      j === 2 ? 0.411 : 0.12,
      [yellow, red, cream, rose, yellow, cream][j],
      j % 2 ? 0.661 : 1.03,
      108
    );
    q.rotation.x = -1.69;
  }
  halo(w, -3.227, 6.231, -15.614, 35, 0xff5822, 0.682);
  const moonlets = range(24, (i) => {
    const g = w.node(),
      scale = w.rand(0.093, 0.641);
    const c = inks[i % 6];
    for (let j = -1; j <= 1; j++)
      g.box(
        0,
        j * scale * 0.533,
        0,
        scale * (1.609 - 0.539 * abs(j)),
        scale * 0.611,
        scale * (1.62 - 0.642 * abs(j)),
        c,
        0,
        0,
        0,
        0.373
      );
    if (i % 4 === 1) hoop(g, 0, 0.028, 0, 1.371 * scale, 0.068, cream, 0.715, 18);
    return g;
  });
  for (let j = -1; j <= 1; j++) speaker(n, j * 1.426, -2.341, -0.044, 0.786, j === 0 ? peach : red);
  n.box(0, -0.06, -0.161, 4.452, 0.117, 1.472, dark);
  o.on(() => {
    planet.rotation.y = o.live * 0.115;
    moonlets.forEach((g, i) => {
      const a = o.live * 0.653 + (i * TAU) / moonlets.length;
      const d = 4.119 + sin(i * 11.726) * 2.122;
      g.at(sin(a) * d, 2.75 + d * 0.649 * cos(a), -2.7 + sin(a * 2) * 1.365).rot(0.2, a, -0.458 + a * 0.275);
    });
  });
}
function comet(o) {
  const { w } = o;
  w.haze = [22, 73];
  w.glowTint = 0xffbc8a;
  deck(o, { radius: 3.417, face: 0x252049, band: 0x741d40, rim: yellow });
  const moon = w.node(1.319, 6.347, -10.897);
  disc(moon, 0, 0, 0, 4.393, 0.443, 0xffefbd, 0.886, 58);
  halo(moon, 0, 0, 0.342, 19.864, 0xffaf44, 0.558);
  const r = w.rand;
  const tails = groupBatch(w, 187, (i) => ({
    x: r(-16, 16),
    y: r(-3, 17),
    z: r(-11, -1.763),
    len: r(0.856, 3.381),
    color: [cream, cyan, yellow, rose][i % 4],
    glow: 1.442,
  }));
  o.on(() => {
    const t = o.live;
    const end = smooth(117.891, 118.629, o.raw);
    moon.position.y = 7.217 - 2.492 * end;
    tails.render((a) => {
      const y = mod(a.y + t * 11.863, 21) - 4;
      return [a.x + y * 0.457, y, a.z, 0.052 * (1 - end), a.len * (1 - end), 0.038, 0, 0, -0.429];
    });
  });
  cannons(o, 2.477, -0.693, 8.7, [cream, yellow, red, rose], 2);
}
export function solo(o) {
  const { w, id } = o;
  w.theme(id === 'rings' || id === 'comet' ? 'night' : 'backstage');
  w.glowTint = 0xff824e;
  w.iris = 1;
  w.fx.bloom = 0.44;
  starWall(w, 0, 5, -18, 36, 16, 0xffcc81, 193);
  if (id === 'pedal' || id === 'solo') stack(o, id === 'pedal');
  if (id === 'strings') fingerboard(o);
  if (id === 'rings') saturn(o);
  if (id === 'comet') comet(o);
  dust(o, 213, [yellow, red, white], [20, 12, 16], -3, 0.678);
}
