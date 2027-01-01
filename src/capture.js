import { shutter } from './live/shutter.js';
import { liveCover } from './live/cover.js';
import { schoolCover } from './school-cover.js';
import { Film, films } from './film.js';
import { makeProbe } from './sky/probe.js';

// Every render, thumbnail and geometry check opens the public app with
// ?capture=1&story=... . No per-film HTML, second renderer or private player.
export function capture(canvas, params) {
  const key = params.get('story');
  const entry = Object.hasOwn(films, key) ? films[key] : films.spring;
  const movie = entry.film ? films[entry.film] : entry;
  const { duration, chapters } = movie;
  const maxWidth = movie === films.full ? 1280 : 1920;
  const film = (window.film = new Film(
    canvas,
    Math.min(maxWidth, Number(params.get('w') || maxWidth)),
    Number(params.get('q') ?? 2),
    null,
    movie
  ));
  window.timeline = {
    duration,
    chapters,
    markers: movie.markers ?? chapters,
    shots: movie.shots,
    scenes: movie.places,
  };
  window.makeProbe = () => makeProbe(film.engine);
  if (movie === films.live) window.cover = (opts) => liveCover(film, opts);
  if (movie === films.live || movie === films.encore) {
    let shoot;
    window.expose = (time, fps) => (shoot ??= shutter(film))(time, fps);
  }
  if (movie === films.sun) window.cover = (opts) => schoolCover(film, opts);
  window.render = (t) => {
    film.render(Math.max(0, Math.min(duration, t)));
    const { world: w, index } = film;
    return {
      blocks: w.blocks,
      calls: film.engine.r.info.render.calls,
      name: w.director?.id ?? chapters[index][1],
      shot: movie.segments ? index + 1 : (w.director?.shot.number ?? index + 1),
    };
  };
}
