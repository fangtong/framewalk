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

const cuts = [
  [0, intro],
  [2.8, spring],
  [5.05, seed],
  [6.55, market],
  [9.7, gates],
  [11.62, freefall],
  [13.66, downhill],
  [16.27, calendar],
  [19.18, shelter],
  [20.78, gantry],
  [22.72, skySteps],
  [25.72, canal],
  [29.14, neon],
  [32.78, crossing],
  [35.8, musicPark],
  [38.77, stadium],
  [42.33, coaster],
  [43.53, giant],
  [47.98, classroom],
  [51.41, core],
  [53.35, dream],
  [55.28, late],
  [56.81, kites],
  [59.54, present],
  [62.4, studio],
  [68.46, compile],
  [71.9, choir],
  [74.58, buildUp],
  [76.82, encore],
  [83.22, archipelago],
  [85.64, finale],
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
export const chapters = cuts.map(([t], i) => [t, names[i]]);
export const films = {
  spring: { ids: cuts.map((_, i) => i), title: '稳稳地接住你', duration, chapters, sets: cuts.map((x) => x[1]) },
  midnight: {
    ids: midnight.map((row) => row[3]),
    title: '荒诞乐园',
    duration: midnight.at(-1)[0] + 4,
    chapters: midnight.map(([t, name]) => [t, name]),
    sets: midnight.map((x) => x[2]),
  },
};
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
export const movieFor = (id) => (id >= 100 ? films.midnight : films.spring);
export function buildSet(engine, index, prepare, cue) {
  const w = new World(engine, index * 11 + 9);
  w.cue = cue;
  const movie = movieFor(index);
  if (prepare) {
    w.exploring = true;
    w.cast = [];
  }
  const shot = movie.ids.indexOf(index);
  if (shot < 0) throw new Error('No such set ' + index);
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
    this.marquee = movie.pickup ? new Marquee(this.engine,movie) : null;
    this.captions = movie.lyrics && !this.marquee ? new Captions() : null;
    this.index = -1;
    this.cache = new Map();
  }
  scene(i) {
    if (this.cache.has(i)) return this.cache.get(i);
    const w = buildSet(this.engine, this.movie.ids[i], null, this.movie.segments?.[i]?.cue);
    this.cache.set(i, w);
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
  render(time) {
    const { chapters: cuts, duration } = this.movie;
    const i = cuts.findLastIndex(([s]) => s <= time);
    if (this.index !== i) {
      this.index = i;
      this.world = this.scene(i);
      for (const [j, w] of this.cache)
        if (j !== i && j !== i + 1) {
          w.free();
          this.cache.delete(j);
        }
    }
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
      w.showWords = this.showLyrics;
      w.frame(local, shot.length, shot.base + local);
      compose(w, shot, p);
    } else this.world.frame(time - start, end - start, time);
    const type = this.showLyrics && this.marquee;
    if(type)type.prepare(time,this.captionOffset);
    this.engine.draw(this.world, time, type);
    if (this.captions && this.showLyrics && !this.externalCaptions && line)
      this.captions.draw(this.engine, line, time, this.captionOffset);
  }
}
