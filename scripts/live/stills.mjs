import { openFilm } from '../browser.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { shots as concertShots, title, places } from '../../src/live/story.js';
import { encore } from '../../src/live/encore.js';
const highlights = process.env.STORY === 'encore';
const shots = highlights ? encore.shots : concertShots;
const query = process.argv.slice(2);
const all = query.length
  ? query.flatMap((key) => {
      if (key.includes('..')) {
        const [start, end] = key.split('..').map(Number);
        return shots.slice(start - 1, end);
      }
      if (key.startsWith('t')) return [{ number: key, hit: +key.slice(1) }];
      if (Number(key)) return [shots[+key - 1]];
      return shots.filter((s) => places[s.scene].id === key);
    })
  : shots;
const out = process.env.STILLS || '.renders/live/stills';
await mkdir(out, { recursive: true });
const width = +(process.env.WIDTH || 768);
const file = (process.env.FINAL === '1' ? '' : '.renders/') + title + '.html';
const { browser, page, errors } = await openFilm(
  width,
  2,
  false,
  pathToFileURL(resolve(file)).href,
  highlights ? 'encore' : 'live'
);
try {
  if (process.env.PORTRAIT === '1') await page.evaluate(() => window.film.turnPortrait());
  const stats = [];
  for (const row of all) {
    const t = process.env.CUT_POINT ? row.start + (row.end - row.start) * Number(process.env.CUT_POINT) : row.hit;
    const { url, ...info } = await page.evaluate(
      ({ t, cc }) => {
        window.film.showLyrics = cc;
        const result = window.render(t);
        return { ...result, url: document.querySelector('canvas').toDataURL('image/jpeg', 0.955) };
      },
      { t, cc: process.env.NO_CC !== '1' }
    );
    if (row.lens && info.shot !== row.number) throw Error('Cut mismatch ' + JSON.stringify(info));
    const file = String(row.number).padStart(3, '0');
    await writeFile(out + '/' + file + '.jpg', Buffer.from(url.split(',')[1], 'base64'));
    stats.push(info);
  }
  if (errors.length) throw Error(errors.join(' / '));
  console.log(all.length + ' frames, max ' + Math.max(...stats.map((f) => f.blocks)) + ' voxels');
} finally {
  await browser.close();
}
