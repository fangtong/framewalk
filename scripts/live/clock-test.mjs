// Deterministic checks for two failure modes that a 60 fps tag cannot catch.
import assert from 'node:assert/strict';
import { films } from '../../src/film.js';
import { concertClock } from '../../src/live/clock.js';
import { shutter } from '../../src/live/shutter.js';

const sync = concertClock();
const warmup = [0.015565, 0.015565, 0.015565, 0.015565, 0.027222, 0.045876, 0.064313];
const picture = warmup.map((t, i) => sync(t, i ? 1 / 60 : 0.0462));
assert.deepEqual(picture.slice(0, 4), warmup.slice(0, 4));
assert(picture.every((t, i) => i === 0 || t >= picture[i - 1]));
assert.equal(sync(0, 1 / 60), 0);
assert.equal(sync(35.78, 1 / 60), 35.78);
sync.reset();
assert.equal(sync(35.75, 1 / 60), 35.75);
assert.equal(sync(46.47, 0.24), 46.47);
assert.equal(sync(undefined, 0), undefined);
assert.equal(sync(21.01, 1 / 60), 21.01);

for (const hz of [24, 30, 50, 59.94, 60, 90, 120, 144]) {
  sync.reset();
  let previous = 0;
  // A 512-sample hardware buffer and an independent display refresh.
  for (let i = 0; i < 24 * hz; i++) {
    const audio = (Math.floor(((i / hz) * 44100) / 512) * 512) / 44100;
    const t = sync(audio, 1 / hz);
    assert(t >= previous);
    if (i > 5) assert(Math.abs((t - previous) * hz - 1) < 0.08);
    assert(Math.abs(t - audio) < 0.0241);
    previous = t;
  }
  const at = previous;
  for (let i = 0; i < hz; ++i) {
    const now = sync(at, 1 / hz);
    assert(now >= previous && now - at <= 0.0241);
    previous = now;
  }
}

// Validate the actual offline sampler with a recording renderer. A frame on
// a cut must be a single image. No other sample may cross either shot edge.
for (const movie of [films.live, films.encore]) {
  const times = [];
  const film = {
    movie,
    engine: {
      width: 96,
      height: 54,
      quad: {},
      r: {
        setRenderTarget(t) {
          assert.equal(t, null);
        },
        render() {
          assert.equal(times.length, 5);
        },
      },
    },
    render(t) {
      times.push(t);
    },
  };
  const expose = shutter(film);
  const frames = Math.round(movie.duration * 60);
  let cuts = 0;
  for (let i = 0; i < frames; i++) {
    const t = i / 60;
    const j = movie.chapters.findLastIndex(([start]) => start <= t);
    const start = movie.chapters[j][0],
      end = movie.chapters[j + 1]?.[0] ?? movie.duration;
    times.length = 0;
    expose(t, 60);
    assert.equal(times.at(-1), t);
    assert(times.every((p) => p >= start && p < end));
    if (Math.abs(start - t) < 1e-8) {
      assert.equal(times.length, 1);
      cuts++;
    } else {
      assert.equal(new Set(times).size, 5);
      assert(Math.abs(times.reduce((a, b) => a + b, 0) / 5 - t) < 1e-8);
    }
  }
  assert.equal(cuts, movie.chapters.length);
  console.log(movie.world, frames, 'frames', cuts, 'isolated shot starts');
}
console.log('Warm-up, stalled audio, clock resets and eight refresh rates OK');
