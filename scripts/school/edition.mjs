// Film time includes the four-second prelude. Read the cut from the shared renderer.
import { sun as movie } from '../../src/school.js';
import { fps } from '../../src/sky/score.js';

export { movie };
export const { title: stem, world: edition, duration, shots, pickup } = movie;
export const root = '.renders/' + edition + '/';
export const totalFrames = Math.round(duration * fps);
export const chapters = movie.markers.map(([start, name], i) => ({
  start,
  name,
  end: movie.markers[i + 1]?.[0] ?? duration,
}));
export const shotAt = (t) => shots.findLast((s) => s.start <= t) ?? shots[0];
