import { PI, TAU, sin, cos, mod, tint } from './world.js';
import { house, lamp, pot } from './town.js';
import { tree as cherry, green, peaches } from './nature.js';
import { words, label } from './type.js';
import { sun, flower, bird, plane } from './sky/props.js';
import { pennants, hoop } from './sky/campus.js';
import { furnish } from './campus-rooms.js';

const cream = 0xffedcb,
  red = 0xb94e38,
  teal = 0x196868;
const wall = [0xffa259, 0x65b49f, 0xdf7151, 0xd98b68, 0xe3a24a, 0x6aa9c7, 0xd37361];
function shops(w, x, z, angle, count, night) {
  const row = w.node(x, -0.07, z).rot(0, angle);
  for (let i = 0; i < count; i++) {
    const X = (i - (count - 1) / 2) * 6.18,
      k = (i + Math.floor(Math.abs(x + z))) % 7;
    house(row, X, 0, -0.37, 1.422, wall[k], i % 3 === 1 ? 3 : 2, night, [0xb83a38, 0x30758f, 0x9b4b50][i % 3]);
    if (i % 2 === 0) pot(row, X + 1.92, 0, 0.96, 0.79);
  }
  row.box(0, -0.108, 0.68, count * 6.2, 0.34, 4.03, 0xcda278);
  for (let i = 0; i < count * 3; i++)
    row.box(i * 2.066 - count * 3.1 + 1.033, 0.071, 0.69, 2.041, 0.063, 4.01, i % 2 ? 0xf0c993 : 0xeabc89);
  for (let i = 0; i < count; i += 2) lamp(row, (i - count / 2) * 6.18, 0.062, 2.403, 1.17, night);
}
function greens(w, x, z, n, angle = 0, night = false) {
  const g = w.node(x, 0, z).rot(0, angle);
  for (let i = 0; i < n; i++) {
    const X = (i - (n - 1) / 2) * 0.68;
    g.box(X, 0.13, 0, 0.67, 0.423, 1.67, night ? 0x674743 : 0xb06646)
      .box(X, 0.35, 0, 0.659, 0.103, 1.696, cream)
      .box(X, 0.5, 0, 0.682, 0.29 + 0.16 * cos(i), 1.35, night ? 0x294e46 : 0x418853);
    for (let k = 0; k < 3; k++) {
      const y = 0.69 + 0.19 * sin(k * 9 + i),
        Z = k * 0.414 - 0.49,
        col = [0xff8d39, 0xfff2ad, 0xff7477, 0xf7bad2][(i + k) % 4];
      g.box(X, y - 0.07, Z, 0.049, 0.4, 0.05, 0x638c43)
        .box(X, y + 0.115, Z, 0.259, 0.116, 0.119, col)
        .box(X, y + 0.123, Z, 0.12, 0.128, 0.261, col)
        .box(X, y + 0.207, Z, 0.097, 0.086, 0.1, 0xffcc39);
    }
  }
}
function route(w, api, x, z, name, dest, angle = 0, color = teal, radius = 3.14) {
  api.pointerSign(w, x, z, name, dest, angle, color);
  w.pins.at(-1).radius = radius;
}
function playLane(w, night, api) {
  // A moving pair of swings and a chalk court are visible when looking away
  // from the original camera. Their anchors stay put when the song is paused.
  const g = w.node(-7.82, 0, 12.24).rot(0, 2.83);
  const seats = [];
  for (const d of [-1, 1]) {
    for (const k of [-1, 1]) g.line(d * 2.79, 0, k * 1.52, d * 2.79, 4.09, 0, 0.21, red);
    const seat = g.node(d * 1.362, 3.97, 0);
    seat.userData.moving = true;
    for (const k of [-1, 1]) seat.box(k * 0.624, -1.493, 0, 0.041, 2.984, 0.046, 0xfed676);
    seat.box(0, -3, 0, 1.464, 0.172, 0.755, teal).box(0, -2.904, 0, 1.357, 0.064, 0.715, 0xffa442);
    seats.push(seat);
  }
  g.box(0, 4.064, 0, 6.347, 0.186, 0.22, 0xffb729);
  w.tick((_, __, t) =>
    seats.forEach((seat, i) => (seat.rotation.x = (night ? 0.044 : 0.32) * sin(t * 1.81 + i * 2.4)))
  );
  const court = w.node(7.831, 0, 12.086).rot(0, PI);
  court.box(0, -0.091, 0, 8.61, 0.158, 9.54, night ? 0x744745 : 0xd37651);
  for (const d of [-1, 1]) {
    court.box(d * 3.76, 0, 0, 0.067, 0.015, 8.46, cream).box(0, 0, d * 4.175, 7.59, 0.019, 0.063, cream);
  }
  for (let j = 0; j < 32; j++) {
    const a = (j * TAU) / 32;
    court.box(1.74 * sin(a), 0.001, 1.74 * cos(a), 0.358, 0.011, 0.082, cream, 0, a);
  }
  hoop(court, 0, 0, -3.13, night);
  for (const d of [-1, 1]) {
    lamp(w, 3.316 * d, -0.03, 9.219, 1.281, night);
    api.bench(w, 3.38 * d, 12.77, (-d * PI) / 2);
    greens(w, d * 3.75, 15.887, 4);
  }
  if (!night) pennants(w, 0, 6.1, 15.13, 27, 1.36, 29);
}
function district(w, api, road, night = false) {
  const rear = road ? 25.91 : 21.4;
  shops(w, 0, rear, PI, 7, night);
  for (const side of [-1, 1]) {
    shops(w, side * (road ? 15.4 : 19.47), 7.62, (-side * PI) / 2, 4, night);
    if (!road) shops(w, side * 16.1, -15.47, -side * 0.32, 2, night);
    for (let i = 0; i < 4; i++) {
      const z = -2 + i * 6.21;
      cherry(
        w,
        side * (road ? 10.962 : 13.883),
        -0.14,
        z,
        0.91 + 0.23 * cos(i),
        i % 2 || night ? green : peaches,
        0.72
      );
    }
    greens(w, side * (road ? 11.41 : 14.84), 7.77, 17, PI / 2, night);
  }
  for (let i = 0; i < 13; i++) {
    const z = (road ? 17.575 : 6.42) + (i + 0.5) * (road ? 0.58 : 0.97);
    for (let j = -2; j <= 2; j++)
      w.box(
        j * 1.214,
        -0.09,
        z,
        1.207,
        0.125,
        road ? 0.574 : 0.958,
        tint(night ? 0x635264 : 0xe1b77c, 0.92 + 0.068 * sin(i + j))
      );
  }
  if (!road) playLane(w, night, api);
  else {
    for (const side of [-1, 1]) {
      greens(w, side * 8.85, 19.63, 12);
      api.bench(w, side * 5.73, 16.79, 0.84 * side);
      for (let j = 0; j < 2; j++) cherry(w, side * (6.8 + 5.69 * j), 0, 21.09, 1.21);
    }
    pennants(w, 0, 6.38, 21.18, 30, 1.128, 28);
  }
}
function schoolGate(w, api) {
  const title = words(w, '太阳当空照', 0.864, 10.826, -4.79, 1.569, {
    res: 25,
    spacing: 1.18,
    depth: 0.237,
    face: 0xffffe7,
    bottom: 0xffcf43,
    lit: 0.873,
    rim: 0x733122,
  });
  const star = sun(w, -5.713, 10.893, -4.93, 0.431);
  const heads = [],
    birds = [];
  for (const d of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      heads.push(flower(w, d * (4.873 + j * 0.956), 0, 4.47 + sin(2.93 * j), 1.238 + 0.168 * sin(1 + j)));
    for (let i = 0; i < 3; i++) {
      const h = w.node(d * (3.73 + i * 0.55), 3.27 + i * 0.257, 0.44 - i * 0.71);
      h.userData.moving = true;
      h.box(0, 0, 0, 0.61, 0.768, 0.61, [0xff7356, 0x28bdc6, 0xffc946][i])
        .box(0, 0.39, 0, 0.46, 0.14, 0.47, [0xff8d75, 0x51cbd1, 0xffd361][i])
        .box(0, -0.419, 0, 0.389, 0.182, 0.4, [0xfb5d41, 0x1daaa0, 0xf7b343][i])
        .box(-0.142, 0.175, 0.316, 0.097, 0.17, 0.024, cream, 0, 0, 0, 0.754)
        .line(0, -0.43, 0, -d * i * 0.42, -2.9, i * 0.68, 0.027, cream);
      w.tick((_, __, t) => (h.rotation.z = 0.095 * sin(1.037 * t + d * i)));
    }
  }
  for (let i = 0; i < 3; i++) birds.push(bird(w, 4 + i, 0, 0, 0.899));
  const craft = (w.vehicle = plane(w, 2.11));
  craft.userData.moving = true;
  w.tick((_, __, t) => {
    w.haze = [13.71, 67.41];
    w.span = 20;
    title.letters.forEach((l, i) => {
      l.position.y = 0.096 * sin(t * 2.75 + i * 0.951) + 0.276 * cos((i - 2) * 0.89);
      l.rotation.z = 0.023 * sin(t * 1.5 + i);
    });
    star.play(t, 1, Math.min(1, Math.abs(sin(t * 0.72)) * 12));
    star.position.y = 10.955 + 0.141 * sin(t * 1.9);
    heads.forEach((f, i) => f.play(t, 1, 0.24 * cos(i * 3)));
    birds.forEach((b, i) => {
      const p = Math.max(0, sin(t * 3.3 - i * 0.642)) ** 6;
      b.at(3.94 + 0.885 * i, 7.417 + 0.437 * p, -3.966);
      b.play(t, p, p);
    });
    // A passenger looks down the +X axis of the folded paper. Use the
    // derivative of the oval for yaw and a gentle bank through the turns.
    const a = (TAU * t) / 25.28,
      x = 20 * sin(a),
      z = 21.8 * cos(a) - 1.07,
      y = 13.49 - 3.44 * cos(a) + 1.356 * sin(2 * a);
    const heading = Math.atan2(21.8 * sin(a), 20 * cos(a));
    craft.at(x, y, z).rot(0, heading, 0);
    craft.rotateX(-0.138 - 0.052 * cos(a * 2));
    craft.rotateZ(0.109 * sin(a) + 0.089 * cos(2 * a));
  });
  route(w, api, -3.62, 6.88, '红砖小屋', 208, 0.31, 0xd0543a);
  route(w, api, 3.62, 6.88, '坐纸飞机', 'plane', -0.31, 0x226297);
  route(w, api, -3.62, -1.317, '影子长街', 238, 0.31, 0x684282);
  route(w, api, 3.62, -1.317, '晨光站台', 234, -0.31);
  route(w, api, -3.22, 16.18, '心愿广场', 17, PI - 0.21, 0xbd4a68);
  route(w, api, 3.22, 16.18, '荒诞乐园', 102, PI + 0.21, 0x633871);
  route(w, api, 2.53, -9.36, '写给小时候', 233, -0.43, 0xb75b23);
  w.pins.push({ x: 0, y: 1.62, z: -5.29, title: '进教室听课', action: 240, radius: 3.06 });
}
export function campusVisit(w, s, api) {
  const { id, scene } = s;
  if (furnish(w, s, api)) return;
  const road = scene.set === 'road' || scene.set === 'crossing';
  const garden = scene.set === 'garden';
  if (road || garden) district(w, api, road);
  if (id === 203) return schoolGate(w, api);
  const next = s.mate ?? 240;
  if (road || garden) {
    route(w, api, -5.15, 6.55, '明天小学', 203, 0.792);
    route(w, api, 5.15, 6.55, api.sites.get(next).title, next, -0.792, red);
    route(w, api, -4.61, 17.97, '听写本', 250, PI - 0.27, 0xad5124);
    route(w, api, 4.61, 17.97, '晨光站台', 234, PI + 0.27, 0x316097);
  } else {
    route(w, api, -5.1, 5.53, '明天小学', 203, 0.832);
    route(w, api, 5.1, 5.53, api.sites.get(next).title, next, -0.832, red);
  }
}
