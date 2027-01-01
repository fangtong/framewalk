// Each destination holds the action at a readable pose. The water, sky,
// weather, actors and machinery keep a separate live clock.
import { PI, TAU, sin, cos, pick, tint } from './world.js';
import { movieFor, films } from './film.js';
import { visitStage } from './live/tour.js';
import { campusSites } from './campus-map.js';
import { campusVisit } from './schoolyard.js';
import { colors, label } from './type.js';
import { star } from './cast.js';
import {
  tree,
  fir,
  grass,
  flowers,
  meadow,
  bush,
  green,
  peaches,
  balloon,
  wood,
  bark,
  plank,
  ivory,
  isle,
  clouds,
  windmill,
  confetti,
} from './nature.js';
import { lamp, house, flags, pot } from './town.js';

const WALK = 'walk',
  FLY = 'fly';
export const MAIN = films.spring.home;
export const sites = new Map();
// Pose (local seconds), position of the eyes and point of interest.
// Without an override the view uses the actual shot camera, with roll removed.
function site(id, title, pose, type, eye, look, options = {}) {
  sites.set(id, { id, title, pose, type, eye, look, ...options });
}
site(102, '午夜马戏团', 1.42, WALK, [0, 1.83, 11.34], [0, 4.676, -2.14], { fov: 56 });
site(135, '烦恼过山车', 1.93, FLY, [3.77, 11.98, 13.73], [0, 8.911, -1], { fov: 51, onlyAir: true });
site(122, '逆转木马', 2.767, WALK, [0.077, 1.83, 13.942], [0.692, 3.268, 4.846], { fov: 56 });
site(134, '脑袋里的乐园', 2.743, FLY, [-1.136, 5.813, 11.129], [0, 4.756, 0], {
  fov: 54,
  land: [-0.098, 1.83, 4.131],
});
site(118, '黑猫夜班车', 1.51, FLY, [5.214, 7.378, 11.627], [0.492, 6.219, 0.753], {
  fov: 44,
  land: [4.11, 5.324, 5.33],
});
site(119, '食票鳄', 1.051, WALK, [0.262, 1.683, 16.713], [0, 4.442, 3.447], { fov: 50 });
site(103, '丝绒舞台', 2.25, WALK, [0, 1.66, 9.93], [0, 3.82, -0.5]);
site(104, '消失魔术', 2.61, WALK, [-0.44, 1.66, 8.38], [0, 2.935, 1.217]);
site(120, '月光走索', 1.912, FLY, null, null, { fov: 48, onlyAir: true });
site(121, '万眼藏书馆', 1.715, FLY, null, null, { fov: 53, land: [1, -1.54, 5] });
site(105, '镜中迷宫', 1.91, WALK, [0.17, 1.87, 7.397], [0, 2.365, -1.25], { fov: 52 });
site(106, '倒悬街市', 1.856, FLY, [-1.22, 7.89, 8.497], [0, 7.603, -2], { land: [-0.2, 1.72, 8.43] });
site(107, '长脚摩天轮', 2.477, FLY, [-0.13, 9.877, 19.173], [0.49, 8.381, -3.317], {
  land: [-1.12, 1.8, -2.4],
  fov: 49,
});
site(123, '失重茶会', 1.763, FLY, [0.173, 7.464, 17.014], [0, 4.677, 0], { land: [1.721, 1.91, 6.314], fov: 45 });
site(124, '夜光菌林', 1.236, WALK, [0.451, 1.724, 8.137], [0, 2.375, -0.334], { fov: 55 });
site(125, '荆棘南瓜车', 1.884, FLY, [2.851, 4.725, 12.779], [-0.048, 2.834, 0], {
  fov: 45,
  land: [0, 1.72, 2.791],
});
site(126, '黑猫天文台', 1.692, FLY, [-0.316, 4.68, 9.798], [0, 3.428, 0.419], {
  land: [1.237, 2.04, 7.336],
  fov: 65,
});
site(127, '沙漏瀑布', 1.821, FLY, [-3.695, 5.222, 14.081], [0, 4.364, 0], { onlyAir: true, fov: 44 });
site(108, '零点以后', 1.321, FLY, [-1.143, 0.138, 6.862], [0, 0.295, 0], { onlyAir: true, minY: -28 });
site(109, '月光渡口', 2.241, FLY, [-0.694, 3.677, 14.184], [0.144, 3.414, 0.561], {
  fov: 44,
  land: [0, 1.873, 9.6],
});
site(128, '逐月鲸', 1.86, FLY, null, null, { fov: 43, onlyAir: true });
site(129, '深海礼堂', 1.273, FLY, [1.047, 3.228, 10.621], [0, 4.331, -0.481], {
  land: [0.98, 1.713, 8.311],
  fov: 51,
});
site(130, '心之花园', 1.923, FLY, [0.342, 3.431, 11.478], [0, 3.071, -0.172], { land: [0, 1.661, 4.117], fov: 45 });
site(110, '金色鸟笼', 1.334, FLY, [-0.411, 4.474, 17.612], [-1.204, 4.831, 2.266], { fov: 46 });
site(111, '天琴阶梯', 2.286, FLY, [-4.917, 9.636, 18.472], [-8.046, 4.708, 3.484], {
  land: [-21.742, 2.26, 5.86],
  fov: 49,
});
site(131, '管风琴巨人', 1.814, WALK, [0.036, 1.695, 13.941], [0, 4.837, -1.192], { fov: 48 });
site(112, '解开吊线', 2.443, FLY, [0.911, 7.618, 11.828], [-0.363, 7.322, 1.391], { land: [-2.204, 7.28, 4.576] });
site(113, '坠入星河', 2.783, FLY, [3.166, 32.37, 6.361], [0, 26.621, 0], {
  speed: 1.44,
  land: [0.372, 1.669, 5.22],
});
site(114, '掌心的星星', 3.712, WALK, [1.889, 1.708, 10.467], [0.044, 5.953, -1.378], { fov: 61 });
site(132, '万灯飞渡', 1.537, FLY, [0.886, 8.366, 14.423], [0, 6.016, 0], { onlyAir: true, fov: 48 });
site(133, '梦游巡礼', 2.099, WALK, [-0.051, 1.786, 11.617], [0, 4.315, 0], { fov: 51 });
site(136, '屋顶月亮摊', 2.755, FLY, [2, 4.437, 12.181], [-0.363, 3.928, 0], { land: [0, 1.681, 4.035], fov: 46 });
site(137, '云朵买船票', 2.401, FLY, [-1.657, 3.173, 11.311], [0, 2.603, 0.091], {
  fov: 39,
  land: [0.841, 2.2, 5.84],
});
site(138, '雨靴猫上班', 1.441, FLY, [3.195, 2.959, 10.061], [0.237, 3.365, 0.451], {
  land: [0.463, 1.72, 7.523],
  fov: 48,
});
site(139, '长翅膀的皮箱', 3.792, WALK, [0.427, 1.884, 12.352], [0.481, 3.127, 0], { fov: 45 });
site(140, '昨天的广场', 3.725, WALK, [0.931, 1.812, 11.126], [0.664, 3.616, 1.311], { fov: 48 });
site(141, '唱歌的邮筒', 3.745, WALK, [0.627, 1.793, 9.681], [0.58, 3.41, 0], { fov: 52 });
site(142, '日落双人舞', 3.517, FLY, [-0.535, 3.21, 10.611], [1.757, 2.398, 0], {
  land: [-0.71, 2.201, 2.413],
  fov: 39,
});
site(143, '蒲公英派对', 2.622, FLY, [0.316, 3.732, 8.398], [0, 3.846, 0], { fov: 61, land: [0, 1.79, 4.16] });
site(144, '晚风碰杯', 2.51, WALK, [0.263, 1.841, 9.134], [0, 2.736, 0.272], { fov: 46 });
site(145, '生活的一颗糖', 3.395, FLY, [0.429, 3.116, 7.322], [0.028, 2.237, 0.717], {
  fov: 51,
  land: [0, 1.72, 4.55],
});
site(115, '谢幕烟花', 2.691, WALK, [0, 1.728, 9.587], [0, 4.19, 0], { fov: 63 });
site(116, '发条音乐盒', 1.063, FLY, [4.495, 3.476, 5.843], [2.946, 2.415, 2.223], {
  fov: 46,
  land: [1.462, 1.706, 7.953],
});
site(117, '梦中票根', 5.18, WALK, [0.161, 1.691, 9.454], [0.084, 3.654, 3.137], { fov: 56 });
site(100, '午夜来信', 1.313, FLY, [1.688, 4.756, 8.555], [1.688, 4.781, -0.977], {
  fov: 41,
  land: [0.665, 1.677, 8.318],
});
site(101, '钟表隧道', 1.15, FLY, [0.1, 0.16, 4.13], [0, 0, 0], { onlyAir: true });
site(17, '心愿广场', 2.66, WALK, [-0.61, 1.97, 21.9], [0, 7.82, 0], { fov: 55 });
site(1, '樱花小岛', 1.13, WALK, [0, 1.84, 10.32], [0, 1.85, 0]);
site(3, '气球街市', 2.36, WALK, [-0.45, 1.68, 8.65], [0.5, 3.86, -6.2]);
site(11, '心形烟火', 3.11, WALK, [0, 2.27, 8.6], [0, 3.51, -0.7]);
site(18, '黑板教室', 3.07, WALK, [0, 1.68, 8.7], [0, 4.17, -3.5]);
site(24, '彩虹画室', 5.18, WALK, [0, 1.68, 8.5], [0, 3.1, -0.7]);
site(8, '雨中车站', 1.26, WALK, [0, 1.69, 8.7], [0, 3.05, 0]);
site(13, '星河月台', 2.68, WALK, [0, 1.82, 8.9], [0, 2.95, 0]);
site(7, '四季转盘', 1.99, FLY, [1.5, 9.4, 13.45], [0, 2.54, 0], { land: [0, 3.62, 3.32] });
site(6, '雪山赛道', 1.3, WALK, [6.4, 0.92, 4], [0, 1.53, 0]);
site(2, '春日花田', 1.02, WALK, [-2.2, 1.71, 7.8], [-1.73, 1.94, -2.16]);
site(4, '风车花廊', 0.9, WALK, [0, 1.76, 7], [0, 2.51, -2]);
site(20, '星夜屋顶', 1.15, FLY, [0, 6.15, 12.4], [0, 6.14, 0.4], { land: [1.5, 1.68, 8.26] });
site(26, '花园合唱', 1.62, WALK, [0, 1.66, 9.22], [0, 2.56, 0.15]);
site(9, '空中缆车', 1.14, WALK, [1.2, 1.85, 9.62], [0, 3.05, 0]);
site(23, '黄昏礼物', 2.21, WALK, [0, 1.84, 9.14], [0, 3.49, 0]);
site(28, '烟花返场', 5.42, FLY, [0, 9.5, 36.4], [0, 6.34, -1], { land: [0, 1.78, 16] });
site(29, '群岛全景', 1.28, FLY, [4, 38.4, 51.5], [0, 0, 0], { land: [0, 1.79, -20], speed: 1.8 });
site(10, '云上石阶', 1.4, FLY, [-2.15, 4.03, 14.4], [-0.81, 3.18, 0], { land: [-10.67, 1.67, 0] });
site(22, '纸飞机', 1.49, FLY);
site(12, '霓虹街道', 3.18, FLY);
site(16, '过山车', 0.37, FLY, [0, 3.1, 10.51], [0, 1.55, -1]);
site(14, '水上音乐会', 1.71, FLY, [0.2, 4.02, 11.93], [0, 3.73, -1], { land: [0, 2.05, -2.68] });
site(15, '翻牌看台', 2.12, FLY, [0, 12.65, 23], [0, 5.79, 0], { land: [0, 2.16, 6.932] });
site(27, '搭建舞台', 1.46, FLY);
site(5, '落入云间', 1.44, FLY, [4.46, 18.92, 8.7], [0, 0, 0], { land: [0, 1.66, 5.2] });
site(19, '地心矿洞', 1.67, FLY, [0, -30.39, 10.65], [0, -31.16, 0], { minY: -36 });
site(25, '代码星河', 1.63, FLY);
site(21, '凌晨三点', 0.97, WALK, [-0.47, 1.68, 9.37], [0.4, 4.09, 0.1]);
site(30, '完成了', 3.45, WALK, [0, 1.68, 9.26], [0, 4.57, 0]);
campusSites(films.school, site);
for (const scene of films.concert.places) sites.set(scene.place, visitStage(scene));
export const rooms = new Set([18, 21, 24, 30, 100, 116, 117]);
export function durationAt(i) {
  const scene = sites.get(i)?.scene;
  if (scene) return scene.end - scene.start;
  const { chapters, ids, duration } = movieFor(i);
  const j = ids.indexOf(i);
  return (chapters[j + 1]?.[0] ?? duration) - chapters[j][0];
}
export function boardwalk(w, x, z, length, width = 4, top = 0.14, angle = 0, rail = true, glow = false) {
  const g = w.node(x, top, z).rot(0, angle);
  const count = Math.ceil(length / 0.34),
    step = length / count;
  g.box(0, -0.22, 0, width, 0.28, length, 0x773c39);
  for (let i = 0; i < count; i++) {
    const d = (i + 0.5) * step - length / 2;
    g.box(0, -0.068, d, width, 0.135, step - 0.009, tint(0xe59453, 0.91 + (0.13 * (i % 5)) / 5));
    for (const s of [-1, 1]) g.box(s * (width / 2 - 0.26), 0.003, d, 0.051, 0.009, 0.06, 0x804335);
  }
  if (!rail) return g;
  const ct = Math.ceil((length - 0.38) / 2.3);
  for (const s of [-1, 1]) {
    const a = s * (width / 2 - 0.085);
    g.box(a, 0.903, 0, 0.145, 0.101, length, 0x9b3b36).box(a, 0.341, 0, 0.073, 0.084, length, wood);
    for (let j = 0; j <= ct; j++) {
      const d = (length - 0.38) * (j / ct - 0.5);
      g.box(a, -0.667, d, 0.182, 3.52, 0.182, bark).box(a, 1.127, d, 0.24, 0.119, 0.24, 0xf7bc4b);
      if (j % 2 === 0)
        g.box(a, 1.335, d, 0.189, 0.298, 0.186, 0xffedb7, 0, 0, 0, glow ? 1.44 : 0.76).box(
          a,
          1.514,
          d,
          0.265,
          0.065,
          0.27,
          0x383143
        );
    }
  }
  return g;
}
function bench(n, x, z, angle = 0) {
  const g = n.node(x, 0, z).rot(0, angle);
  for (let k = 0; k < 4; k++) g.box(0, 0.531, 0.207 * k - 0.29, 2.25, 0.084, 0.191, k % 2 ? plank : 0xc66337);
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) g.box(0.873 * s, 0.237, 0.273 * d, 0.083, 0.529, 0.088, 0x384372);
    g.box(0.873 * s, 0.759, -0.294, 0.082, 0.988, 0.079, 0x383452, -0.136);
  }
  for (let k = 0; k < 3; k++)
    g.box(0, 0.77 + 0.181 * k, -0.33 - 0.023 * k, 2.269, 0.156, 0.096, k % 2 ? 0xdb6739 : plank, -0.12);
}
export function pointerSign(w, x, z, title, action, angle = 0, theme = 0x19b596, options = {}) {
  const { lift = 0, postX = 0, radius } = options;
  const g = w.node(x, lift, z).rot(0, angle);
  g.box(postX, 1.14 - lift / 2, 0, 0.143, 2.28 + lift, 0.153, bark)
    .box(0, 1.591, 0, 1.952, 0.667, 0.166, bark)
    .box(0, 1.592, 0.082, 1.871, 0.568, 0.084, ivory)
    .box(0, 1.59, 0.131, 1.813, 0.507, 0.039, theme, 0, 0, 0, 0.48);
  label(g, title, 0, 1.586, 0.156, 1.611, 0.376, null, '#fffbe4');
  star(g, postX, 2.23, 0, 0.51, 0xffc447, 0.96);
  w.pins.push({ x, z, y: 1.64, action, title, radius });
  return g;
}
function concertSign(w, x, z, angle, options) {
  // Only offer the shortcut near its sign, clear of other nearby activities.
  return pointerSign(w, x, z, films.concert.title, films.concert.home, angle, 0x244a98, { ...options, radius: 2 });
}
function overlooks(w) {
  const r = w.rand;
  // Extend the original camera-facing scenery around the visitor.
  for (let i = 0; i < 35; i++) {
    const a = (i * TAU) / 35,
      x = 60 * sin(a),
      z = 60 * cos(a);
    if (z < -32) continue;
    const h = r(1.1, 8.7);
    for (let k = 0; k < 5; k++)
      w.box(
        x,
        -2 + h * 0.5 + k * 0.34,
        z,
        14 - k * 1.84,
        h - k * 0.22,
        14 - k * 1.61,
        [0x32888c, 0x4fab79, 0x75a930, 0x7dc447, 0x9ace62][k]
      );
    for (let j = 0; j < 4; j++) fir(w, x + r(-4, 4), h - 1.19, z + r(-4, 4), r(0.63, 1.52));
    if (i % 3 === 0) balloon(w, x * 0.82, 10 + r(0, 12), z * 0.84, r(0.92, 2.39), colors[i % 6]);
  }
  clouds(w, 18, 51, 1.44);
}
function plaza(w) {
  w.haze = [32, 107];
  const r = w.rand;
  // Six physical landings connected by continuous, walkable timber decks.
  boardwalk(w, 0, 16.7, 15.34, 5.74, 0.165);
  isle(w, 0, 0, 26.5, 16, 5.7, grass, 3.7, 24);
  boardwalk(w, -16.77, 0, 8.13, 3.46, 0.129, PI / 2);
  boardwalk(w, 18.51, 0, 11.43, 3.67, 0.129, PI / 2);
  boardwalk(w, 0, -11.74, 5.681, 3.8, 0.123);
  isle(w, -22.21, 0, -4.12, 7.55, 10.62, grass, 4.6, 18);
  isle(w, 24.21, 0, -2.6, 7.56, 11.04, grass, 3.34, 19);
  w.box(0, -1.538, -16.36, 38.14, 3.076, 7.19, 0xe2b87d);
  boardwalk(w, 0, -14.91, 41.76, 2.945, 0.128, PI / 2, false);
  boardwalk(w, 20.08, -11.172, 9.49, 2.964, 0.125, 0, false);
  boardwalk(w, -20.082, -11.95, 8.815, 2.968, 0.125, 0, false);
  // Place the east-side plaza between the shops and the island.
  for (const d of [-1, 1]) {
    tree(w, d * 6.67, 0, 25.536, 1.038);
    tree(w, d * 10.99, 0, 27.27, 1.2, green, 0.31);
    flowers(w, d * 8.34, 0, 26.314, 8.6, 3.33, 115, 1.04);
    flags(w, d * 7.978, 4.831, 24.489, 9.564, 1.13, 16, true);
    for (const s of [-1, 1]) w.box(d * 7.978 + s * 4.782, 2.363, 24.49, 0.124, 4.925, 0.128, wood);
    for (let i = 0; i < 3; i++) bush(w, d * (4.871 + i * 1.244), 0.043, 23.889, 0.774);
    bench(w, d * 4.77, 26.9, PI);
    for (const z of [-6.48, 6.48]) {
      lamp(w, d * 9.51, 0, z, 0.936, true);
      pot(w, d * 8.76, 0, z, 0.716);
      flowers(w, d * 10.143, 0, z * 0.92, 2.1, 0.814, 18, 0.8);
    }
    for (let j = 0; j < 4; j++) {
      lamp(w, d * (2.809 + j * 3.881), 0.08, -13.768, 0.87, true);
      if (j > 0) bench(w, d * (1.24 + j * 3.76), -13.997);
    }
    tree(w, d * 11.41, 0, 4.593, 0.823, d < 0 ? peaches : green, 0.21);
    flowers(w, d * 11.6, 0.01, 4.1, 1.828, 2.55, 40, 0.947);
  }
  windmill(w, -21.171, 0, 3.333, 1.12);
  bench(w, -22, -4.941, PI);
  tree(w, -26.5, 0, -4.4, 1.49, peaches, 0.25);
  tree(w, -24, 0, 3.03, 1.013, green, 0.19);
  flowers(w, -24, 0, -2.4, 3.66, 8.18, 142, 1.36);
  for (let i = 0; i < 3; i++) {
    const row = w.node(24.615, 0, 3.976 - i * 4.401).rot(0, -PI / 2);
    house(row, 0, 0, 0, 0.924, [0xde5858, 0x128486, 0x9878de][i], 3, true, 0x28436a);
    lamp(w, 22.17, 0, 5.946 - i * 4.421, 0.79, true);
  }
  for (let i = -3; i <= 3; i++) {
    const row = w.node(i * 4.39, 0, 31).rot(0, PI);
    house(row, 0, 0, 0, 1.05, pick(colors, r), i % 2 === 0 ? 3 : 2, true, 0x3d5885);
    if (i % 2) pot(w, i * 4.39, 0, 28.743, 0.951);
  }
  w.box(0, -1.692, 31.343, 32.13, 3.383, 7.72, grass);
  pointerSign(w, -3.03, 24.69, '樱花小岛', 1, 0.224);
  pointerSign(w, 3.05, 24.69, '气球街市', 3, -0.224, 0xde5642);
  pointerSign(w, -10.864, 1.657, '坐摩天轮', 'wheel', 0.51, 0x3a83bf);
  pointerSign(w, 10.806, 1.587, '心形烟火', 11, -0.63, 0xce4672);
  pointerSign(w, 2.66, -13.381, '黑板教室', 18, -0.124, 0x28866b);
  pointerSign(w, -18.61, -6.48, '坐摩天轮', 'wheel', -0.31, 0x526dbe);
  pointerSign(w, 6.854, 3.237, '去手心', 'palm', -0.233, 0xef6b37);
  pointerSign(w, -4.02, 7.968, '荒诞乐园', 'circus', 0.291, 0x693b99);
  pointerSign(w, 4.02, 7.968, '明天小学', 203, -0.291, 0xc46128);
  concertSign(w, -6.52, 6.38, 0.42).size(0.92, 1, 1);
  // The central light trail leads across the whole jetty.
  for (let i = 0; i < 24; i++) {
    const z = 9.24 + 0.62 * i;
    for (const d of [-1, 1])
      w.box(d * 1.978, 0.172, z, 0.076, 0.016, 0.31, i % 4 === 0 ? 0xffc75a : ivory, 0, 0, 0, 0.81);
  }
  for (let j = 0; j < 3; j++) {
    const v = w.node(-2 + j * 2.0, 0.02, 8.76);
    v.box(-0.915, 0.052, 0, 0.27, 0.069, 0.234, 0xe56538, 0, 0.164).box(
      -0.68,
      0.053,
      0,
      0.15,
      0.069,
      0.217,
      0xe56538,
      0,
      0.164
    );
  }
  // Ground visitors should be able to read the title from below the antenna.
  for (const n of w.children) if (n.letters?.length === 6) n.at(0, 14.93, 3.12);
  overlooks(w);
}
function interior(w, i) {
  const night = movieFor(i) === films.midnight;
  const school=movieFor(i) === films.school;
  const dark = i === 21 || night || school;
  const base = dark ? 0x664050 : 0xeaa66c,
    trim = dark ? 0x412847 : 0x8f4330;
  w.box(0, 5.4, 10.471, 25, 11.06, 0.27, base);
  for (const s of [-1, 1]) {
    w.box(s * 11.65, 5.04, 2.416, 0.23, 10.816, 16.621, base);
    for (let j = 0; j < 4; j++) {
      const z = 1 + j * 2.36;
      w.box(s * 11.434, 4.791, z, 0.32, 6.783, 1.924, trim)
        .box(s * 11.255, 4.79, z, 0.086, 6.56, 1.763, dark ? 0x304488 : 0x7adff6, 0, 0, 0, 0.69)
        .box(s * 11.147, 4.91, z, 0.144, 0.095, 1.822, ivory);
    }
    w.box(s * 4.68, 2.44, 10.286, 3.281, 4.909, 0.249, trim)
      .box(s * 4.68, 2.228, 10.089, 2.94, 4.482, 0.193, 0x24878d)
      .box(s * 4.68, 3.198, 9.955, 2.456, 1.964, 0.153, 0x7cd4ef, 0, 0, 0, 0.3)
      .box(s * 4.043, 1.763, 9.783, 0.266, 0.299, 0.219, 0xffd055);
    pot(w, s * 8.9, 0, 8.933, 1.74);
    w.box(s * 11.315, 1.01, 2.39, 0.32, 2.15, 16.731, trim);
  }
  const g = w.node(0, 6.882, 10.1).rot(0, PI);
  label(g, school ? '明天小学' : night ? '午夜马戏团' : '心愿广场', 0, 0, 0, 4.537, 1.166, '#24314e', '#ffdf88');
  flags(g, 0, 1.86, 0.211, 18, 1.78, 24, true);
  for (let j = -3; j <= 3; j++) w.box(j * 3.57, 10.816, 2.41, 0.246, 0.419, 16.811, bark);
  w.box(0, 11.184, 2.467, 24.254, 0.504, 16.379, dark ? 0x2a2145 : 0xffd798);
  if(school){
    w.pins.push({title:'明天小学',x:4.68,z:9.86,y:2,action:203,radius:1.82},
                {title:'晨光站台',x:-4.68,z:9.86,y:2,action:234,radius:1.82});
    return;
  }
  w.pins.push(
    { title: '回到广场', x: 4.68, z: 9.85, y: 2, action: night ? 102 : 17 },
    { title: '回到广场', x: -4.68, z: 9.85, y: 2, action: night ? 102 : 17 }
  );
}
function outskirts(w, i) {
  if (i === 1 || i === 9 || i === 23) {
    boardwalk(w, 0, 7.463, 8.63, 3.81, 0.124);
    isle(w, 0, 0.01, 13, 6.86, 3.56, grass, 5.31, 17);
    tree(w, -2.79, 0, 13, 1.08);
    tree(w, 4.824, 0, 13, 0.93, green, 0.34);
    flowers(w, 0, 0, 14.386, 8.09, 1.148, 98, 1.283);
    bench(w, 2.4, 14.237, PI);
    if (i === 1) for (const d of [-1, 1]) isle(w, d * 8.4, 1.11, -9.224, 3.55, 3.652, grass, 8.7, 11);
  }
  if (i === 3) {
    meadow(w, 50, 42, -0.19, 22);
    for (let j = -3; j <= 3; j++) {
      const g = w.node(j * 4.72, 0, 22.32).rot(0, PI);
      house(g, 0, 0, 0, 1.1, colors[j + 3 === 6 ? 2 : j + 3], 3);
    }
    for (const d of [-1, 1]) tree(w, 5.18 * d, 0, 18.44, 0.944);
  }
  if (i === 8 || i === 11 || i === 13) {
    const h = i === 11 ? 0.667 : i === 13 ? 0.113 : 0.189;
    boardwalk(w, 0, 7.904, 14.57, i === 11 ? 3.47 : 4.56, h, 0, true, i !== 8);
    boardwalk(w, 0, 13.12, 18.86, 3.41, h, PI / 2, false);
    if (i === 11 || i === 13) {
      for (const s of [-1, 1]) boardwalk(w, s * 8.964, 8.14, 9.89, 2.33, h * 0.42, 0, false);
      boardwalk(w, 0, 12.232, 18.74, 2.824, h * 0.634, PI / 2, false);
      if (i === 11) boardwalk(w, 0, -1.349, 17.61, 1.789, h * 0.65, PI / 2, false);
    } else {
      for (const s of [-1, 1]) {
        tree(w, s * 7.6, 0, 4, 0.86, green, 0.34);
        isle(w, s * 7.383, -0.016, 4, 3.47, 1.66, grass, 1.1, 8);
      }
    }
    for (let j = -2; j <= 2; j++) {
      const g = w.node(j * 4.64, 0, 17.83).rot(0, PI);
      house(g, 0, 0, 0, 1.023, colors[j + 2], 3, true);
    }
    w.box(0, -0.912, 17, 26, 1.847, 11.42, 0x524766);
  }
  if (i === 20) {
    meadow(w, 64, 35, 0, 4, 0x386970);
    for (let j = -4; j <= 4; j++) {
      const g = w.node(j * 4.64, 0, 15.834).rot(0, PI);
      house(g, 0, 0, 0, 1.043, colors[(j + 5) % 6], 3, true);
      lamp(w, j * 4.63, 0, 10, 0.846, true);
    }
  }
  if (i === 2 || i === 4 || i === 5 || i === 26 || i === 6 || i === 7) {
    for (let j = 0; j < 45; j++) {
      const a = (j * TAU) / 45;
      const x = sin(a) * 16,
        z = cos(a) * 13.46;
      if (z < 3) continue;
      if (i === 6) fir(w, x, -0.115 * x, z, 1.592, true);
      else if (j % 3 === 0) tree(w, x, 0, z, 0.93, j % 2 ? peaches : green, 0.196);
      else bush(w, x, 0, z, 1.49);
    }
  }
  if (i === 19 || i === 25) {
    confetti(w, 'light', 234, [39, 48, 38], [0, i === 19 ? -17 : 3, 3]);
  }
}
export function prepareVisit(w, i) {
  w.pins = [];
  if (movieFor(i) === films.concert) return;
  if (i === films.school.home) concertSign(w, 0, 16.18, PI);
  if(i===233) return interior(w,i);
  if (movieFor(i) === films.school)
    return campusVisit(w, sites.get(i), {pointerSign, bench, boardwalk, sites});
  if (i === 102) {
    // Keep the two signs behind them legible from the entrance.
    concertSign(w, -3.35, 4.7, 0.47, { lift: 0.76, postX: -0.87 });
    pointerSign(w, 3.35, 4.7, '明天小学', 203, -0.47, 0xb84e25, { lift: 0.76, postX: 0.87 });
    pointerSign(w, -4.692, 2.062, '丝绒舞台', 103, 0.35, 0x682778);
    pointerSign(w, 4.692, 2.062, '心愿广场', 17, -0.35, 0x344573);
    w.pins.push({ x: 0, z: -5.4, y: 1.78, title: '进入大帐篷', action: 103 });
  } else if (i === 103 || i === 104)
    w.pins.push({
      x: 0,
      z: 5.33,
      y: 1.78,
      title: i === 103 ? '消失魔术' : '回到入口',
      action: i === 103 ? 104 : 102,
    });
  else if (i === 109) boardwalk(w, 0, 9.81, 14.096, 2.719, 0.243, PI / 2, true, true);
  else if (i === MAIN) plaza(w);
  else if (rooms.has(i)) interior(w, i);
  else outskirts(w, i);
}
