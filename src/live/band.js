import { T, PI, sin, cos, mix, smooth, mod, bump, range } from '../world.js';
import { vocalist, guitarist } from './idol.js';
import { star, heart } from '../cast.js';
import { disc, ring, halo } from '../lantern.js';
import { orient, lerp, bell } from '../sky/motion.js';
import { acting, audience, flight, walk, gesture } from './expression.js';
import { hits, bracket, picking, keyPose } from './pulse.js';
import { style, finishIdol } from './enamel.js';

const white = 0xfff5dc,
  ink = 0x221b3c,
  navy = 0x283469,
  gold = 0xffbb36,
  red = 0xf13c4d,
  skin = 0xffd4ab,
  mint = 0x22dbbc,
  steel = 0x9cadca;
const sides = [-1, 1];
function puppet(n, x, z, s = 1, h = 3.45) {
  const root = n.node(x, 0, z, s);
  if (n.world.exploring) {
    root.userData.character = true;
    n.world.cast.push({ root, height: h });
  }
  return root;
}
function mic(n) {
  const h = style(n.node(), 'grille');
  h.box(0, 0, 0, 0.113, 0.49, 0.116, ink)
    .box(0, -0.246, 0, 0.129, 0.07, 0.134, gold)
    .box(0, 0.15, 0, 0.146, 0.046, 0.141, gold, 0, 0, 0, 0.45)
    .box(0, 0.14, 0.059, 0.064, 0.095, 0.035, mint, 0, 0, 0, 1.2)
    .box(0, 0.252, 0, 0.235, 0.176, 0.235, steel)
    .box(0, 0.348, 0, 0.191, 0.042, 0.192, 0xdde7f4)
    .box(0, 0.242, 0, 0.248, 0.024, 0.249, ink);
  for (let i = -2; i <= 2; i++)
    for (let j = 0; j < 3; j++) h.box(i * 0.038, 0.277 + j * 0.023, 0.121, 0.019, 0.011, 0.007, navy);
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) h.box(i * 0.035, 0.374, j * 0.035, 0.021, 0.012, 0.021, 0x39506b);
  h.box(0, 0.349, 0, 0.215, 0.017, 0.215, 0x547495);
  star(h, 0.014, -0.122, 0.069, 0.122, gold, 1);
  const grille = h.node(0, 0.369, 0);
  return (xyz, top) => {
    h.at(...xyz);
    h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...top).sub(h.position).normalize());
    return grille;
  };
}
// The elbow follows a bent two-link chain. Both the pick and the fingers are
// driven by the instrument in its local space, including during neck slides.
function arm(n, sign, c1, c2, fist, thick = 0.23) {
  const bars = [c1, c2].map((c, i) => {
    const g = style(n.node(), 'sleeve');
    g.box(0, 0, 0, thick, 1, thick, c)
      .box(0, 0.31, 0, thick * 1.08, 0.19, thick * 1.08, i ? gold : c2)
      .box(0, 0.447, 0, thick * 1.1, 0.105, thick * 1.11, i ? white : c1);
    return g;
  });
  const palm = style(n.node(), 'mitten'),
    joint = style(n.node(), 'mitten');
  joint.box(0, 0, 0, thick, thick, thick, c1);
  palm
    .box(0, 0, 0, thick * 0.99, thick * 0.93, thick * 1.02, fist)
    .box(-sign * thick * 0.46, thick * 0.24, 0.06, 0.09, 0.11, 0.109, fist);
  return {
    palm,
    move(a, b, bend = [sign * 0.2, -0.18, 0.065], twist = 0) {
      const m = lerp(a, b, 0.51).map((k, i) => k + bend[i]);
      orient(bars[0], a, m);
      orient(bars[1], m, b);
      joint.at(...m);
      palm.at(...b).rot(0, 0, twist);
    },
  };
}
const inParent = (n, xyz) => new T.Vector3(...xyz).applyQuaternion(n.quaternion).add(n.position).toArray();
const childSpace = (n, xyz) =>
  new T.Vector3(...xyz).sub(n.position).applyQuaternion(n.quaternion.clone().invert()).toArray();
function singer(o, x, z, stand, phones) {
  const root = puppet(o.deck, x, z, 1, 3.63);
  const { body, head, feet, move } = vocalist(root, phones, o.scene.chapter === 6);
  const [hand, free] = sides.map((s) => arm(body, s, white, 0x197b9d, skin, 0.207));
  const leadMic = mic(body);
  const fingers = range(3, (i) => {
    const q = style(free.palm.node(0.064, -0.052 + i * 0.054, 0.013), 'mitten');
    q.box(0.069, 0, 0.012, 0.167, 0.06, 0.113, skin);
    return q;
  });
  const lips = head.node(0, 0.15, 0.646);
  const rig = { root, body, head, lips, feet, hand: hand.palm, free: free.palm };
  o.w.lead = rig;
  const stalk = root.node();
  if (stand) {
    const plate = stalk.node(-0.353, 0.032, 1.021).rot(-PI / 2);
    disc(plate, 0, 0, 0, 0.34, 0.063, ink, 0, 16);
    ring(plate, 0, 0, 0.04, 0.279, 0.022, 0.027, gold, 0.4, 24);
    stalk.box(-0.353, 0.793, 1.021, 0.043, 1.553, 0.043, ink).box(-0.353, 1.48, 1.021, 0.06, 0.054, 0.06, gold);
    stalk.line(-0.353, 1.563, 1.02, -0.305, 1.665, 0.98, 0.064, steel);
    if (phones) ring(stalk, -0.219, 1.837, 1.019, 0.192, 0.024, 0.021, ink, 0.05, 26);
  }
  finishIdol(root);
  return (k) => {
    const { live: t, raw: r, ph, id } = o;
    const pose = acting(o, k);
    const { v, expression, headTilt, turn, belt, alive, attack } = pose;
    const { jump: leap, bow, give } = k;
    const walkPose = id === 'heart' ? walk(r) : null;
    const sway = sin(ph - 0.318);
    const slow = sin(ph * 0.5 + 0.443);
    const step = walkPose ? walkPose.weight : (0.79 * sway + 0.21 * slow) * alive;
    const lean = give * 0.207 + bow * 0.773 + (stand ? 0.067 : 0);
    const duck = give * 0.168 + k.load;
    const breath = expression.breath;
    const up = (0.031 - 0.029 * cos(ph * 2 - 0.472)) * alive - 0.024 * attack + 0.035 * breath;
    const hip = 0.896;
    root.at(k.x, k.y + leap, k.z).rot(0, k.yaw);
    body.rot(
      0.013 +
        lean +
        0.026 * cos(ph * 2 + 0.239) * alive -
        0.147 * belt +
        0.061 * (bell(r, 157.453, 0.119) + bell(r, 158.549, 0.131)),
      -0.041 * step + 0.123 * give,
      -0.065 * step + k.tilt + 0.03 * slow * alive
    );
    const shift = new T.Vector3(0, hip, 0).applyQuaternion(body.quaternion);
    body.at(
      (walkPose ? 0.128 : 0.093) * step - shift.x,
      hip - shift.y + up - duck - 0.06 * bow,
      -shift.z - 0.118 * bow + 0.061 * give - 0.19 * k.load * smooth(0, 0.13, k.load)
    );
    head.rot(
      0.058 * cos(ph * 2 + 0.483) * alive -
        0.038 * expression.jaw -
        0.117 * belt -
        0.084 * give +
        0.102 * bow +
        pose.chin -
        0.071 * breath -
        0.022 * attack,
      turn,
      headTilt + 0.053 * give
    );
    move(t, ph, leap, bow, expression);
    for (const [j, s] of sides.entries()) {
      const { shin, boot } = feet[j];
      const p = walkPose?.feet[j];
      const tap = (0.034 + 0.013 * o.weight) * Math.max(0, s * step) * alive * (stand ? 0.24 : 1) * (1 - bow);
      const tuck = leap * smooth(0, 0.396, leap);
      const toe = p?.toe ?? tuck * (j ? 0.397 : -0.192) - 0.104 * tap;
      const z = p ? p.z - k.z : (j ? 0.073 : -0.095) + tuck * (j ? -0.285 : 0.307);
      const x = s * ((p ? 0.215 : 0.272) + 0.206 * tuck);
      const y = (p?.y ?? tap) + tuck * (j ? 0.215 : 0.093);
      boot.rot(toe, s * (0.092 + 0.155 * leap), s * 0.16 * leap);
      const ankle = new T.Vector3(0, -0.88, 0.097).applyQuaternion(boot.quaternion);
      boot.at(x - ankle.x, y - ankle.y, z - ankle.z);
      const thigh = inParent(body, [0.185 * s, 0.943, 0]);
      orient(shin, inParent(boot, [0, -0.391, 0]), thigh);
    }
    // Grip follows the mouth as the head turns. During a hand-off the
    // grille faces the lens. A stand stays put while the singer leans in.
    const mouth = inParent(head, [0, 0.148, 0.638]);
    const micRest = Math.max(k.rest, id === 'mic' ? bell(r, 1.661, 0.171) * 0.43 : 0);
    const reach = childSpace(body, [-0.503, 1.498, 1.411]);
    const close = [mouth[0] - 0.123, mouth[1] - 0.208 - 0.031 * belt, mouth[2] + 0.236];
    const hold = lerp([close[0] - 0.211, close[1] - 0.265, close[2] + 0.167], reach, give);
    const grip = stand ? childSpace(body, [-0.352, 1.481, 1.019]) : lerp(hold, [-0.826, 0.923, 0.477], micRest);
    const offstage = [-0.968, 1.428, 0.521];
    const target = stand
      ? childSpace(body, [-0.121, 1.972, 0.787])
      : lerp(lerp(close, childSpace(body, [-0.339, 1.767, 2.037]), give), offstage, micRest);
    const elbow = [-0.191 - 0.086 * give, -0.212 - 0.071 * give, 0.041];
    hand.move([-0.47, 1.567, 0.057], grip, elbow, -0.208 + 0.087 * give);
    const micAt = stand ? childSpace(body, [-0.306, 1.641, 0.991]) : lerp(grip, target, 0.111 * (1 - micRest));
    rig.grille = leadMic(micAt, target);
    const out = pose.palm;
    const toEar = smooth(1.684, 2.147, out[1]);
    const turnWrist = 0.123 + 0.681 * toEar + 0.396 * pose.open - 0.091 * slow;
    free.move(
      [0.481, 1.575, 0.064],
      out,
      [0.165 + 0.067 * (1 - toEar), -0.184 - 0.1 * toEar, 0.081 + 0.079 * pose.point],
      turnWrist
    );
    free.palm.rotation.y = -0.348 * pose.open - 0.37 * give;
    free.palm.rotation.z += 0.614 * pose.point;
    fingers.forEach((q, i) => {
      const point = i === 2 ? 1 : 0;
      q.rotation.z = (i - 1) * 0.174 * pose.open;
      q.size(0.271 + pose.open * 0.536 * (1 - pose.point) + pose.point * (point ? 1.46 : 0.049), 1, 1);
    });
    Object.assign(rig, {
      opening: expression.sing,
      listen: give,
      breath,
      leap,
      bow,
      word: v.c,
      at: v.at,
      point: pose.point,
    });
  };
}
function guitar(n) {
  const g = n.node();
  // Candy-apple double cutaway with a cream pick guard, bridge, pickups
  // and six machine heads. Values here are relative to the bridge.
  const profile = [
    [-0.631, 0.215],
    [-0.531, 0.337],
    [-0.433, 0.402],
    [-0.332, 0.422],
    [-0.231, 0.39],
    [-0.13, 0.339],
    [-0.031, 0.288],
    [0.07, 0.253],
    [0.171, 0.266],
    [0.272, 0.242],
    [0.373, 0.212],
    [0.474, 0.145],
  ];
  for (const [i, [x, h]] of profile.entries()) {
    const cut = i >= 9 ? (i - 8) * 0.058 : 0;
    g.box(x, cut, 0, 0.108, 2 * h, 0.213, 0x762244).box(
      x,
      cut,
      0.068,
      0.108,
      h * 2 - 0.04,
      0.15,
      i < 3 ? 0xe53241 : red
    );
    if (i > 1 && i < 10) g.box(x, 0.019, 0.151, 0.103, Math.max(0.196, h * 1.46 - i * 0.012), 0.024, white);
  }
  g.box(0.46, -0.198, 0.052, 0.223, 0.142, 0.17, red)
    .box(0.55, 0.321, 0.047, 0.237, 0.116, 0.154, red)
    .box(1.125, 0, 0.066, 1.99, 0.198, 0.126, 0xe99645)
    .box(1.144, 0, 0.13, 1.99, 0.184, 0.04, 0x52233d);
  for (let j = 0; j < 15; j++) {
    const x = 0.259 + j * 0.085 + j * j * 0.00294;
    g.box(x, 0, 0.157, 0.015, 0.189, 0.015, steel);
    if ([3, 6, 9, 12].includes(j)) g.box(x - 0.046, 0, 0.161, 0.034, 0.037, 0.015, white);
  }
  for (let i = 0; i < 3; i++)
    g.box(-0.282 + i * 0.181, 0, 0.169, 0.075, 0.238, 0.04, ink).box(
      -0.29 + i * 0.181,
      0.006,
      0.192,
      0.042,
      0.174,
      0.014,
      steel
    );
  g.box(2.168, 0.042, 0.067, 0.391, 0.26, 0.158, 0xef9d53, 0, 0, 0.143).box(
    2.345,
    0.092,
    0.069,
    0.168,
    0.222,
    0.145,
    red
  );
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1,
      x = 2.047 + Math.floor(i / 2) * 0.129;
    g.box(x, 0.046 + side * 0.136, 0.066, 0.038, 0.17, 0.043, white).box(
      x,
      side * 0.192 + 0.052,
      0.064,
      0.085,
      0.078,
      0.078,
      steel
    );
    g.box(0.87, (i - 2.5) * 0.027, 0.213, 2.401, 0.007, 0.009, 0xfff7be, 0, 0, 0, 0.23);
  }
  for (const s of sides) g.box(-0.423 + s * 0.073, -0.236, 0.177, 0.064, 0.064, 0.06, gold, 0, 0, 0.48, 0.4);
  star(g, -0.48, 0.179, 0.18, 0.142, gold, 1);
  const flash = g.node(-0.565, 0.059, 0.213);
  for (let i = 0; i < 3; i++) flash.box(i * 0.041, -i * 0.055, 0, 0.048, 0.109, 0.035, white, 0, 0, -0.505, 1.48);
  return { g, flash };
}
function electric(o, solo) {
  const a = guitarist(puppet(o.deck, 0, 0, 1.175, 2.609));
  const [pick, grip] = sides.map((s) => arm(a.body, s, 0x22598a, 0x111733, 0xffddb9, 0.224));
  pick.palm.box(0.071, -0.049, -0.146, 0.119, 0.106, 0.037, 0x4aeedf, 0, 0, 0.663, 1.09);
  for (const s of sides) {
    a.head
      .box(s * 1.017, 0.044, 0.052, 0.234, 0.638, 0.554, ink)
      .box(s * 1.137, 0.055, 0.062, 0.086, 0.51, 0.462, mint)
      .box(s * 1.184, 0.05, 0.065, 0.046, 0.287, 0.26, 0x16394c)
      .box(s * 1.078, 0.411, 0.045, 0.107, 0.373, 0.126, navy)
      .box(s * 0.884, 0.711, 0.048, 0.13, 0.454, 0.109, navy, 0, 0, s * 0.844);
  }
  a.head.box(0, 0.693, -0.423, 1.534, 0.065, 0.126, ink);
  a.body.line(-0.943, 1.082, 0.652, -0.579, 0.484, 0.824, 0.106, ink);
  const { g, flash } = guitar(a.body),
    axle = a.root.node();
  const shine = halo(a.head, 0.278, 1.206, -0.092, 1.52, 0xff1647, 0.62);
  const contact = pick.palm.node(0.071, -0.049, -0.146);
  const fingers = range(3, (j) => {
    const tip = grip.palm.node((j - 1) * 0.066, 0.068, -0.093);
    tip.box(0, 0, 0, 0.061, 0.159, 0.058, 0xffddb9);
    return tip;
  });
  const track = { contact, g, grip: grip.palm, head: a.head, root: a.root };
  o.w.guitar = track;
  if (o.id === 'pedal') {
    axle.box(-0.559, 0.048, 0.421, 0.623, 0.149, 0.734, ink).box(-0.559, 0.131, 0.421, 0.588, 0.103, 0.698, red);
    const switchTop = axle.node(-0.559, 0.203, 0.558);
    switchTop.box(0, 0, 0, 0.509, 0.092, 0.365, 0x522440);
    for (let i = 0; i < 3; i++) axle.box(-0.758 + i * 0.2, 0.218, 0.22, 0.103, 0.124, 0.106, gold);
    const light = axle.node(-0.552, 0.231, 0.398);
    light.box(0, 0, 0, 0.151, 0.035, 0.062, mint, 0, 0, 0, 1.7);
    o.on(() => {
      const hit = smooth(103.832, 103.96, o.raw);
      light.visible = o.raw >= 103.96;
      switchTop.rotation.x = -0.242 * (1 - hit);
      switchTop.position.y = 0.203 - 0.037 * hit;
    });
  }
  // Model space -> body space so turning the player or rocking the guitar
  // never detaches the fingers from a string.
  const attach = (x, y, z) => new T.Vector3(x, y, z).applyQuaternion(g.quaternion).add(g.position).toArray();
  o.w.rigs.push(() => {
    const { ph, raw: r, id } = o,
      k = o.player;
    const riff = solo && id !== 'goodnight' ? 1 : 0,
      p = picking(o.music),
      slam = smooth(103.799, 103.96, r);
    const release = smooth(164.664, 164.891, r),
      tilt = (0.063 * cos(ph * 0.5 - 0.334) + 0.033 * p.follow) * (1 - k.bow);
    const heel = id === 'pedal' ? 1 : 0;
    a.body.rotation.z = tilt * (riff ? 1.37 : 0.86) - k.bow * 0.077;
    a.body.rotation.x = k.bow * 0.731 - 0.071 * riff + 0.032 * cos(ph * 2) + 0.043 * p.energy;
    a.body.position.y = 0.028 + 0.024 * sin(ph * 2 - 0.209) - 0.021 * p.energy - k.load;
    a.head.rotation.y = k.turn + 0.113 * sin(ph * 0.52);
    a.head.rotation.x =
      -k.belt * 0.216 +
      0.057 * cos(ph * 2 + 0.24) +
      0.2 * k.bow +
      0.052 * p.follow +
      0.186 * bump(r, 107.604, 109.117, 0.273) -
      0.284 * bump(r, 117.426, 118.856, 0.444);
    a.hair[0].rotation.z = 0.108 * cos(ph * 2 - 0.633) + 0.18 * p.follow - 0.12 * riff;
    a.feet.forEach((q, j) => {
      q.rotation.z = (j ? 1 : -1) * (0.14 + riff * 0.14 + k.jump * 0.238);
      q.rotation.x = -0.67 * k.bow;
      const anchor = childSpace(a.body, [
        (j ? 1 : -1) * (heel ? 0.559 : riff ? 0.59 : 0.522),
        !j && heel ? 0.212 + 0.331 * (1 - slam) : 0.011,
        !j && heel ? 0.478 : j ? -0.016 : 0.127,
      ]);
      const target = new T.Vector3(0, -0.482, 0.068).applyQuaternion(q.quaternion);
      q.position.set(...anchor).sub(target);
    });
    const angle = (heel ? 0.071 : 0.114 + 0.057 * sin(ph * 0.52) + k.belt * 0.245) - 0.23 * k.bow;
    g.at(
      -0.463,
      0.492 + 0.102 * angle + 0.016 * p.energy + 0.454 * heel * (1 - smooth(104.5, 104.795, r)),
      0.817
    ).rot(0, 0, angle);
    const slide = riff
      ? gesture(r, [
          [103.7, 1.492],
          [103.965, 1.341],
          [104.411, 0.88],
          [104.637, 0.593],
          [105.112, 0.682],
          [105.589, 1.191],
          [106.002, 0.815],
          [106.781, 0.741],
          [107.276, 0.463],
          [107.603, 0.526],
          [107.846, 1.39],
          [108.168, 1.245],
          [108.602, 0.719],
          [109.051, 0.572],
          [109.529, 1.123],
          [110.364, 0.833],
          [110.797, 1.403],
          [111.494, 1.117],
          [112.218, 0.938],
          [112.796, 0.761],
          [113.904, 0.583],
          [114.778, 0.427],
          [115.573, 0.53],
          [116.112, 0.41],
          [116.983, 0.673],
          [117.632, 0.498],
          [118.541, 0.415],
        ])[0] +
        0.021 * sin(ph * 7)
      : 0.982 + 0.29 * sin(ph * 0.5) + 0.127 * sin(ph * 0.25) + 0.024 * sin(ph * 3);
    const a1 = attach(slide, -0.049, 0.326);
    const twist = -0.312 + p.stroke * 0.83;
    // Subtract the actual offset of the plectrum, including wrist twist.
    // At age zero it therefore crosses y=0 at the height of the strings.
    const dx = 0.071 * cos(twist) + 0.049 * sin(twist);
    const dy = 0.071 * sin(twist) - 0.049 * cos(twist);
    const a0 = attach(-0.109 - dx, p.stroke - dy + 0.173 * release, 0.359 + 0.041 * release);
    grip.move([0.899, 0.876, 0.424], a1, [0.117, -0.221, 0.013], angle);
    pick.move([-0.965, 1.011, 0.32], a0, [-0.229, -0.116, 0.071], angle + twist);
    fingers.forEach((finger, i) => {
      finger.position.y = 0.046 + 0.039 * sin(ph * (riff ? 4 : 1) + i * 2.16);
    });
    Object.assign(track, { age: p.age, at: p.at, slide, energy: p.energy });
    shine.material.opacity = id === 'goodnight' ? 0.94 : 0.312 + 0.193 * o.kick;
    flash.visible = p.energy > 0.42 || riff;
    flash.size(0.91 + 0.39 * p.energy);
  });
  return (k) => {
    o.player = k;
    a.root.at(k.x, k.y + k.jump, k.z).rot(0, k.yaw);
    a.blink(o.live, k.bow > 0.3 || k.shut || k.smile > 0.769);
  };
}
function sessionPlayer(o, x, z, bunny) {
  const root = puppet(o.deck, x, z, 1, bunny ? 3.225 : 2.486);
  const body = root.node(),
    head = body.node(0, 1.82, 0);
  const base = bunny ? 0xffafc3 : ink,
    main = bunny ? 0xe96792 : 0x2d78ad;
  body
    .box(0, 0.767, 0, 1.273, 1.117, 0.958, main)
    .box(0, 0.86, 0.396, 0.84, 0.93, 0.31, white)
    .box(0, 1.248, 0.053, 1.436, 0.17, 1.021, red);
  head
    .box(0, 0.014, 0, 1.679, 1.297, 1.167, base)
    .box(0, 0.653, 0, 1.428, 0.164, 1.048, base)
    .box(0, -0.604, 0, 1.439, 0.194, 1.029, base)
    .box(0, -0.18, 0.567, 1.384, 0.752, 0.088, white);
  const blink = head.node(),
    open = head.node(),
    ears = [];
  for (const s of sides) {
    head
      .box(s * 0.352, 0.053, 0.564, 0.58, 0.716, 0.098, white)
      .box(s * 0.548, -0.189, 0.632, 0.216, 0.113, 0.043, 0xfc9194);
    open
      .box(s * 0.358, 0.041, 0.642, 0.145, 0.219, 0.06, ink)
      .box(s * 0.357 - 0.037, 0.101, 0.678, 0.044, 0.059, 0.018, white, 0, 0, 0, 0.8);
    blink.box(s * 0.353, 0.021, 0.661, 0.22, 0.056, 0.024, ink, 0, 0, s * 0.143);
    if (bunny) {
      const e = head.node(s * 0.425, 0.596, -0.018);
      e.box(0, 0.565, 0, 0.374, 1.198, 0.397, base)
        .box(0, 1.158, 0, 0.24, 0.214, 0.31, base)
        .box(0, 0.593, 0.199, 0.207, 0.893, 0.04, 0xf5558c);
      ears.push(e);
    } else {
      head.box(s * 0.878, 0.037, 0, 0.236, 0.666, 0.627, red).box(s * 0.998, 0.03, 0.052, 0.104, 0.462, 0.45, gold);
      star(head, -0.603, 0.489, 0.65, 0.257, white, 0.81);
    }
    body.box(s * 0.355, 0.169, 0.135, 0.46, 0.327, 0.669, bunny ? base : gold);
  }
  if (bunny) {
    for (const s of sides) {
      head
        .box(s * 0.822, 0.233, 0.006, 0.217, 0.511, 0.503, ink)
        .box(s * 0.955, 0.233, 0.054, 0.122, 0.403, 0.376, mint);
      head.box(s * 0.435, 0.252, 0.655, 0.182, 0.057, 0.041, ink, 0, 0, s * 0.221);
      body.box(0.189 * s, 1.179, 0.532, 0.281, 0.252, 0.182, 0xc44a71, 0, 0, s * 0.197);
    }
    star(body, 0, 1.157, 0.653, 0.222, gold, 0.624);
    head.box(0, -0.162, 0.655, 0.148, 0.112, 0.082, 0xe74779).box(0, -0.251, 0.64, 0.05, 0.13, 0.036, ink);
    for (const s of sides) head.box(0.062 * s, -0.304, 0.641, 0.103, 0.031, 0.037, ink, 0, 0, s * 0.215);
    star(head, 0.576, 0.617, 0.55, 0.445, gold, 0.96);
  } else {
    for (const s of sides) {
      head
        .box(s * 0.821, 0.524, 0.262, 0.091, 0.137, 0.742, red)
        .box(s * 0.491, -0.102, 0.64, 0.166, 0.068, 0.049, 0xffac68);
      body.box(0.321 * s, 0.908, 0.584, 0.142, 0.475, 0.112, ink, 0, 0, -0.21 * s);
    }
    head
      .box(0, 0.52, 0.036, 1.718, 0.046, 1.188, gold)
      .box(0, 0.471, 0.025, 1.712, 0.171, 1.157, red)
      .box(0, -0.136, 0.723, 0.378, 0.161, 0.224, 0xff9a27)
      .box(0, -0.237, 0.713, 0.272, 0.087, 0.193, gold);
  }
  const hands = sides.map((s) => arm(body, s, main, base, bunny ? white : ink, 0.244));
  return {
    root,
    hands,
    body,
    head,
    sway(k) {
      const { ph, soft, live } = o;
      root.at(k.x, k.y + k.jump, k.z).rot(0, k.yaw);
      const b = cos(ph - (bunny ? 0.27 : -0.49));
      body.rot(0.043 + 0.424 * k.bow + 0.025 * o.weight, 0, (soft ? 0.024 : 0.041) * b);
      body.position.y = 0.019 + 0.022 * sin(ph * 2 - 0.204) - 0.013 * o.weight;
      head.rot(
        0.077 + 0.078 * sin(ph * 2 - 0.69) + k.bow * 0.326 + 0.045 * o.weight,
        k.turn + 0.11 * b,
        -0.055 * sin(ph - 0.37)
      );
      blink.visible = k.bow > 0.24 || mod(live + (bunny ? 0.34 : 1.091), 3.478) < 0.13;
      open.visible = !blink.visible;
      ears.forEach((g, i) => g.rot(0.028 * sin(ph * 2), 0, (i ? 1 : -1) * (0.164 + 0.127 * sin(ph * 2 - 0.67))));
    },
  };
}
function piano(o) {
  const { root, hands, sway, body, head } = sessionPlayer(o, 0, 0, true);
  const box = root.node(0, 0.996, 0.987);
  for (const s of sides) {
    box.box(s * 1.397, 0.011, 0, 0.152, 0.29, 0.869, red);
    box.line(s * 0.857, -0.156, 0, -s * 0.92, -0.973, 0, 0.094, ink);
    box.box(s * 0.914, -0.957, 0, 0.124, 0.077, 0.735, ink);
  }
  box
    .box(0, -0.059, 0, 2.845, 0.213, 0.843, red)
    .box(0, 0.045, 0, 2.732, 0.084, 0.777, ink)
    .box(0, 0.039, 0.346, 2.77, 0.244, 0.113, 0x782345);
  star(box, 0, 0.028, 0.427, 0.19, white, 0.65);
  for (let i = -6; i <= 6; i++)
    if (i) box.box(i * 0.17, 0.043, 0.426, 0.103, 0.052, 0.024, i % 2 ? gold : mint, 0, 0, 0, 1.09);
  const notes = range(21, (i) => {
    const key = box.node((i - 10) * 0.123, 0.11, -0.032);
    key.box(0, 0, 0, 0.117, 0.104, 0.636, white);
    if (![2, 6].includes(i % 7)) key.box(0.061, 0.076, 0.116, 0.08, 0.104, 0.353, ink);
    return key;
  });
  const tips = hands.map((h) => h.palm.node(0, -0.244 * 0.465, 0));
  const rig = { tips, notes, root, head, slots: [] };
  o.w.keyboard = rig;
  return (k) => {
    sway(k);
    const slots = hands.map((h, j) => keyPose(o.music, j));
    rig.slots = slots;
    notes.forEach((q, i) => {
      const depth = slots.reduce((f, v) => (v.key === i ? Math.max(f, v.press) : f), 0);
      q.position.y = 0.11 - 0.048 * depth;
      q.rotation.x = -0.057 * depth;
    });
    hands.forEach((h, j) => {
      const s = j ? 1 : -1;
      const { slot, lift, press } = slots[j];
      const target = [
        (slot - 10) * 0.123,
        0.996 +
          0.11 -
          0.048 * press +
          (0.052 + 0.183 * sin(-0.057 * press)) / cos(-0.057 * press) +
          0.244 * 0.465 +
          lift,
        0.772,
      ];
      const to = childSpace(body, target);
      h.move([s * 0.632, 1.065, 0.108], to, [s * 0.237, -0.104 + lift * 0.374, -0.062]);
      h.palm.quaternion.copy(body.quaternion).invert();
    });
  };
}
function drumSet(o) {
  const { root, hands, sway, body, head } = sessionPlayer(o, 0, 0, false);
  const pack = root.node();
  pack.box(0, -0.48, 0.53, 3.879, 0.96, 3.373, 0x243152).box(0, -0.093, 0.551, 3.98, 0.18, 3.425, ink);
  pack.box(0, -0.247, 2.244, 3.888, 0.095, 0.054, 0xffbe46, 0, 0, 0, 0.95);
  disc(pack, 0, 0.613, 1.44, 0.627, 0.895, red, 0.02);
  disc(pack, 0, 0.613, 1.91, 0.596, 0.048, ink, 0.04);
  ring(pack, 0, 0.613, 1.947, 0.593, 0.06, 0.07, steel, 0.39, 32);
  ring(pack, 0, 0.613, 1.989, 0.496, 0.021, 0.024, gold, 0.61, 26);
  heart(pack, 0, 0.629, 2.005, 0.089, red, 0.94);
  const cymbals = [],
    toms = [{}, {}];
  for (const s of sides) {
    for (const [x, y, z, r] of [
      [1.016, 0.652, 1.064, 0.474],
      [0.471, 1.092, 1.261, 0.345],
    ]) {
      const d = pack.node(s * x, y, z).rot(-PI / 2 + 0.17, 0, 0.115 * s);
      toms[s < 0 ? 0 : 1][x > 1 ? 'floor' : 'rack'] = d;
      disc(d, 0, 0, 0, r, 0.479, red, 0.035, 14);
      disc(d, 0, 0, 0.246, r * 0.984, 0.046, white, 0.12, 16);
      for (const v of sides) ring(d, 0, 0, v * 0.228, r, 0.064, 0.078, steel, 0.27, 16);
      for (let i = -1; i < 2; i++)
        d.box(r * i * 0.7, -r * Math.sqrt(1 - i * i * 0.49), 0, 0.051, 0.054, 0.429, white);
    }
    const x = s * 1.51;
    pack.box(x, 0.834, 0.585, 0.065, 1.667, 0.07, steel).box(x, 0.092, 0.577, 0.696, 0.068, 0.142, ink);
    const c = pack.node(x, 1.619, 0.582);
    disc(c, 0, 0, 0, 0.556, 0.064, gold, 0.57, 18);
    disc(c, 0, 0, 0.046, 0.205, 0.061, 0xffdd85, 0.64, 14);
    ring(c, 0, 0, 0.033, 0.391, 0.028, 0.021, 0xed8824, 0.35, 18);
    c.box(0, 0, 0.104, 0.096, 0.086, 0.17, ink);
    cymbals.push(c);
  }
  const tips = hands.map((h, j) => {
    h.palm.box(0, 0.264, 0, 0.047, 0.923, 0.047, 0xffcf7c).box(0, 0.66, 0, 0.058, 0.047, 0.058, ink);
    const ball = root.node();
    ball.box(0, 0, 0, 0.082, 0.082, 0.082, white);
    const touch = ball.node(0, 0, -0.041);
    return { ball, touch, grip: h.palm, axis: h.palm.node(0, 0.739, 0), cymbal: cymbals[j] };
  });
  o.w.kit = { tips, root, head, toms, cymbals };
  return (k) => {
    sway(k);
    const time = o.music;
    hands.forEach((h, j) => {
      const s = j ? 1 : -1;
      const track = tips[j];
      const { a, b, f } = bracket(hits[j], time);
      const nearest = f > 0.5 ? b : a;
      const d = time - nearest.at;
      const rise = a === b ? 0.35 : Math.min(0.693, b.at - a.at);
      const q = smooth(0.015, rise * 0.47, time - a.at);
      const arc = 1 - (1 - q) * (1 - smooth(0, 0.14, time - a.at)) * 0.24;
      const cym = cymbals[j];
      const latest = a.kind === 'cymbal' ? Math.max(0, time - a.at) : 7;
      cym.rot(-PI / 2 + 0.124 + 0.22 * sin(latest * 39) * Math.exp(-latest * 8), 0, 0.203 * s);
      const spot = (hit) => {
        const isCrash = hit.kind === 'cymbal';
        const plate = isCrash ? cym : toms[j][hit.kind];
        const point = isCrash ? [-0.203 * s, -0.256, 0.032] : [0.024 * s, 0.015, 0.269];
        const pos = inParent(plate, point);
        const normal = new T.Vector3(0, 0, 1).applyQuaternion(plate.quaternion);
        return { plate, point, pos, normal };
      };
      const prev = spot(a),
        next = spot(b);
      // Aim before the strike and rebound immediately afterwards. Keep the
      // stick length fixed even when switching from a rack tom to a cymbal.
      const route = smooth(0.152, 0.809, f);
      const center = lerp(prev.pos, next.pos, route);
      const normal = prev.normal.clone().lerp(next.normal, route).normalize();
      const acceleration = d < 0 ? smooth(0.0085, 0.201, -d) : smooth(0.0085, 0.189, d);
      const up = k.wave;
      const lift = (0.486 + 0.256 * mix(a.force, b.force, route)) * acceleration * arc;
      const ringing = 0.032 * sin(Math.max(0, latest - 0.0085) * 19) * (1 - smooth(0.105, 0.365, latest));
      const tip = lerp(
        [
          center[0] + normal.x * 0.041 + s * 0.174 * lift,
          center[1] + normal.y * 0.041 + lift + ringing,
          center[2] + normal.z * 0.041 - 0.313 * lift,
        ],
        [s * 1.336, 2.672, 0.549],
        up
      );
      const outside = mix(a.kind === 'cymbal' ? 1 : 0, b.kind === 'cymbal' ? 1 : 0, route);
      const floor = mix(a.kind === 'floor' ? 1 : 0, b.kind === 'floor' ? 1 : 0, route);
      const ray = new T.Vector3(
        s * (-0.402 + 0.935 * outside + 0.593 * floor),
        -0.327 + 0.13 * outside - 0.189 * floor + lift * 0.984,
        0.541 - 0.288 * outside - 0.186 * lift
      );
      ray.lerp(new T.Vector3(0.328 * s, 0.828, 0.021), up).normalize();
      const wrist = new T.Vector3(...tip).addScaledVector(ray, -0.739).toArray();
      const grip = childSpace(body, wrist);
      h.move([s * 0.64, 1.129, 0.091], grip, [s * 0.212, -0.126, 0.038]);
      h.palm.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        ray.applyQuaternion(body.quaternion.clone().invert())
      );
      track.ball.at(...tip);
      track.ball.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), normal);
      const contact = nearest === a ? prev : next;
      Object.assign(track, {
        at: nearest.at,
        age: d,
        kind: nearest.kind,
        surface: contact.plate,
        point: contact.point,
      });
    });
  };
}
export const solos = new Set(['pedal', 'solo', 'strings', 'rings', 'comet', 'goodnight']);
const solosWithStand = new Set(['roof', 'cafe', 'rent', 'rain', 'radio', 'alone', 'ice', 'calendar', 'moon']);
const acts = {
  mic: 'v',
  duet: 'vg',
  roof: 'v',
  cafe: 'vg',
  rent: 'v',
  last: 'v',
  under: 'vd',
  rain: 'v',
  radio: 'v',
  alone: 'v',
  ice: 'v',
  calendar: 'v',
  bloom: 'v',
  moon: 'vk',
  aurora: 'vk',
  candy: 'vg',
  answer: 'v',
};
export function band(o) {
  const { id } = o,
    solo = solos.has(id),
    stand = solosWithStand.has(id);
  const team = solo ? 'g' : (acts[id] ?? 'vgdk');
  const sing = team.includes('v') && singer(o, 0, 0.65, stand, id === 'radio');
  const riff = team.includes('g') && electric(o, solo),
    pianoCue = team.includes('k') && piano(o),
    drum = team.includes('d') && drumSet(o);
  const pair = ['duet', 'tunnel', 'cafe', 'bow', 'pass', 'candy'].includes(id);
  const soft = o.soft;
  o.on(() => {
    const { raw: r, ph, p } = o,
      sw = sin(ph),
      swell = 0.5 - 0.5 * cos(ph * 0.49);
    const bow = bump(r, 164.632, 166.051, 0.502);
    const give = audience(r);
    const { jump, load } = id === 'final' ? flight(r) : { jump: 0, load: 0 };
    const smile = soft ? (id === 'alone' ? smooth(58.66, 59.32, r) : 0) : swell;
    const main = {
      x: 0,
      y: 0,
      z: 0.65,
      turn: 0.037 * sw,
      yaw: 0,
      span: 0,
      smile,
      tilt: 0,
      jump,
      load,
      belt: swell,
      shut: false,
      bow,
    };
    const look = { duet: 1, candy: 1, cafe: 0.3, tunnel: 0.58, run: 1, bow: 1 }[id] || 0;
    const gaze = look * (0.35 + 0.64 * smooth(0.019, 0.53, p)) * (1 - bow);
    if (sing) {
      const mic = id === 'mic';
      const k = {
        ...main,
        x: pair ? 1.134 : id === 'boss' ? 1.884 : 0,
        y: id === 'heart' || id === 'wave' ? 0.058 : 0,
        z: id === 'heart' ? walk(r).center : id === 'wave' ? 5.5 : 0.65,
        yaw: id === 'run' ? -0.628 : -0.336 * gaze,
        turn: -0.304 * gaze + 0.045 * sin(ph * 0.37),
        give,
        shut:
          id === 'rain'
            ? bump(r, 50.749, 51.741, 0.134)
            : id === 'moon'
              ? bump(r, 120.695, 122.69, 0.155)
              : id === 'ice'
                ? 1 - smooth(63.244, 63.402, r)
                : 0,
        rest: Math.max(
          bump(r, 102.862, 104.58, 0.364),
          smooth(160.121, 160.703, r),
          bump(r, 14.74, 16.156, 0.462) * 0.447,
          bump(r, 28.836, 30.839, 0.43) * 0.654,
          bump(r, 60.19, 62.069, 0.458) * 0.311
        ),
        tilt: id === 'wave' ? 0.079 * sw : id === 'answer' ? -0.042 : id === 'alone' ? 0.034 : 0,
      };
      if (mic) k.turn = -0.515 * bell(r, 1.619, 0.186);
      if (id === 'bow') k.turn = -0.478 * (1 - bow);
      if (id === 'alone') k.turn = 0.191 * bell(r, 59.359, 0.901);
      if (id === 'rain') k.turn = 0.146 * bell(r, 51.196, 0.568);
      if (id === 'heart') k.turn = -0.116 * bell(r, 140.823, 0.591);
      if (id === 'candy') k.turn = 0.174 * bell(r, 129.637, 0.413) - 0.156 * bell(r, 127.577, 0.589);
      o.star = k;
      sing(k);
    }
    if (riff)
      riff({
        ...main,
        x: id === 'goodnight' ? (o.w.portrait ? 0 : -1.911) : solo ? 0 : pair ? -1.627 : -3.211,
        z: solo ? 0 : pair ? 0.117 : -0.476,
        y: id === 'cafe' ? 0.36 : 0,
        yaw: solo ? -0.101 + 0.156 * sin(ph * 0.32) : 0.15 + 0.18 * gaze,
        turn: gaze * 0.324,
        belt: solo ? 0.57 + 0.493 * sw : swell * 0.62,
        shut: solo && swell > 0.78,
        smile: id === 'goodnight' ? 1 : solo ? 0.36 + 0.36 * sw : smile,
      });
    if (pianoCue)
      pianoCue({ ...main, jump: 0, x: team === 'vk' ? 2.711 : 3.293, z: -1.153, yaw: -0.206, turn: -0.086 });
    if (drum)
      drum({
        ...main,
        x: id === 'under' ? -2.692 : -1.442,
        y: 0.981,
        z: id === 'under' ? -1.965 : -3.572,
        jump: 0,
        wave: bump(r, 164.67, 166.382, 0.349),
      });
  });
}
