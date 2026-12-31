import { lettering } from './spring-score.js';
import { PI, TAU, sin, cos, abs, floor, clip, tint, smooth, out, pick, canvas } from './world.js';
import { actor, duo, mini, star, heart } from './cast.js';
import { mono, font, glyph, words, colors, label } from './type.js';
import { wood, bark, plank, green, peaches, ivory, tree, confetti, distant, balloon } from './nature.js';
import { house, flags, pot, stationClock } from './town.js';
import { burst } from './harbor.js';
import { chosenModel, initialModel } from './models.js';
function windowFrame(n, x, y, z, w, h, c = 0xe7ac61) {
  for (let i of [-1, 1])
    n.box(x + (i * w) / 2, y, z, 0.211, h, 0.353, c).box(x, y + (i * h) / 2, z, w + 0.198, 0.207, 0.37, c);
  for (let i = -1; i <= 1; i++) n.box(x + i * w * 0.25, y, z, 0.092, h, 0.126, c);
  n.box(x, y + h * 0.268, z, w, 0.087, 0.117, c);
}
function shelf(n, x, y, z, s = 1) {
  const r = n.world.rand;
  const g = n.node(x, y, z, s);
  g.box(0, 3.924, -0.415, 3.771, 7.914, 0.189, bark);
  for (let a of [-1, 1]) g.box(a * 1.936, 3.976, -0.069, 0.176, 8.017, 1.116, wood);
  for (let j = 0; j < 7; j++) {
    const h = 1.151 * j;
    g.box(0, h, 0, 3.844, 0.16, 1.024, plank);
    for (let i = 0; i < 14; i++) {
      const x = -1.686 + i * 0.251,
        y = r(0.558, 1.053),
        c = pick([0x423e64, 0x754675, 0x1f7799, 0xab3b32, 0xcf6544, 0xdca14d, 0x27866e], r);
      g.box(x, h + 0.052 + y / 2, 0.163, 0.219, y, 0.574, c);
      if (i % 3) g.box(x, h + 0.286, 0.462, 0.186, 0.069, 0.037, 0xffdd8e);
      if (i % 2 === 0) g.box(x, h + y - 0.106, 0.462, 0.132, 0.185, 0.045, ivory);
    }
  }
  return g;
}
export function room(w, night = false) {
  const r = w.rand;
  w.theme(night ? 'night' : 'room');
  w.haze = [22, 78];
  w.shadow = night ? 0.271 : 0.672;
  w.sun.set(-1, 0.526, 0.77).normalize();
  const wall = night ? 0x5e3640 : 0xf9cf92;
  w.box(0, -0.272, 0, 28, 0.311, 22, wood);
  for (let j = 0; j < 23; j++)
    for (let k = -3; k <= 3; k++)
      w.box(k * 4.363 + (j % 2) * 2, -0.076, 9 - j * 0.797, 4.341, 0.141, 0.787, tint(0xcf8541, r(0.806, 1.135)));
  w.box(0, 1.268, -5.685, 26, 2.58, 0.242, wall);
  w.box(0, 9.276, -5.685, 26, 3.17, 0.242, wall);
  for (let i of [-1, 1]) {
    w.box(i * 9.719, 5.033, -5.685, 5.854, 5.083, 0.239, wall);
    shelf(w, i * 8.099, 0.021, -4.976, 1.099);
    shelf(w, i * 10.045, 0, -1.166, 1.099).rot(0, -i * PI * 0.5);
    pot(w, i * 5.887, 2.6, -4.683, 0.842);
  }
  windowFrame(w, 0, 5.052, -5.387, 13.302, 5.329, night ? 0x8b4636 : ivory);
  w.box(0, 2.538, -5.16, 13.9, 0.242, 1.121, wood);
  for (let j = -3; j <= 3; j++) house(w, j * 5.442, -0.72, -20.81 + j * 0.19, 1.228, colors[abs(j) % 6], 3, night);
  tree(w, -6.047, 1.447, -12.461, 1.594, peaches, 0.623);
  tree(w, 7.118, 1.721, -12.726, 1.416, green, 0.472);
  distant(w, night ? 'night' : 'day', -41);
  flags(w, 0, 8.915, -4.321, 19.74, 1.043, 28, night);
  confetti(w, 'light', 118, [20, 10, 11], [0, 4, -1]);
}
function table(n, x, y, z, w, h, d) {
  n.box(x, y + h - 0.151, z, w, 0.301, d, 0xb4683a).box(x, y + h - 0.32, z, w * 0.966, 0.204, d * 0.97, wood);
  for (let sx of [-1, 1])
    for (let sz of [-1, 1])
      n.box(x + sx * w * 0.416, y + h * 0.45, z + sz * d * 0.397, 0.16, h * 0.914, 0.167, bark);
}
export function classroom(w) {
  const r = w.rand;
  room(w);
  w.box(0, 4.874, -3.96, 16.264, 9.757, 0.51, 0xeed4af).box(0, 4.552, -3.532, 14.744, 6.032, 0.32, wood);
  const board = canvas(1540, 601);
  const bg = canvas(1540, 601);
  bg.fillStyle = '#144837';
  bg.fillRect(0, 0, 1540, 601);
  for (let i = 0; i < 23601; i++) {
    bg.fillStyle = 'rgba(202,239,180,' + r(0.012, 0.065) + ')';
    bg.fillRect(r(0, 1540), r(0, 601), r(1, 26), r(0.4, 4.8));
  }
  bg.strokeStyle = '#eff4d9';
  bg.fillStyle = '#e8f3d4';
  bg.lineWidth = 8;
  bg.font = '107px ' + mono;
  bg.textAlign = 'center';
  bg.fillText('P   NP', 373, 449);
  bg.fillText('P   NP', 1084, 449);
  for (const x of [373, 1084]) {
    bg.beginPath();
    bg.ellipse(x, 414, 289, 133, -0.054, 0, TAU);
    bg.stroke();
  }
  bg.beginPath();
  bg.ellipse(222, 414, 116, 99, -0.172, 0, TAU);
  bg.stroke();
  bg.font = '185px ' + mono;
  bg.fillText('?', 727, 477);
  const chalk = bg.getImageData(0, 0, 1540, 601);
  for (let i = 0; i < chalk.data.length; i += 4)
    if (r() > 0.83) {
      for (let k = 0; k < 3; k++) chalk.data[i + k] *= 0.74;
    }
  bg.putImageData(chalk, 0, 0);
  const texture = w.panel(board.canvas, 0, 4.564, -3.349, 14.277, 5.572);
  w.box(0, 1.616, -3.199, 14.856, 0.186, 0.642, 0x9f5a35);
  for (let i = 0; i < 60; i++) {
    const x = -6.721 + i * 0.206;
    w.box(x, 1.886, -3.058, 0.107, r(0.284, 0.627), 0.126, i % 4 ? colors[i % 6] : ivory, 0, 0, r(-0.226, 0.226));
  }
  for (let i = -5; i <= 5; i++) {
    let x = i * 1.316;
    w.box(x, 0.857, -3.587, 1.047, 0.779, 0.064, 0xfff4d9, 0, 0, r(-0.08, 0.079));
    if (i % 2) heart(w, x, 0.883, -3.506, 0.074, colors[abs(i) % 6]);
    else star(w, x, 0.876, -3.476, 0.525, colors[abs(i) % 6]);
  }
  stationClock(w, 0.713, 8.196, -3.529, 0.515);
  flags(w, 0, 9.539, -2.98, 17, 0.584, 27);
  const initial = label(w, initialModel, -3.369, 8.258, -3.372, 6.177, 0.941, '#212643', '#fff6d8', {
    family: mono,
  });
  const revised = label(w, chosenModel, -3.369, 8.258, -3.365, 6.177, 0.941, '#212643', '#ffdc58', {
    family: mono,
  });
  const ladder = w.node();
  for (let i of [-1, 1]) ladder.box(0.67 * i, 4.016, 0, 0.133, 8.066, 0.156, plank);
  for (let j = 0; j < 12; j++) ladder.box(0, 0.58 + j * 0.641, 0, 1.351, 0.093, 0.113, 0xffcd76);
  const text = '不是因为你错了';
  const chalkAt = lettering(18, 22, 0.04);
  words(w, '是因为你太对了', 0, 5.682, -2.986, 1.543, {
    start: lettering(18, 23),
    face: 0xffe467,
    bottom: 0xffa431,
    rim: 0xb63524,
    motion: 'fly',
  });
  for (let j = 0; j < 3; j++)
    for (let i = -3; i <= 3; i++)
      if (i !== 0) {
        let x = 2.612 * i,
          z = j * 2.509;
        table(w, x, 0, z, 2.211, 1.163, 1.401);
        w.box(x, 1.206, z, 1.231, 0.058, 0.781, ivory, 0, r(-0.45, 0.34));
        w.box(x + 0.646, 1.296, z, 0.091, 0.094, 0.923, colors[(j + abs(i)) % 6], 0, r(-0.111, 0.343));
        mini(w, x, 0.586, z + 1.023, 0.863);
      }
  const b = actor(w, 'cub', 0, 4, -1.515, 0.991);
  b.root.rotation.y = PI;
  const a = actor(w, 'girl', 1.153, 0, 1.883, 0.888);
  a.root.rotation.y = PI;
  b.arms[1].box(0, -0.908, 0, 0.181, 0.542, 0.19, ivory);
  const cross = w.node(5.785, 3.06, -3.08);
  for (let s of [-1, 1]) cross.box(0, 0, 0, 0.253, 1.922, 0.074, 0xff3832, 0, 0, s * 0.742, 0.683);
  burst(w, 5.044, 4.526, -2, 1.909, 0xffdf9a, 0.73, 156);
  let last = -1;
  w.tick((t, p) => {
    let k = floor(t * 24);
    if (k !== last) {
      last = k;
      board.drawImage(bg.canvas, 0, 0);
      board.font = '145px "Kaiti SC","STKaiti",' + font;
      board.textAlign = 'center';
      board.fillStyle = '#ffffdb';
      const msg = text.slice(0, 1 + chalkAt.findLastIndex((at) => t >= at));
      board.globalAlpha = 1 - smooth(1.809, 2.025, t);
      Array.from(msg).forEach((ch, i) => {
        board.save();
        board.translate(137 + i * 172, 206 + 11 * sin(i * 3.79));
        board.rotate(sin(2 * i) * 0.073);
        board.fillText(ch, 0, 0);
        board.restore();
      });
      board.globalAlpha = 1;
      texture.refresh();
    }
    const enter = out(t / 0.586),
      write = smooth(0.254, 1.411, t),
      drop = smooth(1.428, 1.928, t);
    const zoom = smooth(3.149, 3.41, t);
    revised.visible = t >= 2.027;
    initial.visible = !revised.visible;
    cross.visible = t > 1.243 && t < 2.006;
    b.root.at(
      -5.416 + 10.427 * write - 1.841 * drop,
      4.271 + 0.191 * sin(14 * t) - 4.052 * drop,
      -1.672 + 2.42 * drop
    );
    b.wave = 1;
    b.root.rotation.y = PI + drop * PI;
    b.root.rotation.z = 0.176 * sin(t * 9) + drop * TAU;
    b.happy = t > 2.39;
    ladder.at(-5.537 + 11.551 * write, 0, -2.29).rot(-0.056, 0, -0.031);
    a.root.at(-0.591 + 2.395 * p, 0.081, 0.796);
    a.nod = -0.321;
    a.root.rotation.y = PI + smooth(2.369, 3.081, t) * PI;
    a.happy = t > 2.791;
    a.wave = 0.635 * drop;
    w.cam(
      -10.547 * (1 - enter),
      4.036 + 1.512 * enter - 1.227 * drop,
      12.714 + 3.612 * drop - 10.739 * zoom,
      0,
      5.271 - 1.116 * drop - 3.637 * zoom,
      -2.673,
      33.227,
      -0.094 * (1 - enter)
    );
    w.fx.flash = 0.862 * (1 - enter);
    w.fx.streak = 1 - enter + zoom;
  });
}
export function core(w) {
  const r = w.rand;
  w.theme('ink');
  w.haze = [12, 46];
  w.shadow = 0.377;
  w.fx.bloom = 0.439;
  const hues = [0x62cffa, 0x72ecae, 0xca6aff, 0xff6b21];
  const bg = [0x263455, 0x103b44, 0x35184e, 0x431a23];
  for (let j = 0; j < 4; j++) {
    const y = -j * 10.415;
    w.box(0, y, -5.677, 42, 10.591, 1.337, bg[j]);
    for (let i = 0; i < 231; i++) {
      const x = r(-14, 14),
        Y = r(-5.166, 5.166) + y,
        V = r(0.3, 1.85);
      w.box(x, Y, r(-5.136, -3.285), V, V * r(0.751, 1.42), V, tint(bg[j], r(0.665, 1.634)));
      if (i % 4 === 0) w.box(x, Y, -2.415, 0.447, 0.513, 0.414, hues[j], 0, 0, 0, 1.34);
    }
    for (let s of [-1, 1])
      for (let i = 0; i < 82; i++) {
        const x = r(-14, 14),
          h = r(0.484, 2.314);
        w.box(x, y + s * 4.979, r(-2.46, 2.19), 1.127, h, 1.364, tint(bg[j], r(1, 1.79)));
        if (i % 2 === 0) {
          const v = r(0.21, 0.81);
          w.box(
            x,
            y + s * 3.641,
            r(-2.16, -1.016),
            v,
            h * 1.391,
            v,
            hues[j],
            0.226,
            0.749,
            r(-0.679, 0.633),
            1.146
          );
        }
      }
    if (j === 0) {
      for (let i = -5; i <= 5; i++) w.box(i * 1.516, y - 1.64, -0.857, 0.171, 4.913, 0.206, wood);
      w.box(0, y + 0.821, -0.779, 18, 0.245, 0.279, plank);
    }
    words(w, ['你', '问', '到了', '核心'][j], 0, y, 0.485, 3.489, { lit: 1.192, bottom: hues[j], rim: 0x29193c });
  }
  const a = duo(w, 0, 0, 2.745, 0.585, 13.547);
  a.set({ air: 1 });
  confetti(w, 'fire', 680, [35, 51, 9], [0, -15, 1.206]);
  w.tick((t, p) => {
    const v = smooth(0.086, 1.469, t);
    let y = -31.24 * v;
    w.theme('ink', 'ember', smooth(0.55, 0.857, p));
    w.lightCenter.y = y;
    a.group.position.y = y - 0.657;
    a.g.root.rotation.z = t * 3.011;
    a.b.root.rotation.z = -t * 3.015;
    a.set({ happy: p > 0.829 });
    w.cam(0.931 * sin(t * 5), y + 0.439, 13.283 - 3.741 * smooth(0.816, 1, p), 0, y, 0, 38, 0.181 * sin(t * 5.441));
    w.fx.streak = 0.218 + sin(PI * v) * 0.994;
    w.fx.flash = 0.74 * smooth(0.902, 1, p);
  });
}
export function dream(w) {
  w.theme('night');
  w.haze = [22, 76];
  distant(w, 'night', -28);
  w.fx.bloom = 0.364;
  for (let i = -4; i <= 4; i++) {
    house(w, i * 4.226, 0, 0.442, 0.941, colors[(i + 6) % 6], i % 2 ? 3 : 2, true);
    if (i % 2 === 0) tree(w, i * 4.671, 0, 2.965, 0.829, peaches, 0.142);
  }
  const moon = w.node(2.818, 10.608, -9.079, 1.659);
  for (let i = -9; i <= 9; i++) {
    const width = 3.026 * Math.sqrt(1 - (i / 9.5) ** 2);
    moon.box(0, i * 0.159, 0, width, 0.168, 0.516, 0xffeda2, 0, 0, 0, 1.148);
  }
  moon
    .box(0, 0, 0.332, 1.428, 1.861, 0.316, 0x233f8f, 0, 0, 0, 0.674)
    .box(-0.247, 0.343, 0.512, 0.431, 0.484, 0.121, 0xfffaf1, 0, 0, 0, 1);
  const g = words(w, '你是太清醒了', 0, 7.268, 0.415, 1.894, {
    sign: true,
    start: lettering(20, 25),
    motion: 'tilt',
    spacing: 1.238,
  });
  g.letters.forEach((n, i) => {
    n.position.y = sin(4 * i) * 0.615;
  });
  const b = actor(w, 'cub', 0, 4, 3.124, 0.953);
  for (let i of [-1, 1]) balloon(w, i * 12, 10, -12, 1.347, i > 0 ? 0xfc719d : 0xa18bdd);
  confetti(w, 'light', 234, [32, 14, 18], [0, 7, 0]);
  w.tick((t, p) => {
    const f = out(t / 0.842),
      rush = smooth(0.73, 1, p);
    b.root.at(-6.229 + 12.965 * p, 4.263 + sin(t * 6.387) * 0.836, 2.139);
    b.air = 1;
    b.happy = true;
    w.cam(
      -8.498 + 15.272 * p,
      7.74 - 1.021 * p,
      15.541 + 4.248 * f - 14.12 * rush,
      -6.074 + 10.048 * p,
      6.647 - 2.299 * rush,
      0,
      33.119,
      0.149 * sin(t * 4.659) * (1 - p)
    );
    w.fx.streak = 1 - f + rush;
  });
}
export function keyboard(n, x, y, z, s = 1) {
  const g = n.node(x, y, z, s);
  g.box(0, 0, 0, 9.074, 0.297, 3.293, 0x6d9299);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 15; i++) {
      const x = (i - 7) * 0.586,
        z = (j - 2) * 0.589;
      if (j === 4 && i > 3 && i < 11) continue;
      g.box(x, 0.242, z, 0.551, 0.314, 0.534, j === 4 ? 0x52749c : i === 14 ? 0xff7c42 : 0xffe2b1).box(
        x,
        0.399,
        z - 0.093,
        0.161,
        0.021,
        0.072,
        bark
      );
    }
  g.box(0, 0.226, 1.178, 4.052, 0.296, 0.534, ivory);
}
function mug(n, x, y, z) {
  n.box(x, y + 0.486, z, 0.852, 0.949, 0.813, ivory).box(x, y + 0.971, z, 0.764, 0.041, 0.727, bark);
  n.box(x + 0.623, y + 0.513, z, 0.223, 0.739, 0.152, ivory);
  for (let s of [-1, 1]) n.box(x + 0.5, y + 0.523 + 0.302 * s, z, 0.421, 0.142, 0.128, ivory);
  for (let i = 0; i < 4; i++)
    n.box(x, y + 0.178 + 0.119 * i, z + 0.428, 0.859, 0.1, 0.036, i % 2 ? 0xe75339 : 0xffa235);
}
export function desk(w, finish = false, display = finish ? '7:00' : '3:00') {
  room(w, !finish);
  const r = w.rand;
  table(w, 0, 0, 0, 22, 1.335, 8.47);
  keyboard(w, finish ? -0.238 : -3.246, 1.566, 2.406, finish ? 1.227 : 0.868);
  const frame = w.node(finish ? -0.875 : 1.688, 1.412, -1.616, finish ? 1.112 : 0.928);
  const shell = finish ? 0xffedba : 0x403047;
  frame
    .box(0, 3.486, 0, 10.018, 6.893, 0.977, shell)
    .box(0, 3.637, 0.481, 9.437, 5.886, 0.23, 0x2a2031)
    .box(0, 3.633, 0.612, 9.136, 5.361, 0.104, 0x191530);
  for (let j = -15; j <= 15; j++) frame.box(j * 0.15, 6.742, 0.531, 0.058, 0.211, 0.052, wood);
  for (let i = 0; i < 3; i++) frame.box(2.281 + i * 0.501, 0.386, 0.561, 0.365, 0.387, 0.327, ivory, 0, 0, 0.227);
  frame
    .box(-2.978, 0.416, 0.536, 3.134, 0.293, 0.162, 0x673b39)
    .box(-2.852, 0.41, 0.643, 2.793, 0.079, 0.086, ivory)
    .box(4.29, 0.358, 0.574, 0.49, 0.321, 0.278, 0xe24a24);
  frame.box(4.679, 0.351, 0.566, 0.086, 0.117, 0.16, 0xa9ff2b, 0, 0, 0, 1.157);
  const clock = w.node(finish ? 5.047 : 5.663, 2.094, 0.314);
  clock.box(0, 0, 0, 2.486, 1.236, 0.698, 0x222038);
  label(clock, display, 0, 0.069, 0.364, 2.235, 0.813, '#19182b', '#43ffe7', {
    family: mono,
    weight: 800,
  });
  for (let i = 0; i < 2; i++) clock.box(i ? -0.803 : 0.803, -0.614, 0, 0.332, 0.166, 0.413, 0x462741);
  mug(w, 6.962, 1.343, 1.437);
  pot(w, 7.55, 1.367, -1.341, 1.651);
  for (let i = 0; i < 12; i++) {
    let x = (i % 2 ? 1 : -1) * r(6.823, 9.616);
    w.box(
      x,
      1.377 + r(0.01, 0.064),
      r(1.23, 3.443),
      0.147,
      0.125,
      r(1.043, 1.792),
      pick(colors, r),
      0,
      r(-0.359, 2.76)
    );
  }
  for (let i = 0; i < 3; i++) {
    let v = frame.node(i === 2 ? 5.054 : -5.039, 5.453 - (i % 2) * 1.458, 0.714).rot(0, 0, (i - 1) * 0.089);
    v.box(0, 0, 0, 1.21, 1.231, 0.063, i === 1 ? 0xffb48c : 0xffe256);
    v.box(0, 0.579, 0.059, 0.237, 0.206, 0.089, 0xff5726);
    if (i === 0) heart(v, 0, 0, 0.09, 0.112, 0xe4513f);
    else
      glyph(v, i === 2 ? '♪' : '?', 0, 0, 0.052, 0.591, {
        face: 0x462346,
        bottom: 0x582342,
        stroke: false,
        flat: true,
      });
  }
  return frame;
}
export function late(w) {
  const frame = desk(w),
    a = duo(w, -3.444, 1.919, 1.855, 0.806, 2.862);
  frame.box(0, 3.591, 0.68, 8.941, 5.071, 0.043, 0x171e36);
  const tests = [];
  const turnAt = lettering(21, 26, 0.162).slice(1);
  for (let i = 0; i < 4; i++) {
    let x = (i - 1.5) * 2.19;
    label(
      frame,
      ['✓ init()', '✓ run()', '✓ save()', '× exit()'][i],
      x,
      5.09,
      0.719,
      2.078,
      0.515,
      '#293251',
      i === 3 ? '#ff6149' : '#58ffd8',
      { family: mono }
    );
    const p = frame.node(x, 3.183, 0.746);
    p.box(0, 0, 0, 2.019, 2.872, 0.064, i === 3 ? 0x8c2d49 : 0x1c776c).box(
      0,
      0,
      0.032,
      1.943,
      2.786,
      0.088,
      0x191934
    );
    glyph(p, '不用硬撑'[i], 0, 0, 0.117, 1.613, {
      led: true,
      stroke: false,
      face: i === 3 ? 0xff7373 : 0x72f6bd,
      bottom: i === 3 ? 0xff262f : 0x53daed,
      lit: 1.162,
    });
    tests.push(p);
  }
  a.b.happy = true;
  a.g.nod = 0.114;
  w.tick((t, p) => {
    const rush = smooth(0.826, 1, p);
    tests.forEach((v, i) => {
      v.rotation.y = ((1 - out((t - turnAt[i]) / 0.32)) * PI) / 2;
    });
    a.g.lean = 0.263 + 0.117 * cos(7 * t);
    a.g.reach = 1;
    a.g.yaw = 0.298;
    a.b.reach = 0.794;
    w.cam(-1.419 + 3.277 * p, 5.41 - 0.851 * p, 15.494 - 5.417 * rush, -0.219 + 1.559 * p, 4.121, -0.446, 32);
    w.fx.streak = 1 - out(t / 0.369) + rush;
  });
}
