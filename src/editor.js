import {
  PI,
  TAU,
  sin,
  cos,
  clip,
  floor,
  round,
  range,
  max,
  smooth,
  mix,
  out,
  pop,
  rng,
  canvas,
  instance,
  paint,
  xform,
  pick,
} from './world.js';
import { font, mono, label } from './type.js';
import { duo, actor, mini, heart } from './cast.js';

import { desk } from './workshop.js';
import { chosenModel, initialModel, modelNames } from './models.js';

const request = '可以帮我制作一个视频吗？';
const code = [
  'function buildWorld(seed, sky, sun) {',
  '  const field = new Meadow(320, 80);',
  '  for (let i = 0; i < count; ++i) {',
  '    const p = path.sample(i / count);',
  '    const height = hill(x, z) + 0.12;',
  '    paint(block, palette[i % 4]);',
  '    if (rain) umbrella.open();',
  '    else bloom(p, spring, light);',
  '  }',
  '  return { ocean, island, light };',
  '}',
  'async function catchYou(you) {',
  '  const flight = await paperPlane();',
  '  const hand = anchor.localToWorld(p);',
  '  you.position.lerp(hand, ease(t));',
  '  sky.sparkles(0xffbb43, 1.0);',
  '  return new Promise(resolve => {',
  '    hold(you); resolve(true);',
  '  });',
  '}',
];
const hex = ['#ff8460', '#ffc741', '#42d9ae', '#5ecdff', '#c494ff', '#ff659e'];
function rect(c, x, y, w, h, bg, r = 0) {
  c.fillStyle = bg;
  if (r > 0) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  } else c.fillRect(round(x), round(y), round(w), round(h));
}
function type(c, str, x, y, size, col, family = mono, weight = 500) {
  c.font = weight + ' ' + size + 'px ' + family;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillStyle = col;
  c.fillText(str, x, y);
}
export function matrix(dim = false) {
  const c = canvas(1440, 1000),
    r = rng(321);
  const g = c.createRadialGradient(910, 342, 20, 700, 320, 864);
  g.addColorStop(0, dim ? '#131c39' : '#625577');
  g.addColorStop(1, '#162445');
  c.fillStyle = g;
  c.fillRect(0, 0, 1440, 1000);
  const pal = ['#c0ceea', '#ef83a5', '#ffbe59', '#a8c9fa', '#aeadeb'];
  for (let j = 0; j < 65; j++)
    for (let i = 0; i < 3; i++) {
      const line = code[(j + 6 * i) % code.length];
      c.globalAlpha = r(0.28, 0.69);
      c.font = '14px ' + mono;
      Array.from(line).forEach((ch, k) => {
        c.fillStyle = k < 9 ? pal[1] : /[0-9]/.test(ch) ? pal[2] : pal[(j + i) % 3 === 0 ? 3 : 0];
        c.fillText(ch, i * 485 + k * 11.97, 17 + j * 15);
      });
    }
  c.globalAlpha = 1;
  for (let i = 0; i < 180; i++) {
    rect(c, i * 8, 0, 1, 1000, '#080f2d20');
    rect(c, 0, i * 8, 1440, 1, '#080f2d20');
  }
  return c.canvas;
}
function pixelCursor(c, x, y) {
  const arrow = [
    '10',
    '110',
    '1210',
    '12210',
    '122210',
    '1222210',
    '12222210',
    '122222210',
    '1222111110',
    '121220',
    '1101220',
    '1001220',
    '000011',
  ];
  arrow.forEach((row, j) =>
    Array.from(row).forEach((v, i) => {
      if (v !== '0') rect(c, x + i * 4, y + j * 4, 4, 4, v === '2' ? '#fffef3' : '#141e34');
    })
  );
}
function controls(c, x, y, t, end = false) {
  const on = t >= 2.168 || end,
    selected = t >= 1.776 || end,
    pressed = t >= 2.591 && !end;
  type(c, '+', x + 11, y + 33, 43, '#c4ccea', mono, 700);
  const switching = !end && selected && t < 2.075;
  rect(c, x + 54, y - 9, 284, 58, switching ? '#207c74' : selected ? '#264d5e' : '#45547b', 12);
  type(c, selected ? chosenModel : initialModel, x + 68, y + 30, 28, '#fafaff');
  for (let i = 0; i < 4; i++) rect(c, x + 300 + i * 4, y + 13 + i * 4, 29 - 8 * i, 4, '#c2dedf');
  const toggle = on ? hex[floor(t * 9) % 6] : '#394463';
  rect(c, x + 350, y, 62, 38, toggle, 19);
  rect(c, x + (on ? 378 : 355), y + 4, 30, 30, on ? '#ffec91' : '#c7cde5', 15);
  Array.from('Codex').forEach((ch, i) => type(c, ch, x + 424 + i * 18.84, y + 30, 30, on ? hex[i % 6] : '#e3e6fe'));
  rect(c, x + 534, y - 14, 97, 66, pressed ? '#fc8859' : '#fff9ed', 3);
  let ink = pressed ? '#fff' : '#d96642';
  rect(c, x + 600, y, 7, 26, ink);
  rect(c, x + 565, y + 20, 42, 7, ink);
  for (let i = 0; i <= 3; i++) {
    rect(c, x + 558 + 4 * i, y + 19 - 4 * i, 8, 8, ink);
    rect(c, x + 558 + 4 * i, y + 20 + 4 * i, 8, 8, ink);
  }
}
export function prompt(c, bg, t, message = request) {
  c.drawImage(bg, -83, -137 - 44 * t);
  if (t > 2.164) {
    for (let i = 0; i < 68; i++)
      for (let j = 0; j < 39; j++) {
        const d = Math.hypot(i * 15 - 493, j * 15 - 236);
        let k = round((d - (t - 2.164) * 1121) / 19);
        if (k >= 0 && k < 6) rect(c, i * 15, j * 15, 14, 14, hex[k] + 'b0');
      }
  }
  const x = 155,
    y = 78;
  c.shadowBlur = 25;
  c.shadowColor = '#05071988';
  rect(c, x, y, 652, 236, '#ee885b', 18);
  c.shadowBlur = 0;
  rect(c, x + 2, y + 2, 648, 232, '#1b263f', 16);
  const msg = message.slice(0, max(0, floor((t - 0.157) * 16.07)));
  type(c, msg, x + 31, y + 79, 42, '#f8f8ef', font, 600);
  if (t < 1.22 || floor(t * 2.4) % 2 === 1) rect(c, x + 34 + c.measureText(msg).width, y + 33, 8, 51, '#ff905c');
  controls(c, x + 12, y + 169, t);
  if (t >= 1.174 && t < 1.776) {
    rect(c, 218, 297, 341, 228, '#8e9cd3', 9);
    rect(c, 220, 299, 337, 224, '#212c49', 8);
    modelNames.forEach((s, i) => {
      if (i === 0 && t > 1.267) rect(c, 223, 301 + i * 44, 330, 46, t > 1.597 ? '#207c74' : '#45568d', 5);
      type(c, s, 230, 336 + i * 44, 32, '#fdf8f0');
    });
    type(c, '✓', 508, 383, 39, '#65edcb', font);
  }
  if (t > 0.771) {
    const f = out((t - 0.782) / 0.406),
      d = out((t - 1.176) / 0.234),
      h = smooth(1.673, 2.192, t),
      p = smooth(2.213, 2.609, t);
    const X = 627 - 159 * f + 25 * d + 51 * h + 198 * p,
      Y = 537 - 277 * f + 61 * d - 49 * h + 19 * p;
    pixelCursor(c, X, Y);
    for (let b of [1.176, 1.63, 2.166, 2.624]) {
      let k = clip((t - b) / 0.189);
      if (k > 0 && k < 1)
        for (let i = 0; i < 11; i++)
          rect(c, X + sin((i * TAU) / 11) * k * 55, Y + cos((i * TAU) / 11) * k * 55, 6, 6, hex[i % 6]);
    }
  }
}
function flatScreen(w, width = 960, height = 540) {
  const c = canvas(width, height),
    panel = w.panel(c.canvas, 0, 0, 0, 16, 9, false, true);
  w.fx.bloom = 0.158;
  w.fx.ao = 0;
  w.fx.vignette = 0.39;
  return { c, panel };
}
export function intro(w) {
  const { c, panel } = flatScreen(w),
    bg = matrix();
  const focal = 4.5 / Math.tan((17 * PI) / 180);
  w.tick((t) => {
    prompt(c, bg, t);
    panel.refresh();
    const step = smooth(0.122, 0.889, t),
      s = out((t - 0.124) / 0.961),
      sel = smooth(0.79, 1.144, t),
      warp = smooth(2.449, 2.8, t);
    const z = mix(6.842, focal, smooth(0.204, 1.149, t)) - 8.184 * warp;
    const X = (-3.215 + 4.104 * step) * (1 - sel) + 4.079 * warp,
      Y = 2.047 * (1 - s) + 0.03 * warp;
    w.cam(X, Y, z, X, Y, 0, 34, 0.055 * (1 - s) - 0.073 * warp);
    w.fx.streak = 0.474 * sin(PI * s) + 1.232 * warp;
    w.fx.flash = 0.663 * smooth(2.669, 2.8, t);
  });
}
function codeArt() {
  const c = canvas(1280, 720),
    rand = rng(72);
  const g = c.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#357bca');
  g.addColorStop(0.46, '#65bcdb');
  g.addColorStop(0.51, '#68a334');
  g.addColorStop(1, '#10384f');
  c.fillStyle = g;
  c.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 79; i++) {
    const x = rand(0, 1280),
      y = rand(341, 447);
    rect(c, x, y, rand(13, 40), rand(9, 36), pick(hex, rand));
  }
  for (let i = 0; i < 160; i++) {
    let u = i / 160;
    rect(c, 590 + u * 141 * sin(u * 13), 345 + 375 * u, 127 + u * 126, 21, '#158bd8');
    rect(c, 453 + u * 282 * sin(u * 11), 345 + 375 * u, 18 + u * 14, 14, '#ee6e40');
  }
  type(c, '你', 522, 327, 205, '#ffea8f', font, 900);
  const a = c.getImageData(0, 0, 1280, 720).data;
  c.fillStyle = '#111836';
  c.fillRect(0, 0, 1280, 720);
  c.font = 'bold 9px ' + mono;
  for (let j = 0; j < 90; j++) {
    const line = code[(j + 4) % code.length] + code[(j + 1) % code.length] + code[(j + 8) % code.length];
    for (let i = 0; i < 247; i++) {
      const idx = (j * 8 * 1280 + round(i * 5.18)) * 4;
      c.fillStyle = 'rgb(' + [a[idx] * 1.509, a[idx + 1] * 1.493, a[idx + 2] * 1.554].map(round).join(',') + ')';
      c.fillText(line[i % line.length] || '.', i * 5.18, 8 + j * 8);
    }
  }
  return c.canvas;
}
export function compile(w) {
  w.theme('ink');
  w.fx.bloom = 0.316;
  w.haze = [27, 61];
  const r = w.rand;
  const bg = matrix(true);
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const panel = w.panel(bg, i * 26.21, 4.054 + j * 18.2, -12, 26.23, 18.23);
      panel.material.color.setScalar(0.566);
    }
  const art = w.panel(codeArt(), 0, 3.789, -8.764, 26.731, 15.038);
  const s = canvas(1380, 212);
  const line = w.panel(s.canvas, 0, 3.519, -0.752, 14.37, 2.208, true);
  const spiral = instance(w, 1042, true);
  const coords = range(1042, (i) => {
    const j = i % 4,
      t = i / 1042,
      a = TAU * 3.711 * t;
    paint(spiral, i, [0x4ce5ff, 0xff7089, 0x80e39e, 0xffe599][j], 1.114);
    return [
      (j % 2 ? 1 : -1) * 5.916 + cos(a) * 2.467 * t,
      (j < 2 ? 1 : -1) * 3.419 + 3.714 + sin(a) * 2.382 * t,
      1.343 * t,
      j,
      a,
    ];
  });
  const swarm = range(95, (i) => {
    const n = w.node();
    mini(n, 0, 0, 0, 0.946);
    return [n, r(0, TAU), r(2.8, 18.62), r(-11.822, 8.252), r(0.272, 0.835)];
  });
  const b = actor(w, 'cub', 0, 0.811, 1.221, 0.982);
  const key = w.node(0, 0.491, 1.071);
  key.box(0, 0, 0, 3.199, 0.851, 2.229, 0x008f81).box(0, 0.434, 0, 2.873, 0.269, 1.927, 0x31c2a8);
  label(key, '↵', 0, 0.061, 1.129, 1.091, 0.679, null, '#fff');
  const text = '// 用代码，接住一整片天空。';
  w.tick((t, p) => {
    const e = out(t / 0.652),
      press = smooth(1.166, 1.887, t),
      burst = smooth(1.404, 2.655, t),
      jump = smooth(2.764, 3.377, t);
    art.visible = t > 1.843;
    art.material.transparent = true;
    art.material.opacity = smooth(1.844, 2.436, t);
    key.position.y = -2.218 + 2.729 * press - 0.286 * sin(PI * clip((t - 1.661) / 0.358));
    line.visible = t < 1.668;
    s.clearRect(0, 0, 1380, 212);
    type(s, text.slice(0, max(0, floor(t * 14.3))), 106, 118, 66, '#fff1be', font, 700);
    line.refresh();
    line.position.x = -3.842 + out(t / 1.27) * 3.482;
    b.root.at(
      5.234 * (1 - press),
      4.742 - 3.733 * press + sin(PI * press) * 2.048 + jump * 5.127,
      1.424 + 4 * jump
    );
    b.root.rotation.z = TAU * e + 0.177 * cos(5.617 * t);
    b.happy = t > 1.658;
    b.air = 1 - press + jump;
    b.squash = sin(PI * clip((t - 1.734) / 0.344));
    b.wave = jump;
    coords.forEach(([x, y, z, j, a], i) => {
      let d = 0.066 * (1 - burst);
      xform(spiral, i, x + 0.616 * sin(t * 3 + a), y + 0.416 * cos(t * 3 + a), z - 4.392, d, d, d);
    });
    spiral.instanceMatrix.needsUpdate = true;
    spiral.visible = burst < 1;
    swarm.forEach(([n, a, d, z, s], i) => {
      n.visible = burst > 0.01;
      n.at(d * burst * cos(a + t * 0.49), 2.079 + sin(a + t * 0.49) * d * burst * 0.633, z * burst)
        .size(s * burst)
        .rot(0, t + i, t * 3.21 + i);
    });
    w.cam(
      sin(PI * press) * 5.29,
      4.242 + sin(PI * press) * 1.471,
      14.16 + 3.286 * (1 - e) - jump * 5.928,
      0,
      3.686 - 0.954 * press + 2.694 * jump,
      0,
      35.447,
      0.153 * sin(t * 4.424) * (1 - burst)
    );
    w.fx.streak = 1 - e + 0.54 * sin(PI * burst) + jump;
    w.fx.flash = 0.707 * smooth(0.837, 1, jump);
  });
}
export function finale(w) {
  const frame = desk(w, true);
  const art = codeArt(),
    bg = matrix();
  const c = canvas(960, 540);
  const panel = frame.panel(c.canvas, 0, 3.631, 0.696, 8.953, 5.036, false, true);
  const a = duo(w, 0, 1.968, 3.151, 0.786, 4.541);
  const endHeart = w.node();
  heart(endHeart, 0, 0, 0, 0.176, 0xff466f, 0.982);
  const screenX = -0.875,
    Y = 1.412 + 3.631 * 1.112,
    Z = -1.616 + 0.696 * 1.112;
  const fit = (1.112 * 5.036) / 2 / Math.tan((17 * PI) / 180);
  w.tick((t) => {
    const back = out(t / 1.673),
      love = pop((t - 2.495) / 0.504);
    const reset = smooth(4.268, 5.218, t);
    if (t < 4.382) {
      c.drawImage(art, 0, 0, 960, 540);
      rect(c, 0, 0, 960, 540, '#08091d69');
      rect(c, 85, 39, 790, 468, '#091020b9', 32);
      rect(c, 165, 74, 652, 84, '#202f55', 19);
      type(c, request, 206, 131, 44, '#fff8dd', font, 600);
      const str = '完成了。'.slice(0, floor(max(0, t - 0.342) * 7));
      type(c, '✹', 163, 269, 67, '#ff8752', font);
      type(c, str, 252, 272, 87, '#fffdf0', font, 700);
      if (t < 1.442) rect(c, 257 + c.measureText(str).width, 201, 24, 71, '#ff965c');
      if (t > 1.674) {
        type(c, '✦', 237, 334, 31, '#ffda35');
        type(c, '渲染完成', 278, 331, 31, '#ffe498', font);
      }
      if (t > 2.159) {
        type(c, '✦', 237, 377, 31, '#55ecff');
        type(c, '共  5,454  帧', 278, 374, 31, '#bef8ff', font);
      }
      if (t > 2.635)
        type(c, '这一次，换我接住你。'.slice(0, floor((t - 2.635) * 15)), 239, 415, 32, '#fff1d6', font);
      rect(c, 149, 438, 664, 81, '#e3865e', 16);
      rect(c, 152, 441, 658, 75, '#192544', 13);
      controls(c, 159, 460, t, true);
    } else prompt(c, bg, 0);
    panel.refresh();
    a.group.visible = t > 1.105 && reset < 0.931;
    a.both.forEach((v, i) => {
      const q = clip((t - 1.148 - i * 0.211) / 1.205),
        bounce = sin(q * PI);
      v.root.position.y = (1 - q) * 4.412 + 1.024 * bounce;
      v.root.position.z = -(1 - out(q)) * 4.321;
      v.root.position.x = (i ? 1 : -1) * (1.008 + 3.685 * out(q));
      v.root.rotation.z = (i ? 1 : -1) * 0.78 * bounce;
      v.root.rotation.y = (i ? -1 : 1) * 0.472;
      v.happy = true;
      v.air = bounce;
      v.wave = 1 - smooth(2.217, 2.517, t);
      v.reach = clip(love);
    });
    endHeart.at(2.633 - love * 0.608, 2.912 + 0.13 * cos(t * 8.788), 3.78).size(max(0.001, love));
    endHeart.visible = t > 2.495 && reset < 0.931;
    const u = back * (1 - reset),
      zoom = smooth(4.722, 5.235, t);
    const x = screenX + 0.738 * u - 2.001 * zoom,
      y = Y - 1.015 * u + 1.275 * zoom;
    const z = Z + fit - 0.214 * (1 - back) + 8.327 * u - fit * 0.536 * zoom;
    w.cam(x, y, z, x, Y - 1.539 * u + 1.275 * zoom, Z, 34, -0.021 * sin(4 * t) * u + 0.055 * zoom);
    w.fx.streak = 0.677 * (1 - back) + 0.838 * sin(PI * reset);
  });
}
