import { openFilm } from './browser.mjs';
import assert from 'node:assert/strict';

import { films } from '../src/film.js';
for (const story of ['spring', 'zt', 'full']) {
  process.env.STORY = story;
  const { page, browser, errors } = await openFilm(864, 1);
  try {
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
      return {
        shots,
        seconds: duration,
        resources: performance.getEntriesByType('resource').filter((x) => /^https?:/.test(x.name)).length,
      };
    });
    const movie = films[story];
    assert.equal(info.shots.length, movie.ids.length);
    assert.equal(info.seconds, movie.duration);
    assert.ok(new Set(movie.ids).size >= 31);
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
