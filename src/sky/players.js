import { T, PI, cos, sin, tint, rng } from '../world.js';
import { girl, face, heart, star } from '../cast.js';
import { orient, worldAt, s } from './motion.js';
const ink = 0x34233c,
  navy = 0x273359,
  ivory = 0xfff7e0,
  teal = 0x19adad,
  gold = 0xffb631,
  skin = 0xffd7ac;
const sides = [-1, 1];
export function arm(body, side, style = {}) {
  const upper = body.node(),
    lower = body.node(),
    palm = body.node(),
    fingers = [],
    shoulder = style.shoulder ?? [side * 0.453, 1.428, 0.01];
  upper.name = 'elbow' + side;
  lower.name = 'sleeve' + side;
  palm.name = 'hand' + side;
  if (style.tailored) {
    upper
      .box(0, 0.01, 0, 0.282, 1.09, 0.317, style.fabric ?? navy)
      .box(0, 0.332, 0, 0.294, 0.222, 0.325, style.fabric ?? 0xffad36);
    lower
      .box(0, 0.086, 0, 0.279, 0.892, 0.309, style.fabric ?? ivory)
      .box(0, 0.294, 0, 0.288, 0.161, 0.319, style.fabric ?? teal)
      .box(0, -0.319, 0, 0.296, 0.166, 0.324, style.cuff ?? gold);
  } else {
    upper
      .box(0, 0.02, 0, 0.317, 1.25, 0.396, style.fabric ?? navy)
      .box(0, 0.381, 0, 0.343, 0.317, 0.413, style.fabric ?? 0xffad36);
    lower
      .box(0, -0.044, 0, 0.346, 1.2, 0.388, style.fabric ?? ivory)
      .box(0, 0.29, 0, 0.35, 0.196, 0.401, style.fabric ?? teal)
      .box(0, -0.47, 0, 0.35, 0.23, 0.414, style.cuff ?? gold);
  }
  palm.box(0, 0, 0, 0.34, 0.155, 0.316, skin).box(0, -0.063, -0.041, 0.3, 0.084, 0.244, 0xffbc95);
  for (let i = 0; i < 4; i++) {
    const n = palm.node(side * (i - 1.5) * 0.082, 0.003, 0.132);
    const l = [0.155, 0.19, 0.182, 0.14][i];
    n.box(0, 0, l * 0.46, 0.081, 0.133, l, skin).box(0, 0.018, l * 0.9, 0.078, 0.106, 0.054, 0xffe0bf);
    fingers.push(n);
  }
  const thumb = palm.node(-side * 0.155, 0.056, 0.053);
  thumb.box(0, 0, 0, 0.121, 0.139, 0.184, skin).box(0, 0.036, 0.079, 0.112, 0.121, 0.119, skin);
  function place(target) {
    const [x, y, z, curl = 0, tilt = 0, roll = 0, yaw = 0, pole] = target;
    const d = new T.Vector3(x - shoulder[0], y - shoulder[1], z - shoulder[2]);
    const raised = s(y, shoulder[1] - 0.21, shoulder[1] + 0.29);
    const l = d.length(),
      bend = new T.Vector3(
        ...(Array.isArray(pole)
          ? pole
          : style.tailored
            ? [side * (1.17 + 0.43 * raised), -0.45 + 0.11 * raised, 0.02 + 0.68 * raised]
            : [side * 0.6, -0.91, -0.44])
      );
    d.normalize();
    bend.addScaledVector(d, -d.dot(bend)).normalize();
    const reach = Math.sqrt(Math.max(0, (style.length ?? 0.485) ** 2 - (l * 0.5) ** 2));
    const elbow = new T.Vector3(...shoulder)
      .addScaledVector(d, 0.51 * l)
      .addScaledVector(bend, reach)
      .toArray();
    if (style.tailored && shoulder[1] > 1) {
      // The large heads need a lateral route for raised arms. Extend sideways
      // before lifting the forearm so that the upper sleeve clears the jaw.
      const child = shoulder[1] > 1.3;

      elbow[0] =
        side *
        Math.max(
          side * elbow[0],
          (child ? 0.721 : 0.829) + ((child ? 1.112 : 1.074) - (child ? 0.721 : 0.829)) * raised
        );
      elbow[1] = Math.min(elbow[1], child ? 1.397 : 1.237);
      elbow[2] = Math.max(elbow[2], 0.353 * raised);
    }
    if (pole?.elbow) {
      const joint = body.worldToLocal(new T.Vector3(...pole.elbow)).toArray();
      for (let i = 0; i < 3; i++) elbow[i] += (joint[i] - elbow[i]) * (pole.weight ?? 1);
    }
    orient(upper, shoulder, elbow);
    if (style.tailored) orient(lower, [x, y, z], elbow);
    else orient(lower, elbow, [x, y, z]);
    if (pole?.axis) {
      // Near a vertical reach, the shortest rotation from +Y is ambiguous.
      // A second axis fixes the sleeve's roll even when seeking backwards.
      const along = new T.Vector3(...elbow).sub(new T.Vector3(x, y, z)).normalize();
      const normal = new T.Vector3(...pole.axis).cross(along).normalize();
      const across = along.clone().cross(normal);
      lower.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across, along, normal));
    }
    palm.at(x, y, z).rot(tilt, yaw, roll);
    fingers.forEach((o, i) => o.rot(-curl * 1.9 - 0.04 - 0.06 * i, 0, 0));
    thumb.rot(-0.2, -side * (curl * 0.86 + 0.14), -side * curl * 0.26);
  }
  return { palm, place, point: () => worldAt(palm, 0, 0.14, 0.052) };
}
export function bag(parent) {
  const b = parent.node(),
    lid = b.node(0, 0.444, 0.21);
  b.box(0, 0, 0, 1, 0.945, 0.433, 0xd95624)
    .box(0, 0.035, 0.057, 0.936, 0.85, 0.461, 0xffbd28)
    .box(0, -0.34, 0.195, 0.973, 0.184, 0.196, 0xb85328)
    .box(0, -0.21, 0.276, 0.79, 0.333, 0.185, 0xff8c19)
    .box(0, -0.134, 0.372, 0.684, 0.054, 0.021, 0xffea8f)
    .box(0, 0.572, 0, 0.437, 0.09, 0.15, 0x9f3d26);
  for (const d of sides) {
    b.box(d * 0.19, 0.506, 0, 0.09, 0.183, 0.139, 0xb5492d)
      .box(d * 0.49, -0.154, 0, 0.194, 0.494, 0.383, 0xe36f22)
      .box(d * 0.495, 0.062, 0, 0.201, 0.11, 0.403, 0xffb939)
      .box(d * 0.324, -0.21, 0.38, 0.098, 0.412, 0.071, 0xba5426)
      .box(d * 0.324, -0.175, 0.423, 0.148, 0.118, 0.045, 0xffdf74, 0, 0, 0, 0.2)
      .box(d * 0.302, -0.03, -0.232, 0.108, 0.795, 0.129, 0x7b3024);
  }
  lid
    .box(0, -0.203, 0.117, 1.026, 0.495, 0.182, 0xffb425)
    .box(0, -0.387, 0.194, 0.942, 0.101, 0.104, 0xf1851e)
    .box(0, -0.419, 0.212, 0.376, 0.17, 0.103, 0xdb7223);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    lid.box(
      0.159 * cos(a),
      -0.337 + 0.159 * sin(a),
      0.262,
      0.132,
      0.126,
      0.069,
      i % 2 ? 0xffed96 : ivory,
      0,
      0,
      a,
      0.32
    );
  }
  lid.box(0, -0.337, 0.312, 0.207, 0.202, 0.085, 0x9e4224).box(-0.04, -0.29, 0.361, 0.05, 0.052, 0.02, 0xffd350);
  b.name = 'satchel';
  b.lid = lid;
  return b;
}
// A single hinge at the shoulder was insufficient for the release, the backhand catch
// and the exchange. The two joint arms above share the exact palm anchors with the props.
export function student(o) {
  const w = o.w,
    root = w.node(),
    rig = girl(root, true, true);
  if (w.exploring) {
    root.userData.character = true;
    w.cast.push({ root });
  }
  const { body, head, look, hair, tail, feet } = rig;
  body.name = 'student';
  head.name = 'face';
  hair.forEach((n, i) => (n.name = 'braid' + i));
  feet.forEach((n, i) => (n.name = 'foot' + i));
  tail.name = 'tail';
  tail.visible = false;
  rig.arms.forEach((a) => (a.visible = false));
  const hands = sides.map((d) => arm(body, d, { tailored: true, shoulder: [d * 0.49, 1.393, 0.067] })),
    pack = bag(body),
    straps = body.node();
  const wet = head.node();
  const brow = head.node();
  sides.forEach((d) => {
    straps
      .box(d * 0.369, 1.358, 0.341, 0.108, 0.601, 0.132, 0xe4791f, 0, 0, d * 0.054)
      .box(d * 0.372, 1.426, 0.376, 0.12, 0.41, 0.11, 0xffbf30)
      .box(d * 0.368, 1.199, 0.422, 0.137, 0.096, 0.052, 0xffeda3)
      .box(d * 0.369, 1.618, 0.058, 0.12, 0.126, 0.711, 0xffae2d);
    brow.box(d * 0.34, 0.559, 0.795, 0.212, 0.044, 0.034, 0x83391e, 0, 0, d * 0.18);
  });
  wet
    .box(0, 0, 0, 0.091, 0.122, 0.079, 0x69ddff, 0, 0, 0.08, 0.82)
    .box(-0.015, 0.041, 0.04, 0.044, 0.059, 0.024, 0xfffafa, 0, 0, 0, 1.25)
    .box(0.016, 0.064, 0, 0.058, 0.063, 0.064, 0xa6e6ff, 0, 0, 0, 0.96);
  root.visible = false;
  const G = {
    root,
    body,
    head,
    pack,
    wet,
    hands,
    hair,
    feet,
    palm: (i) => hands[i].point(),
    touch(i, p, ...rot) {
      hands[i].place([...body.worldToLocal(new T.Vector3(...p)).toArray(), ...rot]);
      return G;
    },
    pos: (x = 0, y = 0, z = 0) => worldAt(body, x, y, z),
    eye: (d = -1) => worldAt(head, d * 0.34, 0.3, 0.78),
    at(x, y, z, options = {}) {
      const {
        yaw = 0,
        turn = 0,
        nod = 0,
        tilt = 0,
        lean = 0,
        roll = 0,
        scale = 1,
        smile = false,
        sad = false,
        shut = false,
        step = 0,
        jump = 0,
        crouch = 0,
        breath = 1,
        right,
        left,
        bag: hasBag = (o.t > 10.66 && o.t < 76.366) || (o.t > 117.9 && o.t < 139.52),
        bagPose,
        bagOpen = 0,
        tear = 0,
        drop = 0,
        coat = 1,
        wind = 0,
        tuck = 0,
        threading = 0,
        blink = true,
      } = options;
      const { ph, lift } = o,
        t = o.live ?? o.t,
        sw = sin(ph) * step,
        idle = sin(t * 3.15 + 0.4) * breath;
      root.visible = true;
      root.at(x, y, z).rot(0, yaw, 0).size(scale);
      body
        .at(0, Math.abs(step) * lift * 0.132 + 0.016 * idle - 0.54 * crouch, 0)
        .size(1 + 0.034 * crouch, 1 + 0.008 * idle - 0.082 * crouch, 1)
        .rot(lean + 0.122 * step + 0.085 * crouch, 0, roll + 0.036 * sw);
      head.rot(nod - 0.66 * lean + 0.025 * idle + 0.029 * sw, turn + 0.019 * idle, tilt + 0.027 * idle);
      look(blink ? t + 0.81 : 1.6, smile, false, shut, sad);
      brow.visible = sad && !smile;
      wet.visible = tear > 0.001;
      wet.at(-0.466 - 0.03 * drop, 0.18 - drop * 0.37, 0.814).size(Math.max(0.002, tear));
      tail.rot(0.23 + 0.097 * sin(ph * 0.68), -0.95 - 0.35 * sin(t * 3.22), 0.07).size(0.77 * coat);
      for (let i = 0; i < 2; i++) {
        const d = sides[i],
          stride = d * sw;
        feet[i].rot(0.85 * stride + d * 0.48 * jump - 1.126 * crouch, 0, d * (0.053 + 0.11 * jump));
        feet[i].position.y = 0.837 + 0.087 * Math.abs(stride) - 0.045 * crouch;
        // Keep the longest braid tips and all four corners of the boot above the tiles.
        const foot = feet[i],
          lock = hair[i];
        const base = worldAt(foot, 0, -0.8, 0.097)[1],
          m = foot.matrixWorld.elements;
        const sole = base - 0.5 * (0.368 * Math.abs(m[1]) + 0.093 * Math.abs(m[5]) + 0.593 * Math.abs(m[9]));
        foot.position.y += Math.max(0, 0.006 - sole) / body.matrixWorld.elements[5];
        lock.rot(
          0.27 + 0.27 * step + 0.13 * jump + 0.056 * sin(ph - 0.8) + 0.15 * wind - nod * 0.39,
          0,
          d * (0.173 + 0.085 * jump + 0.041 * cos(t * 3.2)) + 0.046 * wind
        );
        const aside = i ? 0 : tuck;
        if (hasBag || tuck) {
          // Hair is pinned to the head, but hangs in the body's frame.
          // A glance must not pull the entire plait through the backpack.
          const width = (i ? 1.195 : 1.411) - 0.179 * threading - 0.322 * aside;
          const target = new T.Vector3(
            d * (width + 0.033 * cos(t * 3.2)),
            0.17 + 1.17 * aside,
            -0.807 - 0.155 * step - 0.078 * sin(ph - 0.8) - 1.444 * aside - 0.598 * threading
          );
          const delta = head.worldToLocal(body.localToWorld(target)).sub(lock.position);
          lock.rot(Math.atan2(-delta.z, -delta.y), 0, Math.atan2(delta.x, Math.hypot(delta.y, delta.z)));
        }
        const [mid, end] = lock.joints;
        mid.rot(-0.064 - 0.117 * aside - 0.028 * step, 0, -d * (0.062 + 0.051 * jump));
        end.rot(-0.073 - 0.536 * aside + 0.034 * sin(ph - 1.33), 0, -d * (0.085 + 0.051 * jump));
        lock.scale.y = 1;
        const y = worldAt(lock, 0, 0, 0)[1];
        const tip = worldAt(end, d * 0.145, -0.874, 0.013)[1],
          e = end.matrixWorld.elements;
        const bottom = tip - 0.072 * Math.abs(e[1]) - 0.177 * Math.abs(e[9]);
        if (bottom < 0.009) lock.scale.y = Math.max(0.1, 1 - (0.009 - bottom) / Math.max(0.01, y - tip));
        const rest = [
          d * (0.821 + 0.15 * jump),
          0.722 + 0.125 * Math.abs(stride) + 0.38 * jump,
          0.178 + 0.48 * stride,
          0.49,
          0.85,
          0,
          0,
        ];
        hands[i].place((i ? left : right) || rest);
      }
      pack.visible = !!(hasBag || bagPose);
      straps.visible = hasBag && !bagPose;
      const pp = bagPose ?? [
        0,
        1.001 + 0.029 * sw,
        -0.724 - 0.096 * Math.abs(sw),
        -0.053 - 0.047 * sw,
        PI,
        0,
        0.92,
      ];
      pack
        .at(...pp.slice(0, 3))
        .rot(...pp.slice(3, 6))
        .size(pp[6] ?? 1);
      pack.lid.rotation.x = -bagOpen * 1.54;
      return G;
    },
  };
  return G;
}
// Fixed order keeps the mascot’s seeded colours stable.
const order = [
  [-1, 1, -1],
  [0, 1, -1],
  [1, 0, -1],
  [-1, -1, -1],
  [1, 1, 0],
  [1, 1, -1],
  [1, 1, 1],
  [1, 0, 0],
  [-1, 1, 1],
  [-1, 0, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [0, -1, -1],
  [-1, 0, -1],
  [0, 0, -1],
  [1, -1, -1],
  [1, -1, 0],
  [0, 1, 0],
  [-1, -1, 0],
  [0, -1, 0],
  [0, 1, 1],
  [0, -1, 1],
  [-1, -1, 1],
  [1, -1, 1],
  [0, 0, 1],
  [-1, 1, 0],
  [0, 0, 0],
];
export function companion(o) {
  const w = o.w,
    root = w.node(),
    body = root.node(),
    head = body.node(0, 1.194, 0);
  if (w.exploring) {
    root.userData.character = true;
    w.cast.push({ root, isCub: true });
  }
  body.name = 'friend';
  const stem = head.node(0.21, 0.738, -0.12),
    arms = [],
    feet = [];
  const look = face(head, 0.695, -0.016, 0.472, true);
  const r = rng(675);
  for (const d of sides) {
    head
      .box(d * 0.965, 0, -0.556, 0.085, 1.38, 0.117, 0xd4572a, 0, 0, 0, 0.13)
      .box(d * 0.963, 0.651, 0, 0.093, 0.097, 1.132, 0xff9836, 0, 0, 0, 0.37)
      .box(d * 0.963, -0.651, 0, 0.093, 0.097, 1.132, 0xe86524, 0, 0, 0, 0.24)
      .box(d * 0.962, 0, 0.612, 0.097, 1.404, 0.102, 0xff8d37, 0, 0, 0, 0.31)
      .box(0, d * 0.658, 0.585, 1.96, 0.113, 0.139, d > 0 ? 0xff9844 : 0xfc702d, 0, 0, 0, 0.34)
      .box(0, d * 0.662, -0.574, 1.96, 0.103, 0.112, 0xea652c, 0, 0, 0, 0.22)
      .box(d * 0.883, 0.61, -0.155, 0.278, 0.339, 0.317, 0xa14327, 0, 0, d * 0.137)
      .box(d * 0.884, 0.611, -0.01, 0.208, 0.246, 0.123, 0xffbe69)
      .box(d * 0.475, -0.004, 0.605, 0.465, 0.463, 0.104, 0xff9843, 0, 0, 0, 0.36)
      .box(d * 0.467, -0.008, 0.65, 0.343, 0.41, 0.05, 0xffa757, 0, 0, 0, 0.49)
      .box(d * 0.8, -0.188, 0.635, 0.277, 0.128, 0.08, 0xff8366, 0, 0, 0, 0.6);
    const hand = body.node(d * 0.95, 0.989, 0);
    hand.name = 'paw' + d;
    arms.push(hand);
    hand
      .box(0, -0.25, 0, 0.33, 0.59, 0.405, 0xf06a2c)
      .box(0, -0.533, 0, 0.35, 0.217, 0.411, 0xffba65)
      .box(0, -0.67, 0.02, 0.285, 0.13, 0.362, ivory);
    const foot = body.node(d * 0.535, 0.464, 0);
    feet.push(foot);
    foot
      .box(0, -0.195, 0, 0.343, 0.406, 0.405, 0xd95129)
      .box(0, -0.336, 0.066, 0.386, 0.213, 0.549, 0xff9641)
      .box(0, -0.413, 0.074, 0.421, 0.101, 0.574, ink);
  }
  head.box(0, -0.192, 0.614, 0.52, 0.243, 0.103, 0xffa861, 0, 0, 0, 0.28);
  body.box(0, 0.49, 0, 1.819, 0.19, 1.19, 0x13797d).box(0, 0.551, 0, 1.914, 0.137, 1.258, 0x24cab4);
  star(body, -0.49, 0.529, 0.667, 0.317, 0xffd65c, 0.92);
  stem.box(0, 0.181, 0, 0.084, 0.39, 0.086, ink).box(0, 0.019, 0, 0.27, 0.094, 0.249, 0x983920);
  heart(stem, 0, 0.463, 0, 0.06, 0xff4058, 0.87);
  const frame = head.node(),
    core = head.node(0, 0.168, 0.189);
  heart(core, 0, 0, 0, 0.086, 0xff632d, 1.02);
  heart(core, 0, 0, 0.073, 0.049, 0xffdc73, 1.23);
  const bricks = order.slice(0, 26).map(([i, j, k], index) => {
    const n = frame.node(i * 0.638, j * 0.43, k * 0.397);
    const c = tint(j === 1 ? 0xff8b43 : j === 0 ? 0xff803a : 0xf96b31, r(0.94, 1.026));
    n.box(0, 0, 0, 0.63, 0.422, 0.391, c, 0, 0, 0, 0.11);
    if (k === 1) n.box(0, 0.177, 0.2, 0.585, 0.035, 0.015, 0xffaa58, 0, 0, 0, 0.31);
    if (index === 25) heart(n, 0, 0.024, 0.217, 0.04, 0xffdc78, 1);
    return n;
  });
  const C = {
    root,
    body,
    head,
    bricks,
    arms,
    core,
    pos: (x = 0, y = 0, z = 0) => worldAt(head, x, y, z),
    at(x, y, z, options = {}) {
      const { t, ph, lift } = o;
      const {
        yaw = 0,
        turn = 0,
        nod = 0,
        tilt = 0,
        lean = 0,
        roll = 0,
        scale = 0.91,
        smile = false,
        shut = false,
        step = 0,
        jump = 0,
        effort = 0,
        wave = 0,
        reach = 0,
        exhale = 1,
        stagger = 0,
        blink = true,
        warm = 1,
        squash = 0,
      } = options;
      root.visible = true;
      root.at(x, y, z).rot(0, yaw, 0).size(scale);
      const a = sin(ph + 1.2),
        bob = 0.025 * exhale * (1 + sin(t * 4.12)) + 0.117 * step * lift;
      body
        .at(0, bob + effort * 0.075, 0)
        .rot(lean + 0.113 * step, 0, roll + 0.032 * a + 0.085 * stagger * sin(t * 5))
        .size(1 + squash * 0.071, 1 + 0.013 * exhale * a - 0.146 * squash, 1);
      head.rot(nod + 0.03 * a, turn, tilt + 0.02 * exhale * sin(t * 2.88));
      for (let i = 0; i < 2; i++) {
        const side = sides[i],
          walk = side * a * step;
        arms[i].rot(
          -0.755 * walk - 0.2 * jump - 0.08 * exhale,
          0,
          side * (0.41 + 0.55 * jump + 0.116 * a + reach * 2.33 + (i ? wave * (1.72 + 0.44 * sin(t * 14)) : 0))
        );
        feet[i].rot(0.8 * walk + side * jump * 0.64, 0, side * (0.05 + jump * 0.19));
        feet[i].position.y = 0.464 + 0.114 * Math.abs(walk) - 0.065 * effort;
      }
      stem.rotation.z = 0.168 * cos(ph * 0.49) - 0.249 * step + 0.42 * stagger;
      look(blink ? t + 0.143 : 1.17, smile, false, shut, options.sad ?? false);
      core.size((0.88 + 0.095 * cos(t * 5.67) + 0.15 * o.kick) * warm);
      return C;
    },
  };
  root.visible = false;
  return C;
}
