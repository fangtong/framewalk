import { World, Engine, T, PI, mix, clip, mod } from './world.js';
import { Captions } from './captions.js';
import { Marquee } from './marquee.js';
import { musicCut } from './score.js';
import { spring, seed, market, gates, freefall } from './spring.js';
import { downhill, calendar, shelter, gantry, skySteps } from './seasons.js';
import { canal, neon, crossing } from './harbor.js';
import { musicPark, stadium, coaster, giant } from './park.js';
import { classroom, core, dream, late } from './workshop.js';
import { kites, present, studio } from './flight.js';
import { intro, compile, finale } from './editor.js';
import { choir, buildUp, encore, archipelago } from './festival.js';
import { midnight } from './midnight.js';
import { concert, live } from './live/film.js';
import { encore as highlights } from './live/encore.js';
import { verticalLens, verticalWords } from './live/portrait.js';
import { school, sun } from './school.js';

import { springFrames, springLyrics } from './spring-score.js';

const springSets = [
  intro,
  spring,
  seed,
  market,
  gates,
  freefall,
  downhill,
  calendar,
  shelter,
  gantry,
  skySteps,
  canal,
  neon,
  crossing,
  musicPark,
  stadium,
  coaster,
  giant,
  classroom,
  core,
  dream,
  late,
  kites,
  present,
  studio,
  compile,
  choir,
  buildUp,
  encore,
  archipelago,
  finale,
];
export const duration = 90.9;
const names = [
  '开始制作',
  '花岛',
  '写下春天',
  '热气球街市',
  '花墙',
  '落入云间',
  '雪山竞速',
  '四季转盘',
  '等雨停',
  '空中缆车',
  '云上石阶',
  '水城的心意',
  '霓虹追逐',
  '星河列车',
  '水上音乐会',
  '翻牌看台',
  '过山车',
  '稳稳接住',
  '教室',
  '地心',
  '星夜屋顶',
  '凌晨三点',
  '纸飞机',
  '拆礼物',
  '画室',
  '代码星河',
  '花园合唱',
  '搭建舞台',
  '烟花返场',
  '群岛全景',
  '完成了',
];
export const chapters = springFrames.map((frame, i) => [frame / 60, names[i]]);
export const films = {
  spring: {
    world: 'spring',
    home: 17,
    ids: springSets.map((_, i) => i),
    title: '稳稳地接住你',
    duration,
    chapters,
    sets: springSets,
    lyrics: typeof SPRING_INSTRUMENTAL !== 'undefined' && SPRING_INSTRUMENTAL ? null : springLyrics,
  },
  midnight: {
    world: 'midnight',
    home: 102,
    ids: midnight.map((row) => row[3]),
    title: '荒诞乐园',
    duration: midnight.at(-1)[0] + 4,
    chapters: midnight.map(([t, name]) => [t, name]),
    sets: midnight.map((x) => x[2]),
  },
  school,
  concert,
};
// Multiple music cuts can share destinations. Register the physical sets
// once, independently of soundtrack variants or the value of their IDs.
export const parks = Object.values(films);
const byPlace = new Map();
for (const movie of parks) {
  for (const id of movie.ids) {
    if (byPlace.has(id)) throw Error('Duplicate scene ' + id);
    byPlace.set(id, movie);
  }
}
Object.assign(films, { sun, live, encore: highlights });
films.zt = musicCut(films.midnight);
films.full = musicCut(films.midnight, true);
const north = new T.Vector3(0, 1, 0);
const aim = new T.Vector3(),
  rotation = new T.Quaternion();
function compose(w, s, progress) {
  const c = w.camera;
  if (s.angle) {
    c.getWorldDirection(aim);
    aim.multiplyScalar(w.fx.focus).add(c.position);
    rotation.setFromAxisAngle(north, ((s.angle * PI) / 180) * (1.167 - 0.334 * progress));
    c.position.sub(aim).applyQuaternion(rotation).add(aim);
    c.quaternion.premultiply(rotation);
  }
  // Keep the text clear of faces, and let the camera breathe with the kick.
  const pulse = 0.009 * Math.exp(-mod(w.beat, 1) * 8);
  c.fov /= s.zoom * (1 + pulse);
  c.updateProjectionMatrix();
  // Keep the lens steady when the words stop between vocal phrases.
  c.projectionMatrix.elements[9] -= s.lift ?? 0.057;
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  w.fx.flash = Math.min(0.31, w.fx.flash * 0.67);
  w.fx.streak *= 0.721;
}
export const movieFor = (id) => byPlace.get(id);
export function buildSet(engine, index, prepare, cue, portrait = false) {
  const movie = movieFor(index);
  if (!movie) throw new Error('No such set ' + index);
  const shot = movie.ids.indexOf(index);
  const w = new World(engine, movie.locations?.[shot].seed ?? movie.seed ?? index * 11 + 9);
  w.cue = cue;
  w.portrait = portrait;
  w.placeId = index;
  if (prepare) {
    w.exploring = true;
    w.cast = [];
  }
  // Keep each set's independent choreography stable when editing the sequence.
  if (movie === films.midnight) w.phase = (midnight[shot][4] ?? 0) - midnight[shot][0];
  movie.sets[shot](w);
  prepare?.(w, index);
  return w.finish();
}
export class Film {
  constructor(el, width = 1280, q = 1, engine, movie = films.spring) {
    this.engine = engine || new Engine(el, width, q);
    this.movie = movie;
    this.showLyrics = true;
    this.marquee = movie.pickup ? new Marquee(movie) : null;
    this.captions = movie.lyrics && !this.marquee ? new Captions() : null;
    this.index = -1;
    this.cache = new Map();
  }
  turnPortrait(vertical = true, width = this.engine.width) {
    if (this.movie !== films.encore) throw Error('Portrait lenses belong to the one-minute cut');
    const aspect = vertical ? 9 / 16 : 16 / 9;
    if (!!this.portrait !== vertical && this.cache.size) {
      this.clear();
      this.marquee = new Marquee(this.movie);
    }
    this.portrait = vertical;
    this.engine.resize(width, this.engine.quality, aspect);
    this.marquee.cam.aspect = aspect;
    this.marquee.cam.updateProjectionMatrix();
  }
  // Native camera cues can share the same physical set across a cut.
  // Other edits can rebuild a set with different lighting or choreography.
  cacheKey(i) {
    return this.movie.segments?.[i]?.nativeLens ? this.movie.ids[i] : i;
  }
  scene(i) {
    const key = this.cacheKey(i);
    if (this.cache.has(key)) return this.cache.get(key);
    const w = buildSet(this.engine, this.movie.ids[i], null, this.movie.segments?.[i]?.cue, this.portrait);
    this.cache.set(key, w);
    return w;
  }
  clear() {
    for (const w of this.cache.values()) w.free();
    this.cache.clear();
    this.captions?.free();
    this.marquee?.free();
    this.world = null;
    this.index = -1;
  }
  render(time, output = null) {
    // A range input can round a 60 Hz timestamp a few decimal places below a cut.
    if (this.movie === films.spring) {
      const frameTime = Math.round(time * 60) / 60;
      if (Math.abs(time - frameTime) < 1e-9) time = frameTime;
    }
    const { chapters: cuts, duration } = this.movie;
    const i = cuts.findLastIndex(([s]) => s <= time);
    if (this.index !== i) {
      this.index = i;
      this.world = this.scene(i);
      for (const [j, w] of this.cache)
        if (j !== this.cacheKey(i) && j !== this.cacheKey(i + 1)) {
          w.free();
          this.cache.delete(j);
        }
    }
    this.time = time;
    const start = cuts[i][0],
      end = cuts[i + 1]?.[0] || duration;
    const shot = this.movie.segments?.[i];
    const line = this.movie.lyrics?.findLast((l) => l.at <= time && l.end > time);
    if (shot) {
      const p = clip((time - start) / (end - start)),
        local = mix(shot.from, shot.to, p);
      const w = this.world;
      w.cue = shot.cue;
      w.beat = this.movie.beatAt(time);
      w.singing = this.showLyrics && this.movie.pickup ? line : null;
      w.songTime = time;
      w.beatOffset = shot.beatOffset ?? 0;
      w.frame(local, shot.length, shot.base + local);
      if (!shot.nativeLens) compose(w, shot, p);
      if (this.portrait) verticalLens(w, this.movie.shots[i].source, p);
    } else this.world.frame(time - start, end - start, time);
    const type = this.showLyrics && !(this.externalCaptions && this.movie.marquee) && this.marquee;
    if (type) type.prepare(time, this.captionOffset);
    if (this.portrait && type?.active) verticalWords(type.active, line);
    this.engine.draw(this.world, time, type, output);
    if (this.captions && this.showLyrics && !this.externalCaptions && line)
      this.captions.draw(this.engine, line, time, this.captionOffset);
  }
}
