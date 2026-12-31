import { sin, cos, PI, mod, rng, range, tint } from '../world.js';
import { s, bell, worldAt } from '../sky/motion.js';
import { skyline } from '../sky/campus.js';
import { adult } from './adult.js';
import { label } from '../type.js';

function passenger(n, i, x, z, facing) {
  const a = n.node(x, 0, z, 0.95 + 0.093 * sin(i * 47));
  const fabric = [0x334761, 0x3f3e51, 0x687383, 0x3b4b63, 0x22344c][(i + 20) % 5];
  const dark = i % 3 === 0 ? 0x29223a : 0x191f38;
  const h = a.node(0, 3.82, 0);
  h.box(0, 0, 0, 1.15, 1.11, 1.202, 0xb29086)
    .box(0, 0.284, -0.169, 1.25, 0.877, 1.22, dark)
    .box(0, 0.527, 0.076, 1.309, 0.303, 1.145, dark)
    .box(0, 0.683, 0.021, 1.068, 0.136, 0.91, dark);
  for (const d of [-1, 1]) {
    h.box(0.283 * d, 0.029, 0.616, 0.117, 0.135, 0.046, 0x292338).box(
      0.591 * d,
      0.213,
      0.199,
      0.132,
      0.641,
      0.704,
      dark
    );
    a.box(d * 0.287, 0.875, 0, 0.462, 1.731, 0.591, 0x1f283e)
      .box(d * 0.284, 0.129, 0.081, 0.517, 0.217, 0.817, 0x151b33)
      .box(d * 0.594, 2.533, 0.114, 0.355, 1.179, 0.537, fabric, -0.275)
      .box(d * 0.492, 2.355, 0.546, 0.351, 1.073, 0.373, fabric, 0.862, 0, d * 0.138);
  }
  a.box(0, 2.272, 0, 1.178, 1.715, 0.846, fabric)
    .box(0, 3.093, 0, 1.217, 0.214, 0.88, tint(fabric, 1.19))
    .box(0, 3.202, 0, 0.444, 0.354, 0.377, 0x97706c)
    .box(0, 2.725, 0.954, 0.429, 0.727, 0.078, dark, -0.31)
    .box(0, 2.761, 0.987, 0.351, 0.563, 0.043, 0x9ed6ff, -0.31, 0, 0, 0.88);
  h.rot(0.297, 0.077, 0);
  a.rotation.y = facing;
  return a;
}
export function train(o) {
  const { w } = o,
    a = adult(o),
    r = rng(538),
    morning = o.scene.chapter === 0;
  w.palette = [0x111935, 0x345075, 0x385779, 0xbadfff, 0x8294ae, 0.1, 0.86, 0.5];
  w.haze = [5.6, 32];
  w.dream = 0.25;
  w.span = 9;
  w.sun.set(-0.75, 0.66, 0.62).normalize();
  w.fx.bloom = 0.251;
  w.fx.vignette = 0.54;
  skyline(w, true, -5, 24);
  const city = w.node();
  for (let i = -11; i < 12; i++) {
    const x = i * 3,
      z = r(-14, -6),
      height = r(7, 19);
    city.box(x, height / 2 - 5, z, 2.92, height, 2.65, 0x1c2942);
    for (let j = 0; j < 17; j++)
      for (let k = -2; k <= 2; k++) {
        if (r(0, 1) > 0.52 || j * 0.77 + 1 > height) continue;
        city.box(
          x + k * 0.51,
          j * 0.77 - 4.1,
          z + 1.335,
          0.337,
          0.41,
          0.076,
          j % 5 ? 0x68abd6 : 0xffbc76,
          0,
          0,
          0,
          r(0.35, 1.17)
        );
      }
  }
  const rail = w.node(),
    alum = 0x8ea5b9;
  rail.name = 'car';
  rail
    .box(0, -0.13, 0, 40, 0.224, 12, 0x475470)
    .box(0, 5.82, 0, 40, 0.194, 9, 0x526479)
    .box(0, 5.433, 1.061, 40, 0.099, 0.128, alum)
    .box(0, 5.479, 1.008, 40, 0.032, 0.171, 0xc0ddf1, 0, 0, 0, 0.39)
    .box(0, 5.023, -2.287, 40, 1.454, 0.198, 0x8aa0b7)
    .box(0, 1.026, -2.26, 40, 2.068, 0.221, 0x687a92)
    .box(0, 1.212, -1.636, 40, 0.226, 1.211, 0x395780)
    .box(0, 4.818, -2.141, 40, 0.201, 0.131, 0x378ca7);
  for (const k of [-1, 1]) rail.box(0, 5.657, 1.37 * k, 40, 0.068, 0.288, 0xc4f1ff, 0, 0, 0, 1.23);
  const handles = [],
    riders = [];
  for (let i = -7; i <= 7; i++) {
    const x = i * 2.208 - 1.193;
    const handle = w.node(x, 5.4, 1.061);
    handle.name = 'grip';
    handle
      .box(0, -0.291, 0, 0.112, 0.649, 0.136, 0x446487)
      .box(0, -0.579, 0, 0.216, 0.172, 0.126, 0x537888)
      .box(0, -0.972, 0, 0.54, 0.108, 0.105, 0xacf0f2, 0, 0, 0, 0.183);
    for (const d of [-1, 1]) handle.box(0.152 * d, -0.782, 0, 0.086, 0.464, 0.104, 0x98bfc8, 0, 0, d * 0.457);
    handles.push({ i, handle });
    if (i % 2 === 0) {
      rail
        .box(x, 3.178, -2.278, 0.809, 2.551, 0.267, 0x95a5b6)
        .box(x, 3.237, -2.242, 1.028, 2.459, 0.175, 0x1f3350)
        .box(x, 5.535, -0.47, 0.111, 0.108, 3.083, alum)
        .box(x, 4.801, -2.175, 0.06, 0.336, 0.022, 0xe6ebdf, 0, 0, 0, 0.66);
      for (let j = 0; j < 7; j++)
        rail.box(x + 0.482 * j, 4.807, -2.042, 0.088, 0.089, 0.074, j === 3 ? 0xffae56 : 0xa0eaf4, 0, 0, 0, 0.75);
    }
    if (i !== 0 && Math.abs(i) < 7) riders.push(passenger(w, i, i * 1.753, -0.446 + 0.131 * cos(i), i * 0.41));
  }
  for (const d of [-1, 1]) {
    rail
      .box(d * 2.642, 2.817, 1.013, 0.103, 5.677, 0.102, 0x9cb6c7)
      .box(d * 2.616, 2.817, 1.062, 0.019, 5.677, 0.02, 0xd6eef8, 0, 0, 0, 0.562);
    riders.push(passenger(w, d + 5, d * 3.361, 2.65, PI - d * 0.61));
  }
  const phone = w.node();
  phone.name = 'phone';
  phone
    .box(0, 0, 0, 0.489, 0.87, 0.058, 0x101e34)
    .box(0, 0.007, 0.031, 0.43, 0.827, 0.027, 0x376180, 0, 0, 0, 0.585)
    .box(0, 0.355, 0.049, 0.149, 0.029, 0.015, 0x19405c);
  label(phone, '08:59', 0, 0.293, 0.052, 0.251, 0.094, null, '#ffffff');
  const notifications = range(3, (i) => {
    const note = phone.node(0, 0.16 - 0.198 * i, 0.056);
    note
      .box(0, 0, 0, 0.391, 0.158, 0.022, 0xb7d5db, 0, 0, 0, 0.836)
      .box(-0.131, 0, 0.014, 0.082, 0.086, 0.027, [0x138387, 0x2776ba, 0xff8240][i], 0, 0, 0, 0.631);
    label(note, ['早会提前了', '到哪儿了', '等你发报表'][i], 0.043, 0, 0.027, 0.237, 0.069, null, '#162844');
    return note;
  });
  return (t, clock) => {
    const dt = (w.exploring ? clock : t) - (morning ? 7.7 : 86.7),
      bump = bell(t, 89.39, 0.314),
      sway = 0.047 * sin(dt * 3.08) - 0.109 * bump;
    for (const { i, handle } of handles)
      handle.rotation.z = -0.085 * sin(dt * 3.08 + i * 0.063) + 0.18 * bump - 0.043;
    const grip = worldAt(handles[7].handle, 0, -0.972, 0.002);
    riders.forEach((n, i) => {
      n.rotation.z = sway * (0.46 + 0.08 * i);
    });
    city.position.x = -mod(dt * 6.93, 24) + 12;
    const down = s(t, 86.79, 88.038),
      away = s(t, 89.71, 91.07);
    const tug = bell(t, 11.762, 0.641),
      alert = s(t, 16.056, 17.338);
    a.at(0, 0, 0.013, {
      lean: 0.054 + 0.083 * down + 0.054 * alert,
      roll: sway,
      nod: morning
        ? 0.173 * s(t, 7.71, 9.686) - 0.172 * s(t, 11.223, 12.666) + 0.347 * alert
        : -0.16 + 0.332 * down - 0.123 * away,
      turn: morning ? 0.183 - 0.624 * s(t, 10.975, 12.618) + 0.37 * alert : -0.324 * away,
      shut: morning ? 1 - s(t, 7.844, 8.362) : 1 - s(t, 86.84, 87.1),
      sad: 0.667,
      down: 0.6,
      blink: false,
      wet: morning ? 0.844 * s(t, 8.312, 9.351) * (1 - s(t, 10.116, 10.902)) : 0,
      drop: s(t, 9.325, 10.631),
      work: true,
      hoist: tug,
      left: [0.501, 0.882 + 0.183 * tug, 0.68, 0.791, 0.147, 0.29],
    });
    a.touch(0, [grip[0], grip[1] - 0.134, grip[2] - 0.006], 0.781, -0.084, 0.065, -0.04, [-1.511, 0.09, 0.65]);
    phone.visible = o.id === 'noise';
    w.muted = 0.317;
    w.iris = 1.301;
    if (morning) {
      w.palette = [0x43648b, 0xdab3ae, 0x75829a, 0xffe9cd, 0xa1a0b5, 0.35, 0.36, 0];
      w.muted = 0.253;
      if (phone.visible) {
        const buzz = [16.016, 16.699, 17.367].reduce((sum, at, i) => {
          notifications[i].visible = t >= at;
          const v = s(t, at, at + 0.13);
          notifications[i].position.x = 0.091 * (1 - v);
          return sum + bell(t, at, 0.137);
        }, 0);
        phone.at(0.23 + 0.027 * sin(t * 48) * buzz, 2.468 + 0.062 * alert, 1.452).rot(0.982, PI - 0.073, -0.117);
        a.touch(1, worldAt(phone, -0.295, -0.462, -0.108), 0.548, -0.374, -0.713);
        o.lamp([0.306, 3.084, 1.218], 0.139 + 0.165 * buzz, 0x9bdcff);
        o.cam([0.233, 3.492, 0.968, 0.28, 2.417, 1.445, 56], [0.254, 3.467, 0.939, 0.289, 2.493, 1.451, 57]);
      } else {
        o.lamp([1.309, 4.461, 1.633], 0.839 + 0.277 * cos(6.211 * t), 0xffb671);
        if (!o.j)
          o.cam([0.514, 3.997, 4.128, -0.084, 3.791, 0.239, 36], [1.033, 3.813, 5.803, 0.018, 3.501, 0.162, 34]);
        else o.cam([1.073, 2.711, 2.261, 0.401, 2.593, 0.541, 30], [-0.731, 3.289, 6.358, 0.206, 3.028, 0.062, 36]);
      }
      return;
    }
    const flash = Math.pow(0.5 + 0.5 * cos(dt * 9.314), 4);
    o.lamp([-1.41 + 3.16 * sin(dt * 4.657), 4.077, 1.385], 0.425 + 0.351 * flash, 0x9ae7ff);
    if (o.j === 0) o.cam([0.038, 3.92, 5.541, -0.087, 3.79, 0.051, 29], [0.415, 3.683, 5.878, -0.128, 3.56, 0, 32]);
    if (o.j === 1) o.cam([0.433, 3.563, 6.52, 0, 3.158, 0, 36], [-0.29, 3.089, 9.06, 0.213, 2.958, 0, 39], o.v);
    if (o.j === 2) o.cam([-2.034, 3.309, 6.156, 0.114, 3.442, 0, 35], [0.831, 3.716, 4.794, 0.137, 3.641, 0, 35]);
  };
}
