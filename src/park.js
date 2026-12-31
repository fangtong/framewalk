import { lettering } from './spring-score.js';
import {
  T,
  PI,
  TAU,
  sin,
  cos,
  max,
  floor,
  abs,
  clip,
  out,
  pop,
  smooth,
  mix,
  instance,
  xform,
  paint,
  range,
} from './world.js';
import { duo, actor, mini, star } from './cast.js';
import { glyph, words, label, colors, mask, mono } from './type.js';
import {
  tree,
  balloon,
  confetti,
  distant,
  grass,
  green,
  clouds,
  isle,
  fireworks,
  ribbon,
  wood,
  bark,
  ivory,
} from './nature.js';
import { street, stationClock, house, lamp, wheel, lightHouse } from './town.js';

function speaker(n, x, y, z, c) {
  const ink = 0x111c39;
  n.box(x, y, z, 1.967, 6.842, 1.372, 0x262049).box(x, y, z + 0.668, 1.833, 6.681, 0.168, ink);
  for (let j = -1; j <= 1; j++) {
    const Y = y + j * 2.054;
    for (let k = 0; k < 18; k++) {
      const t = (TAU * k) / 18;
      n.box(x + 0.784 * sin(t), Y + 0.784 * cos(t), z + 0.793, 0.136, 0.261, 0.126, c, 0, 0, t, 1.11).box(
        x + 0.523 * sin(t),
        Y + 0.523 * cos(t),
        z + 0.817,
        0.083,
        0.183,
        0.141,
        0x5b6d8f,
        0,
        0,
        t
      );
    }
    n.box(x, Y, z + 0.815, 0.677, 0.677, 0.32, 0x435478, 0, 0, 0.767);
  }
}
export function musicPark(w) {
  w.theme('sky');
  w.haze = [19, 76];
  w.sea(-0.33, 0x13b4c4);

  for (let i of [-1, 1]) {
    speaker(w, i * 7.662, 3.651, -1.62, i === 1 ? 0x489cff : 0xff426e);
    for (let j = 0; j < 5; j++) house(w, i * (7.51 + j * 3.45), 0, -10, 0.927, colors[j], 4, false);
    for (let j = 0; j < 9; j++) lamp(w, i * 7.252, 0, -j * 1.974, 0.76);
  }
  w.box(0, 0.076, -2.41, 18.664, 0.526, 6.72, 0xffebbc);
  for (let j = -22; j <= 22; j++) {
    w.box(0.388 * j, 0.137, 0.819, 0.371, 0.371, 0.692, j % 2 ? 0xf34c34 : 0xfff6c1, 0, 0, 0.349);
    w.box(0.388 * j, 8.428, -3.696, 0.371, 0.182, 0.144, j % 2 ? 0xff5894 : 0xffde7e, 0, 0, 0, 1.154);
  }
  const a = duo(w, -4.261, 0.656, 0.746, 0.767, 1.94);
  a.b.root.position.x = 0.64;
  const guests = range(3, (j) => actor(w, 'cub', -1.5 + 3 * j, 0.64, 0.573, 0.843));
  guests[0].head.box(0, 0.022, 0.821, 1.731, 0.142, 0.056, 0x20203c);
  for (let s of [-1, 1])
    guests[0].head
      .box(0.465 * s, -0.069, 0.834, 0.741, 0.448, 0.098, 0x171630)
      .box(0.456 * s, 0.036, 0.887, 0.218, 0.064, 0.032, 0x9decff, 0, 0, 0.42);
  const stage = range(4, (i) => {
    let x = (i - 1.5) * 3.049;
    const n = w.node(x, 0.266, 0.645);
    n.box(0, 0, 0, 2.901, 0.562, 2.365, colors[i]);
    label(n, 'DFJK'[i], 0, 0.004, 1.197, 0.494, 0.461, null, '#fff', { family: mono });
    n.box(0, 0, -6.333, 2.527, 0.48, 10.676, colors[i], 0, 0, 0, 0.214);
    for (let k = 0; k < 10; k++) n.box(0, 0.316, -1.59 - k * 1.083, 2.18, 0.091, 0.37, 0xffeee4, 0, 0, 0, 0.625);
    return n;
  });
  words(w, '当然可以', 0, 6.774, -3.767, 2.328, { sign: true, start: lettering(14, 17), motion: 'flip' });
  const line = words(w, '当然可以', 0, 3.846, -3.453, 2.35, { start: lettering(14, 17, 0.07), motion: 'fly' });
  words(w, '好问题', 0, 3.71, -2.562, 2.884, { start: lettering(14, 17).slice(4), motion: 'jump' });
  for (let i = 0; i < 23; i++)
    for (let j = 0; j < 8; j++) {
      let x = (i - 11) * 0.917,
        z = 3.169 + j * 0.977;
      mini(w, x, -0.239, z, 0.593, 0xff8850);
      w.box(x, -0.218, z, 0.872, 0.196, 0.891, colors[(i + j) % 6]);
    }
  for (let i = 0; i < 4; i++) fireworks(w, -8 + 5.23 * i, 4.72, -6.724, i * 0.409, 3.08, colors[i], 1.64);
  confetti(w, 'party', 399);
  w.tick((t, p) => {
    const e = smooth(0.047, 1.359, t),
      fly = smooth(1.726, 2.187, t);
    line.position.y = 3.694 - 6.224 * smooth(0.874, 1.322, t);
    line.visible = t < 1.36;
    a.g.happy = true;
    a.g.wave = 0.63;
    [a.b, ...guests].forEach((v, i) => {
      const hop = abs(sin(7.5398 * t - i * 1.571));
      v.root.position.y = hop * 0.633 + (i === 0 ? 0 : 0.724);
      v.air = hop;
      v.happy = i !== 1;
      v.root.rotation.z = 0.156 * cos(t * 7.54 + i);
      stage[i].position.y = 0.213 + hop * 0.189;
    });
    w.cam(
      -5.247 + 5.577 * e,
      2.312 + 1.436 * e + 11.792 * fly,
      9.927 + 7.916 * e + 3.577 * fly,
      -4.479 + 4.443 * e,
      2.497 + 1.343 * e - 3.367 * fly,
      fly * 7,
      35,
      0.069 * cos(t * 4) + 0.241 * fly
    );
    w.fx.streak = 1 - out(t / 0.391) + fly * 0.86;
    w.fx.flash = 0.382 * fly;
  });
}
// Each flip board is a physical tile. Its local delay depends on column and row.
export function display(n, { cols = 94, rows = 25, unit = 0.468, z = -6, arc = 0.58, y = 6.43 } = {}) {
  const m = instance(n, cols * rows, true);
  const points = range(cols * rows, (i) => {
    let j = floor(i / cols),
      k = (i % cols) - (cols - 1) * 0.5,
      a = (k / cols) * arc * 2,
      r = (cols * unit) / (2 * (arc || 1));
    return [arc ? r * sin(a) : k * unit, y + ((rows - 1) * 0.5 - j) * unit, z + r * (1 - cos(a)), -a, j, k];
  });
  const cache = new Map();
  function title(txt, res, fg, bg) {
    const id = txt + res + fg + bg;
    if (cache.has(id)) return cache.get(id);
    const masks = Array.from(txt, (ch) => mask(ch, res));
    const row = points.map(([x, y, z, a, j, k], i) => {
      const u = floor(k + txt.length * (res + 2) * 0.5) - 1,
        tile = floor(u / (res + 2)),
        v = j - floor((rows - res) / 2);
      let on = masks[tile]?.[v]?.[u % (res + 2)];
      return on ? (typeof fg === 'function' ? fg(i, j, k) : fg) : typeof bg === 'function' ? bg(i, j, k) : bg;
    });
    cache.set(id, row);
    return row;
  }
  function flip(from, to, p, delay = 0.64) {
    for (let i = 0; i < points.length; i++) {
      const [x, y, z, angle, j, k] = points[i];
      const tick = clip((p - delay * ((k / cols + 0.5) * 0.896 + (0.104 * j) / rows)) / (1 - delay));
      const v = smooth(0, 1, tick),
        b = v > 0.5;
      paint(m, i, b ? to[i] : from[i], 0.495);
      xform(m, i, x, y, z, unit * 0.964, unit * 0.944, unit * 0.146, v * PI, angle, 0);
    }
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor.needsUpdate = true;
  }
  return { m, title, flip, points };
}
export function stadium(w) {
  w.theme('sky');
  w.haze = [42, 112];
  w.span = 35;
  w.sea(-0.15, 0x1fd4e3);

  const d = display(w, { cols: 94, rows: 25, unit: 0.448, z: -8.257, arc: 0.721, y: 7.476 });
  const init = d.title('', 19, 0, (i, j, k) => colors[Math.floor((k + 47) / 12) % 6]),
    one = d.title('当然可以', 20, 0xffefca, 0x224fb4),
    two = d.title('好问题', 22, 0xd82c2b, 0xffeba6);
  for (let j = 0; j < 70; j++) {
    let a = (j - 35) * 0.021;
    let x = sin(a) * 29.132,
      z = -8.502 + 29.132 * (1 - cos(a));
    w.box(x, 1.015, z, 0.763, 2.291, 1.102, 0xf8e6b5, 0, -a);
    w.box(x, 13.459, z, 0.751, 0.427, 0.833, 0xfecc49, 0, -a);
    if (j % 3 === 0)
      w.box(x, 14.486, z, 0.075, 1.724, 0.082, wood).box(x + 0.363, 15.118, z, 0.847, 0.517, 0.096, colors[j % 5]);
    for (let k = 0; k < 5; k++) mini(w, x, k * 0.358 + 13.711, z - k * 0.463, 0.322, 0xff9763);
    if (j % 2 === 0) lamp(w, x, 0, z + 1.518, 0.631);
  }
  for (let j = 0; j < 10; j++) {
    let n = (j + 2) * 7;
    for (let i = 0; i < n; i++) {
      let t = (TAU * i) / n + 0.086 * j,
        x = sin(t) * (0.92 * j + 2.03),
        z = cos(t) * (0.92 * j + 2.03);
      w.box(x, 0.103, z + 6.012, 0.818, 0.272, 0.814, colors[(j + i) % 6], 0, t);
      mini(w, x, 0.218, z + 6.012, 0.586, 0xff8747);
    }
  }
  for (let i = -6; i <= 6; i++) house(w, i * 4.463, 6, -13.756, 0.998, colors[abs(i) % 6], 5);
  const solo = actor(w, 'cub', 0, 0.536, 6, 0.866);
  for (let i = 0; i < 14; i++)
    w.box(
      1.337 * cos((TAU * i) / 14),
      0.169,
      6 + 1.337 * sin((TAU * i) / 14),
      0.728,
      0.447,
      0.708,
      i % 2 ? ivory : 0xffc221,
      0,
      (-TAU * i) / 14
    );
  w.box(0, 0.165, 6, 2.33, 0.522, 2.338, 0xffbd38);
  const cards = w.node(0, 7.5, -7.957);
  const a = duo(cards, 0, -1.499, 0.524, 0.771, 2.142);
  const placard = words(cards, '在', 0, -0.072, 1.426, 2.877, {
    sign: true,
    custom: () => ({ panel: 0xffc61e, face: 0x184999, bottom: 0x074cbd, bulbs: false }),
  });
  const art = words(cards, '我就在这', 0, 1.553, 0.148, 1.105, { sign: true });
  confetti(w, 'party', 373, [51, 17, 23], [0, 7, 3]);
  w.tick((t, p) => {
    const orbit = smooth(0.176, 1.163, t),
      pull = smooth(0.049, 0.842, t),
      rush = smooth(2.805, 4.205, t);
    solo.happy = true;
    solo.air = 1;
    solo.root.position.y = 0.643 + abs(sin(7.5 * t)) * 0.481;
    solo.root.rotation.x = -1.039 * (1 - orbit);
    if (t < 1.838) d.flip(init, one, clip((t - 1.025) / 0.806), 0.789);
    else d.flip(one, two, clip((t - 1.838) / 0.884), 0.782);
    cards.visible = t > 3.215;
    cards.size(max(0.001, pop((t - 3.215) / 0.39)));
    placard.rotation.y = (1 - out((t - 3.315) / 0.39)) * PI;
    placard.visible = t > 3.315 && t < 3.934;
    art.visible = t > 3.81;
    a.set({ happy: true, wave: 1 });
    let angle = mix(1.211, 0.153, orbit);
    let len = 8.431 + 33.51 * pull - 34.661 * rush,
      tx = sin(t * 3.483) * 1.389;
    const targetY = 0.62 + 6.761 * orbit;
    let Z = 6 - 13.395 * orbit;
    w.cam(
      tx + 4.05 * sin(t * 4.377) * (1 - orbit),
      targetY + len * sin(angle),
      Z + len * cos(angle),
      tx * (1 - rush),
      targetY,
      Z,
      36.346,
      0.213 * (1 - orbit) + 0.032 * sin(t * 6)
    );
    w.fx.streak = 0.91 * (1 - smooth(0, 0.761, t)) + 0.736 * sin(PI * rush);
    w.fx.flash = 0.376 * smooth(4.13, 4.267, t);
  });
}
export function coaster(w) {
  w.haze = [22, 80];
  w.sea(-3.11, 0x1ac4cf);
  w.theme('sky');
  street(w, -24, 17, false, 7.887);
  const doorAt = lettering(16, 20, 0);
  for (let j = 0; j < 4; j++) {
    const z = 8.6 - 18.666 * doorAt[2 * j + 1] - 2.45,
      c = colors[j % 6];
    for (let s of [-1, 1]) {
      const g = w.node(s * 3.242, 3.153, z);
      const pass = doorAt[2 * j + 1];
      w.tick((t) => { g.position.x = s * (3.242 + 3.5 * smooth(pass + 0.057, pass + 0.259, t)); });
      g.box(0, 0, 0, 2.895, 7.221, 0.587, c).box(0, 0, 0.22, 2.686, 6.957, 0.262, 0x313250);
      for (let i of [-1, 1]) g.box(i * 1.337, 0, 0.441, 0.09, 6.887, 0.122, 0xffcc38, 0, 0, 0, 0.833);
      glyph(g, s === -1 ? '不' : '躲藏绕逃'[j], 0, 0.614, 0.443, 2.063, { lit: 1.081, bottom: iColor(j), stroke: false });
      g.box(0, -1.763, 0.438, 1.169, 0.138, 0.189, 0xffdf62, 0, 0, s * 0.525, 1.08);
    }
    w.box(0, 6.894, z, 9.516, 0.478, 0.76, c);
    star(w, 0, 7.625, z, 1.311);
  }
  function iColor(j) {
    return j % 2 ? 0xff95cc : 0xffdc6a;
  }
  for (let i = -33; i <= 16; i++) {
    for (let s of [-1, 1]) {
      w.box(s * 1.416, 0.035, i, 0.213, 0.215, 1.011, 0xff4d28);
      if (i % 4 === 0) w.box(s * 1.416, -1.516, i, 0.139, 3.027, 0.156, wood);
    }
    w.box(0, -0.146, i, 3.017, 0.166, 0.267, 0x433349);
  }
  const car = w.node();
  car
    .box(0, 0.511, 0, 2.751, 0.71, 2.578, 0xf26031)
    .box(0, 0.927, 0.914, 2.791, 0.654, 0.617, 0xffae24)
    .box(0, 1.281, 0.88, 2.789, 0.13, 0.681, ivory);
  for (let s of [-1, 1]) car.box(1.172 * s, 0.241, 0.794, 0.362, 0.474, 0.528, bark);
  const a = duo(car, 0, 0.83, -0.228, 0.569, 2.133);
  a.set({ air: 1, happy: true, wave: 1 });
  confetti(w, 'party', 244, [13, 13, 47], [0, 5, -5]);
  w.tick((t, p) => {
    const Z = 8.6 - p * 26.132;
    car.at(0, 0, Z).rot(0, PI, 0.1 * sin(t * 11));
    w.cam(
      0.46 * sin(t * 8.618),
      2.632 + 0.831 * sin(t * 4.72),
      Z + 6.316,
      0,
      2.281,
      Z - 3.779,
      51.6,
      0.131 * cos(t * 9)
    );
    w.fx.streak = 0.179 + 0.322 * sin(PI * p);
    w.fx.flash = 0.735 * smooth(0.91, 1, p);
  });
}
export function giant(w) {
  w.theme('day');
  w.sea(-2.746, 0x2ab5dd);
  w.haze = [39, 123];
  w.span = 38;
  w.shadow = 0.538;
  const r = w.rand;
  distant(w, 'day', -58, 1.636);
  clouds(w, 45, -57, 1.88);
  isle(w, 0, 0, 0, 14.431, 10.479, 0xf7ce81, 3.66, 24);
  for (let i = 0; i < 29; i++) {
    const a = (TAU * i) / 29,
      x = 28.613 * sin(a),
      z = 24.4 * cos(a) - 7;
    if (w.exploring && (z > 10 || (x < -16 && z > -16))) continue;
    isle(w, x, -0.397, z, 5.721, 5.173, grass, 2.609, 7);
    if (i % 3 === 1) tree(w, x, -0.169, z, 1.447, i % 2 ? green : undefined, 0.176);
    else house(w, x, -0.324, z, 1.247, colors[i % 6], 2);
    // Keep the foreground balloon to the left of the title at the landing.
    if (i % 4 === 0) balloon(w, x * 1.261 - (i === 28 ? 2.76 : 0), 11.146 + r(0, 8), z - 14, 1.549, colors[i % 6]);
  }
  if (w.exploring) w.ferris = wheel(w, -21.42, 9.97, -9.761, 1.758);
  else wheel(w, -17.48, 6.677, -9.761, 1.758);
  lightHouse(w, -20.102, 0, 0.019, 1.216);
  for (let j = -4; j <= 4; j++) house(w, j * 4.13, 0, -16.76, 0.987, 0xffd16c, 4, false, 0x298a81, false);
  w.box(11.51, 6.337, -15, 3.908, 12.674, 4.42, 0xd15145);
  stationClock(w, 11.52, 10.374, -12.691, 1.606);
  for (let i = 0; i < 5; i++)
    w.box(11.517, 12.859 + i * 0.58, -15, 4.408 - 0.774 * i, 0.634, 4.483 - 0.774 * i, 0x2c7a65);
  for (let j = 0; j < 159; j++) {
    let x = r(-12, 12),
      z = r(-7.29, 7.28);
    if (w.exploring && (Math.abs(x) < 2.3 || Math.abs(z) < 1.75 || Math.abs(Math.hypot(x, z) - 8.3) < 1.1))
      continue;
    if (x * x + z * z > 36) mini(w, x, 0.043, z, 0.597, 0xff844f, j % 2 ? 0x8af4fb : 0xffed7d);
  }
  const b = actor(w, 'cub', 0, 0.022, 0, 5.083);
  const a = actor(w, 'girl', 0, 11, 3, 1.171);
  words(w, '稳稳地接住你', 0, 15.28, -1.756, 2.241, { start: lettering(17, 21), motion: 'fly', lit: 0.672 });
  // Late update: solve the landing in palm space after the body & arm animation.
  const handPoint = new T.Vector3();
  // Lock the feet to the palm on 住, then let the arm absorb the weight.
  const contact = lettering(17, 21, 0)[4];
  w.rigs.push((t) => {
    const hit = clip((t - contact) / 0.332),
      cup = smooth(contact - 1.15, contact - 0.17, t);
    const arm = b.arms[1];
    arm.rotation.set(0, 0, 1.028 + 0.593 * cup - 0.216 * sin(PI * hit) + 0.047 * sin(3.7 * t));
    handPoint.set(0, -0.581, 0.022);
    arm.localToWorld(handPoint);
    handPoint.y += 0.987 - a.body.position.y * 1.171;
    const locked = smooth(contact - 0.48, contact, t);
    a.root.position.lerp(handPoint, locked);
    a.body.scale.y -= 0.13 * sin(PI * hit);
    a.root.rotation.y += locked * b.root.rotation.y;
  });
  const path = range(100, (i) => [21.52 - i * 0.183, 19 - 0.131 * i + 1.881 * sin(i * 0.069), 5 - 0.047 * i]);
  const track = w.node();
  track.userData.moving = true;
  ribbon(track, path, 0xec3718, 0.256, 0.36);
  ribbon(
    track,
    path.map(([x, y, z]) => [x, y, z + 1.467]),
    0xf44621,
    0.269
  );
  for (let j = 0; j < 99; j += 3)
    track.box(path[j][0], path[j][1] - 0.136, path[j][2] + 0.731, 0.123, 0.117, 1.682, 0xffce31);
  for (let j = 0; j < 8; j++)
    fireworks(
      w,
      (j % 2 ? 1 : -1) * r(10.07, 18.96),
      r(8.69, 18.73),
      -6.631,
      contact + 0.03 + j * 0.202,
      4.653,
      colors[j % 6],
      0,
      233
    );
  confetti(w, 'party', 645, [41, 22, 23], [0, 11, -2]);
  w.tick((t, p) => {
    const fly = out(t / contact),
      land = smooth(contact - 0.145, contact + 0.56, t),
      orbit = smooth(2.683, 4.355, t);
    const x = 6.677 + 14.843 * (1 - fly) - 0.776 * land;
    const catchY = 7.91;
    a.root.at(
      x,
      mix(20.696, catchY, fly) + 2.641 * sin(PI * clip(t / contact)) - 0.426 * sin(PI * land),
      0.627 + 3.236 * land
    );
    a.root.rotation.y = -1.131 + land * 0.868;
    a.root.rotation.z = 0.21 * sin(PI * fly);
    a.air = 1 - land;
    a.happy = land > 0.7;
    a.wave = land;
    b.happy = land > 0.341;
    b.reach = 0.42 * land;
    b.wave = 0.423 + 0.313 * land;
    b.yaw = 0.28 * (1 - land);
    b.squash = sin(PI * land) * 0.584;
    b.nod = -0.186 * sin(PI * clip(t / 2.267));
    b.arms[1].position.y = 1.263;
    b.root.rotation.y = orbit * 0.526;
    track.position.y = -30 * smooth(contact - 0.711, contact + 0.213, t);
    const focusX = 13.119 * (1 - fly),
      angle = -0.178 + orbit * 1.696;
    const dist = 30.135 + 5.62 * (1 - fly) + 3.936 * orbit;
    w.cam(
      focusX + dist * sin(angle),
      15.912 + 4.266 * (1 - fly) + 1.374 * orbit,
      dist * cos(angle),
      focusX,
      8.204 + 7.47 * (1 - fly),
      0,
      35.781,
      -0.088 * (1 - fly) + 0.053 * orbit
    );
    w.fx.streak = 0.935 * (1 - fly) + 0.853 * smooth(0.878, 1, p);
    w.fx.flash = 0.579 * (1 - out(t / 0.416)) + 0.631 * smooth(0.942, 1, p);
  });
}
