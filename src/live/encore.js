import { clip, mix } from '../world.js';
import { shots, places, intro, title, home, duration as fullLength } from './story.js';
import { beatAt, lyrics, liveLyrics } from './score.js';

export const length = 60;
export const pickup = 2.2;
export const cut = 241 / 60;
export const omitted = fullLength - intro + pickup - length;
// The montage changes perspective on repeated verses. After the pickup
// the song itself plays through without another cut, tempo change or loop.
export function originalTime(t) {
  if (t < pickup) return (t * intro) / pickup;
  return t + intro - pickup + (t >= cut ? omitted : 0);
}
const shortened = (t) =>
  Math.round(60 * (t < intro ? (t * pickup) / intro : t - intro + pickup - (t > 100 ? omitted : 0))) / 60;
const clock = (r) => Math.round((pickup + r - omitted) * 60) / 60;
const cutList = [];
function use(number, raw, shift = 0) {
  const shot = shots[number - 1];
  const start = raw === 'splice' ? cut : raw == null ? shortened(shot.start) : clock(raw);
  const picture = raw == null ? shot.start : originalTime(start) - (shift * 60) / 136;
  cutList.push({ shot, start, picture, shift });
}
// Downbeat numbers refer to the full concert. Offset in quarter notes
// to borrow a shot with the same gesture in another performance of a line.
for (const n of [1, 2, 3, 4, 5]) use(n);
use(53, 'splice', 53);
use(68);
use(65, 114.35, 15);
use(69, 115.217);
for (const n of [70, 71, 72, 73]) use(n);
use(41, 122.323, 128);
use(74, 123.819);
use(75);
use(43, 126.764, 128);
use(44, 128.213, 128);
use(77, 129.108);
use(78);
use(79);
use(80);
use(7, 134.2, 296);
use(82);
use(49, 137.67, 128);
use(10, 139.777, 296);
use(85);
use(12, 142.948, 296);
for (let n = 87; n <= 91; n++) use(n);
use(57, 152.034, 128);
for (let n = 93; n <= 100; n++) use(n);

const edit = [],
  segments = [];
for (const [i, { shot, start, picture, shift }] of cutList.entries()) {
  const end = cutList[i + 1]?.start ?? length;
  const p = places[shot.scene];
  const from = clip(picture, shot.start, shot.end - 0.01);
  const to = i < 3 ? shot.end : Math.min(shot.end, from + (end - start));
  if (end <= start || to <= from || to - from < (end - start) * 0.788)
    throw Error('Bad encore splice / ' + shot.number + ' / ' + [start, end, from, to]);
  segments.push({
    base: p.start,
    from: from - p.start,
    to: to - p.start,
    length: p.end - p.start,
    nativeLens: true,
    cue: 'encore',
    beatOffset: shift,
  });
  const frame = Math.round(start * 60);
  edit.push({
    ...shot,
    id: 'encore-' + (i + 1),
    source: shot.number,
    number: i + 1,
    start,
    end,
    frame,
    frames: Math.round(end * 60) - frame,
    hit: Math.round((start + (end - start) * clip((shot.hit - from) / (to - from), 0.2, 0.78)) * 60) / 60,
  });
}
const remap = (row) => {
  const sub = intro - pickup + (row.at > 100 ? omitted : 0);
  return {
    ...row,
    at: row.at - sub,
    end: row.end - sub,
    strikes: row.strikes.map((t) => t - sub),
    times: row.times.map((t) => t - sub),
  };
};
function stageCue(t) {
  const i = Math.max(
    0,
    edit.findLastIndex((q) => q.start <= t)
  );
  const { base, from, to, beatOffset } = segments[i],
    shot = edit[i];
  return { time: base + mix(from, to, clip((t - shot.start) / (shot.end - shot.start))), beatOffset };
}
export function setTime(t) {
  return stageCue(t).time;
}
const booked = new Set(edit.map((s) => s.place));
const sets = places.filter((p) => booked.has(p.place));
const label = (n, name) => [edit.find((s) => s.source === n).start, name];
export const encore = {
  world: 'encore',
  title,
  home,
  track: 'encoreTrack',
  subtitle: '一分钟精华',
  pickup,
  sceneOffset: 0,
  duration: length,
  places: sets,
  ids: edit.map((s) => s.place),
  destinations: sets.map((p) => p.place),
  shots: edit,
  segments,
  chapters: edit.map((s) => [s.start, s.name]),
  markers: [
    label(1, '一颗星'),
    label(4, '抢唱'),
    label(53, '黑猫接棒'),
    label(72, '月牙与冰湖'),
    label(80, '全场开灯'),
    label(88, '轮到你唱'),
    label(93, '一起跨年'),
    label(97, '谢幕'),
  ],
  beatAt: (t) => beatAt(originalTime(t)),
  lyrics: lyrics.filter((row) => row.at < originalTime(cut - 0.001) || row.at >= originalTime(cut)).map(remap),
  marquee: liveLyrics,
  setTime,
  stageCue,
  originalTime,
  startFor: (id) => edit.find((s) => s.place === id)?.start ?? 0,
};
