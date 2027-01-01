// A second look at the in, action and out frames of every lens change.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { openFilm } from '../browser.mjs';
import { title, shots, places, duration } from '../../src/live/story.js';
import assert from 'node:assert/strict';
const file = pathToFileURL(resolve((process.env.FINAL ? '' : '.renders/') + title + '.html')).href;
const { browser, page, errors } = await openFilm(512, 1, false, file, 'live');
const dir = '.renders/live/review';
await mkdir(dir, { recursive: true });
const start = Number(process.env.FROM || 1) - 1,
  stop = Number(process.env.TO || shots.length);
const frames = process.env.CARDS ? 1 : 5,
  stats = [];
try {
  const movie = await page.evaluate(() => ({
    audio: document.getElementById('liveTrack').getAttribute('src')?.length,
    length: window.timeline.duration,
    count: window.timeline.shots.length,
  }));
  assert(movie.audio > 900000);
  assert.equal(movie.length, duration);
  assert.equal(movie.count, 100);
  for (let i = start; i < stop; i += 10) {
    const items = shots.slice(i, Math.min(i + 10, stop));
    const result = await page.evaluate(
      ({ items, frames }) => {
        const original = document.querySelector('canvas'),
          audit = [];
        const sheet = document.createElement('canvas');
        sheet.width = frames * 208;
        sheet.height = 117 * items.length;
        const ctx = sheet.getContext('2d', { willReadFrequently: true });
        for (const [idx, s] of items.entries()) {
          const times =
            frames === 5
              ? [
                  s.start,
                  s.start + (s.end - s.start) * 0.25,
                  s.hit,
                  s.start + (s.end - s.start) * 0.79,
                  s.end - 1 / 60,
                ]
              : [s.hit];
          let last = null;
          times.forEach((t, j) => {
            const info = window.render(t);
            if (info.shot !== s.number) throw Error('Wrong shot ' + info.shot + ' for ' + s.number + ' ' + t);
            const c = window.film.world.camera;
            if (!c.matrixWorld.elements.every(Number.isFinite)) throw Error('Camera ' + s.id);
            ctx.drawImage(original, j * 208, idx * 117, 208, 117);
            const pix = ctx.getImageData(j * 208, idx * 117, 208, 117).data;
            let l = 0,
              dim = 0,
              white = 0,
              diff = 0;
            for (let m = 0; m < pix.length; m += 4) {
              const b = (pix[m] + pix[m + 1] + pix[m + 2]) / 3;
              l += b;
              if (b < 13) dim++;
              if (b > 247) white++;
              if (last) diff += Math.abs(last[m + 1] - pix[m + 1]);
            }
            last = pix;
            const count = pix.length / 4;
            audit.push({
              t,
              shot: s.number,
              lens: s.lens,
              blocks: info.blocks,
              light: l / count,
              dim: dim / count,
              white: white / count,
              diff: j ? diff / count : 0,
            });
          });
        }
        return { audit, url: sheet.toDataURL('image/jpeg', 0.92) };
      },
      { items, frames }
    );
    await writeFile(dir + '/' + (i + 1) + '.jpg', Buffer.from(result.url.split(',')[1], 'base64'));
    stats.push(...result.audit);
  }
  assert.deepEqual(errors, []);
  await writeFile(dir + '/shots.json', JSON.stringify(stats));
  console.log(stats.length, 'frames', places.length, 'venues');
  for (const field of ['blocks', 'dim', 'white', 'diff']) {
    console.log(
      field,
      stats
        .sort((a, b) => b[field] - a[field])
        .slice(0, 6)
        .map((row) => row.shot + ' @' + row.t.toFixed(2) + ' ' + row[field].toFixed(3))
        .join(' / ')
    );
  }
} finally {
  await browser.close();
}
