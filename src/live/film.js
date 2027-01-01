import { T, PI, clip, mod } from '../world.js';
import { configureLighting } from '../sky/lighting.js';
import { duration, home, intro, markers, places, shots, shotAt, title } from './story.js';
import { beatAt, lyrics, liveLyrics } from './score.js';
import { band } from './band.js';
import { originalTime } from './encore.js';
import { beatLight } from './pulse.js';
import { pigmentWaves } from './ink.js';
import { control } from './control.js';
import { ice, moonStage } from './dreams.js';
import { parade } from './parade.js';
import { solo } from './solo.js';
import { stadium } from './arena.js';
import { city } from './city.js';
import { festival } from './islands.js';
import { shoot } from './camera.js';
export function stage(w, scene) {
  const queue = [];
  const { id, chapter } = scene;
  const soft = [2, 3, 6].includes(chapter);
  const o = { id, scene, w, soft, deck: w.node(), on: (fn) => queue.push(fn) };
  w.riser = o.deck;
  w.dream = 1;
  w.sun.set(-0.464, 1, 0.426).normalize();
  w.haze = [26, 94];
  w.span = 26;
  w.shadow = 0.461;
  w.glowAt = new T.Vector3(0, 2.664, 3.92);
  w.glowTint = soft ? 0xffb981 : 0xffdd89;
  w.glowPower = soft ? 1.46 : 1.16;
  w.footlights = new T.Vector3(0, 1.5, 0.62);
  w.iris = soft ? 0.991 : 0.487;
  w.muted = 0;
  w.fx.bloom = soft ? 0.353 : 0.396;
  w.fx.vignette = 0.498;
  w.fx.ao = 1.084;
  configureLighting(w);
  w.tick((elapsed, f, clock) => {
    const t = clip(scene.start + elapsed, scene.start, scene.end - 0.000001);
    const shot = shotAt(t + 1e-9);
    o.t = t;
    o.raw = t - intro;
    o.p = clip(f);
    o.shot = shot;
    o.f = clip((t - shot.start) / (shot.end - shot.start));
    const visiting = w.exploring && !w.performing;
    // A repeated chorus may borrow another scene. Hands, mouth and the
    // light impulse still take their cues from the current audio sample.
    o.live = w.concertTime ?? (visiting ? clock : w.cue === 'encore' ? originalTime(w.songTime) : t);
    o.vocalTime =
      visiting && w.concertTime == null ? scene.start + mod(clock - scene.start, scene.end - scene.start) : o.live;
    o.beat = beatAt(o.live);
    o.ph = PI * o.beat;
    o.kick = beatLight(o.live - intro);
    o.weight = beatLight(o.live - intro, true);
    o.music = o.live - intro;
  });
  [control, festival, city, ice, parade, solo, moonStage, stadium, stadium][chapter](o);
  if (chapter) band(o);
  pigmentWaves(o);
  w.tick(() => {
    for (const fn of queue) fn();
    if (w.exploring) w.concertLift = o.deck.position.y;
    shoot(o);
  });
}
const track = 'liveTrack';
export const concert = {
  world: 'concert',
  title,
  home,
  film: 'live',
  track,
  places,
  ids: places.map((p) => p.place),
  sets: places.map((p) => (w) => stage(w, p)),
  locations: places.map((p) => ({ seed: 817 + p.num * 37 })),
};
export const live = {
  world: 'live',
  title,
  duration,
  home,
  track,
  markers,
  shots,
  places,
  destinations: concert.ids,
  ids: shots.map((s) => s.place),
  chapters: shots.map((s) => [s.start, s.name]),
  beatAt,
  pickup: intro,
  sceneOffset: 0,
  marquee: liveLyrics,
  lyrics,
  segments: shots.map((s) => {
    const p = places[s.scene];
    return {
      base: p.start,
      from: s.start - p.start,
      to: s.end - p.start,
      length: p.end - p.start,
      nativeLens: true,
      cue: 'live',
    };
  }),
};
