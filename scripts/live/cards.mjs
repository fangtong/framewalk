// Check every way into a stage using the same player as the published page.
// SAVE=1 writes the map photos only after all the free cameras are unobstructed.
import { openFilm } from '../browser.mjs';
import { places, title } from '../../src/live/story.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const file = pathToFileURL(resolve((process.env.FINAL ? '' : '.renders/') + title + '.html')).href;
const { browser, page, errors } = await openFilm(800, 1, 'test=1', file, 'live');
const dir = '.renders/live/tour';
const fail = [],
  cards = [];
await mkdir(dir, { recursive: true });
try {
  for (const { place, name } of places) {
    const { views, thumb, url, walking, title, reset } = await page.evaluate((id) => {
      const t = window.tour;
      t.enter(id);
      const p = t.position.clone();
      const canvas = document.createElement('canvas'),
        ctx = canvas.getContext('2d', { willReadFrequently: true });
      canvas.width = 960;
      canvas.height = 180;
      const card = document.createElement('canvas');
      card.width = 400;
      card.height = 225;
      const views = [];
      const width = 320;
      for (let j = 0; j < 3; j++) {
        if (j) t.changeAngle();
        t.paint();
        if (!j) card.getContext('2d').drawImage(t.canvas, 0, 0, 400, 225);
        ctx.drawImage(t.canvas, width * j, 0, width, 180);
        ctx.fillStyle = '#161948aa';
        ctx.fillRect(width * j, 0, 40, 20);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('' + id, width * j + 4, 15);
        const a = t.position.toArray();
        views.push({
          name: t.angle ? t.site.angles[t.angle - 1].label : '主机位',
          blocked: !t.city.canFly(...a),
          pos: a.map((n) => +n.toFixed(2)),
        });
      }
      t.changeAngle();
      const reset = t.position.distanceTo(p);
      t.setFly(false);
      const walking =
        !t.fly && !t.city.intersects(t.position.x, t.position.z, t.position.y - 1.54, t.position.y + 0.036);
      return {
        views,
        reset,
        walking,
        title: t.site.title,
        thumb: card.toDataURL('image/webp', 0.86).split(',')[1],
        url: canvas.toDataURL('image/jpeg', 0.94).split(',')[1],
      };
    }, place);
    assert.equal(title, name);
    assert(reset < 1e-6);
    for (const view of views) if (view.blocked) fail.push([place, name, view.name, view.pos]);
    if (!walking) fail.push([place, name, '步行落地点']);
    cards.push([place, Buffer.from(thumb, 'base64')]);
    await writeFile(dir + '/' + place + '.jpg', Buffer.from(url, 'base64'));
  }
  assert.deepEqual(errors, []);
  console.log('漫游', places.length, '场', places.length * 3, '机位。需检查', JSON.stringify(fail));
  if (fail.length) process.exitCode = 1;
  else if (process.env.SAVE === '1') {
    await mkdir('assets/places', { recursive: true });
    for (const [id, bytes] of cards) await writeFile('assets/places/' + id + '.webp', bytes);
    console.log(cards.length, '张地图照片');
  }
} finally {
  await browser.close();
}
