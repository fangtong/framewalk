// Watch the player in real time. This includes live audio, background scene
// construction, cache turnover and the last partial frame of the recording.
import { openFilm } from '../browser.mjs';
import * as full from '../../src/live/story.js';
import { encore } from '../../src/live/encore.js';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const short = process.env.STORY === 'encore';
const wide = short && process.env.LANDSCAPE === '1';
const { duration, shots, title, markers } = short ? encore : full;
const dir = short ? '.renders/encore/qa' : '.renders/live';
const file = pathToFileURL(resolve(title + (short ? '-精华版' : '') + '.html')).href;
const { page, browser, errors } = await openFilm(
  1280,
  1,
  short ? 'test=1&t=0' : 'test=1',
  file,
  short ? 'encore' : 'live'
);
try {
  await mkdir(dir, { recursive: true });
  if (wide) {
    await page.waitForFunction(
      () =>
        window.playerFilm && !window.playerFilm.portrait && document.getElementById('encoreTrack').readyState >= 1
    );
  } else if (short) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(
      () => window.playerFilm?.portrait && document.getElementById('encoreTrack').readyState >= 1
    );
  }
  await page.evaluate(
    (track) => {
      const a = document.getElementById(track);
      const log = (window.samples = []);
      const record = (t) => {
        const f = window.playerFilm;
        if (f && !window.tour.active && !(a.paused && !f.time)) {
          log.push([t, a.currentTime, f.time, f.index, f.cache.size, f.engine.r.info.memory.geometries]);
          if (f.time >= f.movie.duration && a.paused) return;
        }
        requestAnimationFrame(record);
      };
      requestAnimationFrame(record);
    },
    short ? encore.track : 'liveTrack'
  );
  if (short) await page.keyboard.press('Space');
  else await page.click('#watch');
  await page.keyboard.press('l');
  assert.equal(await page.getAttribute('#loop', 'aria-pressed'), 'false');
  for (let n = 1; n <= markers.length; n++) {
    await page.waitForFunction(
      (i) =>
        window.playerFilm.time >= (window.playerFilm.movie.markers[i]?.[0] ?? window.playerFilm.movie.duration),
      n,
      { timeout: 55000, polling: 125 }
    );
    console.log(n, '幕完成');
  }
  const { series, remote, contextLost, paused, end } = await page.evaluate(() => ({
    series: window.samples,
    remote: performance.getEntriesByType('resource').filter((x) => x.name.startsWith('http')).length,
    contextLost: window.playerFilm.engine.r.getContext().isContextLost(),
    paused: document.getElementById(window.playerFilm.movie.track).paused,
    end: document.getElementById(window.playerFilm.movie.track).currentTime,
  }));
  const frames = series.slice(2),
    ids = new Set(series.map((row) => row[3]));
  const skew = frames.map((row) => Math.abs(row[1] - row[2])).sort((a, b) => a - b);
  const times = frames
    .slice(1)
    .map((row, i) => row[0] - frames[i][0])
    .sort((a, b) => a - b);
  // The browser can draw on every refresh while still presenting
  // uneven steps in song time. Record both clocks independently.
  const movieSteps = frames.slice(1).map((row, i) => (row[2] - frames[i][2]) * 1000);
  const tracking = movieSteps
    .slice(0, -1)
    .map((ms, i) => Math.abs(ms - (frames[i + 1][0] - frames[i][0])))
    .sort((a, b) => a - b);
  const stats = {
    remote,
    p99StepErrorMs: +tracking[Math.floor(tracking.length * 0.99)].toFixed(3),
    shortSteps: movieSteps.slice(0, -1).filter((dt) => dt < 10).length,
    longSteps: movieSteps.filter((dt) => dt > 25).length,
    contextLost,
    paused,
    end,
    shots: ids.size,
    rendered: frames.length,
    fps: +(frames.length / duration).toFixed(3),
    median: times[Math.floor(times.length * 0.5)],
    worst: times.at(-1),
    p99: times[Math.floor(times.length * 0.99)],
    p99AudioMs: Math.round(skew[Math.floor(skew.length * 0.99)] * 1000),
    cached: Math.max(...frames.map((row) => row[4])),
  };
  console.log(stats);
  await writeFile(dir + (wide ? '/playback-wide.json' : '/playback.json'), JSON.stringify({ stats, frames }));
  assert.deepEqual(errors, []);
  assert(!contextLost && paused && !remote);
  assert(Math.abs(end - duration) < 0.08);
  assert.equal(ids.size, shots.length);
  assert(stats.cached <= 2);
  assert(stats.p99AudioMs < 120);
  assert(
    series.every((row, i) => !i || row[2] >= series[i - 1][2]),
    'During continuous playback a pose ran backwards'
  );
  assert(stats.p99StepErrorMs < 3, 'Uneven film progression between display refreshes');
} finally {
  await browser.close();
}
