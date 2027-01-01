import { canvas, PI, sin, smooth, range, bump } from '../world.js';
// Titles on the fictional show console are local to this production.
// Display names from https://aistudio.google.com/docs/models
const modelNames = ['Gemini Carbon', 'Gemini Helium', 'Gemini Neon'];
const chosenModel = modelNames.at(-1);
import { font, mono, label } from '../type.js';
import { star, heart } from '../cast.js';
import { halo } from '../lantern.js';
import { strokes, typing, line } from './cues.js';
import { red, dark, cream, iron, cyan, yellow, white, rose, sides, speaker, round } from './rig.js';
function screen(ctx, t) {
  const rect = (x, y, w, h, c, r = 0) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const text = (s, x, y, h, c = '#faf4e4', m = false, b = 680) => {
    ctx.fillStyle = c;
    ctx.font = b + ' ' + h + 'px ' + (m ? mono : font);
    ctx.fillText(s, x, y);
  };
  const pink = '#ff6674',
    ink = '#17182a',
    pale = '#fff9e9',
    green = '#64f2cc',
    gold = '#ffd356',
    muted = '#a6b1c4';
  const submitted = t >= strokes.at(-1),
    open = t < 1.41,
    index = t < 0.394 ? 0 : t < 0.739 ? 1 : 2;
  const logo = ctx.createLinearGradient(43, 6, 369, 114);
  for (const [p, c] of [
    [0, '#67e5ff'],
    [0.33, '#76a4ff'],
    [0.64, '#aca1ff'],
    [1, '#ff96c3'],
  ])
    logo.addColorStop(p, c);
  if (ctx.canvas.width === 896) {
    // The phone cut uses a taller physical display. Keep the model names
    // and prompt legible without shrinking the desktop interface.
    rect(0, 0, 896, 960, ink);
    rect(0, 0, 896, 167, '#25263e');
    text('✦', 46, 127, 112, logo);
    text('Gemini', 166, 118, 91, logo);
    rect(684, 61, 155, 55, pink, 11);
    text('LIVE', 715, 103, 40, pale, true, 900);
    if (open) {
      text('选择模型', 60, 287, 52, gold);
      modelNames.forEach((name, i) => {
        const y = 456 + i * 172,
          active = index === i;
        if (active) rect(35, y - 95, 826, 144, t >= 1.066 ? '#1f575a' : '#363959', 23);
        text(active ? '›' : '·', 63, y, 74, active ? green : muted, true);
        text(name, 135, y, 63, active ? green : pale, true, active ? 850 : 560);
        if (active && t >= 1.066) text('✓', 765, y, 56, green);
      });
    } else {
      text('2027', 56, 275, 49, gold, true);
      text('跨年演唱会', 221, 275, 52, pale);
      const n = typing.filter((a) => t >= a).length;
      rect(43, 333, 810, 293, '#272b43', 21);
      text('›', 75, 461, 81, green, true);
      for (let i = 0; i < 2; i++)
        text(line.slice(i * 4, Math.min(n, i ? line.length : 4)), 152, 459 + i * 107, 92, pale, false, 830);
      if (!submitted) rect(154 + (n >= 4 ? n - 4 : n) * 92, n >= 4 ? 484 : 377, 8, 100, green);
      text('✓', 73, 728, 55, green);
      text(chosenModel, 150, 729, 65, green, true, 850);
      rect(52, 788, 792, 117, submitted ? green : gold, 21);
      text(submitted ? '全场开灯' : '开场  ↵', 339, 867, 55, ink);
    }
    return;
  }
  rect(0, 0, 1344, 720, ink);
  rect(0, 0, 1344, 121, '#25263e');
  ctx.fillStyle = logo;
  ctx.beginPath();
  ctx.moveTo(92, 11);
  ctx.quadraticCurveTo(95, 56, 142, 61);
  ctx.quadraticCurveTo(95, 65, 92, 111);
  ctx.quadraticCurveTo(88, 65, 42, 61);
  ctx.quadraticCurveTo(88, 56, 92, 11);
  ctx.fill();
  text('Gemini', 167, 88, 81, logo, false, 668);
  text('Stage  /  01', 952, 77, 32, muted, true);
  rect(1223, 42, 82, 39, pink, 10);
  text('LIVE', 1234, 70, 24, pale, true, 900);
  if (open) {
    text('选择模型', 64, 208, 42, gold);
    for (const [i, name] of modelNames.entries()) {
      const y = 321 + 129 * i,
        active = index === i;
      if (active) rect(55, y - 80, 1225, 113, t >= 1.066 ? '#1f575a' : '#363959', 22);
      text(active ? '›' : '·', 84, y + 2, 62, active ? green : muted, true);
      text(name, 154, y, 59, active ? green : pale, true, active ? 800 : 550);
      if (active && t >= 1.066) text('✓', 1177, y, 56, green);
    }
  } else {
    text('2027', 70, 226, 45, gold, true);
    text('跨年演唱会', 209, 226, 44, pale);
    rect(61, 287, 1222, 193, '#272b43', 23);
    text('›', 104, 410, 83, green, true);
    const n = typing.filter((a) => t >= a).length;
    text(line.slice(0, n), 184, 407, 88, pale, false, 800);
    if (!submitted) rect(188 + n * 88, 326, 7, 96, green);
    text('✓', 76, 614, 51, green);
    text(chosenModel, 147, 619, 60, green, true, 900);
    rect(945, 547, 323, 100, submitted ? green : gold, 22);
    text(submitted ? '全场开灯' : '开场  ↵', 1005, 612, 44, ink);
  }
}
export function control(o) {
  const { w } = o;
  w.theme('backstage');
  w.iris = 0.795;
  w.glowAt.set(-2.5, 3.7, 1.22);
  w.glowTint = 0xff9846;
  w.glowPower = 2.84;
  w.box(0, -0.186, 0, 21, 0.36, 12, 0x753d46).box(0, 4, -4, 24, 12, 0.41, 0x302348);
  for (let i = -21; i <= 21; i++) w.box(i * 0.524, 3.76, -3.704, 0.446, 9, 0.41, i % 2 ? iron : 0x402b4c);
  const desk = w.node(0, 1.1, 0);
  desk
    .box(0, -0.13, 0, 11, 0.252, 5.4, 0x8c4644)
    .box(0, -0.302, 0, 10.93, 0.144, 5.34, 0x54253a)
    .box(0, 0.012, 0.76, 8.96, 0.036, 3.38, 0x272338);
  for (const s of sides) {
    desk.box(4.26 * s, -0.574, 0, 0.382, 1.127, 4.28, 0x502b40);
    speaker(desk, 3.85 * s, 0.047, -0.959, 0.863, s < 0 ? rose : cyan);
    for (let j = 0; j < 4; j++) desk.box(s * 4.002, 3.588 + j * 0.558, -3.212, 3.88, 0.184, 0.988, 0x382440);
    for (let j = 0; j < 12; j++)
      desk.box(s * (2.281 + 0.287 * j), 4.365, -3.14, 0.232, 1.461, 0.592, [dark, red, cyan, iron, yellow][j % 5]);
  }
  desk.box(0, 0.502, -0.907, 0.654, 0.883, 0.485, iron).box(0, 0.108, -0.807, 2.263, 0.143, 1.062, iron);
  const display = w.portrait ? desk.node(0, -0.12, 0).size(0.662, 1.326, 1) : desk;
  display.box(0, 2.063, -0.939, 5.872, 3.382, 0.563, iron).box(0, 2.081, -0.668, 5.683, 3.196, 0.18, 0x130e20);
  const c = w.portrait ? canvas(896, 960) : canvas(1344, 720);
  const panel = display.panel(c.canvas, 0, 2.08, -0.561, 5.457, 2.922);
  display.box(-2.496, 0.546, -0.538, 0.229, 0.048, 0.044, cyan, 0, 0, 0, 1.21);
  const k = desk.node(0, 0.117, 1.014);
  k.box(0, -0.028, 0, 4.516, 0.183, 1.617, 0x52476d).box(0, 0.046, 0, 4.463, 0.067, 1.554, dark);
  const caps = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 13; i++) {
      if (j > 0 && i >= 10) continue;
      const c = k.node((i - 6) * 0.331, 0.156, (j - 1.5) * 0.356);
      c.box(0, 0, 0, 0.302, 0.164, 0.317, i === 0 || j === 0 ? 0x797ca5 : cream).box(
        0,
        0.044,
        0,
        0.267,
        0.102,
        0.293,
        i === 0 || j === 0 ? iron : white
      );
      c.box(-0.041, 0.099, 0.025, 0.139, 0.018, 0.048, j !== 0 ? iron : cream);
      caps.push(c);
    }
  const key = k.node(1.642, 0.185, 0.196);
  key.box(0, 0, 0, 0.936, 0.241, 0.926, 0xde631e).box(0, 0.107, 0, 0.883, 0.114, 0.879, 0x098f96, 0, 0, 0, 0.12);
  const face = key.node(0, 0.169, 0).rot(-PI / 2);
  star(face, 0, 0, 0.012, 0.578, 0xffbc56, 0.15);
  for (const s of sides)
    for (let i = 0; i < 6; i++) {
      const x = s * (2.53 + i * 0.287);
      desk.box(x, 0.074, 1.146, 0.149, 0.091, 1.402, 0x141228);
      desk.box(x, 0.127, 1.154, 0.027, 0.032, 1.334, 0xd2d2df);
      desk.box(x, 0.212, 1.127 + 0.476 * sin(i * 2 + s), 0.233, 0.169, 0.284, i % 2 ? red : cream);
      round(desk, x, 0.155, 2.182, 0.101, 0.189, i % 2 ? cream : cyan, 0.37, 9);
    }
  const meters = range(32, (i) => {
    const g = desk.node((i - 15.5) * 0.137, 0.063, -0.042);
    g.box(0, 0, 0, 0.082, 0.072, 1, i % 3 ? cyan : yellow, 0, 0, 0, 0.831);
    return g;
  });
  const left = desk.node(-3.236, 3.277, -0.833);
  left.box(0, 0, 0, 1.192, 0.447, 0.338, red, 0, 0, 0, 0.746);
  label(left, 'ON AIR', 0, 0, 0.184, 1.121, 0.382, '#cc283e', '#fff6d9');
  halo(left, 0, 0, 0.206, 2.53, 0xff3f22, 0.43);
  heart(desk, 3.583, 3.397, -1.005, 0.179, red, 1.13);
  const point = halo(desk, 1.647, 0.484, 1.215, 1.728, 0x3efff4, 0.17);
  let code = -1;
  o.on(() => {
    const t = o.t,
      n = strokes.filter((k) => t >= k).length + (t >= 1.41 ? 100 : 0);
    if (n !== code) {
      screen(c, t);
      panel.refresh();
      code = n;
    }
    caps.forEach((g, i) => {
      g.position.y = 0.154 - 0.068 * bump(t, typing[i % 9], typing[i % 9] + 0.113, 0.052);
    });
    key.position.y = 0.185 - 0.117 * smooth(3.074, 3.151, t) + 0.104 * smooth(3.238, 3.398, t);
    point.material.opacity = 0.073 + 0.123 * smooth(3.13, 3.38, t);
    w.glowTint = t < 1.066 ? 0xff9846 : cyan;
    w.glowAt.set(t < 1.066 ? -2.5 : 1.626, t < 1.066 ? 3.72 : 2.01, 1.224);
    w.glowPower = t < 1.066 ? 2.84 : 0.382 - 0.345 * smooth(3.071, 3.37, t);
    meters.forEach((g, i) => {
      g.scale.z = (0.047 + 0.133 * (0.5 + 0.5 * sin(t * 15 + i))) * (0.27 + smooth(1.436, 2.601, t));
    });
    w.fx.flash = 0.483 * smooth(3.476, 3.599, t);
  });
}
