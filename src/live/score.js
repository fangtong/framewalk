import { intro } from './story.js';

// Measured from the supplied take. The first syllable stutters before the
// first complete downbeat. Don't snap that false start to the band.
export const beatAt = (t) => ((t - intro - 0.07) * 136) / 60;
const lines = [];
function phrase(text, stamps, finish, mode = 'step', style = 'chalk', size = 86, x = 0.5, y = 0.847, tilt = 0.015) {
  if (text.length !== stamps.length) throw Error('Missing vocal attack ' + text + ' ' + stamps.length);
  const strikes = stamps.map((t) => t + intro);
  const at = strikes[0] - 0.099,
    end = finish + intro;
  if (lines.length) lines.at(-1).end = Math.min(at, lines.at(-1).end);
  lines.push({
    text,
    parts: Array.from(text),
    at,
    end,
    strikes,
    times: [...strikes, end],
    specs: [[0, text.length, x, y, size, style, tilt, mode === 'hush' ? 0 : 12, mode]],
  });
}
const chorus = [
  ['我再也不愿见你', [2.016, 2.235, 2.467, 2.691, 2.907, 3.111, 3.332], 3.588],
  ['在二七年疲惫', [3.61, 3.825, 4.02, 4.236, 4.419, 4.898], 5.62],
  ['只盼新的一年', [5.636, 5.816, 6.022, 6.26, 6.49, 6.701], 6.915],
  ['你薪水涨几十倍', [6.951, 7.145, 7.352, 7.563, 7.819, 8.041, 8.31], 9.316],
  ['爱情事业', [9.337, 9.55, 9.751, 9.984], 10.579],
  ['统统都顺风顺水', [10.746, 11.233, 11.56, 11.784, 12.383, 12.735, 13.327], 14.644],
  ['你再也不用', [16.11, 16.341, 16.548, 16.805, 17.007], 17.19],
  ['顾领导的脸色去恭维', [17.204, 17.435, 17.69, 17.895, 18.107, 18.318, 18.536, 18.813, 19.017], 19.813],
  ['基金彩票赚到你', [19.849, 20.05, 20.233, 20.535, 20.786, 20.993, 21.205], 21.389],
  ['数钱数到手累', [21.412, 21.595, 21.837, 22.041, 22.289, 22.556], 23.478],
  ['新的一年你就这样', [23.561, 23.835, 24.066, 24.313, 24.561, 24.75, 24.965, 25.166], 25.527],
  ['成为富榜首位', [25.566, 25.768, 26.039, 26.603, 26.846, 27.425], 28.86],
];
function refrain(n) {
  const shift = [0, (168 * 60) / 136, (296 * 60) / 136][n];
  const moves = [
    ['step', 'frown', 'hop', 'rays', 'magic', 'wave', 'step', 'line', 'step', 'horse', 'step', 'taDa'],
    ['line', 'hush', 'step', 'rays', 'wave', 'step', 'knock', 'hush', 'train', 'hop', 'line', 'rays'],
    ['hush', 'step', 'line', 'hush', 'step', 'wave', 'hush', 'line', 'step', 'rays', 'hush', 'taDa'],
  ][n];
  for (const [i, [text, stamps, end]] of chorus.entries()) {
    const delta = [0, -0.006, -0.009][n],
      mode = moves[i];
    const style =
      mode === 'magic' ? 'card' : mode === 'horse' ? 'tile' : i % 2 === 1 ? 'honey' : n === 1 ? 'ice' : 'chalk';
    const size =
      mode === 'magic' ? 112 : mode === 'horse' ? 102 : text.length > 8 ? 78 : i === 11 ? 102 : i % 2 ? 93 : 86;
    const finale = n === 2 && i === 11;
    phrase(
      text,
      stamps.map((t) => t + shift + delta),
      i === 11 ? [28.86, 102.91, 159.447][n] : end + shift,
      mode,
      style,
      finale ? 96 : size,
      0.5,
      finale ? 0.898 : mode === 'train' ? 0.807 : 0.842,
      i % 2 ? -0.012 : 0.018
    );
  }
}
function blessing(second) {
  const d = second ? 56.467 : 0;
  const add = (str, times, end, mode, ink, size) =>
    phrase(
      str,
      times.map((t) => t + d),
      end + d,
      mode,
      ink,
      size
    );
  add('二六年的苦', [62.189, 62.555, 62.932, 63.352, 63.68], 64.242, 'hush', 'blue', 94);
  add('就留给二六年', [64.39, 64.849, 65.286, 65.827, 66.679, 67.584], 68.684, 'wave', 'chalk', 88);
  add('二七年的你', [69.186, 69.55, 69.966, 70.352, 70.794], 71.339, 'line', 'chalk', 91);
  add(
    second ? '一定要甜一点' : '一定要好一点',
    [71.487, 71.95, 72.348, 72.804, 73.78, 74.469],
    75.853,
    'rays',
    'honey',
    102
  );
}
phrase('我再也', [0.815, 1.026, 1.249], 1.395, 'hop', 'honey', 94);
refrain(0);
phrase(
  '这一年你起早又贪黑',
  [30.864, 31.104, 31.375, 32.014, 32.219, 32.679, 33.123, 33.352, 33.81],
  34.337,
  'walk',
  'blue',
  82
);
phrase(
  '舍不得买贵的咖啡',
  [35.032, 35.235, 35.399, 35.762, 36.163, 36.435, 36.823, 37.133],
  37.98,
  'line',
  'honey',
  82
);
phrase(
  '房租一交工资就没',
  [38.696, 38.881, 39.103, 39.349, 39.588, 39.805, 40.024, 40.462],
  41.272,
  'step',
  'chalk',
  84
);
phrase('嘴上说着无所谓', [41.867, 42.064, 42.307, 42.564, 42.813, 43.143, 43.387], 44.207, 'hush', 'chalk', 87);
phrase(
  '这一年你吃过多少亏',
  [44.957, 45.155, 45.347, 46.135, 46.29, 46.793, 47.04, 47.285, 47.755],
  48.51,
  'walk',
  'blue',
  81
);
phrase(
  '也曾偷偷抹过眼泪',
  [49.224, 49.396, 49.77, 49.97, 50.295, 50.669, 50.99, 51.416],
  52.103,
  'hush',
  'blue',
  82
);
phrase(
  '好消息你总让别人分享',
  [52.57, 52.785, 53.012, 53.276, 53.61, 53.886, 54.075, 54.298, 54.506, 54.797],
  55.596,
  'step',
  'honey',
  80
);
phrase(
  '坏消息自己去面对',
  [55.964, 56.139, 56.352, 56.684, 57.284, 57.574, 57.92, 58.41],
  60.159,
  'hush',
  'chalk',
  84
);
blessing(false);
refrain(1);
blessing(true);
refrain(2);
for (const v of lines) {
  if (v.end <= v.strikes.at(-1) || v.strikes.some((s, j) => j > 0 && s <= v.strikes[j - 1]))
    throw Error('Check timing ' + v.text);
  v.times[v.times.length - 1] = v.end;
}
export const lyrics = lines;
export const liveLyrics = (arr) => arr.map(({ at: start, end, specs }, line) => ({ start, end, line, specs }));
