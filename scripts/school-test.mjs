// Public app, campus film, same renderer and controls. Exercise every
// camera change, then walk the gates and board the folded plane using E.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openFilm } from './browser.mjs';
import { films } from '../src/film.js';
import { sites } from '../src/visit.js';
const folder = '.renders/school/';
const base = process.env.PREVIEW === '1' ? '.renders/' : '';
mkdirSync(folder, { recursive: true });
const { page, browser, errors } = await openFilm(1280, 1, 'test=1&place=' + films.spring.home);
const active = () => page.evaluate(() => (tour.active ? tour.site.id : playerFilm.movie.world));
const key = (k) => page.keyboard.press(k);
const click = (s) => page.locator(s).click();
const jpeg = (name) => page.screenshot({ path: folder + name + '.jpg', quality: 92 });
const open = async (name, params = '') => {
  const u = pathToFileURL(base + name + '.html');
  u.search = 'test=1&' + params;
  await page.goto(u.href);
};
const seek = async (t) =>
  page.evaluate((t) => {
    const bar = document.getElementById('seek');
    bar.value = t;
    bar.dispatchEvent(new Event('input'));
  }, t);
async function walk(action, points) {
  const report = await page.evaluate(
    ({ points, action }) => {
      const t = window.tour;
      // Point the visitor at each waypoint. Move with the normal velocity,
      // step, gravity, body and rail collision code. Never teleport.
      for (const [x, z] of points) {
        t.yaw = Math.atan2(t.position.x - x, t.position.z - z);
        t.keys.add('KeyW');
        let n = 0;
        while (n++ < 800 && Math.hypot(t.position.x - x, t.position.z - z) > 0.31) {
          if (t.nearby()?.action === action) break;
          t.move(1 / 60);
        }
        t.keys.clear();
        for (let i = 0; i < 18; i++) t.move(1 / 60);
        if (t.nearby()?.action === action) break;
      }
      t.paint();
      return { pin: t.nearby()?.action, at: t.position.toArray(), id: t.site.id };
    },
    { points, action }
  );
  assert.equal(report.pin, action, JSON.stringify(report));
  await page.waitForFunction((a) => tour.cue?.action === a, action);
  await jpeg('gate-' + report.id + '-' + action);
  await key('e');
  if (typeof action === 'number') assert.equal(await active(), action);
}
page.setDefaultTimeout(8500);
try {
  await page.context().setOffline(true);
  await page.waitForFunction(() => window.tour?.active);
  assert.equal(await active(), 17);
  await page.evaluate(() => {
    window.engine = tour.engine;
    window.originalCanvas = tour.canvas;
  });
  await walk(203, [
    [0.623, 10.013],
    [3.216, 8.092],
  ]);
  await jpeg('home');
  await walk(102, [[3.21, 16.18]]);
  await walk(203, [[3.722, 6.138]]);
  await walk(17, [[-3.22, 16.18]]);
  await click('#switch-school');
  await walk('plane', [[3.62, 6.88]]);
  assert.equal(await page.evaluate(() => tour.attached), 'plane');
  await page.waitForFunction(() => tour.position.y > 8);
  const seat = await page.evaluate(() => tour.position.toArray());
  await page.waitForTimeout(580);
  await jpeg('ride');
  assert(Math.hypot(...(await page.evaluate(() => tour.position.toArray())).map((n, i) => n - seat[i])) > 1);
  await key('e');
  assert(await page.evaluate(() => !tour.attached && !tour.fly && tour.position.y < 2));
  await key('r');
  await walk(240, [
    [0, 5.8],
    [0, -4.8],
  ]);
  const standing = await page.evaluate(() => [tour.yaw, tour.pitch, ...tour.position.toArray()]);
  await key('e');
  await page.waitForFunction(() => tour.w.performing && tour.pose() > 0.15);
  assert.deepEqual(await page.evaluate(() => [tour.yaw, tour.pitch, ...tour.position.toArray()]), standing);
  await key('m');
  await click('[data-place="238"]');
  assert.equal(await active(), 238);
  await click('#watch-here');
  assert.equal(await active(), 'sun');
  await key('Space');
  assert(
    Math.abs((await page.evaluate(() => playerFilm.time)) - (sites.get(238).scene.start + films.sun.pickup)) < 1
  );
  await key('c');
  assert.equal(await page.evaluate(() => playerFilm.showLyrics), false);
  await key('c');
  assert.equal(await page.evaluate(() => playerFilm.showLyrics), true);
  const movie = films.sun;
  const edition = movie.world;
  assert.equal(await active(), edition);
  const seen = await page.evaluate(
    (shots) =>
      shots.map((t) => {
        const bar = document.getElementById('seek');
        bar.value = t;
        bar.dispatchEvent(new Event('input'));
        const f = playerFilm;
        if (f.engine !== engine || f.engine.r.domElement !== originalCanvas) throw Error('renderer changed');
        if (!f.world.camera.matrixWorld.elements.every(Number.isFinite)) throw Error('invalid view at ' + t);
        return f.index + 1;
      }),
    movie.shots.map((s) => s.hit)
  );
  assert.deepEqual(
    seen,
    movie.shots.map((s) => s.number)
  );
  const checkpoints = movie.shots;
  for (const shot of checkpoints) {
    const place = shot.place;
    await seek(shot.hit);
    await key('v');
    const actual = await page.evaluate(() => ({
      id: tour.site.id,
      world: tour.story,
      t: tour.w.director?.t ?? tour.pose() - tour.offset,
      onFoot: !tour.fly && tour.active,
      stable: tour.engine === engine && tour.canvas === originalCanvas,
    }));
    assert.equal(actual.id, place, JSON.stringify([shot.number, actual]));
    assert(actual.onFoot && actual.stable && actual.world === edition);
    assert(Math.abs(actual.t - (shot.hit - (movie.pickup || 0))) < 0.001, JSON.stringify([shot.hit, actual]));
    await key('v');
    const ok = await page.evaluate(
      (t) =>
        !tour.active &&
        playerFilm.engine === engine &&
        Math.abs(playerFilm.time - t) < 0.001 &&
        [...document.querySelectorAll('audio')].every((a) => a.paused),
      shot.hit
    );
    assert(ok, '暂停续播 ' + edition + ' #' + shot.number);
  }
  console.log(edition, seen.length + ' 个动作落点，' + checkpoints.length + ' 次暂停进入实景并原位返回。');
  const online = await page.evaluate(
    () => performance.getEntriesByType('resource').filter((e) => /^https?:/.test(e.name)).length
  );
  assert.equal(online, 0);
  await open(movie.title);
  assert.equal(await active(), 203);
  await click('#watch');
  const recorded = await page.evaluate(() => sunTrack.hasAttribute('src'));
  if (recorded) {
    await page.waitForFunction(() => !sunTrack.paused && sunTrack.currentTime > 0.15);
    await seek(33.467);
    await page.waitForFunction(() => Math.abs(sunTrack.currentTime - 33.467) < 0.5);
    await key('v');
    const t = await page.evaluate(() => sunTrack.currentTime);
    await page.waitForFunction((t) => sunTrack.currentTime > t + 0.3, t);
    await key('v');
    assert(await page.evaluate(() => !sunTrack.paused && Math.abs(playerFilm.time - sunTrack.currentTime) < 0.13));
    assert(
      await page.evaluate(() => [...document.querySelectorAll('audio')].filter((a) => !a.paused).length === 1)
    );
  } else {
    assert(await page.locator('#volume').isDisabled());
    await page.waitForFunction(() => playerFilm.time > 0.12);
  }
  await key('Space');
  for (const t of [5.6, 11.4, 31.04, 50.8, 56.2, 59.04, 64.21, 82.934, 131.905, 147.8, 153.1, 158.552, 161.66]) {
    await seek(t);
    await jpeg('screen-' + t);
  }
  await open('index', 'film=sun&t=132.8');
  assert.equal(await active(), 'sun');
  await key('v');
  assert.equal(await active(), 252);
  await open(movie.title, 'place=handUp');
  assert.equal(await active(), 251);
  await open(movie.title, 'place=203');
  assert.equal(await active(), films.school.home);
  await key('m');
  const cards = await page
    .locator('#places [data-place]')
    .evaluateAll((nodes) => nodes.map((n) => Number(n.dataset.place)));
  assert.deepEqual(cards, [films.school.home, ...new Set(movie.ids)]);
  assert.equal(cards.length, 35, '校门和全部实景');
  assert.equal(await page.evaluate(() => tour.track.id), films.sun.track);
  assert.deepEqual(errors, []);
  console.log('实走入口、乘纸飞机、单画布、音频续播、原位置返回和校园地图通过。');
} catch (e) {
  await jpeg('error');
  console.error(
    await page.evaluate(() => ({
      id: tour?.site.id,
      story: tour?.story,
      at: tour?.position.toArray(),
      action: tour?.cue?.action,
    }))
  );
  throw e;
} finally {
  await browser.close();
}
