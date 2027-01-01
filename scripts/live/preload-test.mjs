// Render the same frame via an immediate seek and a natural scene change.
// The latter uploads static geometry during the previous shot. In particular,
// warming unposed crowd instances must not alter depth sorting in the arena.
import { openFilm } from '../browser.mjs';
import { encore } from '../../src/live/encore.js';
import { title } from '../../src/live/story.js';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const root = process.env.PREVIEW === '1' ? '.renders' : '.';
const file = pathToFileURL(resolve(root, title + '-精华版.html')).href;
const { page, browser, errors } = await openFilm(1280, 1, 'test=1&t=0', file, 'encore');
const seek = (time) =>
  page.evaluate((time) => {
    const input = document.getElementById('seek');
    input.value = time;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, time);
async function sample(time) {
  const pixels = await page.evaluate((time) => {
    const f = window.playerFilm;
    // The playback bar can be showing or hidden, so pin the lyric inset.
    f.captionOffset = 0;
    f.render(time);
    return f.engine.r.domElement.toDataURL();
  }, time);
  return createHash('sha256').update(pixels).digest('hex');
}
try {
  await page.waitForFunction(
    () => window.playerFilm && document.getElementById(window.playerFilm.movie.track).readyState >= 2
  );
  const checks = [2.42, 4.33, 16.21, 24.51, 35 + 47 / 60, 46.19, 49.91];
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction((portrait) => !!window.playerFilm.portrait === portrait, width < height);
    for (const time of checks) {
      const i = encore.chapters.findLastIndex(([t]) => t <= time);
      const cut = encore.chapters[i][0];
      const start = Math.max(encore.chapters[i - 1][0] + 0.05, cut - 1.18);
      await seek(0);
      await seek(time);
      const direct = await sample(time);
      await seek(0);
      await seek(start);
      await page.keyboard.press('Space');
      await page.waitForFunction((cut) => window.playerFilm.time >= cut + 0.062, cut);
      await page.keyboard.press('Space');
      assert.equal(await sample(time), direct, `Unexpected change at ${width}px / ${time}s`);
    }
    console.log(width + 'px', checks.length, 'stage changes match direct seeking');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
