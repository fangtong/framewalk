import { PI, T, sin, cos, mix, clip, range, blend } from './world.js';
import { label, words } from './type.js';
import { student, arm, bag } from './sky/players.js';
import { adult } from './school/adult.js';
import { pencil, paperPlane, pencilInk, sidePocket } from './school/tokens.js';
import { room, table, chair } from './school/interiors.js';
import { exercise as notebook, tabletop } from './school/paper.js';
import { chalkboard } from './campus-rooms.js';
import { files, laptop, deskLamp } from './school/office.js';
import { s, lerp, arc, bell, ramp, worldAt, windowed, orient, motes } from './sky/motion.js';
import { bird, flower, sun } from './sky/props.js';
import { memory } from './memory.js';

const left = -1.59,
  right = 1.561;
const chalk = { ...pencilInk, lit: 0.672, face: 0xfff5c8, bottom: 0xffeaa3 };
const white = 0xffefc7,
  ink = 0x1e5356;
function linedPage(n, old = false) {
  const p = notebook(n, old),
    script = p.node(0, 0.031, 0).rot(-PI / 2);
  words(script, '听写本', -0.125, 1.32, 0.03, 0.142, { ...pencilInk, face: 0x8a3c3a, bottom: 0x8a3c3a });
  words(script, '第一课', -0.517, 0.781, 0.03, 0.174, pencilInk);
  // Her flower takes the place of an answer.
  const doodle = script.node(old ? 0.562 : 0.257, old ? -0.967 : -0.557, 0.032, old ? 0.625 : 1);
  const petals = range(9, (k) => {
    const v = (PI * 2 * k) / 9;
    const r = doodle.node(0.2 * sin(v), 0.19 + 0.2 * cos(v), 0).rot(0, 0, -v);
    r.box(0, 0, 0, 0.068, 0.15, 0.028, 0xe59926);
    return r;
  });
  p.draw = (fraction) => {
    petals.forEach((petal, i) => {
      petal.visible = i < 9 * fraction;
    });
    const angle = 2 * PI * fraction;
    return worldAt(doodle, 0.2 * sin(angle), 0.19 + 0.2 * cos(angle), 0.013);
  };
  doodle.box(0, 0.188, 0, 0.222, 0.202, 0.018, 0xb96a28);
  doodle.line(0, 0.114, 0, -0.077, -0.533, 0, 0.043, 0x45897a);
  doodle.line(-0.057, -0.241, 0, 0.17, -0.129, 0, 0.037, 0x45897a);
  if (old) {
    const note = words(script, '请补完', 0.401, 0.303, 0.039, 0.189, {
      ...pencilInk,
      face: 0xb94537,
      bottom: 0xba3b28,
    });
    note.rotation.z = 0.088;
  }
  return p;
}
function schoolProps(w, o) {
  const id = o.id,
    office = id === 'hollow' || id === 'inbox';
  const night = id === 'hollow',
    dusk = id === 'quietSeat' || id === 'setDown' || id === 'handUp';
  const back = room(w, night, [-5.501, 5.201]);
  const board = chalkboard(w, -3.26, 2.786, -3.539, 0).size(0.942);
  if (office) {
    board.visible = false;
    for (let i = 0; i < 2; i++) {
      const n = w.node(-5.039 + 2.691 * i, 3.057, -3.51);
      n.box(0, 0, 0, 2.176, 2.251, 0.116, 0x698496).box(0, 0, 0.069, 2.06, 2.119, 0.055, 0x25384b);
      for (let j = 0; j < 6; j++)
        n.box(
          0.263 * j - 0.677,
          -0.7 + 0.119 * j,
          0.116,
          0.153,
          0.218 + 0.217 * j,
          0.065,
          j === 4 ? 0xffb769 : 0x57bace,
          0,
          0,
          0,
          0.539
        );
    }
  }
  for (const d of [-1, 1]) {
    const x = d * (d === -1 && dusk ? 6.201 : 5.681);
    table(w, x, 1.222, 0.42, 2.963, 1.492, office && d === -1);
    chair(w, x, 0.638, -0.966, office && d === -1);
    files(w, x - d * 0.892, 1.241, 0.531, 3).size(0.59);
    if (office && d === -1) deskLamp(w, x - 0.551, 1.227, 0.33);
  }
  const desk = table(w, left, 1.526, 1.173, 3.113, 1.721, office);
  const stool = chair(w, left, 0.684, -0.786, office);
  const small = table(w, right, 1.164, 1.148, 3.038, 1.55);
  const seat = chair(w, right, 0.541, -1.028).size(0.841, 1, 0.662);
  const paper = linedPage(w, true)
    .at(left - 0.13, 1.594, 1.041)
    .rot(0, PI - 0.138)
    .size(0.414);
  const little = linedPage(w)
    .at(right - 0.106, 1.232, 1.119)
    .rot(0, PI + 0.055)
    .size(0.449);
  const pen = pencil(w).size(0.71);
  // The folded sheet rests on its keel in front of the pot. The book
  // slides left while the plane stays on the right corner of the desk.
  const note = paperPlane(w)
    .write()
    .at(right + 0.914, 1.289, 1.408)
    .rot(0, 0.067, 0)
    .size(0.453);
  if (!dusk && id !== 'inbox') note.write(0);
  const grown = pencil(w)
    .at(left - 1.152, 1.569, 0.747)
    .rot(PI / 2, -0.082, 0)
    .size(0.748);
  const planted = w.node(2.815, 1.169, 0.672);
  planted.name = 'planter';
  planted.box(0, 0.161, 0, 0.461, 0.342, 0.431, 0xb65731).box(0, 0.334, 0, 0.515, 0.078, 0.509, 0xe9874a);
  const plant = flower(planted, 0, 0.361, 0, 0.521);
  const swarm = range(3, (i) => bird(w, 0, 0, 0, 0.822));
  const sunny = sun(w, 5.127, 4.398, -9.044, 0.509);
  const dust = motes(w, { total: 104, h: 5.96, w: 7.813, d: 6.2, warm: true, seed: 528 });
  const phone = w.node();
  phone.name = 'phone';
  phone
    .box(0, 0, 0, 0.334, 0.061, 0.613, 0x192033)
    .box(0, 0.033, 0, 0.292, 0.012, 0.554, 0x548da6, 0, 0, 0, 1.239)
    .box(0.019, 0.043, 0.106, 0.255, 0.019, 0.179, 0xafe6ef, 0, 0, 0, 0.92)
    .box(0.019, 0.047, -0.11, 0.255, 0.019, 0.151, 0x83bfef, 0, 0, 0, 1.14);
  const notices = [];
  let type;
  if (office) {
    paper.visible = grown.visible = false;
    type = laptop(desk, { opening: 0.372, screenHeight: 0.774 });
    desk.getObjectByName('computer').size(0.702).at(-0.209, 0.041, -0.134);
    files(desk, -1.152, 0.012, 0.078, 9).size(0.572);
    files(desk, 1.198, 0.025, 0.431, 6).size(0.591);
    for (const [i, msg] of ['文件改完了吗', '再改一次', '今晚要'].entries()) {
      const n = w.node(-2.806 + i * 0.126, 3.667 - i * 0.571, 1.258);
      n.box(0, 0, 0, 2.599, 0.521, 0.097, 0x31465b).box(
        -1.038,
        0,
        0.065,
        0.226,
        0.232,
        0.092,
        0xffbd54,
        0,
        0,
        0,
        0.618
      );
      label(n, msg, 0.185, 0, 0.063, 1.893, 0.322, null, '#eaf7ff');
      notices.push(n);
    }
  }
  function light(t, now) {
    back(t, now);
    const dawn = id === 'dawn' ? s(t, 107.031, 109.055) : 1;
    const settle = id === 'handUp' ? s(t, 151.08, 156.28) : 0;
    if (dusk || id === 'dawn') {
      w.theme('blue', 'rose', 0.453 + settle * 0.451);
      w.palette[3] = blend(0xffb269, 0xffe8b6, settle);
      w.sun.set(0.772, 0.459, -0.644).normalize();
      w.shadow = 0.513;
      if (id === 'dawn') w.theme('twilight', 'day', dawn);
    }
    dust(now, 0.336);
    sunny.visible = !night;
    sunny.play(now);
    sunny.position.y = (dusk ? 3.343 : 4.211) - 2.611 * (1 - dawn) + 0.073 * sin(now * 1.97);
    plant.play(now, dusk ? 0.17 + 0.311 * settle : dawn, 0.119 * cos(now), 0.041 * sin(now * 2.14), !dusk);
    const notes = t < 80 ? 49.026 : t < 120 ? 113.468 : 135.136;
    swarm.forEach((b, i) => {
      const hop = bell(t, notes + i * 0.342, 0.113);
      b.at(3.161 + i * 0.814, 1.37 + hop * 0.334, -3.437);
      b.play(now, hop, hop, 0.088 * sin(now * 4 + i));
    });
    notices.forEach((n, i) => {
      const born = 58.703 + i * 0.674;
      n.visible = t >= born && id === 'inbox';
      n.position.x = -4.07 + 0.384 * s(t, born, born + 0.174);
      n.size(0.56 + 0.23 * s(t, born, born + 0.11));
    });
    phone.visible = dusk;
    const flip = id === 'handUp' ? 1 : s(t, 142.116, 142.86);
    phone.at(left + 1.234, 1.568 + arc(flip) * 0.201, 1.446).rot(0, -0.171, PI * flip);
    type?.(now, []);
    o.lamp(
      [left - 0.231, 3.311, 1.788],
      night ? 0.932 : dusk ? 0.817 + 0.524 * settle : 0.321,
      dusk ? 0xffac59 : night ? 0x77b8ed : 0xffd89b
    );
    w.muted = night ? 0.245 : dusk ? 0.15 - 0.146 * settle : 0;
    w.iris = 1.059;
  }
  return { light, desk, small, seat, stool, pen, note, paper, little, grown, phone };
}

// One source of motion for two ages. The small girl is often slightly ahead
// of her older self, until the two palms rise on exactly the same last chord.
function seats(o, p) {
  const { w, id } = o;
  const grown = adult(o);
  const child = student(o);
  const childGroup = w.node();
  childGroup.add(child.root);
  const vanish = memory(w, childGroup);
  const legs = w.node();
  childGroup.add(legs);
  for (const [i, n] of child.feet.entries()) {
    const x = right + (i ? 0.205 : -0.205);
    legs.box(x, 0.747, -0.331, 0.244, 0.208, 0.657, 0x273359);
    legs.add(n);
    n.size(0.739).at(x, 0.747, -0.043);
  }
  const fallen = bag(w);
  const carryStrap = sling(w);
  sidePocket(fallen, id === 'sleeve');
  const carried = id === 'quietSeat' || id === 'setDown' || id === 'handUp';
  const final = id === 'handUp',
    office = id === 'hollow' || id === 'inbox';
  function act(t, now) {
    const down = carried ? s(t, 136.614, 138.427) : 1;
    const raised = final ? s(t, 153.569, 154.533) : 0;
    const smile = final ? s(t, 151.043, 154.869) : 0;
    const rub = id === 'sleeve' ? windowed(t, 50.666, 52.967, 0.498) : 0;
    const stop = id === 'sleeve' ? s(t, 53.503, 55.301) : 0;
    const hear = id === 'quietSeat' ? windowed(t, 134.877, 137.178, 0.58) : 0;
    const watch = id === 'hollow' ? s(t, 37.49, 39.862) : id === 'drift' ? s(t, 43.373, 45.941) : 1.193 * hear;
    const childWatch = id === 'drift' ? s(t, 47.368, 48.382) : id === 'inbox' ? 1 : 0;
    const start = id === 'drift' ? s(t, 42.817, 44.221) : 1;
    const listen = final ? s(t, 150.853, 152.326) : 0;
    const slump = id === 'inbox' ? s(t, 58.794, 60.423) : 0;
    const lean = 0.127 + 0.072 * slump + 0.086 * stop - 0.091 * raised;
    const settling = id === 'quietSeat' ? 1 - down : 0;
    p.stool.position.z = -0.786 - 0.953 * settling;
    const wet = id === 'sleeve' ? windowed(t, 50.354, 52.672, 0.31) : final ? 0.724 * (1 - raised * 0.581) : 0.086;
    const eyes = final ? -0.112 + 0.288 * (1 - listen) : 0.231 - 0.164 * start + 0.075 * down + 0.113 * slump;
    grown.at(left, 0.018 + 0.061 * windowed(t, 139.979, 142.215, 0.78), -0.116 - 0.192 * settling, {
      seat: down,
      lean,
      roll: id === 'setDown' ? 0.191 * windowed(t, 140.013, 142.229, 0.86) : 0,
      turn: (final ? 0.137 * (1 - listen) : 0.048) + 0.411 * watch - 0.103 * slump - 0.173 * raised,
      tilt: 0.074 + 0.083 * rub - 0.103 * raised,
      nod: eyes - 0.289 * hear,
      smile: 0.547 * smile,
      sad: 0.613 + 0.197 * slump - 0.454 * smile,
      breath: 1.415,
      down: 0.685 * (1 - listen),
      wet,
      drop: final ? s(t, 151.089, 152.641) : s(t, 50.743, 51.607),
      shut: Math.max(rub * 0.844, slump * 0.361, 0.983 * bell(t, 136.794, 0.347), 0.9 * bell(t, 151.142, 0.164)),
      blink: !rub && !final,
    });
    if (id === 'dawn') grown.root.visible = false;
    child.at(right, 0.273, -0.455, {
      bag: false,
      scale: 0.883,
      lean: 0.126 - 0.14 * raised + 0.069 * rub,
      nod:
        0.227 -
        0.225 * start +
        0.248 * (1 - childWatch) * (id === 'drift' ? s(t, 45.253, 45.856) : 0) -
        0.114 * raised,
      tilt: 0.053 + 0.103 * rub - 0.107 * raised,
      turn: childWatch * 0.614 - 0.032 - 0.141 * raised,
      smile: id === 'drift' || final || id === 'inbox',
      shut: rub > 0.758,
    });
    // Seat the girl's legs on the chair. Let the plaits hang behind her
    // shoulders and outside the chair even when she turns for the birds.
    child.hair.forEach((lock, i) => {
      const d = i ? 1 : -1;
      const goal = child.head
        .worldToLocal(new T.Vector3(right + d * 1.364, 0.211, -1.32 + 0.083 * sin(3.1 * now)))
        .sub(lock.position);
      lock.rot(Math.atan2(-goal.z, -goal.y), 0, Math.atan2(goal.x, Math.hypot(goal.y, goal.z)));
      lock.scale.y = 0.872;
    });
    child.feet.forEach((n, i) =>
      n.at(right + (i ? 0.205 : -0.205), 0.773, 0.081).rot(-0.194 + 0.116 * sin(now * 3.278 + PI * i), 0, 0)
    );
    const fade = final
      ? 1 - s(t, 153.198, 153.926) + s(t, 154.958, 156.178)
      : id === 'dawn'
        ? 1 - s(t, 109.183, 110.503)
        : id === 'quietSeat' || id === 'setDown' || id === 'hollow'
          ? 1
          : 0;
    vanish(fade);
    // The group alone controls the dissolve, including the seated legs.
    child.root.visible = true;
    p.little.position.z = 1.119 + 0.204 * stop;
    p.little.position.x = right - 0.106 - 0.371 * stop;
    const tip = p.little.draw(id === 'drift' ? ramp(t, 45.635, 47.062) : 1);
    // Pause with the pencil off the page so the finished flower reads.
    if (id === 'drift') {
      const off = s(t, 47.047, 47.482);
      tip[0] -= 0.207 * off;
      tip[1] += 0.124 * off;
    }
    const draw = id === 'drift' ? (1 - s(t, 47.749, 48.382)) * s(t, 45.227, 45.635) : 0;
    p.pen.visible = id !== 'hollow';
    p.pen.at(...lerp([right - 0.358, 1.248, 0.969], tip, draw)).rot(0.177 * draw, 0.074, 1.571 - 1.162 * draw);
    const reach = id === 'hollow' ? s(t, 39.157, 41.437) : stop;
    const throat = office ? 1.813 : 1.746;
    const rightRest = [left - 0.718, throat + 0.03 * slump, 0.792];
    const notePoint = worldAt(grown.head, -0.442, 0.197 + 0.043 * sin(t * 15.167), 0.802);
    const response = lerp(lerp(rightRest, notePoint, rub), [left - 1.253, 3.733, 0.094], raised);
    const elbow = lerp(
      lerp([left - 0.949, 1.844, 0.239], [left - 1.121, 2.035, 0.541], rub),
      [left - 1.169, 2.764, 0.074],
      raised
    );
    grown.touch(
      0,
      response,
      0.36 + 0.42 * rub - 0.31 * raised,
      0.091 - 0.73 * rub - 1.655 * raised,
      0.01 + 0.399 * rub,
      0.317 * (1 - raised),
      { elbow }
    );
    const crayon = worldAt(p.pen, -0.093, 0.41, 0.018);
    const smallRub = worldAt(child.head, -0.354, 0.239 + 0.023 * sin(t * 15.217), 0.983);
    const cr = lerp(
      lerp(lerp([right - 0.913, 1.384, 0.687], crayon, draw), smallRub, rub),
      [right - 1.122, 3.143, 0.099],
      raised
    );
    const childElbow = lerp(
      lerp([right - 0.99, 1.303, 0.243], [right - 1.108, 1.321, 0.438], rub),
      [right - 1.309, 1.711, 0.294],
      raised
    );
    child.touch(
      0,
      cr,
      0.287 + 0.271 * rub + 0.329 * draw - 0.251 * raised,
      0.034 - 0.871 * rub - 1.57 * raised,
      0.162 * draw,
      0.091,
      { elbow: childElbow }
    );
    const rest = [left + 0.686, throat, 0.689];
    const stretch = lerp(rest, [0.384, 1.579, 1.298], reach);
    grown.touch(1, stretch, 0.288 - 0.201 * reach, 0.067, 0.022, -0.747 * reach, {
      elbow: [left + 0.908 + 0.3 * reach, 1.869, 0.21 + 0.551 * reach],
    });
    child.touch(
      1,
      [right + 0.633 - 0.911 * stop, 1.386 + 0.174 * arc(stop), 0.688 + 0.442 * stop],
      0.258,
      0.044,
      -0.075,
      -0.821 * stop,
      { elbow: [right + 0.843, 1.361, 0.294] }
    );
    if (id === 'hollow') {
      const hand = lerp([left + 0.51, 1.771, 0.585], [0.47, 1.562, 1.047], reach);
      hand[1] += 0.398 * arc(reach);
      grown.touch(1, hand, 0.351 - 0.232 * reach, 0.221, 0.027, -0.734 * reach, {
        elbow: [left + 0.914 + reach * 0.319, 1.883 + 0.185 * arc(reach), 0.168 + 0.553 * reach],
      });
    }
    if (id === 'sleeve') {
      // The book slides away as the adult lifts the same bag that the child
      // will throw down later. Lift behind the desktops before crossing them.
      const grab = s(t, 52.95, 53.607);
      const lift = s(t, 53.607, 54.557),
        forward = s(t, 54.36, 55.291);
      const pack = fallen;
      pack
        .at(-0.057 - 0.187 * forward, 0.786 + 1.283 * lift - 0.11 * forward, -0.134 + 1.312 * forward)
        .rot(-0.04 + 0.05 * forward, 0.239 - 0.232 * forward, 0.117 * arc(lift) - 0.089 * arc(forward))
        .size(0.76);
      const grip = worldAt(pack, 0, 0.741, 0.009);
      const route = lerp(rest, grip, grab);
      route[1] += 0.36 * arc(grab);
      grown.touch(
        1,
        route,
        0.267 + 0.482 * grab,
        0.066 + 0.353 * grab,
        0.054 + 0.211 * grab,
        -0.147 - 0.473 * grab,
        {
          elbow: lerp(
            [left + 0.91, 1.869, 0.21],
            [-0.632, 1.52 + 1.096 * lift - 0.23 * forward, -0.112 + 0.691 * forward],
            grab
          ),
        }
      );
    } else if (carried) carry(grown, fallen, p, t, carryStrap);
    else fallen.visible = false;
    return { grown, child };
  }
  return act;
}
// A continuous woven shoulder loop. It follows the satchel as the wearer
// takes her hand off the strap and slides it across to the top handle.
function sling(w) {
  const band = w.node();
  band.visible = false;
  const ribbon = range(8, (i) => band.node().box(0, 0, 0, 0.108, 1.071, 0.089, i === 2 ? 0xffc344 : 0xe78b27));
  return (a, pack, t) => {
    const slip = s(t, 138.719, 139.713);
    band.visible = true;
    const points = [
      [0, 0.407, -0.212],
      [-0.19, 0.469, -0.322],
      [-0.306, 0.334, -0.381],
      [-0.339, 0.101, -0.404],
      [-0.318, -0.241, -0.38],
      [-0.194, -0.326, -0.386],
      [-0.071, -0.359, -0.356],
      [0.041, -0.343, -0.32],
      [0.097, -0.262, -0.215],
    ].map((v) => worldAt(pack, ...v));
    const worn = [
      points[0],
      a.pos(-0.778, 1.373, -0.461),
      a.pos(-0.552, 1.456, -0.279),
      a.pos(-0.518, 1.467, 0.339),
      a.pos(-0.541, 1.348, 0.605),
      a.pos(-0.592, 0.997, 0.641),
      a.pos(-0.734, 0.512, 0.449),
      a.pos(-0.88, 0.298, -0.063),
      points[8],
    ];
    const loop = points.map((v, i) => {
      const p = lerp(worn[i], v, slip);
      p[0] -= 0.348 * arc(slip) * sin((PI * i) / 8);
      return p;
    });
    ribbon.forEach((n, i) => orient(n, loop[i], loop[i + 1]));
  };
}
function carry(a, pack, p, t, carryStrap) {
  const off = s(t, 139.517, 140.339),
    lower = s(t, 140.354, 141.177);
  const turn = s(t, 142.116, 142.86),
    pull = s(t, 142.837, 143.938);
  const strap = worldAt(a.body, -1.241, 0.637, -0.561);
  const start = lerp(strap, [left - 1.747, 1.917, -0.292], off);
  const release = lerp(start, [left - 1.729, 0.452, -0.319], lower);
  pack.visible = true;
  pack
    .at(...release)
    .rot(0.042 * (1 - lower), mix(PI + 0.11, 0.256, off), 0.132 * sin(PI * off) + 0.112 * sin(PI * lower))
    .size(0.878);
  carryStrap(a, pack, t);
  const hook = worldAt(pack, 0, 0.728, 0.011);
  const letGo = s(t, 141.198, 142.084),
    grip = s(t, 138.316, 139.493);
  if (t < 142.084 && t > 138.316) {
    const reach = lerp(
      lerp(worldAt(a.body, -0.612, 0.968, 0.697), hook, grip),
      [left - 0.718, 1.746, 0.792],
      letGo
    );
    reach[0] -= 0.476 * arc(grip);
    reach[1] += 0.491 * arc(grip);
    reach[1] += 0.813 * arc(letGo);
    reach[2] -= 0.194 * arc(letGo);
    const elbow = lerp([left - 1.323, 2.608 - 1.103 * lower, -0.211], [left - 0.949, 1.844, 0.239], letGo);
    elbow[2] -= 0.265 * arc(letGo) + 0.343 * arc(grip);
    elbow[0] += 0.263 * arc(letGo) - 0.331 * arc(grip);
    a.touch(
      0,
      reach,
      0.71 - 0.047 * grip - 0.303 * letGo,
      0.214 + 0.547 * grip - 0.67 * letGo,
      0.381 - 0.108 * grip - 0.263 * letGo,
      0.087 - 0.444 * grip + 0.674 * letGo,
      { elbow, weight: grip }
    );
  }
  if (t <= 138.316) {
    const hold = worldAt(a.body, -0.612, 0.968, 0.697);
    a.touch(0, hold, 0.71, 0.214, 0.381, 0.087);
  }
  const touch = windowed(t, 141.791, 143.119, 0.297);
  const hand = [left + 0.686, 1.746, 0.689];
  if (touch) {
    const above = [p.phone.position.x - 0.078, p.phone.position.y + 0.151, p.phone.position.z - 0.184];
    a.touch(
      1,
      lerp(hand, above, touch),
      0.288 + 0.154 * touch,
      0.067 + 0.014 * touch,
      0.022 + (0.207 - turn * 0.49) * touch,
      0.421 * touch,
      { elbow: lerp([left + 0.908, 1.869, 0.21], [left + 1.074, 1.963, 0.384], touch) }
    );
  }
  p.paper.position.z = 1.219 - 0.178 * pull;
  const read = s(t, 147.043, 148.446);
  p.note
    .at(left - 0.289 - 0.446 * read, 1.772 - 0.051 * read, p.paper.position.z + 0.086 + 0.372 * read)
    .rot(0, PI - 0.11, 0)
    .size(0.516);
  if (t > 143.119 && t < 144.757) {
    const v = worldAt(p.paper, -1.417, 0.395, 0.248);
    const nudge = windowed(t, 143.119, 144.757, 0.359);
    a.touch(
      1,
      lerp(hand, v, nudge),
      0.288 + 0.032 * nudge,
      0.067 + 0.036 * nudge,
      0.022 + 0.019 * nudge,
      -0.437 * nudge,
      { elbow: lerp([left + 0.908, 1.869, 0.21], [left + 0.936, 1.932, 0.386], nudge) }
    );
  }
}

const wide = [-0.13, 2.498, 7.466, 0, 2.055, 0.165, 35];
const pair = [-0.448, 2.591, 5.781, -0.019, 2.408, 0.012, 36];
const eyes = [-0.943, 3.158, 4.083, -1.623, 2.969, 0.049, 33];
export function desks(o) {
  const { w, id } = o,
    props = schoolProps(w, o);
  const act = seats(o, props);
  w.span = 10.143;
  return (t, now) => {
    const { j } = o;
    props.light(t, now);
    act(t, now);
    if (id === 'hollow') {
      if (!j)
        o.cam([1.006, 3.854, 4.501, -1.534, 2.722, 0.088, 36], [0.342, 3.817, 4.766, -1.441, 2.562, 0.176, 34]);
      else o.cam([0.342, 3.817, 4.766, -1.441, 2.562, 0.176, 34], [1.186, 3.64, 8.022, 0.147, 1.926, 0.126, 36]);
    } else if (id === 'drift') {
      // The last night frame and the first school frame share a lens. The
      // empty desk fills before we move closer to the two faces.
      if (!j) o.cam([1.186, 3.64, 8.022, 0.147, 1.926, 0.126, 36], wide, s(t, 42.717, 44.851), 0.451);
      if (j === 1)
        o.cam([1.456, 4.076, 0.934, 1.443, 1.248, 1.204, 36], [1.297, 3.63, 0.861, 1.312, 1.242, 1.007, 34]);
      if (j === 2)
        o.cam([0.481, 2.002, 5.326, 2.325, 2.015, -1.128, 36], [0.861, 1.839, 4.369, 2.416, 1.967, -1.337, 36]);
    } else if (id === 'sleeve') {
      if (!j) o.cam(wide, pair);
      else o.cam([0.156, 2.514, 7.198, 0.006, 2.14, 0.211, 36], [-0.134, 2.541, 5.998, 0, 2.285, 0.253, 37]);
    } else if (id === 'inbox') {
      o.cam([1.293, 3.793, 8.453, -0.427, 2.005, 0.183, 38], [0.711, 3.521, 7.897, -0.483, 2.227, 0.122, 37]);
    } else if (id === 'dawn') {
      if (!j)
        o.cam([2.209, 3.129, -0.51, 4.101, 3.497, -5.841, 34], [1.421, 2.533, 5.927, 2.252, 2.361, -1.126, 36]);
      if (j === 1)
        o.cam([1.081, 2.385, 5.379, 2.238, 2.106, 0.067, 36], [0.271, 2.154, 4.684, 1.979, 1.901, 0.033, 36]);
      if (j === 2)
        o.cam([3.13, 1.624, -0.852, 3.813, 1.792, -3.428, 35], [4.113, 1.918, -0.531, 3.97, 1.751, -3.502, 35]);
    } else if (id === 'quietSeat') {
      if (!j)
        o.cam(
          [2.243, 2.556, 4.888, 2.453, 2.213, 0.729, 35],
          [-0.028, 2.713, 9.151, 0.076, 2.364, 0.041, 37],
          s(t, 131.705, 133.216)
        );
      if (j === 1)
        o.cam(
          [3.018, 1.667, -0.744, 3.813, 1.711, -3.428, 35],
          [3.937, 1.831, -0.196, 3.97, 1.673, -3.502, 37],
          s(t, 134.14, 136.474)
        );
      if (j === 2)
        o.cam([-0.442, 3.921, 5.132, -1.562, 3.489, 0.115, 34], [-1.184, 3.032, 5.132, -1.547, 2.582, 0.013, 34]);
    } else if (id === 'setDown') {
      if (!j)
        o.cam([-4.616, 3.252, 4.322, -2.149, 2.523, -0.081, 36], [-5.148, 2.719, 3.841, -2.525, 2.445, -0.11, 36]);
      if (j === 1)
        o.cam(
          [-4.119, 1.749, 2.312, -3.26, 1.786, -0.118, 35],
          [-4.11, 0.777, 2.071, -3.321, 0.642, -0.151, 34],
          s(t, 140.547, 141.432)
        );
      if (j === 2)
        o.cam([1.185, 3.431, 2.316, -0.604, 1.633, 1.232, 32], [-0.133, 3.751, 2.871, -1.653, 1.617, 1.012, 33]);
    } else if (id === 'handUp') {
      if (!j) o.cam(eyes, [-1.129, 2.963, 4.671, -1.663, 2.691, 0.151, 34]);
      else {
        const pan = s(t, 152.872, 154.077),
          hold = s(t, 154.382, 157.792);
        const wideEnd = [0.09, 2.421, 7.114, -0.027, 2.398, -0.098, 36];
        o.cam(
          lerp([-1.129, 2.963, 4.671, -1.663, 2.691, 0.151, 34], wideEnd, pan),
          [-0.322, 2.242, 8.481, -0.491, 2.056, 0, 36],
          hold
        );
      }
    }
  };
}
export function exercise(o) {
  const { w, id } = o,
    old = id === 'unfinished';
  tabletop(w, old);
  const book = linedPage(w, old);
  book.at(-0.47, 0.126, 0.051).rot(0, 0.114);
  const wish = words(book.node(0, 0.056, 0).rot(-PI / 2), '快点长大', -0.136, -0.258, 0.017, 0.333, {
    ...pencilInk,
    face: 0x5b4045,
    bottom: 0x5d4341,
  });
  wish.visible = old;
  const p = paperPlane(w),
    pen = pencil(w);
  const sleeve = w.node();
  sleeve.visible = !w.exploring;
  const hand = arm(sleeve, 1, {
    length: 1.1,
    tailored: true,
    shoulder: [2.091, 0.919, 1.955],
    ...(old ? { fabric: 0x344965, cuff: 0xb9c2d3 } : {}),
  });
  w.span = 4.231;
  w.theme(old ? 'rose' : 'room');
  w.dream = 0.104;
  w.shadow = 0.507;
  w.fx.bloom = 0.134;
  w.sun.set(0.461, 0.879, 0.291).normalize();
  return (t) => {
    const lift = s(t, 147.043, 148.446);
    p.at(0.384 + 1.714 * lift, 0.587 + 0.131 * arc(lift), 0.135 + 0.375 * lift)
      .rot(0.018, -0.029 + 0.167 * lift, -0.015)
      .size(1.749)
      .write(old ? 59 : t);
    pen.visible = !old && (!w.exploring || w.performing);
    if (old) {
      hand.place([
        1.341 + 1.681 * lift,
        0.754 + 0.142 * arc(lift),
        0.362 + 0.393 * lift,
        0.327,
        0.054,
        0.34,
        PI + 0.124,
        { elbow: [2.773 + 1.02 * lift, 1.051, 1.476] },
      ]);
      w.muted = 0.111;
      o.lamp([-0.417, 1.363, 0.728], 0.699, 0xffc779);
      if (!o.j)
        o.cam([-0.683, 4.762, 1.539, 0.013, 0.193, 0.119, 39], [-0.291, 3.941, 1.477, 0.056, 0.207, 0.189, 39]);
      else
        o.cam(
          [-0.291, 3.941, 1.477, 0.056, 0.207, 0.189, 39],
          [-0.314, 3.052, 1.584, -0.404, 0.039, 0.047, 39],
          s(t, 147.183, 150.62)
        );
    } else {
      const f = ramp(t, 56.116, 57.698),
        sweep = s(t, 57.694, 58.447);
      pen
        .at(
          -0.882 + 1.646 * f + 0.871 * sweep,
          0.799 + 0.034 * Math.abs(sin(f * 4 * PI)) + 0.533 * sweep,
          0.543 + 0.092 * sin(f * 16 * PI)
        )
        .rot(0.217, -0.136, -0.553);
      hand.place(worldAt(pen, 0.132, 0.511, 0.054).concat(0.811, 0.079, 0.092, -1.493, [[1.6, 0.75, 0.52]]));
      o.cam([-0.367, 4.853, 1.674, -0.236, 0.082, -0.194, 39], [0.128, 3.497, 1.632, 0.072, 0.593, 0.439, 37]);
    }
  };
}
