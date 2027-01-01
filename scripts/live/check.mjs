// Exercise the real file URLs, GPU, audio and input handlers on both layouts.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { openFilm } from '../browser.mjs';
import { title, shots, places, duration } from '../../src/live/story.js';
import { lyrics } from '../../src/live/score.js';

const file = pathToFileURL(resolve((process.env.PREVIEW ? '.renders/' : '') + title + '.html')).href;
const dest = '.renders/live/playback/';
await mkdir(dest, { recursive: true });
const { browser, page, errors } = await openFilm(1280, 1, 'test=1', file, 'live');
const shot = (p, id) => p.screenshot({ path: dest + id + '.jpg', quality: 91, type: 'jpeg' });
page.setDefaultTimeout(9500);
const layout = () => {
  const visible = Array.from(document.querySelectorAll('#roam button')).filter(
    (b) => b.offsetWidth && !b.closest('dialog')
  );
  const problems = [];
  for (const b of visible) {
    const r = b.getBoundingClientRect();
    if (r.left < -0.1 || r.right > innerWidth + 0.1 || r.bottom > innerHeight + 0.1 || r.top < -0.1)
      problems.push(b.id + ' clipped');
    for (const c of visible) {
      if (b === c || b.id > c.id) continue;
      const q = c.getBoundingClientRect();
      if (
        Math.min(r.right, q.right) - Math.max(r.left, q.left) > 3 &&
        Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 3
      )
        problems.push(b.id + ' vs ' + c.id);
    }
  }
  return problems;
};
const assertOnSite = async (p, id) => {
  await p.waitForFunction((n) => window.tour?.active && window.tour.site.id === n, id);
  assert.equal(await p.textContent('#place-name'), places.find((s) => s.place === id).name);
  assert(await p.isVisible('#live-angle'));
};
const seek = (p, t) =>
  p.evaluate((t) => {
    const el = document.getElementById('seek');
    el.value = t;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, t);
const status = (p) =>
  p.evaluate(() => {
    const a = document.getElementById('liveTrack');
    return [
      a.currentTime,
      a.paused,
      a.muted,
      window.playerFilm?.index,
      window.playerFilm?.time,
      window.tour.active,
    ];
  });
const issues = [];
try {
  await assertOnSite(page, 402);
  await shot(page, 'entry');
  const info = await page.evaluate(() => [
    window.tour.story,
    window.tour.movie.ids.length,
    window.tour.w.cast.length,
    window.tour.w.scene.isScene,
    window.tour.movie.track,
    window.tour.track.src.length,
  ]);
  assert.deepEqual(info.slice(0, 5), ['live', 48, 4, true, 'liveTrack']);
  assert(info[5] > 1e6);
  await page.keyboard.press('m');
  await page.waitForFunction(
    () =>
      document.querySelectorAll('#places [data-place]>img').length === 48 &&
      Array.from(document.querySelectorAll('#places img')).every((el) => el.complete && el.naturalWidth > 0)
  );
  await shot(page, 'map');
  await page.locator('#places [data-place="442"]').click();
  await assertOnSite(page, 442);
  await shot(page, 'microphone');
  await page.locator('#live-angle').click();
  assert.equal(await page.evaluate(() => window.tour.angle), 1);
  await page.keyboard.press('x');
  assert.equal(await page.evaluate(() => window.tour.angle), 2);
  await page.keyboard.press('r');
  const before = await page.evaluate(() => window.tour.position.toArray());
  await page.keyboard.down('a');
  await page.waitForFunction((x) => Math.abs(window.tour.position.x - x) > 0.14, before[0]);
  await page.keyboard.up('a');
  await page.keyboard.press('f');
  assert.equal(await page.evaluate(() => window.tour.fly), false);
  await page.keyboard.press('r');
  if (!(await page.evaluate(() => tour.music))) await page.keyboard.press('b');
  await page.waitForFunction(() => !window.tour.track.paused && window.tour.track.currentTime > 150.15);
  assert(Math.abs((await status(page))[0] - 150.1) < 1.85);
  await page.keyboard.press('e');
  await page.waitForFunction(() => window.tour.w.performing);
  await page.waitForFunction(() => !window.tour.w.performing);
  await page.keyboard.press('b');
  await page.locator('#watch-here').click();
  await page.waitForFunction(() => !window.tour.active && window.playerFilm.index === 87);
  const fromHere = await status(page);
  assert(Math.abs(fromHere[0] - 150.1) < 1.45);
  await page.keyboard.press('Space');
  await seek(page, 112.09);
  assert.equal((await status(page))[3], 64);
  await page.keyboard.press('v');
  await assertOnSite(page, 430);
  assert(Math.abs((await page.evaluate(() => window.tour.baseClock())) - 112.09) < 0.002);
  await page.keyboard.press('v');
  const paused = await status(page);
  assert(paused[1] && !paused[5] && Math.abs(paused[4] - 112.09) < 0.002);
  await page.keyboard.press('c');
  assert.equal(await page.getAttribute('#cc', 'aria-pressed'), 'false');
  await page.keyboard.press('c');
  await page.keyboard.press('v');
  await page.locator('#watch').click();
  await page.waitForFunction(
    () =>
      window.playerFilm?.index === 0 &&
      !document.getElementById('liveTrack').paused &&
      window.playerFilm.time > 0.04
  );
  await page.waitForFunction(() => window.playerFilm.time >= 1.1);
  await shot(page, 'neon');
  await page.waitForFunction(() => window.playerFilm.index === 5 && window.playerFilm.time > 6.06);
  await page.keyboard.press('v');
  await assertOnSite(page, 402);
  const start = (await status(page))[0];
  await page.waitForFunction((t) => window.tour.track.currentTime > t + 0.28, start);
  assert(
    await page.evaluate(
      () =>
        window.tour.music &&
        !window.tour.track.paused &&
        Math.abs(window.tour.w.concertTime - window.tour.track.currentTime) < 0.36
    )
  );
  await page.keyboard.press('v');
  const next = await status(page);
  assert(next[0] > start && next[0] - start < 2 && !next[1] && !next[2] && !next[5]);
  await page.keyboard.press('Space');
  await seek(page, 137.19);
  await shot(page, 'landscape');
  await page.locator('#switch-cut').click();
  await page.waitForFunction(() => window.tour.active && document.querySelector('#atlas').open);
  assert.equal(await page.locator('#places [aria-current="true"]').getAttribute('data-place'), '438');
  await page.keyboard.press('m');
  await page.keyboard.press('m');
  await page.locator('[data-park="school"]').click();
  await page.locator('#places [data-place="203"]').click();
  assert.equal(await page.isVisible('#live-angle'), false);
  await page.keyboard.press('m');
  await page.locator('[data-park="concert"]').click();
  await page.locator('#shortcuts [data-action="445"]').click();
  await assertOnSite(page, 445);
  for (const [width, height] of [
    [1440, 828],
    [1082, 667],
    [950, 534],
    [820, 487],
    [750, 420],
    [690, 392],
    [430, 886],
    [390, 844],
    [375, 684],
    [360, 800],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    const bad = await page.evaluate(layout);
    if (bad.length) issues.push({ width, height, bad });
    if ([820, 750, 390, 320].includes(width)) await shot(page, 'layout-' + width);
  }
  console.log('桌面、地图、步行、换机位、片头、歌曲续播正常。布局', JSON.stringify(issues));
  await page.setViewportSize({ width: 1024, height: 576 });
  await page.goto(file + '?place=air&test=1');
  await assertOnSite(page, 408);
  await page.keyboard.press('e');
  await page.waitForFunction(() => window.tour.w.performing && window.tour.w.concertLift > 0.81);
  assert(await page.evaluate(() => Math.abs(window.tour.floorY - window.tour.w.concertLift) < 0.003));
  await page.goto(file + '?test=1&film=live&t=153.06');
  assert.equal((await status(page))[3], 88);
  const visits = await page.evaluate(
    (times) => {
      const reader = document.getElementById('seek'),
        jumps = [];
      for (const [i, sec] of times.entries()) {
        reader.value = sec;
        reader.dispatchEvent(new Event('input'));
        const f = window.playerFilm;
        if (f.index !== i || !f.world.camera.matrixWorld.elements.every(Number.isFinite)) jumps.push(i + 1);
      }
      return jumps;
    },
    shots.map((s) => s.hit)
  );
  assert.deepEqual(visits, []);
  await page.keyboard.press('End');
  const end = await status(page);
  assert.equal(end[3], 99);
  assert(Math.abs(end[4] - duration) < 0.002);
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  phone.setDefaultTimeout(10000);
  phone.on('pageerror', (err) => errors.push(String(err)));
  await phone.goto(file + '?test=1&place=moon');
  await assertOnSite(phone, 434);
  await shot(phone, 'phone');
  await phone.tap('#live-angle');
  assert.equal(await phone.evaluate(() => window.tour.angle), 1);
  await phone.tap('#map-button');
  await shot(phone, 'phone-map');
  await phone.tap('[data-place="444"]');
  await assertOnSite(phone, 444);
  await phone.tap('#watch-here');
  await phone.waitForFunction(() => window.playerFilm?.time > 157.27);
  await phone.tap('#play');
  await seek(phone, 159.51);
  await shot(phone, 'phone-player');
  await seek(phone, 1.2);
  assert(!(await phone.textContent('#phone-now')).includes(lyrics[0].text));
  await seek(phone, 6.02);
  assert.equal(await phone.textContent('#phone-now'), lyrics[1].text);
  await shot(phone, 'phone-lyrics');
  await phone.tap('#phone-next');
  assert.equal(await phone.textContent('#phone-now'), lyrics[2].text);
  await phone.tap('#visit');
  await assertOnSite(phone, 402);
  await phone.close();
  assert.deepEqual(errors, []);
  assert.deepEqual(issues, []);
  console.log('片内跳转 100 镜、手机点唱、落点、结束页均通过');
} finally {
  await browser.close();
}
