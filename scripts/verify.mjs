import { openFilm } from './browser.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

import { films } from '../src/film.js';
const selected = process.argv.slice(2);
for (const story of selected.length ? selected : ['spring', 'zt', 'full', 'sun', 'live', 'encore']) {
  process.env.STORY = story;
  const source = story === 'live' || story === 'encore'
    ? pathToFileURL((process.env.PREVIEW === '1' ? '.renders/' : '') + films.live.title + '.html')
    : null;
  const { page, browser, errors } = await openFilm(864, 1, false, source);
  try {
    if (story === 'encore' && process.env.PORTRAIT === '1') await page.evaluate(() => window.film.turnPortrait());
    const info = await page.evaluate(() => {
      const {
        film,
        render,
        timeline: { duration, chapters },
      } = window;
      const gl = film.engine.r.getContext(),
        src = gl.canvas;
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      ctx.canvas.width = 96;
      ctx.canvas.height = 54;
      const sample = (t) => {
        render(t);
        if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('WebGL failure at ' + t);
        if (!film.world.camera.matrixWorld.elements.every(Number.isFinite)) throw Error('Invalid camera ' + t);
        ctx.drawImage(src, 0, 0, 96, 54);
        const pixels = ctx.getImageData(0, 0, 96, 54).data;
        const col = [];
        for (let i = 0; i < pixels.length; i += 4) col.push((pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3);
        return col;
      };
      const delta = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
      const shots = [];
      for (let i = 0; i < chapters.length; i++) {
        const [start, title] = chapters[i],
          d = (chapters[i + 1]?.[0] ?? duration) - start;
        const mid = start + d * 0.5;
        const [a, b, c] = [0.12, 0.5, 0.82].map((f) => sample(start + f * d));
        sample(start + 0.004);
        sample(start + d - 0.004);
        const after = sample(mid);
        const replay = delta(b, after);
        const spread = Math.max(...b) - Math.min(...b),
          motion = delta(a, c);
        shots.push({ title, mid, spread, motion, replay, blocks: film.world.blocks });
      }
      // A caption-free prelude, a sign integrated in the scene and a 3D
      // marquee use different render paths. Check the actual pictures at
      // the vocal attacks, including seeks with captions switched off.
      const lyricChecks = [];
      if (film.marquee) {
        for (const t of [1.32, Math.min(2.9, film.movie.pickup-.065), ...film.movie.lyrics.flatMap((l) => l.strikes)]) {
          const a = sample(t);
          film.showLyrics = false;
          const plate = sample(t);
          film.showLyrics = true;
          const b = sample(t);
          lyricChecks.push({ t, change: delta(a, plate), replay: delta(a, b) });
        }
      }
      return {
        shots,
        lyricChecks,
        seconds: duration,
        resources: performance.getEntriesByType('resource').filter((x) => /^https?:/.test(x.name)).length,
      };
    });
    const movie = films[story];
    assert.equal(info.shots.length, movie.ids.length);
    assert.equal(info.seconds, movie.duration);
    if (story === 'encore') {
      assert.equal(new Set(movie.ids).size, 27);
      assert.equal(movie.shots.length, 42);
      assert.equal(movie.lyrics.length, 17);
      assert.equal(movie.chapters[3][0], movie.pickup);
      assert.equal(movie.markers.length, 8);
      assert.equal(movie.duration,60);
      assert.equal(movie.shots.reduce((n,s)=>n+s.frames,0),3600);
    } else assert.ok(new Set(movie.ids).size >= 31);
    if (story === 'zt') {
      assert.equal(new Set(movie.ids).size, movie.ids.length);
      assert.deepEqual(
        movie.segments.slice(0, 3).map((s) => s.cue),
        ['invitation', 'portal', 'bloom']
      );
      assert.ok(Math.abs(movie.chapters[2][0] - movie.pickup) < 0.5 / 60);
    }
    if(story==='sun'){
      assert.equal(movie.chapters[1][0],movie.pickup);
      assert.equal(movie.shots.length,70);
      assert.equal(movie.destinations.length,34);
      assert.equal(movie.lyrics.length,60);
      assert.equal(movie.markers.length,9);
    }
    if (story === 'live') {
      assert.equal(movie.chapters[3][0], movie.pickup);
      assert.equal(movie.shots.length, 100);
      assert.equal(movie.destinations.length, 48);
      assert.equal(movie.lyrics.length, 53);
      assert.equal(movie.markers.length, 9);
      assert(movie.lyrics[0].at > movie.pickup);
    }
    if (story === 'zt' || story === 'sun' || story === 'live' || story === 'encore') {
      if (story !== 'live' && story !== 'encore') assert.equal(movie.lyrics[0].at, movie.pickup);
      const count = movie.lyrics.reduce((n, l) => n + l.text.length, 0);
      assert.equal(info.lyricChecks.length, count + 2);
      for (const { t, change, replay } of info.lyricChecks) {
        assert.ok(t < movie.pickup ? change < 0.01 : change > 0.02, 'Caption state at ' + t + ': ' + change);
        assert.ok(replay < 0.3, 'Caption replay changed at ' + t);
      }
      console.log('Clean intro · ' + count + ' vocal attacks verified with captions on, off and restored');
    }
    if (story === 'full') assert.deepEqual(new Set(movie.ids), new Set(films.midnight.ids));
    assert.equal(info.resources, 0);
    for (const shot of info.shots) {
      assert.ok(shot.spread > 45, 'Low contrast: ' + JSON.stringify(shot));
      assert.ok(shot.motion > 1, 'Static frame: ' + JSON.stringify(shot));
      assert.ok(shot.replay < 0.3, 'Seek changed frame: ' + JSON.stringify(shot));
    }
    assert.deepEqual(errors, []);
    console.log(
      info.shots.length +
        ' scenes · ' +
        info.seconds +
        ' seconds · peak ' +
        Math.max(...info.shots.map((s) => s.blocks)) +
        ' blocks · offline render and seek OK'
    );
  } finally {
    await browser.close();
  }
}
