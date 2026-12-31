import { T, sin, cos, clip, PI, mod, tint } from '../world.js';
import { arm, bag } from '../sky/players.js';
import { orient, worldAt } from '../sky/motion.js';
import { sidePocket } from './tokens.js';
import { star } from '../cast.js';

const dark = 0x28233a,
  leather = 0x4b3747,
  bronze = 0xc65f34,
  tip = 0x893c2c,
  hair = 0xab4727,
  skin = 0xffcfaa,
  collar = 0xf9efe1,
  blue = 0x35455e,
  seam = 0x566e83,
  gold = 0xfab54c,
  sides = [-1, 1];

// Keep her asymmetric star and double barrette. The fringe is swept aside now,
// the plaits go into a low knot. A single spine pivots above articulating legs.
function portrait(head, sleepwear) {
  head
    .box(0, 0.414, 0.027, 1.174, 1.098, 1.094, skin)
    .box(0, -0.057, 0.05, 1.016, 0.185, 0.985, skin)
    .box(0, 0.58, -0.19, 1.34, 1.16, 0.93, hair)
    .box(0, 0.962, -0.043, 1.342, 0.312, 1.225, hair)
    .box(0, 1.122, -0.04, 1.119, 0.16, 1.063, bronze)
    .box(0, 1.195, -0.04, 0.8, 0.061, 0.79, 0xdb713d);
  // The tied hair rests flat against the back of the head on the pillow.
  const knot = head.node(0.14, 0.163, sleepwear ? -0.662 : -0.795);
  if (sleepwear) knot.size(1, 1, 0.638);
  knot
    .box(0, 0.15, 0.076, 0.832, 0.385, 0.486, 0x2b3247)
    .box(0, -0.017, -0.121, 0.849, 0.669, 0.627, tip)
    .box(0.032, -0.017, -0.145, 0.732, 0.768, 0.74, hair)
    .box(0, 0.176, -0.281, 0.801, 0.218, 0.468, bronze)
    .box(0.39, 0.176, -0.298, 0.08, 0.16, 0.41, gold);
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.122,
      length = [0.62, 0.46, 0.34, 0.266, 0.331, 0.399, 0.455, 0.499, 0.54, 0.571, 0.702][i + 5];
    head
      .box(
        x - 0.042,
        1.086 - length / 2,
        0.559 - Math.abs(i) * 0.007,
        0.151,
        length,
        0.156,
        tint(bronze, 0.95 + 0.08 * sin(i * 3.77)),
        0,
        0,
        -0.29
      )
      .box(
        x - 0.059,
        0.936 + 0.053 * cos(i * 0.62),
        0.642 - Math.abs(i) * 0.007,
        0.126,
        0.059,
        0.023,
        tint(0xea9047, 0.97 + cos(i * 4) * 0.06),
        0,
        0,
        -0.23
      )
      .box(
        x,
        0.526,
        -0.625,
        0.134,
        1.111 - 0.023 * Math.abs(i),
        0.121,
        tint(hair, 0.94 + 0.09 * cos(i * 2.2)),
        0,
        0,
        0.031 * i
      );
  }
  const features = sides.map((d) => {
    const ear = head.node(d * 0.498, 1.018, -0.159).rot(-0.12, d * 0.13, -d * 0.23);
    for (let j = 0; j < 5; j++) {
      const w = 0.393 - j * 0.069;
      ear
        .box(d * j * 0.017, j * 0.101, 0, w, 0.129, 0.315 - 0.04 * j, j > 2 ? 0x4d2d35 : tip)
        .box(d * j * 0.017, j * 0.101, 0.12, w * 0.73, 0.109, 0.144, j < 3 ? 0xe98850 : 0x643331);
    }
    head
      .box(0.61 * d, 0.479, -0.06, 0.194, 1.15, 1.06, tip)
      .box(0.603 * d, 0.417, 0.425, 0.141, 1.093, 0.288, bronze, 0, 0, d * 0.051)
      .box(0.576 * d, 0.096, 0.533, 0.081, 0.606, 0.161, hair, 0, 0, d * 0.058)
      .box(0.641 * d, 0.128, 0.149, 0.169, 0.295, 0.18, skin)
      .box(0.659 * d, -0.042, 0.216, 0.09, 0.09, 0.086, gold, 0, 0, 0.785, 0.36)
      .box(d * 0.393, 0.195, 0.587, 0.161, 0.047, 0.026, 0xe68d79)
      .box(d * 0.323, 0.235, 0.591, 0.153, 0.027, 0.021, 0xdd8e72, 0, 0, d * 0.069);
    const eye = head.node(0.296 * d, 0.375, 0.596);
    eye
      .box(0, 0, 0, 0.144, 0.184, 0.04, dark)
      .box(0, -0.047, 0.023, 0.12, 0.071, 0.027, 0x864023)
      .box(-0.026, 0.045, 0.042, 0.053, 0.056, 0.011, 0xfff5dc, 0, 0, 0, 0.95)
      .box(0.031, -0.042, 0.045, 0.025, 0.026, 0.012, gold, 0, 0, 0, 0.44);
    const lid = head.node();
    lid
      .box(0, 0, 0.628, 0.224, 0.046, 0.044, dark)
      .box(d * 0.104, 0.014, 0.63, 0.092, 0.039, 0.026, dark, 0, 0, d * 0.21);
    const brow = head.node(d * 0.304, 0.556, 0.6);
    brow
      .box(0, 0, 0, 0.227, 0.032, 0.044, 0x753326)
      .box(d * 0.134, -0.016, 0, 0.069, 0.026, 0.033, tip, 0, 0, -d * 0.31);
    const lip = head.node(0.076 * d, 0.104, 0.593);
    lip.box(0, 0, 0, 0.065, 0.026, 0.027, 0x91424b);
    return { eye, lid, brow, lip, d };
  });
  head.box(0, 0.106, 0.59, 0.111, 0.03, 0.037, 0x8b3744).box(0, 0.091, 0.587, 0.127, 0.014, 0.019, 0xf69884);
  star(head, 0.54, 0.762, 0.715, 0.34, 0xffc537, 0.48);
  head
    .box(0.55, 0.762, 0.798, 0.11, 0.11, 0.052, 0xfff0aa, 0, 0, 0.785, 0.64)
    .box(-0.589, 0.67, 0.666, 0.233, 0.049, 0.063, collar, 0, 0, 0.52)
    .box(-0.58, 0.76, 0.661, 0.235, 0.051, 0.063, 0x47aeb1, 0, 0, 0.52);
  const tear = head.node();
  tear
    .box(0, 0, 0, 0.069, 0.092, 0.049, 0x83dbff, 0, 0, 0, 0.65)
    .box(-0.011, 0.012, 0.027, 0.034, 0.049, 0.019, 0xdbffff, 0, 0, 0, 1.08)
    .box(-0.009, 0.04, -0.003, 0.043, 0.061, 0.03, 0xa9e9ff, 0, 0, 0, 0.84);
  return (t, { shut = 0, smile = 0, sad = 0.51, gaze = 0, down = 0.1, wet = 0, drop = 0, blink = true }) => {
    const shutTime = mod(t + 1.22, 3.907);
    const closed = Math.max(+shut, blink ? clip(1 - Math.abs(shutTime - 0.079) / 0.082) : 0);
    for (const { eye, lid, brow, lip, d } of features) {
      const aperture = 1 - 0.13 * sad - 0.2 * smile;
      eye
        .at(0.296 * d + 0.044 * gaze, 0.375 - 0.026 * down, 0.596)
        .size(1, 0.005 + 0.995 * (1 - closed) * aperture, 1);
      lid
        .at(0.296 * d, 0.375 + 0.08 * (1 - closed) * aperture - 0.021 * closed - 0.026 * down, 0)
        .rot(0, 0, d * (0.026 + 0.08 * smile - 0.1 * closed));
      brow.at(0.3 * d, 0.538 + 0.044 * sad + 0.02 * smile, 0.601).rot(0, 0, -d * (0.05 + 0.315 * sad));
      lip
        .at(d * 0.073, 0.106 + 0.023 * smile - 0.018 * sad + (d > 0 ? 0.014 * smile : 0), 0.593)
        .rot(0, 0, d * (0.45 * smile - 0.32 * sad));
    }
    tear.visible = wet > 0.005;
    tear
      .at(-0.37 - 0.021 * drop, 0.289 - 0.412 * drop, 0.626)
      .size(wet * (1 - 0.22 * drop), wet * (1 + 0.43 * drop), wet);
  };
}
export function adult(o, { sleepwear = false } = {}) {
  const root = o.w.node(),
    body = root.node(),
    head = body.node(0, 1.601, 0.032);
  head.name = 'face';
  body.name = 'suit';
  if (o.w.exploring) {
    root.userData.character = true;
    o.w.cast.push({ root, height: 4.8 });
  }
  const expression = portrait(head, sleepwear),
    coat = body.node();
  if (sleepwear) {
    // Soft collar, light piping and buttons continue around the shoulder
    // in the side-lying pose. The body and limbs use the usual skeleton.
    coat
      .box(0, 0.582, 0, 1.067, 1.527, 0.679, 0x697ca5)
      .box(0, 1.208, 0.012, 1.159, 0.269, 0.663, 0x7287ad)
      .box(0, 1.426, 0.036, 0.416, 0.454, 0.361, 0xf7b087)
      .box(0, 0.639, 0.341, 0.057, 1.149, 0.047, 0xcbdce1);
    for (const d of sides) coat.box(d * 0.181, 1.258, 0.341, 0.435, 0.165, 0.071, 0xdae0ed, 0, 0, d * 0.476);
    for (let j = 0; j < 4; j++) coat.box(0.019, 1.026 - j * 0.236, 0.383, 0.057, 0.058, 0.034, 0xfff1cd);
  } else {
    coat
      .box(0, 0.678, 0, 1.042, 1.29, 0.656, blue)
      .box(0, 1.226, 0.015, 1.151, 0.242, 0.642, blue)
      .box(0, 0.326, 0.008, 0.949, 0.487, 0.699, blue)
      .box(0, 0.036, 0.009, 1.11, 0.447, 0.72, blue)
      .box(0, 1.432, 0.035, 0.367, 0.433, 0.351, 0xe79672)
      .box(0, 1.012, 0.345, 0.44, 0.748, 0.093, collar)
      .box(0, 0.778, 0.399, 0.233, 0.313, 0.063, 0x597b87)
      .box(0, 1.174, 0.424, 0.166, 0.198, 0.107, 0x347478, 0, 0, 0.784)
      .box(0, 0.157, 0.374, 0.044, 0.627, 0.033, 0x1d3455);
    for (const d of sides) {
      coat
        .box(d * 0.17, 1.258, 0.402, 0.257, 0.17, 0.101, collar, 0, 0, d * 0.424)
        .box(d * 0.293, 1.091, 0.393, 0.198, 0.633, 0.161, seam, 0, 0, -d * 0.272)
        .box(d * 0.174, 0.77, 0.426, 0.182, 0.699, 0.134, 0x455d74, 0, 0, -d * 0.475)
        .box(d * 0.337, 0.213, 0.381, 0.315, 0.054, 0.065, seam, 0, 0, d * 0.118);
    }
    for (const y of [0.078, 0.316, 0.558]) coat.box(0.06, y, 0.407, 0.06, 0.063, 0.059, 0xad9879);
  }
  const legs = sides.map((d) => {
    const thigh = root.node(),
      shin = root.node(),
      foot = root.node();
    thigh.box(0, 0, 0, 0.454, 1.144, 0.508, 0x2e3049);
    shin.box(0, 0, 0, 0.379, 1.116, 0.439, 0x313649).box(0, -0.358, 0.018, 0.406, 0.161, 0.438, 0x404254);
    foot
      .box(0, 0.109, 0.084, 0.422, 0.172, 0.73, leather)
      .box(0, 0.175, -0.011, 0.408, 0.226, 0.487, dark)
      .box(0, 0.083, 0.303, 0.408, 0.122, 0.377, dark)
      .box(0, 0.076, -0.137, 0.363, 0.146, 0.322, 0x171c33)
      .box(0, 0.187, 0.226, 0.239, 0.036, 0.029, 0xb88b65);
    foot.name = 'shoe' + d;
    thigh.name = shin.name = 'leg' + d;
    return { d, thigh, shin, foot };
  });
  const hands = sides.map((d) =>
    arm(body, d, {
      tailored: true,
      shoulder: [d * 0.611, sleepwear && d > 0 ? 1.045 : 1.203, 0.042],
      length: 0.748,
      fabric: sleepwear ? 0x7386ab : blue,
      cuff: 0xc8d3cf,
    })
  );
  const laptop = body.node(),
    lug = laptop.node(0.061, 0.514, -0.703);
  lug.name = 'rucksack';
  lug
    .box(0, 0, 0, 1.092, 1.327, 0.547, 0x1d263b)
    .box(0, -0.194, -0.265, 1.053, 0.647, 0.206, 0x282d40)
    .box(0, 0.211, -0.261, 1.08, 0.502, 0.156, 0x373c4f)
    .box(0, 0.626, 0, 1.007, 0.172, 0.515, 0x304057)
    .box(0.512, 0.068, -0.157, 0.044, 1.083, 0.101, 0x738196)
    .box(0.426, 0.012, -0.355, 0.176, 0.051, 0.076, 0xc4a86e);
  for (const d of sides)
    laptop
      .box(d * 0.442, 1.047, 0.464, 0.154, 0.781, 0.121, 0x212c40)
      .box(d * 0.441, 1.394, 0.002, 0.163, 0.134, 0.981, 0x233049)
      .box(d * 0.453, 0.961, 0.539, 0.163, 0.087, 0.041, 0x9caaaf)
      .box(d * 0.541, 0.53, 0.295, 0.116, 0.475, 0.139, 0x29364a, 0, 0, d * 0.417);
  for (const d of sides)
    lug.line(0.441 * d - 0.061, 0.812, 0.294, 0.409 * d - 0.061, 0.637, 0.204, 0.112, 0x233049);
  const charm = laptop.node(0.468, 0.91, 0.596);
  charm.box(0, -0.071, 0, 0.026, 0.161, 0.027, 0xbda477);
  for (let i = 0; i < 8; i++)
    charm.box(
      0.076 * sin((i * PI) / 4),
      -0.193 + 0.076 * cos((i * PI) / 4),
      0,
      0.069,
      0.069,
      0.061,
      0xffbd44,
      0,
      0,
      0,
      0.439
    );
  charm.box(0, -0.193, 0.011, 0.086, 0.086, 0.071, 0x773e2e);
  const pack = bag(body),
    strap = body.node();
  sidePocket(pack, true);
  strap
    .box(0.446, 1.102, 0.449, 0.127, 0.743, 0.115, 0xdb7a2e, 0, 0, -0.052)
    .box(0.456, 1.398, 0.012, 0.146, 0.103, 0.91, 0xf1aa3f)
    .box(0.457, 0.934, 0.517, 0.152, 0.123, 0.054, gold)
    .box(0.526, 0.61, 0.358, 0.133, 0.516, 0.144, 0xb95521, 0, 0, 0.444);
  strap.line(0.455, 1.396, -0.397, 0.511, 0.774, -0.637, 0.146, 0xdb7824);
  strap.line(0.579, 0.399, 0.321, 0.709, 0.114, -0.534, 0.128, 0xc3621c);
  root.visible = false;
  const a = {
    root,
    body,
    head,
    pack,
    hands,
    pos: (x = 0, y = 0, z = 0) => worldAt(body, x, y, z),
    eye: () => worldAt(head, 0, 0.371, 0.592),
    palm: (i) => hands[i].point(),
    hand: (i) => worldAt(hands[i].palm, 0, 0, 0),
    touch(i, p, ...rot) {
      const v = body.worldToLocal(new T.Vector3(...p));
      hands[i].place([...v.toArray(), ...rot]);
      return a;
    },
    at(x, y, z, opt = {}) {
      const { ph } = o,
        t = o.live ?? o.t,
        {
          yaw = 0,
          lean = 0,
          turn = 0,
          tilt = 0,
          nod = 0,
          roll = 0,
          step = 0,
          crouch = 0,
          seat = 0,
          phase = ph,
          right,
          left,
          bag: carry = false,
          breath = 1,
          scale = 1,
        } = opt;
      const sw = sin(phase) * step,
        idle = breath * sin(t * 3.155),
        knee = clip(crouch + seat),
        hip = 1.841 - 1.278 * crouch - 0.795 * seat + Math.abs(sw) * 0.114 + 0.014 * idle,
        pitch = lean + 0.19 * crouch + 0.166 * step;
      root.visible = true;
      root.at(x, y, z).rot(0, yaw, 0).size(scale);
      body.at(0, hip, -0.379 * crouch - 0.32 * seat).rot(pitch, -sw * 0.099, roll + 0.031 * sw);
      head.rot(nod - 0.67 * pitch + 0.018 * idle, turn + 0.012 * idle, tilt + 0.016 * idle + 0.04 * sw);
      expression(t, opt);
      for (const { d, thigh, shin, foot } of legs) {
        const u = d * sw,
          h = [d * 0.288, hip, -0.379 * crouch - 0.32 * seat];
        const f = [
          d * (0.308 + 0.15 * crouch),
          0.19 + Math.max(0, d * cos(phase)) * Math.abs(step) * 0.617,
          0.75 * u + 0.234 * crouch + 0.77 * seat,
        ];
        const dz = f[2] - h[2],
          dy = f[1] - h[1],
          len = Math.hypot(dy, dz);
        const mid = Math.sqrt(Math.max(0.003, 0.834 ** 2 - len * len * 0.25));
        const joint = [
          d * (0.309 + 0.194 * crouch),
          0.5 * (h[1] + f[1]) + (mid * dz) / len,
          (h[2] + f[2]) * 0.5 - (mid * dy) / len,
        ];
        orient(thigh, h, joint);
        orient(shin, joint, f);
        foot.at(f[0], f[1] - 0.19, f[2]).rot(-0.094 * u + 0.216 * (f[1] - 0.19), d * (0.076 + 0.156 * knee), 0);
        const swing = step ? [-d * 0.07, 0.395 * Math.abs(sw), -0.85 * u] : [0, 0, 0.078];
        const hand = d > 0 ? left : right;
        hands[d > 0 ? 1 : 0].place(
          hand ?? [
            d * (0.806 + 0.224 * knee + (opt.handRoom ?? 0)) + swing[0],
            -0.168 + swing[1] + knee * 0.742,
            0.206 + (carry && d > 0 && opt.handRoom ? 0.231 + 0.43 * swing[2] : swing[2]) + 0.59 * knee,
            0.45,
            0.96,
            0,
            0.168 * d,
          ]
        );
      }
      laptop.visible = !!opt.work;
      laptop.at(0, -0.084 + 0.06 * Math.abs(sw) + 0.096 * (opt.hoist ?? 0), 0);
      charm.rot(0.091, 0, 0.22 * sin(t * 5.42) - 0.378 * sw);
      pack.visible = strap.visible = !!carry;
      pack
        .at(0.478, 0.357 + 0.015 * Math.abs(sw), -0.747)
        .rot(-0.015, PI - 0.32, 0.062 + 0.034 * sw)
        .size(0.85);
      return a;
    },
  };
  return a;
}
