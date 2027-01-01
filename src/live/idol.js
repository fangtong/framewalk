import { PI, TAU, sin, cos, mod, abs, tint } from '../world.js';
import { heart } from '../cast.js';
import { style } from './enamel.js';
import { blinkAt } from './expression.js';

// Original stage puppet. The fringe, the fan of hair behind the bow and the
// tails of the costume are separate articulated parts with successively later
// phases. Keep the face free of opaque effects, even from the front row.
const sides = [-1, 1],
  peach = 0xffceaf,
  blush = 0xfb897d,
  midnight = 0x171738,
  ink = 0x142352,
  lapis = 0x214584,
  marine = 0x087397,
  teal = 0x02adc1,
  ice = 0xa8fffc,
  white = 0xf9f7ff,
  gold = 0xffaf35,
  canary = 0xffe58a,
  berry = 0xb24873,
  darkHair = 0x6277ac,
  opal = 0xc8d6ee,
  light = 0xeadff5;
const shine = (n, x, y, z, d, c = white) => {
  n.box(x, y, z, d * 0.243, d, 0.048, c, 0, 0, 0, 0.45)
    .box(x, y, z, d, d * 0.226, 0.043, c, 0, 0, 0, 0.45)
    .box(x, y, z + 0.017, d * 0.546, d * 0.551, 0.052, c, 0, 0, 0.786, 0.53);
};
function eyes(head) {
  const both = [];
  for (const d of sides) {
    const x = 0.309 * d;
    // Layered irises, paired speculars and a short dark lash line.
    const lid = style(head.node(x, 0.411, 0.635), 'eye'),
      pupil = style(lid.node(), 'eye'),
      closed = style(head.node(x, 0.407, 0.637), 'eye');
    lid.box(0, 0, 0, 0.303, 0.278, 0.051, 0xfff6da).box(0.021 * d, -0.114, 0.021, 0.215, 0.047, 0.028, 0xe19182);
    pupil
      .box(0, 0.021, 0.021, 0.244, 0.314, 0.063, midnight)
      .box(0, -0.04, 0.064, 0.212, 0.17, 0.022, 0x165779)
      .box(0, -0.074, 0.071, 0.188, 0.107, 0.024, 0x06b2ce)
      .box(0, -0.121, 0.067, 0.133, 0.041, 0.04, 0x74efe4, 0, 0, 0, 0.319)
      .box(0, 0.049, 0.074, 0.124, 0.181, 0.024, midnight)
      .box(-0.046, 0.076, 0.093, 0.078, 0.077, 0.019, white, 0, 0, 0.06, 0.81)
      .box(0.001, -0.091, 0.093, 0.027, 0.021, 0.013, 0x7effef, 0, 0, 0, 0.43)
      .box(0.046, -0.052, 0.095, 0.042, 0.049, 0.017, ice, 0, 0, 0, 0.714);
    lid
      .box(0, 0.143, 0.074, 0.313, 0.071, 0.039, midnight, 0, 0, d * 0.015)
      .box(d * 0.153, 0.125, 0.079, 0.098, 0.083, 0.042, 0x201936, 0, 0, d * 0.056)
      .box(d * 0.197, 0.16, 0.069, 0.099, 0.046, 0.046, midnight, 0, 0, d * 0.478)
      .box(d * 0.14, 0.027, 0.05, 0.041, 0.18, 0.064, midnight)
      .box(-d * 0.144, 0.084, 0.049, 0.032, 0.082, 0.029, 0x552848);
    const brow = style(head.node(x + d * 0.017, 0.66, 0.643), 'eye');
    brow.box(0, 0, 0, 0.221, 0.037, 0.039, 0x826283, 0, 0, d * -0.071);
    closed
      .box(0, 0, 0.019, 0.236, 0.041, 0.037, 0x342042)
      .box(0.134 * d, 0.016, 0.012, 0.079, 0.037, 0.035, midnight, 0, 0, d * 0.376)
      .box(-0.131 * d, 0.013, 0.016, 0.061, 0.033, 0.033, midnight, 0, 0, -d * 0.441);
    const cheek = style(head.node(d * 0.427, 0.208, 0.622), 'cheek');
    for (let j = -1; j <= 1; j++) cheek.box(j * 0.046, 0, 0.002, 0.016, 0.034, 0.014, blush, 0, 0, -0.411);
    if (d === 1) shine(head, 0.526, 0.175, 0.627, 0.099, canary);
    both.push({ lid, pupil, closed, brow, d });
  }
  const mouth = style(head.node(0, 0.147, 0.621), 'mouth'),
    smile = style(head.node(0, 0.152, 0.621), 'mouth');
  mouth
    .box(0, 0.009, 0, 0.168, 0.129, 0.045, 0x782043)
    .box(0, -0.037, 0.021, 0.105, 0.038, 0.015, 0xf25d74)
    .box(0, 0.051, 0.023, 0.099, 0.018, 0.014, 0xffede0);
  smile.box(0, -0.012, 0, 0.106, 0.029, 0.047, 0xaf444f);
  for (const d of sides) {
    smile.box(d * 0.067, 0.003, 0, 0.042, 0.024, 0.038, 0xa8444c, 0, 0, d * 0.371);
  }
  return (t, f) => {
    const blink = blinkAt(t);
    for (const b of both) {
      const amount = Math.max(f.shut, blink, b.d > 0 ? f.wink : 0);
      const closed = amount > 0.759;
      b.lid.visible = !closed;
      b.closed.visible = closed;
      b.lid.scale.y = (f.smile ? 0.979 : 1) * (1 - amount * 0.891);
      b.pupil.position.x = -0.031 * f.turn + 0.021 * f.look + 0.006 * sin(t * 2.6);
      b.pupil.position.y = 0.008 * f.lift - 0.019 * f.tender;
      b.closed.rotation.z = f.smile ? b.d * 0.063 : 0;
      b.closed.rotation.x = f.smile ? PI : 0;
      b.brow.rotation.z = b.d * (0.029 * f.smile - 0.128 * f.tender + 0.142 * amount);
      b.brow.position.y = 0.658 + f.lift - 0.017 * amount;
    }
    const sing = f.sing;
    mouth.visible = sing > 0.056;
    smile.visible = !mouth.visible;
    mouth.position.y = 0.167 - 0.025 * sing;
    mouth.size((0.851 + 0.181 * sing + (f.smile ? 0.103 : 0)) * f.wide, 0.116 + 1.108 * sing, 1);
    smile.size(f.smile ? 1.13 : 0.841, f.smile ? 1.03 : 0.589, 1);
  };
}
function starClip(n, x, y, z, s) {
  const g = n.node(x, y, z, s);
  for (const d of sides) {
    g.box(0.331 * d, 0.029, 0, 0.146, 0.58, 0.144, gold, 0, 0, -d * 0.777, 0.18);
    g.box(0.445 * d, 0.196, 0.004, 0.088, 0.393, 0.123, canary, 0, 0, -d * 0.77, 0.34);
  }
  g.box(0, 0, 0, 0.58, 0.58, 0.158, ink, 0, 0, 0.785).box(
    0,
    0,
    0.072,
    0.462,
    0.462,
    0.121,
    teal,
    0,
    0,
    0.785,
    0.512
  );
  shine(g, 0, 0.015, 0.152, 0.818, canary);
  return g;
}
function tresses(head) {
  const loose = [];
  style(head, 'fringe');
  // Back shell and a side part built in layers instead of a rectangular wig.
  for (const [y, w, d, h, c] of [
    [0.266, 1.429, 0.931, 0.533, darkHair],
    [0.662, 1.753, 1.163, 0.835, opal],
    [1.038, 1.663, 1.116, 0.439, light],
    [1.249, 1.419, 0.974, 0.235, opal],
    [1.363, 1.069, 0.833, 0.128, white],
    [1.436, 0.677, 0.672, 0.062, light],
  ]) {
    style(head.node(), 'cap').box(0, y, -0.159, w, h, d, c);
  }
  for (let i = -6; i <= 6; i++) {
    const f = i / 6,
      x = i * 0.121,
      y = 0.127 + 0.072 * cos(i * 0.71);
    head
      .box(x, 0.621 + y, -0.724 + 0.153 * f * f, 0.15, 1.12, 0.21, tint(opal, 0.747 + (i % 3) * 0.058))
      .box(x, y + 0.071, -0.741 + 0.148 * f * f, 0.144, 0.239, 0.169, 0x6987bd);
  }
  for (const d of sides) {
    const tuft = style(head.node(d * 0.737, 0.881, 0.392), 'fringe');
    for (let j = 0; j < 3; j++) {
      const h = 1.053 + 0.173 * j - 0.133 * cos(j * 2.01 + d);
      tuft
        .box(d * (j - 0.51) * 0.093, -h / 2 + 0.066, -0.135 * j, 0.146, h, 0.273, tint(opal, 1.04 - j * 0.081))
        .box(d * (j - 0.54) * 0.093, 0.109 - h, -0.135 * j, 0.132, 0.198, 0.25, 0x5dbacc)
        .box(d * (j - 0.49) * 0.093, -0.025 - h, -0.132 * j, 0.108, 0.114, 0.167, marine);
    }
    loose.push(tuft);
    head
      .box(d * 0.743, 0.673, 0.168, 0.297, 0.864, 0.698, opal)
      .box(d * 0.816, 0.546, 0.057, 0.289, 0.548, 0.63, 0x9dbddf);
  }
  // Swept fringe, cut clear of the eyes. Individual locks pick up rim light.
  const lengths = [
    0.63, 0.78, 0.86, 0.913, 0.992, 0.939, 0.894, 0.873, 0.817, 0.763, 0.699, 0.735, 0.871, 0.907, 0.806, 0.759,
    0.665,
  ];
  for (let j = 0; j < 17; j++) {
    const i = j - 8,
      x = i * 0.093,
      v = abs(i / 8),
      low = lengths[j],
      high = 1.433 - v * v * 0.409,
      z = 0.662 - 0.123 * v * v;
    const c = [0xcdd5f7, 0xd5dcfb, 0xebeeff, 0xc6d4ef][j % 4],
      a = i < 3 ? -0.208 : 0.237;
    head
      .box(x, (low + high) / 2, z - 0.151, 0.141, high - low + 0.045, 0.388, c, 0, 0, a)
      .box(x + 0.144 * a, low + 0.021, z, 0.113, 0.105, 0.154, tint(c, 0.888), 0, 0, a);
    if (i > -7 && i < 7) head.box(x, high - 0.079, z - 0.038, 0.114, 0.153, 0.26, 0xeaedff, 0, 0, a);
    if (j % 5 > 0)
      head.box(x + 0.015, 1.034 + 0.104 * cos(i * 0.54), z + 0.049, 0.109, 0.046, 0.041, white, 0.039, 0, a, 0.234);
  }
  const bow = head.node(0.731, 1.248, -0.353).rot(0, 0.191, -0.247);
  for (const s of sides) {
    bow
      .box(s * 0.256, 0.02, 0, 0.41, 0.286, 0.23, marine, 0, 0, -s * 0.318)
      .box(s * 0.433, 0.033, 0, 0.22, 0.454, 0.222, teal, 0, 0, s * 0.058)
      .box(s * 0.522, 0.036, 0.091, 0.07, 0.458, 0.101, canary);
  }
  starClip(bow, 0, 0.038, 0.156, 0.638);
  const pony = head.node(0.793, 1.191, -0.637);
  let prev = pony;
  const joints = [];
  const palette = [0xdde6ff, 0xbdcaed, 0xa4cbe4, 0x6ac5df, 0x30b4cd, 0x18a4bd, 0x1680a6];
  for (let j = 0; j < 7; j++) {
    const q = style(prev.node(j === 0 ? 0 : j === 1 ? 0.16 : 0.011, j ? -0.318 : 0, 0), 'fringe');
    const span = [0.392, 0.541, 0.59, 0.581, 0.491, 0.391, 0.276][j];
    for (let k = -2; k <= 2; k++) {
      const col = palette[j];
      q.box(
        k * span * 0.202,
        -0.168 + 0.031 * k,
        -0.066 * k * k,
        span * 0.242,
        0.449,
        span * 0.646,
        tint(col, 1 - k * 0.066)
      );
      if (k === -1 || k === 1)
        q.box(
          k * span * 0.202,
          -0.123 + 0.031 * k,
          0.306 * span - 0.056,
          span * 0.063,
          0.346,
          0.051,
          tint(col, 1.245)
        );
    }
    joints.push(q);
    prev = q;
  }
  prev.box(0.045, -0.433, 0, 0.114, 0.211, 0.141, teal);
  return (ph, leap, bow) => {
    loose.forEach((q, i) =>
      q.rot(0.066 * sin(ph - 0.46) + 0.138 * leap - 0.474 * bow, 0, (i ? 1 : -1) * (0.067 + 0.041 * cos(ph + 0.6)))
    );
    joints.forEach((q, i) => {
      const beat = ph * 0.67 - i * 0.413;
      const bend = [0.518, 0.084, -0.294, -0.246, -0.125, 0.146, 0.178][i];
      q.rot(
        (i === 0 ? 0.35 : 0.043) + 0.076 * cos(beat * 0.77) + 0.092 * leap - (i === 1 ? 0.628 * bow : 0),
        0.101 * sin(beat * 0.867),
        bend + 0.066 * sin(beat) + 0.039 * leap
      );
    });
  };
}
function monitor(head, phones) {
  for (const s of sides) {
    const g = style(head.node(s * 0.853, 0.433, 0.187, phones ? 1.61 : 1), 'grille');
    g.box(0, 0, 0, 0.217, 0.45, 0.412, midnight)
      .box(0.105 * s, 0, 0.013, 0.102, 0.339, 0.327, gold)
      .box(0.161 * s, 0, 0.013, 0.041, 0.268, 0.242, teal, 0, 0, 0, 0.433);
    shine(g, 0.064 * s, 0, 0.226, 0.277, canary);
    if (phones)
      g.box(0.012 * s, 0.387, 0.02, 0.072, 0.557, 0.127, midnight).box(
        -0.121 * s,
        0.586,
        0,
        0.077,
        0.49,
        0.114,
        ink,
        0,
        0,
        s * 0.796
      );
    const tassel = head.node(s * 0.758, 0.289, 0.542);
    tassel
      .box(0, -0.126, 0.026, 0.023, 0.281, 0.027, gold)
      .box(0, -0.301, 0.03, 0.102, 0.103, 0.084, gold, 0, 0, 0.785, 0.31);
    shine(tassel, 0, -0.292, 0.054, 0.137, white);
  }
  if (phones) head.box(0, 1.636, 0.212, 1.198, 0.119, 0.201, midnight);
  starClip(head, -0.634, 0.926, 0.716, 0.476).rot(0, -0.186, 0.18);
  for (let i = 0; i < 2; i++)
    head.box(0.653, 0.878 - i * 0.103, 0.698, 0.268, 0.054, 0.047, i ? teal : gold, 0, 0, -0.289, 0.2);
  // Small tapered hair spikes with a floating four-point pin.
  head
    .box(0.151, 1.423, -0.026, 0.163, 0.266, 0.095, light, 0, 0, 0.498)
    .box(0.005, 1.543, -0.024, 0.258, 0.069, 0.093, white, 0, 0, -0.21);
}
function costume(body, pink) {
  const outer = pink ? berry : marine,
    inner = pink ? 0xff728e : teal;
  body
    .box(0, 1.812, 0, 0.318, 0.421, 0.332, peach)
    .box(0, 1.669, 0, 0.366, 0.081, 0.367, ink)
    .box(0, 1.574, 0.016, 0.843, 0.192, 0.503, outer)
    .box(0, 1.356, 0, 0.692, 0.448, 0.506, ink)
    .box(0, 1.233, 0, 0.649, 0.273, 0.48, midnight)
    .box(0, 1.106, 0, 0.739, 0.12, 0.535, gold)
    .box(0, 1.112, 0.017, 0.762, 0.076, 0.535, inner);
  for (const s of sides) {
    body
      .box(s * 0.31, 1.421, 0.067, 0.206, 0.402, 0.519, white, 0, 0, -s * 0.192)
      .box(s * 0.249, 1.524, 0.317, 0.104, 0.342, 0.089, opal, 0, 0, -s * 0.326)
      .box(s * 0.303, 1.254, 0.333, 0.207, 0.056, 0.051, gold, 0, 0, s * 0.185)
      .box(s * 0.196, 1.505, 0.367, 0.242, 0.164, 0.077, inner, 0, 0, s * 0.296)
      .box(s * 0.432, 1.596, -0.027, 0.257, 0.129, 0.536, ink)
      .box(s * 0.437, 1.669, -0.032, 0.309, 0.071, 0.559, canary);
    for (let i = 0; i < 3; i++)
      body.box(s * (0.357 + i * 0.079), 1.569, 0.256, 0.049, 0.196 + i * 0.025, 0.061, gold);
    const cuff = body.node(s * 0.183, 1.178, 0.291);
    for (let i = 0; i < 5; i++)
      cuff.box(
        i * 0.056 * s - 0.123 * s,
        -0.053 * sin((i * PI) / 4),
        0.051,
        0.027,
        0.03,
        0.056,
        canary,
        0,
        0,
        0,
        0.388
      );
  }
  starClip(body, 0, 1.526, 0.412, 0.298);
  shine(body, 0.02, 1.135, 0.342, 0.158, ice);
  // Layered pleats, with a double gold edge and alternate enamel inserts.
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20,
      l = 0.012 * cos(a * 4) + 0.04 * cos(a);
    const g = body.node(0.353 * sin(a), 1.064, 0.252 * cos(a)).rot(-0.486 - 0.071 * cos(a), a);
    g.box(0, -0.217, 0, 0.197, 0.482 - l, 0.136, i % 2 ? ink : lapis)
      .box(0, -0.37 + l, 0.077, 0.201, 0.044, 0.032, gold)
      .box(0, -0.457 + l, 0.002, 0.229, 0.093, 0.165, i % 2 ? white : opal)
      .box(0, -0.29 + l, 0.064, 0.178, 0.127, 0.03, i % 3 ? outer : inner);
    if (i % 3 === 1) shine(g, 0, -0.227 + l, 0.108, 0.081, canary);
  }
  const ribbons = sides.map((s) => {
    const g = body.node(s * 0.324, 1.094, -0.261);
    g.box(0, -0.452, 0, 0.235, 0.932, 0.099, inner)
      .box(s * 0.114, -0.451, 0.019, 0.061, 0.919, 0.093, canary)
      .box(0, -0.902, 0, 0.205, 0.159, 0.079, outer);
    shine(g, 0, -0.728, 0.071, 0.142, canary);
    return g;
  });
  // Boots are attached to the stage root, independent of the torso.
  // Scale the stocking between the skirt and the top of the boot, never
  // the shoe itself. The soles don't shear as she bends to the audience.
  const feet = sides.map((s) => {
    const shin = style(body.parent.node(), 'sleeve');
    shin.box(0, 0, 0, 0.231, 1, 0.247, midnight);
    const g = style(body.parent.node(s * 0.193, 0.886, 0), 'boot');
    g.box(0, -0.54, 0.001, 0.264, 0.37, 0.294, white)
      .box(0, -0.393, 0, 0.286, 0.101, 0.308, outer)
      .box(0, -0.354, 0, 0.298, 0.037, 0.321, gold)
      .box(0, -0.658, 0.052, 0.297, 0.192, 0.369, opal)
      .box(0, -0.752, 0.091, 0.328, 0.163, 0.501, white)
      .box(0, -0.828, 0.096, 0.343, 0.062, 0.531, ink)
      .box(0, -0.866, 0.097, 0.347, 0.029, 0.534, gold);
    shine(g, 0, -0.549, 0.166, 0.138, inner);
    return { boot: g, shin };
  });
  return { ribbons, feet };
}
export function vocalist(root, phones, pink) {
  const body = root.node(),
    head = body.node(0, 1.924, 0);
  style(head.node(), 'face').box(0, 0.495, 0.085, 1.387, 1.147, 1.067, 0xffd5b7);
  style(body, 'cap');
  const look = eyes(head),
    sway = tresses(head);
  monitor(head, phones);
  const { ribbons, feet } = costume(body, pink);
  return {
    body,
    head,
    feet,
    move(t, ph, leap, bow, expression) {
      look(t, expression);
      sway(ph, leap, bow);
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        ribbons[i].rot(
          0.347 + 0.24 * leap + 0.17 * sin(ph * 0.77) - 0.63 * bow,
          0,
          s * (0.435 + 0.127 * cos(ph + i) + 0.363 * leap)
        );
      }
    },
  };
}
// The guitarist's star sits on a sprung radio aerial. The same little heart
// is the last point of light after curtain call.
export function guitarist(root) {
  const body = root.node(),
    head = body.node(0, 1.239, 0);
  const feet = [],
    hair = [],
    eyes = [];
  const coal = 0x21203c,
    deep = 0x171830,
    mauve = 0x363654,
    scarlet = 0xee3b50;
  head
    .box(0, 0.008, 0, 1.845, 1.185, 1.142, coal)
    .box(0, 0.551, -0.04, 1.571, 0.323, 1.065, mauve)
    .box(0, -0.524, 0.019, 1.552, 0.347, 1.11, coal)
    .box(0, -0.489, 0.426, 1.184, 0.343, 0.317, 0x2b263e)
    .box(0, 0.126, 0.568, 1.519, 0.766, 0.097, coal)
    .box(0, -0.156, 0.652, 0.117, 0.054, 0.046, 0xff8970);
  const beam = head.node(0.221, 0.698, -0.085);
  hair.push(beam);
  beam.box(0, 0.247, 0.02, 0.068, 0.49, 0.092, 0x6577a3).box(0, 0.029, 0.051, 0.189, 0.108, 0.151, midnight);
  heart(beam, 0, 0.536, 0.032, 0.057, 0xff4c6a, 1.123);
  for (const d of sides) {
    const ear = head.node(0.582 * d, 0.563, -0.037).rot(0, 0.097 * d, -0.145 * d);
    for (let i = 0; i < 6; i++) {
      ear
        .box(0.024 * i * d, 0.107 * i, 0, 0.571 - i * 0.081, 0.145, 0.501 - i * 0.039, i > 2 ? coal : mauve)
        .box(0.024 * i * d, 0.103 * i, 0.177, 0.383 - i * 0.061, 0.115, 0.152, i > 3 ? gold : 0xfd7756);
    }
    const open = head.node(0.382 * d, 0.043, 0.612),
      shut = head.node(0.391 * d, 0.04, 0.622);
    open
      .box(0, 0, 0, 0.307, 0.293, 0.031, 0xed9a29)
      .box(0, -0.042, 0, 0.236, 0.298, 0.037, gold)
      .box(0, -0.123, 0.032, 0.209, 0.095, 0.029, 0xffef8b, 0, 0, 0, 0.776)
      .box(-d * 0.036, 0.024, 0.057, 0.145, 0.261, 0.026, deep)
      .box(-0.078, 0.083, 0.092, 0.094, 0.073, 0.022, white, 0, 0, 0, 1.01)
      .box(0.126 * d, 0.147, 0.043, 0.15, 0.053, 0.029, gold, 0, 0, 0.395 * d);
    shut
      .box(0, 0.058, 0, 0.207, 0.057, 0.055, canary)
      .box(-0.115, 0.01, 0, 0.069, 0.116, 0.051, canary)
      .box(0.12, 0.01, 0, 0.067, 0.114, 0.051, canary);
    eyes.push({ open, shut });
    head
      .box(0.094 * d, -0.214, 0.646, 0.104, 0.041, 0.051, 0xffca8f, 0, 0, d * 0.39)
      .box(0.848 * d, 0.007, 0.03, 0.157, 1.112, 1.049, mauve);
    for (let i = 0; i < 2; i++)
      head.box(0.721 * d, -0.194 - i * 0.089, 0.618, 0.298, 0.025, 0.03, 0x8f99c3, 0, 0, d * (0.193 - 0.323 * i));
    head.box(d * 0.632, -0.167, 0.646, 0.158, 0.05, 0.038, 0xda4b54);
    const leg = body.node(d * 0.46, 0.472, 0.04);
    leg
      .box(0, -0.157, 0, 0.365, 0.409, 0.366, deep)
      .box(0, -0.346, 0.055, 0.411, 0.208, 0.513, scarlet)
      .box(0, -0.292, 0.31, 0.324, 0.079, 0.076, canary)
      .box(0, -0.449, 0.067, 0.43, 0.065, 0.553, white);
    feet.push(leg);
    body
      .box(d * 0.724, 0.669, 0.043, 0.331, 0.628, 1.056, marine)
      .box(d * 0.682, 0.643, 0.47, 0.199, 0.51, 0.241, teal, 0, 0, d * 0.21)
      .box(d * 0.793, 0.426, 0.06, 0.108, 0.093, 1.072, gold);
  }
  starClip(head, -0.532, 0.518, 0.613, 0.389);
  for (let i = 0; i < 3; i++)
    head.box(0.522 + i * 0.06, 0.438, 0.598, 0.024, 0.158, 0.044, i ? gold : teal, 0, 0, 0.578, 0.446);
  body.box(0, 0.63, 0.016, 1.537, 0.658, 0.937, ink).box(0, 0.521, 0.484, 1.145, 0.19, 0.171, white);
  const tail = body.node(-0.649, 0.621, -0.241);
  for (let i = 0; i < 8; i++)
    tail.box(-0.107 * i, 0.014 * i * i, -0.069 * i, 0.165, 0.18 + 0.018 * i, 0.153, i === 7 ? gold : coal);
  return {
    root,
    head,
    body,
    feet,
    hair,
    tail,
    blink(t, closed) {
      for (const e of eyes) {
        e.open.visible = !closed && mod(t + 0.34, 3.317) > 0.12;
        e.shut.visible = !e.open.visible;
      }
      tail.rotation.z = 0.363 * sin(t * 4.36);
    },
  };
}
