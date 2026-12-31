import { PI, sin, cos, mix } from '../world.js';
import { student, companion, bag } from '../sky/players.js';
import { s, arc, key, bell, lerp, worldAt, windowed, ramp, orient } from '../sky/motion.js';

import { sidePocket } from './tokens.js';

import { playground } from './courtyard.js';

export const bagSpot = [-1.886, 0.432, 0.652];
const size = 0.88;
function contact(g, i, p, ...rot) {
  g.touch(i, p, ...rot);
}
function shadowBag(pack, t) {
  const flight = ramp(t, 75.953, 76.367),
    bounce = arc(ramp(t, 76.367, 76.634)) * 0.122 + arc(ramp(t, 76.634, 76.765)) * 0.039;
  const p = key(t, [
    [74.933, 1.232, 0.922, 0.004, 2.898, 0.007],
    [75.135, 0.986, 0.681, -0.434, 2.547, -0.028],
    [75.262, 0.225, 0.621, -0.308, 1.54, -0.013],
    [75.379, -0.211, 0.624, 0.114, 1.214, -0.092],
    [75.672, -0.548, 0.691, 0.821, 0.884, -0.219],
    [75.953, -0.341, 0.847, 1.505, 0.467, -0.195],
  ]);
  const [x, y, z] = lerp(p.slice(0, 3), bagSpot, flight);
  pack.visible = t >= 74.933;
  pack
    .at(x, y + 0.269 * arc(flight) + bounce, z)
    .rot(-0.074 * (1 - flight), mix(p[3], 0.151, flight), mix(p[4], 0, flight) + bounce * 1.221)
    .size(0.92 - 0.036 * flight);
}
function house(o, g, c) {
  const { t } = o;
  // Her hands finish dropping from the height mark as her feet settle.
  const mark = 0.344 * bell(t, 31.389, 0.224) + 0.56 * bell(t, 32.037, 0.235);
  g.at(1.114, 0.015, 0.693, {
    scale: size,
    yaw: 0.153,
    turn: 0.278,
    lean: 0.019,
    nod: -0.22 + 0.122,
    bag: true,
    tilt: 0.049,
    // The landing eases out during the first frames of the wide shot.
    crouch: 0.429 * bell(t, 32.391, 0.138),
    sad: t < 32.74,
    blink: false,
    left: [
      0.809 + 0.522 * mark,
      0.786 + 1.937 * mark,
      0.359 + 0.645 * mark,
      0.488 - 0.331 * mark,
      1.046 - 2.285 * mark,
      -mark * 0.961,
    ],
    right: [-0.784 - 0.335 * mark, 0.798 + 0.647 * mark, 0.375, 0.471, 0.619, 0.215],
  });
  c.at(-1.575, 0.018, 0.451, {
    scale: 0.69,
    smile: true,
    yaw: 0.174,
    turn: 0.297,
    nod: -0.281,
  });
  o.cam([0.562, 1.88, 7.684, -0.463, 1.85, -0.718, 34], [-3.211, 3.715, 13.948, -1.037, 3.24, -0.54, 36]);
}
function grownShoes(w) {
  return [-1, 1].map((d, i) => {
    const n = w.node(),
      sock = w.node(),
      leg = w.node();
    // Open heel, narrow welt, hollow instep. The white socks go *inside* the
    // collar. There is no underlying pair of uniform boots in this pose.
    n.name = 'overshoe' + i;
    n.box(0, 0.044, 0.016, 0.515, 0.084, 1.063, 0x673641)
      .box(0, 0.099, 0.053, 0.504, 0.04, 1.038, 0x282138)
      .box(0, 0.121, -0.16, 0.383, 0.012, 0.46, 0x130f21)
      .box(0, 0.182, 0.324, 0.489, 0.144, 0.555, 0x292139)
      .box(0, 0.263, 0.234, 0.452, 0.099, 0.344, 0x363449)
      .box(0, 0.312, 0.107, 0.402, 0.078, 0.147, 0x222539)
      .box(0, 0.265, 0.431, 0.387, 0.036, 0.148, 0x4a475d)
      .box(0, 0.198, -0.41, 0.47, 0.174, 0.092, 0x33253a)
      .box(0, 0.326, 0.268, 0.267, 0.026, 0.063, 0xbc9669);
    for (const side of [-1, 1])
      n.box(0.212 * side, 0.21, -0.14, 0.07, 0.194, 0.525, 0x3b3244).box(
        0.214 * side,
        0.307,
        -0.145,
        0.073,
        0.03,
        0.514,
        0x544052
      );
    sock.name = leg.name = 'sock' + i;
    sock
      .box(0, 0, 0.014, 0.252, 0.111, 0.332, 0xfff5da)
      .box(0, 0.066, -0.021, 0.235, 0.092, 0.229, 0xfff5da)
      .box(0, 0.003, 0.156, 0.246, 0.092, 0.057, 0xd9e7ce);
    leg
      .box(0, 0.167, 0, 0.235, 0.69, 0.23, 0x293253)
      .box(0, -0.307, 0, 0.238, 0.439, 0.237, 0xfff2d5)
      .box(0, -0.098, 0, 0.248, 0.101, 0.246, 0xffb337);
    return (g, x, y, z, yaw, pitch, slide, change) => {
      n.at(x, y, z).rot(pitch, yaw, 0);
      g.feet[i].visible = !change;
      sock.visible = leg.visible = change;
      if (!change) return;
      const ankle = lerp([1.09 + 0.226 * d, 0.069, 0.578], worldAt(n, 0, 0.184, -0.171), slide);
      ankle[1] += 0.322 * arc(slide);
      ankle[2] += 0.153 * arc(slide);
      sock.at(...ankle).rot(-0.127 * arc(slide) + pitch * slide, yaw * slide, 0);
      orient(leg, worldAt(sock, 0, 0.079, -0.027), g.pos(0.224 * d, 0.74, 0));
    };
  });
}
function pretend(o, { g, pack, shoes }) {
  const { t, id, j } = o;
  const cheer = s(t, 83.127, 84.366);
  const relief = s(t, 76.57, 77.991) * (1 - s(t, 79.021, 80.511));
  const prev = s(t, 74.77, 75.361);
  const foot = [s(t, 80.061, 80.838), s(t, 80.874, 81.674)];
  const walk = windowed(t, 81.813, 84.177, 0.378);
  const stride = sin((t - 81.816) * 7.114) * walk;
  const lean =
    0.113 * prev * (1 - s(t, 76.367, 77.514)) + 0.153 * bell(t, 80.44, 0.453) + 0.14 * bell(t, 81.31, 0.423);
  const yaw = -0.243 * (1 - s(t, 78.253, 80.047)) + 0.048 * stride;
  const angle = 0.117 * stride;
  const x = 1.092 + 0.079 * stride;
  const distance = 0.708 * s(t, 81.821, 84.054);
  const z = 0.622 + 0.386 * (foot[0] + foot[1]) + distance;
  const y =
    0.017 +
    0.065 * (foot[0] + foot[1]) +
    0.063 * Math.abs(stride) +
    0.069 * cheer +
    0.123 * (arc(foot[0]) + arc(foot[1]));
  const happy = (t > 76.826 && t < 79.935) || t > 83.902;
  const headAngle = -0.125 + 0.667 * s(t, 79.239, 80.118) - 0.766 * s(t, 81.607, 83.944);
  g.at(x, y, z, {
    scale: size,
    yaw,
    lean,
    tilt: 0.127 * relief,
    turn: 0.246 * (1 - cheer) * s(t, 77.33, 80.11) * (1 - windowed(t, 79.434, 82.199, 0.47)),
    nod: headAngle,
    roll: angle,
    bag: t < 74.933,
    tuck: windowed(t, 74.696, 75.962, 0.361),
    shut: cheer > 0.74,
    smile: happy,
    blink: false,
    wind: stride * 0.36,
    left: [
      0.794 + 0.534 * relief + 0.384 * walk + 0.227 * cheer,
      0.812 + 1.236 * relief + 0.361 * walk + 0.534 * cheer,
      0.391 + 0.436 * relief,
      0.285,
      0.129,
      -0.364,
    ],
    right: [
      -0.831 - 0.51 * relief - 0.346 * walk - 0.501 * cheer,
      0.775 + 1.21 * relief + 0.486 * walk + 1.629 * cheer,
      0.454 + 0.367 * relief + 0.351 * cheer,
      0.414 + 0.47 * cheer,
      -1.253 * cheer,
      0.626 * cheer,
    ],
  });
  for (let i = 0; i < 2; i++) {
    const d = i ? 1 : -1;
    const slide = foot[i];
    const pitch = -0.102 * stride * d - 0.058 * cheer;
    shoes[i](
      g,
      1.087 + d * 0.311 + 0.042 * stride,
      0.005 + 0.122 * Math.max(0, d * stride) + 0.56 * Math.abs(pitch),
      1.556 + distance + 0.264 * stride * d,
      d * 0.081 + 0.132 * stride,
      pitch,
      slide,
      id === 'tall'
    );
  }
  g.hair[1].rotation.x -= 0.187 * windowed(t, 79.186, 82.142, 0.591);
  g.hair[0].rotation.x += 0.247 * windowed(t, 74.85, 75.656, 0.232);
  g.hair[0].joints[1].rotation.x += 0.376 * windowed(t, 74.82, 75.686, 0.237);
  g.hair.forEach((n, i) => (n.rotation.z += (i ? 1 : -1) * (0.108 * walk + 0.059 * relief)));
  shadowBag(pack, t);
  const slip = s(t, 74.755, 75.406);
  if (t < 76.464) {
    const strap = g.pos(-0.496 - 0.5 * slip, 1.352 - 0.173 * slip, 0.542 - 0.126 * slip);
    const grip = worldAt(pack, 0, 0.78, -0.079);
    const pull = lerp(strap, grip, s(t, 75.152, 75.492));
    pull[1] += 0.157 * arc(s(t, 75.152, 75.492));
    pull[2] -= 0.116 * arc(s(t, 75.152, 75.492));
    if (t >= 75.953) pull.splice(0, 3, -0.249, 1.539, 1.33);
    const relax = s(t, 76.105, 76.448);
    contact(
      g,
      0,
      lerp(pull, worldAt(g.hands[0].palm, 0, 0, 0), s(t, 75.953, 76.448)),
      0.7 * (1 - s(t, 75.814, 76.125)) + 0.414 * relax,
      0.16 * (1 - relax),
      -0.568 * (1 - relax),
      0,
      { elbow: [0.347, 0.963 + 0.333 * slip, 0.705 + 0.158 * slip], weight: windowed(t, 74.82, 76.448, 0.308) }
    );
  }
  if (id === 'drop') {
    if (j === 0)
      o.cam([3.084, 2.373, 5.917, 0.842, 1.695, 0.701, 36], [-0.21, 1.944, 5.739, 0.695, 1.676, 0.705, 36]);
    if (j === 1)
      o.cam([-0.508, 0.8, 4.787, -0.228, 0.891, 0.478, 33], [-2.312, 0.55, 4.087, -1.776, 0.515, 0.609, 30]);
  } else {
    if (j === 0)
      o.cam(
        [-0.48, 0.98, 4.307, 1.082, 0.454, 1.345, 27],
        [2.668, 0.819, 4.171, 1.116, 0.467, 1.489, 28],
        s(t, 80.179, 81.921)
      );
    if (j === 1)
      o.cam([3.347, 0.87, 7.346, 1.118, 1.357, 1.504, 39], [1.146, 1.581, 7.432, 1.049, 1.612, 1.875, 39]);
    if (j === 2)
      o.cam([-0.226, 2.541, 8.328, 1.319, 2.165, 2.161, 34], [1.197, 2.287, 7.741, 1.013, 2.089, 2.102, 29]);
  }
}
export function garden(o) {
  const { w, id } = o;
  const yard = playground(o, false);
  const g = student(o);
  const c = id === 'house' ? companion(o) : null;
  sidePocket(g.pack, id === 'drop');
  const pack = c ? null : bag(w);
  if (pack) sidePocket(pack, true);
  const shoes = c ? [] : grownShoes(w);
  return (t, time) => {
    yard.breathe(t, time);
    if (c) house(o, g, c);
    else pretend(o, { g, pack, shoes });
  };
}
