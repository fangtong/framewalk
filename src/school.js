// Physical sets live here. A recording can revisit a place with a different
// lens or cut point without registering another destination on the map.
import { T, clip } from './world.js';
import { prepare } from './sky/motion.js';
import { configureLighting } from './sky/lighting.js';
import { duration, lines, pulseAt, snap } from './sky/score.js';
import { schoolLyrics } from './lesson-lyrics.js';
import { letter } from './letter.js';
import { openDelay, presses } from './keyboard.js';
import { leadIn } from './school-score.js';
import * as lesson from './school-score.js';
import { buildLesson } from './lesson.js';

function stage(scene) {
  return (w) => {
    configureLighting(w);
    w.glowAt = new T.Vector3();
    const o = (w.director = prepare(w, scene));
    const perform = buildLesson(o);
    w.tick((elapsed, _, clock) => {
      const t = clip(scene.start + elapsed, scene.start, scene.end - 0.0001);
      o.set(t, lesson.shotAt(t));
      o.live = w.exploring && !w.performing ? clock : t;
      perform(t, clock);
    });
  };
}
const letterScene = {
  id: 'letter',
  set: 'letter',
  name: '写给小时候',
  start: -leadIn,
  end: 0,
  first: -1,
  chapter: -1,
  count: 1,
  entry: -leadIn + 1.86,
};
const desk = { id: 233, scene: letterScene, build: letter, seed: 964, cut: 'sun' };
// The playable gate shares the timing of the walk to school. The remaining
// sets follow their first appearance in the film and keep stable map IDs.
const gate = {
  ...lesson.scenes.find((scene) => scene.id === 'bell'),
  place: 203,
  id: 'school',
  name: '明天小学',
  set: 'road',
  mate: undefined,
};
function location(scene) {
  return {
    id: scene.place,
    scene,
    mate: scene.mate,
    cut: 'sun',
    seed: scene.place < 233 ? 372 : 923,
    build: stage(scene),
  };
}
const locations = [location(gate), desk, ...lesson.scenes.map(location)];
export const school = {
  world: 'school',
  title: '太阳当空照',
  home: 203,
  film: 'sun',
  track: 'sunTrack',
  ids: locations.map((p) => p.id),
  sets: locations.map((p) => p.build),
  locations,
};
function verses(offset) {
  return lines.map((line) => {
    const strikes = line.times.map((t) => t + offset);
    return {
      ...line,
      at: line.start + offset,
      start: line.start + offset,
      end: line.end + offset,
      parts: Array.from(line.text),
      strikes,
      times: [...strikes, line.end + offset],
    };
  });
}
const inFilm = (t) => (t === duration ? duration + leadIn : snap(t + leadIn));
const timeline = [
  { start: 0, label: '写给小时候', stop: desk },
  ...lesson.shots.map((s) => ({
    start: inFilm(s.start),
    label: lesson.scenes[s.scene].name,
    stop: locations.find((p) => p.id === s.place),
  })),
];
export const sun = {
  world: 'sun',
  home: school.home,
  title: school.title,
  track: 'sunTrack',
  duration: duration + leadIn,
  marquee: schoolLyrics,
  pickup: leadIn,
  beatAt: (time) => pulseAt(time - leadIn),
  lyrics: verses(leadIn),
  chapters: timeline.map(({ start, label }) => [start, label]),
  ids: timeline.map(({ stop }) => stop.id),
  markers: [[0, letterScene.name], ...lesson.chapters.map((c) => [inFilm(c.start), c.name])],
  segments: timeline.map(({ start, stop: { scene } }, i) => {
    const base = inFilm(scene.start);
    return {
      base: scene.start,
      from: start - base,
      to: (timeline[i + 1]?.start ?? duration + leadIn) - base,
      length: scene.end - scene.start,
      nativeLens: true,
      cue: 'lesson',
    };
  }),
  shots: [
    {
      id: 'letter',
      number: 1,
      start: 0,
      end: leadIn,
      hit: snap(openDelay + presses.at(-1)),
      frame: 0,
      frames: 240,
      chapter: 0,
      scene: 0,
      place: 233,
      lens: '推入屏幕',
      action: '给小时候写一封信。',
    },
    ...lesson.shots.map((s) => ({
      ...s,
      start: inFilm(s.start),
      end: inFilm(s.end),
      hit: inFilm(s.hit),
      number: s.number + 1,
      chapter: s.chapter + 1,
      scene: s.scene + 1,
      frame: s.frame + Math.round(leadIn * 60),
    })),
  ],
  places: [letterScene, ...lesson.scenes].map((p, i) => ({
    ...p,
    num: i,
    first: p.first + 1,
    chapter: p.chapter + 1,
    start: inFilm(p.start),
    end: inFilm(p.end),
    entry: inFilm(p.entry),
  })),
  destinations: [desk.id, ...lesson.scenes.map((p) => p.place)],
};
