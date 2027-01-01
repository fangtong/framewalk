import assert from 'node:assert/strict';
import { springAudio, springVocals } from '../spring-audio.mjs';
import { sunMix, liveMix } from '../soundtracks.mjs';
import { films } from '../../src/film.js';
import { liveNotes } from '../live/notes.mjs';
import { spring, short, full } from './notes.mjs';

// The campus film already stores its camera and blocking notes at the cut.
// The public storyboard uses those same cues, including the four-second letter.
const { sun } = films;
const schoolNotes = sun.markers.map(([, name], i) => [
  name,
  sun.shots
    .filter((s) => s.chapter === i)
    .map((s) => {
      const line = sun.lyrics.find((l) => l.at <= s.hit && s.hit < l.end);
      const accent = line
        ? '落在「' +
          line.parts[
            Math.max(
              0,
              line.strikes.findLastIndex((t) => t <= s.hit + 1 / 120)
            )
          ] +
          '」'
        : !s.chapter
          ? '按下发送'
          : s.view
            ? '最后一个和弦'
            : '尾奏抬眼';
      return [s.place, Math.round(60 * s.hit) - s.frame, s.lens, accent, s.action];
    }),
]);
export const editions = {
  spring: {
    title: '稳稳地接住你',
    edition: springVocals ? '原声版' : '器乐版',
    stem: '稳稳地接住你',
    notes: spring,
    cover: 17,
  },
  zt: { title: '荒诞乐园', edition: '短版', stem: '荒诞乐园-短版', notes: short, cover: 10 },
  full: { title: '荒诞乐园', edition: '完整版', stem: '荒诞乐园-完整版', notes: full, cover: 48 },
  sun: { title: sun.title, edition: '再听一遍', stem: sun.title, notes: schoolNotes, cover: 1 },
  live: { title: films.live.title, edition: '跨年演唱会', stem: films.live.title, notes: liveNotes, cover: 5 },
};

// Only this adapter knows about the original films and their two different lyric formats.
export function edit(id) {
  const { title, edition, stem, notes } = editions[id];
  const movie = films[id];
  const fps = 60;
  const chapters = [],
    shots = [];
  for (const [name, rows] of notes) {
    chapters.push({ name, first: shots.length });
    for (const [scene, offset, lens, accent, action] of rows) {
      const i = shots.length;
      assert.equal(scene, movie.ids[i], stem + ' 第 ' + (i + 1) + ' 镜的布景已改变，请复核分镜');
      const [start, name] = movie.chapters[i];
      // Film.render(i / fps) uses the last cut <= t. A fractional cut starts on the NEXT frame.
      const frame = Math.max(0, Math.ceil(start * fps - 1e-7));
      shots.push({ scene, frame, name, hitFrame: frame + offset, lens, accent, action });
    }
  }
  assert.equal(shots.length, movie.chapters.length, stem + ' 镜头数量不符');
  const lyrics = id === 'spring' && !springVocals ? [] : movie.lyrics;
  const lines = (lyrics ?? []).map(({ at, end, text, parts, strikes, times }) => ({
    start: at,
    end,
    parts: strikes ? Array.from(text) : parts,
    // The full edit has one extra time at the end of a phrase.
    times: strikes ?? times.slice(0, parts.length),
  }));
  // Include every phrase that begins in this shot in search, even during a long spoken passage.
  if (id === 'spring' && springVocals) {
    for (const [i, shot] of shots.entries()) {
      const end = shots[i + 1] ? shots[i + 1].frame / fps : movie.duration;
      const phrases = lines.filter((l) => l.start >= shot.frame / fps && l.start < end);
      if (phrases.length) shot.lyric = phrases.map((l) => l.parts.join('')).join('　');
    }
  }
  return {
    stem,
    get audio() {
      if (id === 'live') return liveMix();
      if (id === 'sun') return sunMix();
      return id === 'spring' ? springAudio : 'assets/' + movie.sound;
    },
    video: movie.title.replace(' · ', '-') + '-轻量版.mp4',
    board: { title, edition, fps, duration: movie.duration, shots, chapters, lines },
  };
}
