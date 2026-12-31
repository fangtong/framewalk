import { openFilm } from './browser.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { sites } from '../src/visit.js';
import { films } from '../src/film.js';
const width = +(process.env.WIDTH || 848);
const selected = process.argv.slice(2);
const { page, browser, errors } = await openFilm(width, 1, 'test=1');
try {
  await mkdir('.renders', { recursive: true });
  await mkdir('assets/places', { recursive: true });
  await page.waitForFunction(() => window.tour);
  const list = selected.length
    ? [
        ...new Set(
          selected.flatMap((id) => (films[id]?.destinations ?? films[id]?.ids)?.filter((k) => sites.has(k)) ?? [id])
        ),
      ]
    : [...sites.keys()];
  const invalid = [];
  for (const id of list) {
    const data = await page.evaluate((id) => {
      const t = window.tour;
      if (Number.isFinite(+id)) t.enter(+id);
      else if (id !== 'player') t.perform(id);
      t.paint();
      const p = t.position;
      const thumb = document.createElement('canvas');
      thumb.width = 400;
      thumb.height = 225;
      const ctx = thumb.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(t.canvas, 0, 0, 400, 225);
      return {
        p: p.toArray().map((i) => +i.toFixed(2)),
        first: t.fly ? 'sky' : 'walk',
        blocked: t.fly ? !t.city.canFly(p.x, p.y, p.z) : t.city.intersects(p.x, p.z, p.y - 1.56, p.y + 0.047),
        name: t.site.title,
        shot: t.canvas.toDataURL('image/jpeg', 0.94).split(',')[1],
        thumb: thumb.toDataURL('image/webp', 0.83).split(',')[1],
      };
    }, id);
    console.log(id, data.name, data.first, data.p.join('/'), data.blocked ? 'blocked' : 'ok');
    if (Number.isFinite(+id) && data.blocked) {
      invalid.push([id, data.name]);
      continue;
    }
    if (process.env.SAVE !== '0' && Number.isFinite(+id))
      await writeFile('assets/places/' + id + '.webp', Buffer.from(data.thumb, 'base64'));
    await writeFile('.renders/visit-' + id + '.jpg', Buffer.from(data.shot, 'base64'));
    if (selected.includes(String(id)))
      await page.screenshot({ path: '.renders/hud-' + id + '.jpg', quality: 92, type: 'jpeg' });
  }
  if (invalid.length) throw Error('Obstructed starting positions: ' + JSON.stringify(invalid));
  if (errors.length) throw Error(errors.join(' '));
} finally {
  await browser.close();
}
