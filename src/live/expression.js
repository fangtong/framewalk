import { PI, abs, cos, sin, mix, mod, smooth, bump } from '../world.js';
import { lyrics } from './score.js';
import { bracket, unit } from './pulse.js';
import { bell } from '../sky/motion.js';

// Open, spread, rounded and neutral vowel poses. Lip closures have to come
// before a bilabial attack. Let the phrase bridge other consonants instead
// of snapping the jaw shut between consecutive eighth notes.
function vowel(c) {
  if ('我不苦风水顾工统都付富福用租数无过早喝哭主住顺'.includes(c)) return [0.82, 0.67];
  if ('你疲一几企二七只新起己力息啡雨里去领导也十'.includes(c)) return [0.55, 1.105];
  if ('盼再涨爱业早奖张到好贪赚榜放笑说房上享消坏咖这'.includes(c)) return [1.03, 1.063];
  if ('年见钱甜天愿眼面脸前点'.includes(c)) return [0.81, 1.13];
  return [0.756, 0.926];
}
const words = lyrics.flatMap((row) =>
  row.strikes.map((at, i) => {
    const c = row.parts[i],
      last = i === row.parts.length - 1;
    const [open, width] = vowel(c);
    return {
      at,
      first: i === 0,
      end: row.strikes[i + 1] ?? row.end,
      last,
      open,
      width,
      close: '不盼疲惫倍抹买房榜没每跑分面'.includes(c),
      c,
    };
  })
);
// Start the reach while finishing the preceding word. The audience
// response still begins at the same lyric, but the arm has time to swing.
function invitation(r, start, offered, pull, returned) {
  const u = Math.min(1, (r - start) / (offered - start), (returned - r) / (returned - pull));
  if (u <= 0) return 0;
  return (1 - cos(PI * u)) / 2;
}
export const audience = (r) =>
  Math.max(invitation(r, 77.397, 77.843, 79.26, 79.702), invitation(r, 146.375, 146.827, 149.792, 150.248));
words.forEach((w, i) => {
  w.index = i;
});
function vowelAt(t) {
  const { a, b } = bracket(words, t);
  const v = t >= b.at - 0.046 ? b : a;
  const start = v.at,
    hold = v.end - start;
  const elapsed = t - start;
  const attack = smooth(-0.048, Math.min(0.046, hold * 0.25), elapsed);
  const last = v.last || v === b || b.close,
    decay = last ? 0.98 : 0.73;
  const fall = smooth(hold - Math.min(hold * 0.36, 0.123), hold - (v.last ? 0.002 : 0.036), elapsed);
  const envelope = (0.58 + 0.42 * attack) * (1 - decay * fall);
  const next = v === a && !v.last ? b.width : v.width;
  const active = elapsed > -0.046 && elapsed < hold;
  const sustain = active && hold > 0.36 ? bump(t, start + 0.069, v.end, 0.117) : 0;
  const strength = v.first ? 0.092 : 0;
  const gate = v.close || v.first ? attack : mix(0.39, 1, attack);
  const open = active ? gate * (v.open + strength) * envelope * (1 + 0.037 * cos(elapsed * 32) * sustain) : 0;
  return {
    open,
    width: mix(v.width, next, smooth(hold - 0.13, hold, elapsed)),
    index: v.index,
    c: v.c,
    at: v.at,
    first: v.first,
  };
}

// A change of consonant is much faster than a shift of weight. Finish
// the previous note's lean even when the jaw has started the next word.
// All channels are functions of score time, so a seek or a camera cut
// produces exactly the same pose as uninterrupted playback.
export function phraseAt(t) {
  const v = vowelAt(t);
  const before = vowelAt(t - 0.018),
    after = vowelAt(t + 0.018);
  v.open = 0.56 * v.open + 0.22 * (before.open + after.open);
  v.width = 0.56 * v.width + 0.22 * (before.width + after.width);
  let sustain = 0,
    breath = 0,
    accent = 0,
    jaw = 0,
    onset = 0;
  for (let i = Math.max(0, v.index - 3); i <= Math.min(words.length - 1, v.index + 3); i++) {
    const n = words[i],
      d = t - n.at,
      span = n.end - n.at;
    if (d < -0.59 || t > n.end + 0.36) continue;
    if (n.first && (!i || n.at - words[i - 1].end > 0.16)) breath += bell(d, -0.166, 0.117);
    const push = bell(d, 0.059, 0.087);
    onset += push;
    accent += push * (n.first ? 0.829 : 0.28);
    jaw += (1 - jaw) * n.open * smooth(-0.029, 0.074, d) * (1 - smooth(n.end - 0.069, n.end + 0.063, t));
    const lift = smooth(0.341, 0.552, span) * smooth(0.013, Math.min(0.24, span * 0.58), d);
    const settle = 1 - smooth(n.end - Math.min(0.141, span * 0.26), n.end + 0.144, t);
    sustain += (1 - sustain) * lift * settle;
  }
  return { ...v, sustain, breath, accent, onset, jaw };
}

// Cubic Hermite interpolation shares the incoming and outgoing velocity
// at the hand targets. A held grip or an actual reversal still stops.
export function gesture(t, path) {
  const i = path.findLastIndex((p) => p[0] <= t);
  if (i < 0) return path[0].slice(1);
  if (i === path.length - 1) return path[i].slice(1);
  const a = path[i],
    b = path[i + 1],
    dt = b[0] - a[0],
    f = (t - a[0]) / dt;
  function velocity(j, k) {
    const p = path[j - 1],
      q = path[j],
      r = path[j + 1];
    if (!p || !r) return 0;
    const left = (q[k] - p[k]) / (q[0] - p[0]),
      right = (r[k] - q[k]) / (r[0] - q[0]);
    if (left * right <= 0) return 0;
    return (2 * left * right) / (left + right);
  }
  const out = [];
  for (let k = 1; k < a.length; k++) {
    const tangent = dt * f * (1 - f) * ((1 - f) * velocity(i, k) - f * velocity(i + 1, k));
    out.push(mix(a[k], b[k], f * f * (3 - 2 * f)) + tangent);
  }
  return out;
}

// Paths are in the singer's torso coordinates. The walk to the thrust,
// the short invitation and the longer audience response are separate takes.
const chest = [0.144, 1.422, 0.627],
  low = [0.763, 0.963, 0.31],
  aside = [1.398, 1.435, 0.32],
  reach = [0.528, 1.31, 1.25],
  high = [1.198, 2.237, 0.484],
  ear = [1.061, 2.224, 0.477],
  offer = [0.848, 1.244, 0.952],
  salute = [1.103, 2.524, 0.71];
const gestures = {
  mic: [
    [0, chest],
    [0.922, chest],
    [1.328, [0.689, 1.276, 0.77]],
    [1.568, [0.611, 1.333, 0.704]],
    [1.706, [0.526, 1.367, 0.644]],
    [1.811, [0.449, 1.38, 0.638]],
  ],
  daisy: [
    [1.81, [0.449, 1.38, 0.638]],
    [2.277, offer],
    [2.762, aside],
    [3.239, high],
    [3.67, high],
    [4.426, chest],
    [4.906, reach],
    [5.52, offer],
  ],
  wind: [
    [5.54, low],
    [6.46, chest],
    [6.935, offer],
    [7.595, aside],
    [8.356, salute],
    [9.197, high],
  ],
  duet: [
    [9.19, chest],
    [9.772, [-0.169, 1.46, 0.691]],
    [10.59, chest],
    [11.18, offer],
    [11.8, aside],
    [12.33, high],
  ],
  sail: [
    [12.33, high],
    [12.984, aside],
    [13.462, [1.412, 1.706, 0.399]],
    [14.75, aside],
    [15.28, chest],
    [15.754, offer],
  ],
  boss: [
    [15.948, ear],
    [16.805, offer],
    [17.314, [0.875, 1, 0.752]],
    [18.116, [1.27, 1.59, 0.524]],
    [18.582, high],
    [19.142, salute],
    [19.71, low],
  ],
  keys: [
    [19.65, chest],
    [20.77, aside],
    [21.465, offer],
    [21.96, [0.562, 1.516, 0.907]],
    [22.38, offer],
    [22.769, [1.11, 1.65, 0.817]],
    [23.419, low],
  ],
  air: [
    [23.3, low],
    [24.37, chest],
    [25.22, reach],
    [26.119, salute],
    [27.14, high],
  ],
  flag: [
    [27.11, high],
    [27.649, reach],
    [28.617, [0.813, 1.532, 1.097]],
    [29.396, aside],
    [30.612, low],
  ],
  roof: [
    [30.61, low],
    [31.875, chest],
    [32.677, chest],
    [33.589, offer],
    [34.605, low],
  ],
  cafe: [
    [34.96, low],
    [35.797, [0.292, 1.213, 0.62]],
    [36.421, chest],
    [37.076, [0.281, 1.47, 0.625]],
    [38.544, low],
  ],
  rent: [
    [38.47, low],
    [39.027, offer],
    [39.774, [0.536, 1.411, 0.773]],
    [40.422, low],
    [41.056, [0.904, 1.174, 0.671]],
    [41.765, low],
  ],
  last: [
    [41.74, low],
    [42.493, chest],
    [42.932, [0.692, 1.214, 0.628]],
    [43.369, [1.165, 1.376, 0.584]],
    [43.849, offer],
    [44.723, low],
  ],
  under: [
    [44.8, low],
    [46.425, chest],
    [47.719, chest],
    [48.009, offer],
    [49.103, [0.461, 1.354, 0.68]],
  ],
  rain: [
    [49.1, chest],
    [49.79, [0.812, 1.384, 0.689]],
    [50.381, [0.904, 1.849, 0.758]],
    [50.852, [0.494, 2.098, 0.814]],
    [51.244, [0.662, 2.136, 0.776]],
    [51.703, [0.884, 2.016, 0.752]],
    [52.321, chest],
  ],
  radio: [
    [52.41, ear],
    [53.394, ear],
    [54.082, chest],
    [54.777, offer],
    [55.766, aside],
  ],
  alone: [
    [55.81, aside],
    [56.363, offer],
    [57.203, chest],
    [58.888, [0.131, 1.421, 0.644]],
    [59.534, offer],
    [60.341, [0.683, 1.103, 0.841]],
    [61.591, low],
  ],
  ice: [
    [61.913, chest],
    [63.689, [0.113, 1.493, 0.599]],
    [64.316, chest],
    [65.211, [0.553, 1.303, 0.781]],
    [65.892, offer],
  ],
  calendar: [
    [65.819, offer],
    [66.94, [0.99, 1.299, 0.661]],
    [67.846, [1.163, 1.789, 0.467]],
    [68.883, [1.221, 1.856, 0.592]],
    [69.093, aside],
  ],
  bloom: [
    [69.05, chest],
    [69.783, [0.431, 1.331, 0.804]],
    [70.811, reach],
    [71.751, [0.561, 1.417, 1.155]],
    [72.415, offer],
    [72.817, aside],
    [73.815, high],
    [74.473, salute],
    [75.77, high],
  ],
  wheel: [
    [75.89, low],
    [76.412, offer],
    [76.859, high],
    [77.486, [1.304, 1.862, 0.368]],
    [78.066, ear],
    [79.074, ear],
    [79.656, offer],
  ],
  float: [
    [79.7, offer],
    [80.363, aside],
    [81, high],
    [81.625, aside],
    [82.498, salute],
    [83.26, high],
  ],
  tunnel: [
    [83.206, offer],
    [83.869, chest],
    [84.792, [-0.111, 1.478, 0.703]],
    [85.682, offer],
    [86.549, aside],
  ],
  surf: [
    [86.583, low],
    [87.369, [1.344, 1.547, 0.375]],
    [87.898, high],
    [88.68, aside],
    [89.347, low],
    [90.02, offer],
  ],
  pinball: [
    [90.008, low],
    [90.821, offer],
    [91.579, chest],
    [92.216, aside],
    [92.999, high],
    [93.79, reach],
  ],
  slots: [
    [93.698, offer],
    [94.66, aside],
    [95.652, [0.536, 1.43, 0.799]],
    [96.088, [1.244, 1.436, 0.493]],
    [96.743, high],
    [97.366, low],
  ],
  tower: [
    [97.414, low],
    [98.721, chest],
    [99.787, aside],
    [100.327, high],
    [101.084, salute],
  ],
  run: [
    [101.09, salute],
    [101.53, chest],
    [102.316, [-0.222, 1.392, 0.999]],
    [103.069, [-0.385, 1.338, 1.014]],
    [103.79, offer],
  ],
  moon: [
    [118.6, low],
    [119.412, chest],
    [120.305, [0.087, 1.443, 0.592]],
    [121.405, chest],
    [122.951, offer],
  ],
  aurora: [
    [122.946, offer],
    [124.026, aside],
    [125.373, high],
    [126.707, offer],
  ],
  candy: [
    [126.742, offer],
    [127.315, chest],
    [127.881, reach],
    [128.61, [0.88, 1.376, 0.821]],
    [129.303, [1.087, 2.104, 0.689]],
    [129.928, [1.138, 2.347, 0.656]],
  ],
  sugar: [
    [129.916, high],
    [130.604, [0.897, 1.768, 0.943]],
    [131.283, offer],
    [131.985, high],
    [132.391, salute],
  ],
  bowl: [
    [132.35, low],
    [132.855, chest],
    [133.624, reach],
    [134.172, aside],
    [135.031, high],
    [135.518, salute],
    [136.023, aside],
  ],
  wings: [
    [136.007, aside],
    [136.789, chest],
    [137.311, offer],
    [138.181, aside],
    [138.851, salute],
    [139.59, high],
  ],
  heart: [
    [139.5, low],
    [139.986, chest],
    [140.536, reach],
    [141.187, offer],
    [142.392, aside],
    [142.891, high],
  ],
  wave: [
    [142.879, high],
    [143.533, [1.12, 2.505, 0.661]],
    [144.391, [1.52, 1.541, 0.367]],
    [145.296, high],
    [145.897, aside],
    [146.528, offer],
  ],
  answer: [
    [146.492, offer],
    [146.848, [1.356, 1.366, 0.488]],
    [147.633, aside],
    [148.171, ear],
    [149.542, ear],
    [149.998, [0.739, 1.548, 0.826]],
  ],
  gold: [
    [149.964, offer],
    [151.012, aside],
    [151.589, [1.116, 1.852, 0.592]],
    [152.123, high],
    [152.834, salute],
    [153.591, offer],
  ],
  change: [
    [153.523, chest],
    [154.127, reach],
    [154.756, [0.926, 1.169, 0.71]],
    [155.364, salute],
    [156.247, high],
    [156.905, chest],
    [157.133, low],
  ],
  final: [
    [157.097, low],
    [157.408, [0.861, 0.932, 0.096]],
    [157.702, [1.319, 1.49, 0.197]],
    [158.012, salute],
    [158.484, high],
    [158.916, aside],
    [159.763, high],
    [160.408, aside],
    [160.72, low],
  ],
  bow: [
    [160.68, low],
    [161.101, [-0.166, 1.361, 0.885]],
    [162.056, offer],
    [162.642, aside],
    [163.113, high],
    [163.548, [1.207, 2.389, 0.509]],
    [164.184, offer],
    [164.616, chest],
    [165.568, chest],
    [166.051, offer],
  ],
};
export const handPaths = Object.keys(gestures);
const paths = Object.fromEntries(
  Object.entries(gestures).map(([id, rows]) => [id, rows.map(([r, p]) => [r, ...p])])
);
export function acting(o, k) {
  const { id, raw: r, soft, ph } = o;
  const v = phraseAt(o.vocalTime);
  const listen = k.give,
    still = (1 - listen) * (1 - k.bow);
  const ease = smooth(0.275, 0.751, listen);
  const late = smooth(160.61, 161.18, r);
  const face = 1 - ease;
  const entrance = id === 'mic' ? 0.139 + 0.861 * smooth(0.025, 0.775, r) : 1;
  // A leap has its own rhythm. Let the supporting leg deliver that
  // accent instead of superimposing a second downbeat on the shoulders.
  const grounded = id === 'final' ? 1 - 0.81 * bump(r, 157.196, 158.845, 0.24) : 1;
  const alive =
    grounded * entrance * (soft ? 0.46 : 1) * (1 - 0.84 * listen) * (1 - 0.94 * k.bow) * (1 - 0.45 * v.sustain);
  const attack = (v.accent + 0.36 * o.weight) * alive;
  const singing = v.open * face;
  const settled = id === 'alone' || id === 'moon' || id === 'ice' || id === 'rain';
  const hopeful =
    id === 'alone'
      ? smooth(58.962, 59.867, r)
      : soft
        ? id === 'bloom' || id === 'candy' || id === 'sugar'
          ? 1
          : 0.02
        : 1;
  const headTilt =
    -0.056 * sin(ph - 0.371) * alive +
    k.tilt +
    0.123 * listen +
    (id === 'last' ? 0.085 * bell(r, 43.34, 0.482) : 0);
  const chin =
    (id === 'alone' ? 0.126 * bell(r, 59.61, 0.209) : 0) +
    (id === 'ice' ? 0.132 * bell(r, 64.11, 0.69) : 0) +
    (id === 'rain' ? 0.117 * bell(r, 50.893, 0.544) : 0) +
    (id === 'candy' ? -0.121 * bell(r, 129.617, 0.408) : 0) +
    (id === 'mic' ? 0.09 * bell(r, 1.566, 0.17) : 0);
  const turn = k.turn + alive * 0.039 * sin(0.53 * ph) + (id === 'answer' ? 0.128 * bell(r, 148.839, 0.512) : 0);
  const belt = (v.sustain * (soft ? 0.262 : 0.648) + v.onset * 0.051) * still;
  const palm = gesture(r, paths[id]);
  const pulse = sin(ph - 0.336);
  palm[0] += 0.066 * pulse * alive;
  palm[1] += (0.038 * cos(2 * ph - 0.763) + 0.057 * attack) * alive;
  const wink =
    id === 'candy' ? bump(r, 129.209, 129.628, 0.076) : id === 'daisy' ? bump(r, 3.182, 3.527, 0.059) : 0;
  const shut = Math.max(
    k.shut,
    smooth(0.23, 0.45, k.bow),
    id === 'answer'
      ? bump(r, 148.659, 149.32, 0.112)
      : id === 'wheel'
        ? bump(r, 78.143, 78.763, 0.116)
        : id === 'alone'
          ? bump(r, 59.974, 60.515, 0.103)
          : id === 'final'
            ? bump(r, 157.772, 158.451, 0.112)
            : id === 'bloom'
              ? bump(r, 74.12, 75.19, 0.137)
              : id === 'mic'
                ? bump(r, 1.337, 1.564, 0.077)
                : id === 'heart'
                  ? bump(r, 139.77, 140.285, 0.12)
                  : 0
  );
  const smile = (!settled && hopeful > 0.5) || (id === 'alone' && hopeful > 0.48) || listen > 0.1;
  const look = id === 'answer' ? -0.42 * listen : id === 'rain' ? 0.35 : id === 'mic' ? -bell(r, 1.53, 0.168) : 0;
  const expression = {
    sing: singing,
    jaw: v.jaw * face,
    wide: v.width,
    smile,
    shut,
    wink,
    look,
    turn,
    breath: v.breath * still,
    lift: 0.029 * v.accent + 0.029 * listen + 0.025 * v.breath + 0.022 * belt,
    tender: settled ? 1 - hopeful * 0.93 : 0,
  };
  const point =
    id === 'candy'
      ? bump(r, 128.803, 130.122, 0.272)
      : id === 'boss'
        ? bump(r, 17.92, 19.76, 0.293)
        : id === 'flag'
          ? bump(r, 27.323, 28.923, 0.39)
          : 0;
  const open = Math.max(ease, smooth(0.56, 1.113, palm[2]), smooth(0.88, 1.267, palm[0]));
  return { v, palm, expression, attack, alive, belt, turn, headTilt, chin, late, open, point };
}

// The heel is anchored through the load and recovery. The jump apex
// lands on the sustained vowel. Both feet then take the next accent.
export function flight(r) {
  const start = 157.57,
    end = 158.459,
    height = 0.977;
  const u = (r - start) / (end - start);
  const jump = u <= 0 || u >= 1 ? 0 : height * 4 * u * (1 - u);
  // Bend the knees while the soles are on the ground. The last push
  // and the first compression match the vertical speed of the arc.
  const speed = (4 * height) / (end - start);
  const landing = r >= end;
  const gap = landing ? r - end : start - r;
  const depth = landing ? 0.236 : 0.242;
  const push = (2 * depth) / speed;
  const load =
    gap < 0
      ? 0
      : gap < push
        ? depth * (1 - (1 - gap / push) ** 2)
        : depth * (1 - smooth(push, push + (landing ? 0.253 : 0.228), gap));
  return { jump, load };
}
export function walk(r) {
  // Eight alternating plants. Each foot holds a fixed z on the runway
  // until its next swing. The last half step brings the heels together.
  const pace = (r - 139.481) / unit;
  const z = (i) => 0.65 + 4.85 * smooth(0, 7, i);
  const feet = [0, 1].map((j) => {
    const i = Math.max(0, Math.min(4, Math.floor((pace - j) / 2)));
    const u = pace - (2 * i + j);
    const start = 2 * i + j - 1;
    const f = smooth(0.018, 0.981, u);
    const lift = u < 0 || u > 1 ? 0 : sin(PI * u);
    return { z: mix(z(start), z(start + 2), f), y: 0.19 * lift, toe: 0.211 * lift * cos(PI * u) };
  });
  const center = 0.5 * (feet[0].z + feet[1].z);
  const weight = sin(PI * (pace - 0.202)) * bump(pace, 0, 8, 0.514);
  return { feet, center, weight };
}
export function blinkAt(t) {
  const q = mod(t + 0.872, 3.677);
  return 1 - smooth(0.029, 0.09, abs(q - 0.09));
}
