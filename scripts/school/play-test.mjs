// Play continuously in real time, independently of the deterministic export.
// This exercises the audio clock, warmup, eviction, and the final partial frame.
import { openFilm } from '../browser.mjs';
import { pathToFileURL } from 'node:url';
import { shots, root, stem, edition, duration, movie } from './edition.mjs';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
const { page, browser, errors } = await openFilm(
  1280,
  1,
  'test=1',
  pathToFileURL((process.env.PREVIEW === '1' ? '.renders/' : '') + stem + '.html')
);
try {
  await page.context().setOffline(true);
  await page.waitForFunction(
    (id) => window.tour?.active && document.getElementById(id).readyState >= 1,
    movie.track
  );
  await page.evaluate((id) => {
    const song = (window.movieAudio = document.getElementById(id));
    const frames = (window.measurements = []);
    const sample = (t) => {
      const film = window.playerFilm;
      const { r } = film.engine;
      frames.push([t, song.currentTime, film.time, film.index + 1, film.cache.size, r.info.memory.geometries]);
      if (!song.paused) requestAnimationFrame(sample);
    };
    song.addEventListener('playing', () => requestAnimationFrame(sample), { once: true });
  }, movie.track);
  await page.click('#watch');
  await page.keyboard.press('l');
  assert.equal(await page.evaluate(() => playerFilm.movie.world), edition);
  await page.waitForFunction(
    () => window.movieAudio.paused && playerFilm.time >= playerFilm.movie.duration - 0.003,
    null,
    {
      timeout: 190000,
      polling: 250,
    }
  );
  const { frames, requests, position, ended, gl } = await page.evaluate(() => ({
    frames: window.measurements,
    requests: performance.getEntriesByType('resource').filter((r) => /^https?:/i.test(r.name)).length,
    position: window.movieAudio.currentTime,
    ended: window.movieAudio.paused && !window.tour.active,
    gl: window.playerFilm.engine.r.getContext().isContextLost(),
  }));
  const seen = [...new Set(frames.map((f) => f[3]))];
  const gaps = frames
    .slice(1)
    .map((f, i) => [f[0] - frames[i][0], f[1]])
    .sort((a, b) => b[0] - a[0]);
  const delay = frames.map((f) => Math.abs(f[1] - f[2])).sort((a, b) => b - a);
  const maxCache = Math.max(...frames.map((f) => f[4]));
  console.log({
    ended,
    position,
    shots: seen.length,
    frames: frames.length,
    requests,
    maxCache,
    averageFps: +(frames.length / duration).toFixed(2),
    largestGaps: gaps.slice(0, 4),
    audioClockDiffAt99thMs: +(1000 * delay[Math.floor(delay.length * 0.01)]).toFixed(2),
  });
  mkdirSync(root, { recursive: true });
  writeFileSync(root + 'playback.json', JSON.stringify(frames));
  assert.equal(gl, false);
  assert.ok(ended && Math.abs(position - duration) < 0.005);
  assert.equal(requests, 0);
  assert.ok(maxCache <= 3);
  assert.deepEqual(
    seen,
    shots.map((s) => s.number)
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
