// Offline integration test. This is the same file:// build a viewer opens.
// Exercise actual input events as well as spawns and alternate cameras.
import { strict as assert } from 'node:assert';
import { mkdir } from 'node:fs/promises';
import { openFilm } from './browser.mjs';
import { sites, MAIN } from '../src/visit.js';
import { films } from '../src/film.js';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

await mkdir('.renders', { recursive: true });
const root = process.env.PREVIEW === '1' ? '.renders' : '';
const url = pathToFileURL(resolve(root, '荒诞乐园.html')).href;
const { page, browser, errors } = await openFilm(1280, 1, 'test=1', url);
page.setDefaultTimeout(6500);
const press = (key) => page.keyboard.press(key);
const click = (q) => page.locator(q).click();
const shot = (name) => page.screenshot({ path: '.renders/tour-' + name + '.jpg', quality: 92 });
const snapshot = () =>
  page.evaluate(() => {
    const { tour: t } = window;
    return {
      pos: t.position.toArray(),
      yaw: t.yaw,
      fly: t.fly,
      where: t.site.id,
      ride: t.attached,
      music: t.music,
      active: t.active,
    };
  });
const media = () =>
  page.evaluate(() => {
    const get = (id) => document.getElementById(id);
    const playing = Array.from(document.querySelectorAll('audio'))
      .filter((track) => !track.paused)
      .map((track) => track.id);
    return {
      times: playing.map((id) => get(id).currentTime),
      playing,
      seek: +get('seek').value,
      words: get('cc').getAttribute('aria-pressed'),
      length: +get('seek').max,
    };
  });
const seek = (at) =>
  page.evaluate((at) => {
    const s = document.getElementById('seek');
    s.value = at;
    s.dispatchEvent(new Event('input', { bubbles: true }));
  }, at);
async function drag(x, y, X, Y) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(X, Y, { steps: 8 });
  await page.mouse.up();
}
async function hold(key, duration = 440) {
  await page.keyboard.down(key);
  await page.waitForTimeout(duration);
  await page.keyboard.up(key);
}
async function start(which) {
  await page.waitForFunction((which) => {
    const m = document.getElementById(which);
    return !m.paused && m.readyState >= 2 && m.currentTime > 0.11;
  }, which);
  const { playing } = await media();
  assert.deepEqual(playing, [which]);
}
async function checkMap(mode, count) {
  const buttons = page.locator('#places [data-place]');
  assert.equal(await buttons.count(), count);
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('#places img')).every((i) => i.complete && i.naturalWidth === 400)
  );
  assert.equal(await page.locator('#places img').count(), count);
  assert.equal(await page.locator('button[data-park="' + mode + '"]').getAttribute('aria-pressed'), 'true');
}
try {
  await page.waitForFunction(() => window.tour?.active);
  const initial = await snapshot();
  assert.equal(initial.where, 102);
  assert.equal(initial.fly, false);
  assert.equal(sites.size, 76 + films.school.ids.length + films.concert.ids.length);
  assert.equal(films.concert.ids.length, 48);
  assert(films.concert.ids.every((id) => sites.has(id)));
  assert.equal(films.midnight.ids.length, 46);
  assert(films.midnight.ids.every((id) => sites.has(id)));
  await shot('gate');
  // A fresh browser may require a user gesture for audible playback.
  await page.waitForFunction(() => !nightTrack.paused || !document.getElementById('music-prompt').hidden);
  if (await page.isVisible('#music-prompt')) await click('#music-prompt');
  await start('nightTrack');
  await hold('w');
  assert.ok((await snapshot()).pos[2] < initial.pos[2] - 0.15);
  await drag(724, 310, 954, 349);
  const facing = await snapshot();
  assert.ok(Math.abs(facing.yaw - initial.yaw) > 0.12);
  await press('f');
  await hold('Space', 302);
  const air = await snapshot();
  assert.ok(air.fly && air.pos[1] > facing.pos[1] + 0.17);
  await press('r');
  assert.equal((await snapshot()).fly, false);
  await press('m');
  await checkMap('midnight', 46);
  await click('[data-park="concert"]');
  await checkMap('concert', films.concert.ids.length);
  await click('[data-park="midnight"]');
  await checkMap('midnight', 46);
  await shot('map');
  await click('[data-action=coaster]');
  const seated = await snapshot();
  assert.equal(seated.ride, 'coaster');
  assert.equal(seated.where, 135);
  await page.waitForTimeout(455);
  assert.ok(Math.abs((await snapshot()).pos[0] - seated.pos[0]) > 0.25);
  await shot('seat');
  await press('Escape');
  assert.equal((await snapshot()).ride, null);
  await press('m');
  await click('[data-action=carousel]');
  assert.equal((await snapshot()).ride, 'carousel');
  await page.waitForFunction(() => window.tour.cue?.action === 'leave');
  await press('e');
  assert.equal((await snapshot()).ride, null);
  await press('m');
  await click('[data-action=nightCatch]');
  assert.equal((await snapshot()).where, 114);
  assert.ok(await page.evaluate(() => window.tour.pose() < 1.2));
  await click('#switch-spring');
  assert.equal((await snapshot()).where, MAIN);
  await start('track');
  await click('#map-button');
  await checkMap('spring', 30);
  for (const item of ['palm', 'wheel']) {
    await click('[data-action=' + item + ']');
    assert.equal((await snapshot()).ride, item);
    await press('Escape');
    assert.equal((await snapshot()).ride, null);
    await press('m');
  }
  await click('button[data-park=midnight]');
  await checkMap('midnight', 46);
  await click('[data-place="141"]');
  assert.equal((await snapshot()).where, 141);
  await start('nightTrack');
  await click('#interact');
  assert.ok(await page.evaluate(() => window.tour.pose() < 1));
  await press('b');
  assert.equal((await snapshot()).music, false);

  // The two edits must not play simultaneously. Switch to the long cut
  // during a line, jump along its entire length, then enter the actual set.
  await click('#watch');
  await start('ztTrack');
  assert.ok(Math.abs((await media()).length - films.zt.duration) < 0.001);
  await press('Space');
  await seek(1.314);
  assert.equal(await page.locator('#sequence').textContent(), 'Codex · 午夜来信');
  assert.equal(await page.evaluate(() => window.playerFilm.world.cue), 'invitation');
  await seek(2.99);
  assert.equal(await page.evaluate(() => window.playerFilm.world.cue), 'portal');
  await seek(films.zt.pickup + 0.23);
  assert.equal(await page.evaluate(() => window.playerFilm.world.cue), 'bloom');
  await seek(films.zt.pickup + 11.823);
  assert.equal((await media()).playing.length, 0);
  await shot('short');
  await press('c');
  assert.equal((await media()).words, 'false');
  await click('#cc');
  assert.equal((await media()).words, 'true');
  await click('#switch-cut');
  await start('nightTrack');
  assert.ok(Math.abs((await media()).length - 190.704) < 0.001);
  await press('Space');
  await seek(98.871);
  await shot('full');
  assert.equal(await page.locator('#sequence').textContent(), '唱歌的邮筒');
  await press('v');
  assert.equal((await snapshot()).where, 141);
  assert.equal((await media()).playing.length, 0);
  await click('#watch-full');
  await start('nightTrack');
  await seek(190.59);
  await page.waitForFunction(() => document.getElementById('nightTrack').currentTime < 2);
  await click('#switch-cut');
  await start('ztTrack');
  await press('Space');
  await seek(films.zt.pickup + 8.052);
  await click('#visit');
  assert.equal((await snapshot()).where, 135);
  assert.equal((await snapshot()).active, true);
  assert.equal((await media()).playing.length, 0);
  await click('#watch-full');
  await start('nightTrack');
  await seek(92.362);
  await page.waitForTimeout(129);
  await click('#visit');
  await start('nightTrack');
  assert((await media()).times[0] >= 92.29);
  await press('b');
  assert.equal((await media()).playing.length, 0);
  console.log('Map, navigation, both rides, scene replay and both song edits OK');

  await page.evaluate(() => window.tour.enter(102));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(457);
  await shot('mobile');
  const pad = await page.locator('#pad').boundingBox();
  assert.ok(pad?.width > 49);
  const before = await snapshot();
  const c = await page.context().newCDPSession(page);
  const touch = (type, pts) =>
    c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  const x = pad.x + pad.width * 0.5,
    y = pad.y + pad.height * 0.5;
  await touch('touchStart', [[x, y]]);
  await touch('touchMove', [[x, y - 42]]);
  await page.waitForTimeout(493);
  await touch('touchEnd', []);
  assert.ok((await snapshot()).pos[2] < before.pos[2] - 0.18);
  await touch('touchStart', [[262, 353]]);
  await touch('touchMove', [[185, 323]]);
  await touch('touchEnd', []);
  assert.ok(Math.abs((await snapshot()).yaw - before.yaw) > 0.16);
  await click('#map-button');
  await checkMap('midnight', 46);
  await shot('mobile-map');
  await click('[data-place="138"]');
  assert.equal((await snapshot()).where, 138);
  await shot('mobile-rain');
  await click('#watch');
  await start('ztTrack');
  await press('Space');
  await seek(1.715);
  assert.match(await page.locator('#phone-now').textContent(), /Codex/);
  assert.equal(await page.locator('#phone-next').textContent(), films.zt.chapters[1][1]);
  await click('#phone-next');
  assert.doesNotMatch(await page.locator('#phone-lines').textContent(), new RegExp(films.zt.lyrics[0].text));
  await click('#phone-next');
  assert.equal(await page.locator('#phone-now').textContent(), films.zt.lyrics[0].text);
  const line = films.zt.lyrics[2];
  await seek(line.strikes[7] + 0.02);
  assert.equal(await page.locator('#phone-now .sung').count(), 7);
  assert.equal(await page.locator('#phone-now .singing').textContent(), line.text[7]);
  await click('#cc');
  assert.equal(await page.locator('#phone-now span').count(), 0);
  await click('#cc');
  await click('#phone-next');
  assert.equal(await page.locator('#phone-now').textContent(), films.zt.lyrics[3].text);
  for (const [width, height] of [
    [844, 390],
    [320, 667],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(182);
    await seek(line.strikes[10]);
    const { inset, clock, bar } = await page.evaluate(() => ({
      inset: window.playerFilm.captionOffset,
      clock: document.getElementById('readout').offsetHeight,
      bar: document.getElementById('row').scrollWidth,
    }));
    assert.ok(clock < 20 && bar <= width);
    if (height > width) assert.equal(inset, 0);
    else assert.ok(inset > 0);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await click('#switch-cut');
  await start('nightTrack');
  await press('Space');
  await seek(42.718);
  await shot('mobile-film');
  assert.ok((await page.locator('#phone-now').textContent()).includes('雨靴'));
  await click('#phone-next');
  assert.ok((await page.locator('#phone-now').textContent()).includes('早餐'));
  await click('#phone-prev');
  await seek(42.718);
  await click('#visit');
  assert.equal((await snapshot()).where, 138);
  for (const [width, height] of [
    [320, 667],
    [375, 812],
    [430, 932],
    [844, 390],
    [1024, 674],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(148);
    const fit = await page.evaluate(() => {
      const rect = (id) => document.querySelector(id).getBoundingClientRect();
      const overlaps = (a, b) => a.top < b.bottom && b.top < a.bottom && a.left < b.right && b.left < a.right;
      return {
        width: document.body.scrollWidth,
        overlap:
          overlaps(rect('.travel-modes'), rect('.trip-actions')) ||
          overlaps(rect('#map-button'), rect('.visit-tools')),
      };
    });
    if (fit.overlap || fit.width > width) await shot('layout-' + width);
    assert.ok(!fit.overlap && fit.width <= width, JSON.stringify({ width, height, fit }));
  }
  const load = await page.evaluate(
    () => performance.getEntriesByType('resource').filter((x) => /^https?:/.test(x.name)).length
  );
  assert.equal(load, 0);
  assert.deepEqual(errors, []);
  console.log('Touch stick and drag, offline audio, six viewport sizes OK');
} finally {
  await browser.close();
}
