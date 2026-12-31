import { fall, embrace, bows } from './return.js';
import { piano, rescue, boat, cage } from './tide.js';
import { stroll, mechanism, mirrors, invert } from './labyrinth.js';
import { PI, TAU, sin, cos, max, clip, smooth, out, canvas } from './world.js';
import { duo } from './cast.js';
import { prompt, matrix } from './editor.js';
import { desk } from './workshop.js';
import { label, font, mono } from './type.js';
import { chosenModel } from './models.js';
import { invitation, portal } from './invitation.js';
import {
  honey,
  brass,
  plum,
  lilac,
  teal,
  aqua,
  dream,
  halo,
  ring,
  northStar,
  nightSky,
  shutterClock,
  ticket,
  butterfly,
  floatingLights,
} from './lantern.js';
import { fair, reveal, vanish } from './bigtop.js';
import { plaything } from './musicbox.js';
import { tram, turnstile, highwire, library } from './menagerie.js';
import { roundabout, tea, mushrooms, coach } from './wildwood.js';
import { orbit, hourglass, whales, cathedral } from './astral.js';
import { roses, organ, soar, parade } from './floats.js';
import { dreamer, roller } from './rides.js';
import { moonShop, cloudFerry, rain, suitcase, yesterday } from './verse.js';
import { mail, sunset, dandelions, toast, candy } from './songbook.js';

function midnightRoom(w, density = 1) {
  const f = desk(w);
  dream(w, 'violet', 0, 1, 0);
  w.sun.set(-0.596, 0.511, -1).normalize();
  const ctx = canvas(960 * density, 540 * density),
    tex = f.panel(ctx.canvas, 0, 3.631, 0.696, 8.953, 5.036, false, density === 1);
  const pair = duo(w, -3.466, 1.968, 2.137, 0.693, 2.868);
  label(w, '0:00', 5.663, 2.163, 0.692, 2.246, 0.839, '#131033', '#9e97fa', { family: mono });
  const night = shutterClock(w, -4.961, 5.826, -3.167, 1.147, true);
  const glow = halo(w, 1.52, 4.246, -0.821, 11, 0x7849ff, 0.133);
  for (const d of [-1, 1]) {
    const g = w.node(2.811 * d, 8.271, -2.16);
    g.box(0, 0.571, 0, 0.027, 1.441, 0.027, brass);
    northStar(g, 0, -0.372, 0, 0.614, d === 1 ? lilac : honey);
    w.tick((t, p, u) => {
      g.rotation.y = sin(u * 2.11 + d) * 0.849;
    });
  }
  w.tick((t, p, u) => {
    night.hour.rotation.z = 0;
    night.minute.rotation.z = u * 0.376;
    glow.material.opacity = 0.072 + 0.03 * sin(3.1 * u);
  });
  return { f, ctx, tex, pair };
}
function arrival(w) {
  if (w.cue === 'invitation' || w.exploring) return invitation(w, midnightRoom(w, 2));
  const { ctx, tex, pair } = midnightRoom(w);
  const bg = matrix(true),
    stub = ticket(w, 1.33, 4.731, 0, 0.985);
  const target = '午夜了，乐园还开吗？';
  const star = halo(w, 1.624, 4.223, 0.451, 5.826, 0x9a59ff, 0.31);
  pair.group.rotation.y = Math.PI;
  pair.g.nod = -0.337;
  pair.b.nod = -0.188;
  pair.g.root.rotation.y = -0.168;
  pair.b.root.rotation.y = -0.711;
  w.tick((t, p, g) => {
    const close = smooth(0.04, 0.368, t),
      spin = smooth(2.623, 3.975, t),
      enter = smooth(2.32, 2.611, t);
    const uiTime = t < 2.627 ? t : 2.627;
    prompt(ctx, bg, uiTime, target);
    if (t > 2.624) {
      const k = smooth(2.624, 3.085, t);
      ctx.fillStyle = 'rgba(12, 6, 38,' + k + ')';
      ctx.fillRect(0, 0, 960, 540);
      ctx.fillStyle = '#ffdb86';
      ctx.font = '800 42px ' + font;
      ctx.textAlign = 'center';
      ctx.fillText('午夜场  ·  只在梦中开放', 480, 83);
      ctx.fillStyle = '#ccaafc';
      ctx.font = '24px ' + mono;
      ctx.fillText(chosenModel, 480, 451);
    }
    tex.refresh();
    stub.visible = t > 2.643;
    const reveal = out((t - 2.632) / 1.411);
    stub
      .at(1.686, 4.61 - 0.23 * sin(PI * spin), -0.825 + spin * 5.446)
      .size(max(0.002, reveal * 0.865))
      .rot(0.177 * (1 - spin), TAU * (1 - reveal), -0.349 + 0.287 * spin);
    star.material.opacity = sin(PI * enter) * 0.47 + 0.366 * sin(PI * spin);
    w.cam(
      1.687 - 0.587 * (1 - close),
      4.78 + 0.114 * sin(t * 2),
      8.862 - 0.317 * close + 2.849 * spin,
      1.687,
      4.827,
      -0.92,
      34.344 + 1.472 * (1 - close),
      0.044 * (1 - close) - 0.065 * spin
    );
    w.fx.streak = 0.351 * (1 - close) + 0.252 * spin;
    w.fx.flash = 0.329 * sin(PI * enter);
  });
}
function passage(w) {
  dream(w, 'backstage', 0, 0, 0);
  nightSky(w, 0, 2.48, -24, 0);
  const paper = ticket(w);
  const rows = [];
  for (let j = 0; j < 9; j++) {
    const z = -3 - j * 3.893;
    const g = w.node(0, 0, z);
    const clock = j === 8 ? shutterClock(g, 0, 0, 0, 5.253, true) : null;
    if (!clock) {
      ring(g, 0, 0, 0, 6.461, 0.168, 0.569, j % 2 ? 0xac6c47 : plum, 0.591);
      ring(g, 0, 0, 0, 6.183, 0.039, 0.089, j % 2 ? teal : honey, 1.082);
      for (let i = 0; i < 24; i++) {
        const a = (TAU * i) / 24;
        northStar(g, 5.82 * sin(a), 5.82 * cos(a), 0, i % 3 ? 0.197 : 0.537, j % 2 ? honey : lilac);
      }
    }
    rows.push({ g, clock });
  }
  const but = butterfly(w, 0, 0, 1, 0.613);
  floatingLights(w, 522, [15, 16, 39], [0, 0, -9]);
  if (w.cue === 'portal') return portal(w, paper, rows, but);
  w.tick((t, p, g) => {
    const appear = out(t / 0.711),
      dive = smooth(1.675, 4.011, t);
    const distance = 24.75 * dive;
    paper
      .at(
        -0.08 + 0.284 * sin(t * 2.283) + dive * 5.11,
        0.11 * cos(t * 3.343) + dive * 6.87,
        -distance - 1.776 * dive
      )
      .size(1.116 + 0.241 * dive)
      .rot(
        0.039 + 0.065 * cos(g * 1.63),
        -0.442 + 0.518 * appear + 0.261 * sin(t * 2) + dive * 6.142,
        -0.083 + 0.118 * sin(t * 2.492) + 1.74 * dive
      );
    rows.forEach(({ g: node, clock }, i) => {
      node.rotation.z = (i % 2 ? -1 : 1) * (0.11 * i + g * 0.19 + dive * 1.942);
      if (clock) {
        clock.minute.rotation.z = TAU * g;
        clock.hour.rotation.z = -g * 1.81;
      }
    });
    but.at(0.5 + 2.49 * cos(g * 2.141), 0.968 + 1.023 * sin(g * 2.636), 0.834 - distance);
    w.cam(
      1.242 * (1 - appear),
      0.267 + 0.333 * cos(PI * p),
      5.198 + 1.177 * appear - distance,
      0,
      0.11,
      -0.57 - 29.558 * dive,
      34 + 23 * dive,
      -0.039 + TAU * smooth(0.506, 1, p)
    );
    w.fx.streak = 0.367 * (1 - appear) + 0.83 * sin(PI * dive);
    w.fx.flash = 0.58 * smooth(0.928, 1, p);
  });
}
function nightScreen(ctx, tex, t, ending) {
  ctx.fillStyle = '#130d29';
  ctx.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 135; i++) {
    const x = (43 + i * 3271) % 941,
      y = (21 + i * 481) % 511,
      s = i % 5 === 0 ? 2 : 1;
    ctx.fillStyle = i % 2 ? '#534988' : '#6e467f';
    ctx.fillRect(x - s * 2, y, s * 5, s);
    ctx.fillRect(x, y - s * 2, s, s * 5);
  }
  ctx.strokeStyle = '#715782';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 34, 896, 471);
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px ' + mono;
  ctx.fillStyle = '#be9bff';
  ctx.fillText('✦  ' + chosenModel + '  ✦', 480, 106);
  ctx.fillStyle = '#fff0c4';
  ctx.font = '900 73px ' + font;
  ctx.fillText(ending ? '梦醒了。' : '午夜场已结束', 480, 228);
  if (ending) {
    const text = '可票还在。'.slice(0, Math.max(0, Math.floor((t - 0.822) * 6.76)));
    ctx.font = '600 51px ' + font;
    ctx.fillStyle = '#ffbb73';
    ctx.fillText(text, 480, 317);
    if (t < 1.607) ctx.fillRect(487 + ctx.measureText(text).width / 2, 274, 12, 51);
  } else {
    ctx.font = '500 41px ' + font;
    ctx.fillStyle = '#cb9ed9';
    ctx.fillText('第 13 排  ·  两位观众', 480, 312);
  }
  tex.refresh();
}
function miniature(w) {
  const { ctx, tex, pair } = midnightRoom(w);
  const box = plaything(w, 2.946, 1.406, 2.223, 0.493);
  pair.group.at(-1.667, 1.963, 2.572).size(0.768);
  pair.g.root.position.x = -2.496;
  pair.b.root.position.x = 2.587;
  pair.set({ asleep: true, nod: 0.335, lean: 0.187 });
  ctx.fillStyle = '#191031';
  ctx.fillRect(0, 0, 960, 540);
  for (let j = 0; j < 116; j++) {
    ctx.fillStyle = j % 2 ? '#4b346e' : '#5c4980';
    ctx.fillRect((j * 991) % 960, (j * 713) % 540, 3, 3);
  }
  tex.refresh();
  const light = halo(w, 2.946, 2.436, 2.213, 4.271, 0xffb850, 0.261);
  w.tick((t, p, u) => {
    const pull = out(p * 0.796);
    box.crown.rotation.y = -0.347 * sin(p * 1.911);
    light.material.opacity = 0.147 + 0.085 * cos(u * 4.32);
    w.cam(
      2.986 + 2.112 * pull,
      2.337 + 1.288 * pull,
      3.776 + 3.617 * pull,
      2.946,
      2.281 + 0.198 * pull,
      3.036 - 0.91 * pull,
      34.732 + 3.314 * pull,
      0.109 * (1 - pull)
    );
    w.fx.streak = 0.64 * (1 - pull);
  });
}
function wake(w) {
  const { ctx, tex, pair } = midnightRoom(w);
  const box = plaything(w, 2.946, 1.406, 2.223, 0.493);
  const slip = ticket(w);
  const stamp = slip.node(1.753, 0.214, 0.235).rot(0, 0, -0.209);
  const ctxSeal = canvas(256, 256);
  ctxSeal.fillStyle = '#ffdb8c';
  ctxSeal.beginPath();
  ctxSeal.arc(128, 128, 124, 0, TAU);
  ctxSeal.fill();
  ctxSeal.strokeStyle = '#ac1836';
  ctxSeal.lineWidth = 12;
  for (const r of [120, 101]) {
    ctxSeal.beginPath();
    ctxSeal.arc(128, 128, r, 0, TAU);
    ctxSeal.stroke();
    ctxSeal.lineWidth = 4;
  }
  ctxSeal.fillStyle = '#ac1836';
  ctxSeal.textAlign = 'center';
  ctxSeal.font = 'bold 64px ' + font;
  ctxSeal.fillText('已入场', 128, 151, 195);
  ctxSeal.font = 'bold 28px ' + mono;
  ctxSeal.fillText('00:00', 128, 195);
  ctxSeal.font = 'bold 29px ' + font;
  ctxSeal.fillText('✦  ✦  ✦', 128, 78);
  stamp.panel(ctxSeal.canvas, 0, 0, 0, 1.046, 1.046, true);
  const spark = butterfly(w, 0, 0, 0, 0.437);
  const light = halo(w, 0.22, 3.628, 3.468, 4.052, 0xff7734, 0.14);
  pair.group.at(-1.667, 1.963, 2.572).size(0.768);
  pair.g.root.position.x = -2.496;
  pair.b.root.position.x = 2.587;
  const petals = [];
  for (let j = 0; j < 18; j++) petals.push(northStar(w, 0, 0, 0, 1, j % 3 === 0 ? aqua : honey));
  w.tick((t, p, u) => {
    const awake = smooth(0.185, 1.203, t),
      dart = smooth(1.243, 2.781, t),
      push = smooth(2.025, 3.922, t);
    const mark = t - 3.766,
      impact = Math.exp(-((mark / 0.059) ** 2));
    nightScreen(ctx, tex, t, true);
    box.crown.rotation.y = -0.257 + 0.206 * sin(u * 1.113);
    pair.set({
      asleep: t < 0.713,
      nod: 0.449 - 0.728 * awake + 0.334 * push,
      lean: 0.191 * (1 - awake),
      happy: t > 2.12,
      reach: 0.831 * push,
    });
    pair.g.root.rotation.y = 0.316 + 0.552 * dart;
    pair.b.root.rotation.y = -0.319 + 0.167 * dart;
    pair.b.asleep = t < 1.066;
    pair.b.wave = 0.732 * (1 - push) * dart;
    const x = -0.087 + 0.716 * (1 - dart),
      y = 3.021 + 0.316 * (1 - push) - 0.047 * impact;
    slip.visible = t > 1.517;
    const emerge = smooth(1.517, 2.334, t),
      reveal = out((t - 1.517) / 2.093);
    slip
      .at(x, y + 0.473 * sin(PI * dart) + 0.076 * sin(u * 2.54), 1.022 + 2.677 * emerge + 1.826 * push)
      .rot(-0.173 - 0.154 * (1 - push), -TAU * (1 - reveal), 0.033 - 0.357 * (1 - push) + 0.016 * cos(u * 1.773))
      .size(max(0.001, (0.541 + 0.329 * push) * reveal - 0.027 * impact));
    stamp.visible = mark >= 0;
    stamp.size(1 + 0.542 * (1 - out(mark / 0.113)));
    light.position.copy(slip.position);
    light.material.opacity = 0.564 * sin(PI * emerge) + 0.224 * impact;
    spark
      .at(
        2.081 - 3.079 * dart + 0.172 * sin(u * 3),
        4.123 + 0.266 * cos(u * 2.47) + push * 0.193,
        2.04 + 3.816 * push
      )
      .rot(0, 0.3, -0.219 * cos(u * 4.69));
    for (let j = 0; j < petals.length; j++) {
      const k = clip(mark / 0.881),
        a = (TAU * j) / petals.length;
      petals[j].visible = mark >= 0 && k < 1;
      petals[j]
        .at(1.388 + 1.208 * cos(a) * out(k), 3.233 + 1.122 * sin(a) * out(k) - 0.568 * k * k, 5.994)
        .size(0.123 * sin(k * PI));
    }
    w.cam(
      -0.697 + 1.342 * awake - 0.741 * push,
      4.717 + 0.219 * cos(p * PI) - 0.322 * push,
      15.179 - 1.118 * awake - 2.259 * push,
      0.379 + 0.166 * awake - 0.631 * push,
      4.01 + 0.061 * awake - 0.809 * push,
      1.632 + 3.874 * push,
      34.56 - 1.027 * push,
      -0.024 * sin(PI * p) + impact * 0.017
    );
    w.fx.flash = impact * 0.143;
  });
}

export const midnight = [
  [0, '午夜来信', arrival, 100],
  [4, '双人票', passage, 101, 4],
  [8, '黑猫夜班车', tram, 118],
  [11.45, '荒诞乐园', fair, 102, 8],
  [15.65, '食票鳄', turnstile, 119],
  [18.8, '白兔团长', reveal, 103, 12.2],
  [22.88, '月光走索', highwire, 120],
  [26.25, '消失魔术', vanish, 104, 16.28],
  [29.97, '镜中迷宫', mirrors, 105, 20],
  [34.15, '万眼藏书馆', library, 121],
  [37.48, '倒悬街市', invert, 106, 24.18],
  [41.22, '逆转木马', roundabout, 122],
  [44.62, '长脚摩天轮', stroll, 107, 27.92],
  [48.6, '失重茶会', tea, 123],
  [51.95, '夜光菌林', mushrooms, 124],
  [55.3, '荆棘南瓜车', coach, 125],
  [58.73, '零点以后', mechanism, 108, 31.9],
  [62.78, '黑猫天文台', orbit, 126],
  [66.3, '沙漏瀑布', hourglass, 127],
  [69.75, '月光渡口', boat, 109, 35.95],
  [73.7, '逐月鲸', whales, 128],
  [77.1, '深海礼堂', cathedral, 129],
  [80.53, '提灯引路', cage, 110, 39.9],
  [84.43, '心之花园', roses, 130],
  [87.75, '天琴阶梯', piano, 111, 43.8],
  [91.75, '管风琴巨人', organ, 131],
  [95.15, '解开吊线', rescue, 112, 47.8],
  [99.25, '坠入星河', fall, 113, 51.9],
  [103.03, '这次我接住你', embrace, 114, 55.68],
  [107.68, '万灯飞渡', soar, 132],
  [110.98, '梦游巡礼', parade, 133],
  [114.33, '谢幕', bows, 115, 60.33],
  [118.43, '梦的出口', miniature, 116, 64.43],
  [120.35, '票还在', wake, 117, 66.35],
  [126, '脑袋里的乐园', dreamer, 134],
  [130, '烦恼过山车', roller, 135],
  [134, '屋顶月亮摊', moonShop, 136],
  [138, '云朵买船票', cloudFerry, 137],
  [142, '雨靴猫上班', rain, 138],
  [146, '长翅膀的皮箱', suitcase, 139],
  [150, '昨天的广场', yesterday, 140],
  [154, '唱歌的邮筒', mail, 141],
  [158, '日落双人舞', sunset, 142],
  [162, '蒲公英派对', dandelions, 143],
  [166, '晚风碰杯', toast, 144],
  [170, '生活的一颗糖', candy, 145],
];
