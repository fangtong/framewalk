import { clip, mix, smooth, sin, PI } from '../world.js';
import { pulses } from './accents.js';

export const unit = 60 / 136;
const onsets = pulses.map(([delta, value], i) => ({
  at: 0.07 + (i * unit) / 2 + delta / 1000,
  value,
  i,
  force: clip(((value || 39) - 34) / 72),
}));
const eighth = (t) => Math.round(((t - 0.07) * 2) / unit);
export function nearest(t) {
  return onsets[clip(eighth(t), 0, onsets.length - 1)];
}
export function bracket(events, time) {
  let low = 0,
    high = events.length;
  while (low < high) {
    const i = (low + high) >>> 1;
    if (events[i].at <= time) low = i + 1;
    else high = i;
  }
  const a = events[Math.max(0, low - 1)],
    b = events[Math.min(low, events.length - 1)];
  const f = a === b ? 0 : clip((time - a.at) / (b.at - a.at));
  return { a, b, f };
}
// The actual contacts still occur on the sample. A lamp takes time to
// reach full output. Add nearby pulses so the tail survives the next hit.
export function beatLight(t, body = false) {
  const { a } = bracket(onsets, t);
  let light = 0;
  for (let i = Math.max(0, a.i - 1); i <= Math.min(onsets.length - 1, a.i + 1); i++) {
    const event = onsets[i];
    const age = t - event.at;
    const envelope = body
      ? smooth(-0.058, 0.073, age) * (1 - smooth(0.055, 0.261, age))
      : smooth(-0.026, 0.036, age) * (1 - smooth(0.019, 0.211, age)) ** 2;
    light += envelope * (0.41 + 0.59 * event.force) * (i % 2 ? 0.52 : 1);
  }
  return light;
}

const last = [160.658, 160.882, 161.105, 162.642, 163.089, 163.532, 163.751, 164.186, 164.633];
const fills = [
  [14.78, 15.73],
  [28.93, 30.56],
  [45.02, 46.52],
  [102.48, 103.76],
  [131.26, 132.52],
  [145.39, 146.81],
  [150.95, 152.1],
  [159.26, 160.66],
];
const band = onsets.filter(({ at }) => at > 1.74 && at < 160.64);
function sticks() {
  const list = [[], []];
  let hand = 0;
  for (const event of band.concat(last.map(nearest))) {
    const { i, at, value, force } = event;
    const fill = fills.findIndex(([a, b]) => at >= a && at <= b);
    if (at < 160.64 && fill < 0 && ((i % 2 && value < 76) || (!value && i % 4))) continue;
    const crash =
      (force > 0.82 && i % 4 === 0 && fill < 0) ||
      [9.338, 30.514, 45.95, 48.596, 103.743, 131.984, 151.838, 160.658, 164.633].some(
        (k) => Math.abs(at - k) < 0.04
      );
    const outside = !crash && fill >= 0 && i % 3 === 1;
    list[hand].push({ ...event, kind: crash ? 'cymbal' : outside ? 'floor' : 'rack' });
    hand = 1 - hand;
  }
  return list;
}
export const hits = sticks();
const keys = [[], []];
// The left paw can hold a chord while the right paw changes octave.
// Positions are acting cues, not a transcription of the recording.
for (const event of band.concat(last.map(nearest))) {
  const { at, i, value } = event;
  if (i % 2 && value < 71 && at < 160.64) continue;
  const hand = i % 4 === 0 || (i % 2 === 1 && value > 84) ? 0 : 1;
  const previous = keys[hand].at(-1);
  if (previous && at - previous.at < 0.27) continue;
  const position = [1, 3, 2, 4, 5, 2, 0, 3, 1, 5, 4, 2][keys[hand].length % 12];
  keys[hand].push({ ...event, slot: hand ? 12 + position : 8 - position });
}
export const presses = keys;
export function keyPose(t, j) {
  const { a, b } = bracket(keys[j], t);
  const moving = a !== b,
    length = moving ? Math.min(0.39, b.at - a.at) : 0.39;
  const age = t - a.at,
    wait = b.at - t;
  const hold = moving ? Math.min(a.at + 1.19, b.at - length * 0.864) : a.at + 0.39;
  const down = smooth(a.at - 0.058, a.at, t) * (1 - smooth(hold, hold + 0.079, t));
  const coming = moving ? smooth(0.058, 0, wait) : 0;
  const slide = moving ? smooth(hold + 0.029, b.at - 0.031, t) : 0;
  const lift = smooth(hold, hold + 0.151, t) * (moving ? smooth(0.002, 0.16, wait) : 1);
  return {
    age,
    slot: mix(a.slot, b.slot, slide),
    key: coming > down ? b.slot : a.slot,
    press: Math.max(down, coming),
    lift: 0.167 * lift,
    force: a.force,
  };
}

const tremolo = [
  110.7, 110.903, 111.143, 111.348, 111.587, 111.797, 112.017, 112.241, 112.462, 112.685, 112.905, 113.125, 113.346,
  113.564, 113.783, 114.004, 114.226, 114.445,
];
const notes = band
  .filter(({ at, i, value }) => {
    if (at > 103.75 && at < 118.68) return at < 104.7 || (at > 110.48 && at < 114.58) || value > 74 || i % 4 === 0;
    if (i % 2 && value < 58) return false;
    return value > 0 || i % 4 === 0;
  })
  .concat(
    last.map(nearest),
    tremolo.map((at) => ({ at, force: 0.54, value: 0 }))
  )
  .sort((a, b) => a.at - b.at);
for (const [j, e] of notes.entries()) {
  e.index = j;
  e.direction = j % 2 ? -1 : 1;
  e.before = Math.min(0.14, (e.at - (notes[j - 1]?.at || 0)) * 0.5);
  e.after = Math.min(0.14, ((notes[j + 1]?.at || 170) - e.at) * 0.5);
}
// An attack is the middle of a stroke. Give the wrist its own lead-in
// and follow-through instead of landing the extremum on the sound.
export const strokes = notes;
export function picking(t) {
  const { a, b, f } = bracket(notes, t);
  const tip = f < 0.5 ? a : b,
    age = t - tip.at;
  const progress = clip(age / (age < 0 ? tip.before : tip.after), -1, 1);
  const travel = progress === 0 ? 0 : sin(PI * 0.5 * progress);
  const rapid = smooth(110.38, 110.7, t) * (1 - smooth(114.42, 114.74, t));
  const spread = mix(0.119 + 0.047 * mix(a.force, b.force, smooth(0, 1, f)), 0.071, rapid);
  const stroke = tip.direction * travel * spread;
  // Keep the hand precise while the heavier torso follows the continuous
  // energy of several strokes. Switching to the nearest note caused snaps.
  let energy = 0,
    follow = 0;
  for (let i = Math.max(0, a.index - 3); i <= Math.min(notes.length - 1, a.index + 3); i++) {
    const n = notes[i],
      d = t - n.at;
    energy += (1 - energy) * (1 - smooth(0, 0.259, Math.abs(d - 0.034))) * (0.48 + 0.52 * n.force);
    follow += (1 - follow) * (1 - smooth(0, 0.247, Math.abs(d - 0.085))) * (0.56 + 0.44 * n.force);
  }
  return { stroke, energy, follow, age, direction: tip.direction, at: tip.at };
}
