import { strict as assert } from 'node:assert';
import { openFilm } from '../browser.mjs';
import { pathToFileURL } from 'node:url';
import { films, parks, movieFor } from '../../src/film.js';
import { sites } from '../../src/visit.js';
import { shotAt } from './edition.mjs';
import { mkdirSync } from 'node:fs';
const folder = '.renders/school/';
mkdirSync(folder, { recursive: true });
const prefix = process.env.PREVIEW === '1' ? '.renders/' : '';
const { page, browser, errors } = await openFilm(1280, 1, 'test=1', pathToFileURL(prefix + 'index.html'));
const click = (selector) => page.locator(selector).click();
const key = (k) => page.keyboard.press(k);
const take = (name) => page.screenshot({ path: folder + 'tour-' + name + '.jpg', quality: 90 });
const seek = (t) =>
  page.locator('#seek').evaluate((bar, t) => {
    bar.value = t;
    bar.dispatchEvent(new Event('input', { bubbles: true }));
  }, t);
const recorded = await page.locator('#sunTrack').evaluate((a) => a.hasAttribute('src'));
const playing = async (track) => {
  if (track === 'sunTrack' && !recorded) {
    assert(await page.evaluate(() => [...document.querySelectorAll('audio')].every((a) => a.paused)));
    if (!(await page.evaluate(() => tour.active))) {
      const previous = await songTime();
      await page.waitForFunction((pos) => +document.getElementById('seek').value > pos + 0.066, previous);
    }
    return;
  }
  await page.waitForFunction((id) => {
    const a = document.getElementById(id);
    return a.readyState >= 2 && !a.paused && a.currentTime > 0.11;
  }, track);
  assert.deepEqual(
    await page.evaluate(() =>
      Array.from(document.querySelectorAll('audio'))
        .filter((a) => !a.paused)
        .map((a) => a.id)
    ),
    [track]
  );
};
const id = () => page.evaluate(() => tour.site.id);
const songTime = () =>
  page.evaluate(() =>
    sunTrack.hasAttribute('src') ? sunTrack.currentTime : +document.querySelector('#seek').value
  );
const act = (place) => click('[data-place="' + place + '"]');
const tab = (world) => click('button[data-park="' + world + '"]');
const checkFit = async () => {
  const result = await page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const overlap = (a, b) =>
      Math.min(a.right, b.right) > Math.max(a.left, b.left) &&
      Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);
    return [
      document.body.scrollWidth > innerWidth,
      overlap(r('.visit-tools'), r('#map-button')),
      overlap(r('.world-links'), r('.visit-tools')),
      overlap(r('.trip-actions'), r('.travel-modes')),
    ];
  });
  assert.deepEqual(result, [false, false, false, false], JSON.stringify([page.viewportSize(), result]));
};
page.setDefaultTimeout(6000);
try {
  await page.waitForFunction(() => window.tour?.active);
  await page.evaluate(() => {
    window.firstEngine = tour.engine;
    window.firstCanvas = tour.canvas;
  });
  // Test the actual home shortcuts. The map can list a world even when
  // the home toolbar has no way to get back to it.
  const checkLinks = async (current) => {
    assert.equal(await id(), current.home);
    const links = await page.locator('.world-link:visible').evaluateAll((items) =>
      items.map((item) => Number(item.dataset.dest))
    );
    assert.deepEqual(links, parks.filter((movie) => movie !== current).map((movie) => movie.home));
    await checkFit();
  };
  await checkLinks(films.midnight);
  await click('#switch-spring');
  await checkLinks(films.spring);
  await click('#switch-concert');
  for (const movie of parks.filter((park) => park !== films.concert)) {
    await checkLinks(films.concert);
    await click('#switch-' + movie.world);
    await checkLinks(movie);
    await click('#switch-concert');
  }
  await checkLinks(films.concert);
  await click('#watch-encore');
  assert.equal(await page.evaluate(() => playerFilm.movie.world), 'encore');
  await key('v');
  await click('#switch-spring');
  await checkLinks(films.spring);
  if (await page.evaluate(() => tour.music)) await key('b');
  await click('#switch-school');
  assert.equal(await id(), films.school.home);
  assert.equal(await page.evaluate(() => tour.story), 'sun');
  await take('home');
  await key('m');
  assert.equal(await page.locator('[data-park]').count(), parks.length);
  for (const film of parks) {
    await tab(film.world);
    const count = [...sites.keys()].filter((k) => movieFor(k) === film).length;
    assert.equal(await page.locator('#places [data-place]').count(), count);
    assert.equal(await page.locator('#places img').count(), count);
    await page.locator('#places img').evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())));
  }
  await tab('school');
  const campusIDs = await page
    .locator('#places [data-place]')
    .evaluateAll((cards) => cards.map((b) => Number(b.dataset.place)));
  assert.deepEqual(campusIDs, [films.school.home, ...films.sun.destinations]);
  assert.equal(new Set(campusIDs).size, 35);
  for (const place of campusIDs) {
    const mate = sites.get(place).mate;
    if (mate != null) assert(campusIDs.includes(mate), '对照地点不存在 ' + mate);
  }
  await take('map');
  await act(238);
  const before = await page.evaluate(() => tour.position.clone().toArray());
  await page.keyboard.down('w');
  await page.waitForTimeout(268);
  await page.keyboard.up('w');
  assert.notDeepEqual(await page.evaluate(() => tour.position.toArray()), before);
  await key('r');
  await click('#walk');
  assert.equal(await page.evaluate(() => tour.fly), false);
  await key('r');
  await key('e');
  assert(await page.evaluate(() => tour.pose() < 0.92));
  await click('#map-button');
  await click('#shortcuts [data-action="246"]');
  assert.equal(await id(), 246);
  await take('matched');
  await click('#watch');
  await playing('sunTrack');
  await key('Space');
  for (const t of [0.01, 7.15, 38.97, 49.67, 73.52, 86.71, 103.49, 128.86, 143.82, 155.72]) {
    await seek(t);
    assert.equal(await page.evaluate(() => playerFilm.index + 1), shotAt(t).number);
    await key('v');
    assert.equal(await id(), shotAt(t).place);
    assert(
      Math.abs(
        (await page.evaluate(() => tour.w.director?.t ?? tour.pose() - tour.offset)) - (t - films.sun.pickup)
      ) < 0.012
    );
    await key('v');
    assert(await page.evaluate(() => sunTrack.paused && !tour.active));
    assert(Math.abs((await songTime()) - t) < 0.012);
  }
  await seek(77);
  await key('Space');
  await playing('sunTrack');
  await key('v');
  const pos = await songTime();
  await page.waitForTimeout(335);
  if (recorded) assert((await songTime()) > pos + 0.11);
  await key('v');
  await playing('sunTrack');
  assert((await songTime()) > pos);
  await click('#switch-cut');
  await act(251);
  await playing('sunTrack');
  assert.equal(await id(), 251);
  await key('e');
  await page.waitForFunction(() => tour.w.performing);
  await click('#watch-here');
  await playing('sunTrack');
  assert.equal(await page.evaluate(() => playerFilm.movie.world), 'sun');
  await key('v');
  await click('#switch-midnight');
  if (!recorded) await key('b');
  await playing('nightTrack');
  assert.equal(await id(), 102);
  await click('#switch-spring');
  await playing('track');
  await click('#switch-school');
  await playing('sunTrack');
  if (recorded) await key('b');
  assert(await page.evaluate(() => Array.from(document.querySelectorAll('audio')).every((a) => a.paused)));
  for (const world of [films.school]) {
    const records = await page.evaluate(
      (ids) =>
        ids.map((id) => {
          tour.enter(id);
          const p = tour.position,
            c = tour.camera;
          return {
            id,
            ok:
              !tour.fly &&
              !tour.city.intersects(p.x, p.z, p.y - 1.56, p.y + 0.047) &&
              tour.city.canFly(p.x, p.y, p.z) &&
              c.matrixWorld.elements.every(Number.isFinite),
            shot: tour.w.director?.shot.number,
            context: tour.engine === firstEngine && tour.canvas === firstCanvas,
          };
        }),
      world.ids
    );
    assert.deepEqual(
      records.filter((v) => !v.ok || !v.context),
      []
    );
    assert.deepEqual(
      records.map((r) => r.id),
      world.ids
    );
  }
  await page.evaluate(() => tour.enter(217));
  for (const [width, height] of [
    [320, 668],
    [375, 812],
    [390, 844],
    [430, 932],
    [640, 360],
    [704, 375],
    [844, 390],
    [900, 620],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(88);
    await checkFit();
    if (width === 390 || width === 640) {
      await take('home-' + width);
      await click('#map-button');
      await take('map-' + width);
      await key('m');
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await click('#watch-here');
  await playing('sunTrack');
  await key('Space');
  await seek(93.95 + films.sun.pickup);
  assert.equal(await page.locator('#phone-name').textContent(), films.sun.title);
  assert((await page.locator('#phone-now .singing').count()) > 0);
  assert.equal(await page.locator('#volume').isEnabled(), recorded);
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await key(recorded ? 'l' : 'm');
    if (recorded) await key('l');
    await page.waitForSelector('#notice');
    const fits = await page.evaluate(() => {
      const box = (sel) => document.querySelector(sel).getBoundingClientRect();
      const note = box('#notice');
      return (
        note.bottom <= box('#stage canvas').top &&
        note.top >= box('#phone-name').bottom - 1 &&
        note.left >= 0 &&
        note.right <= innerWidth
      );
    });
    assert(fits, '手机提示遮挡标题或画面 ' + width);
    if (width === 390) await take(recorded ? 'watch-notice' : 'watch-silent');
  }
  await page.waitForSelector('#notice', { state: 'hidden' });
  if (recorded) await take('watch-phone');
  await click('#visit');
  assert.equal(await id(), 221);
  assert.equal(await page.evaluate(() => document.querySelectorAll('canvas').length), 1);
  assert(
    await page.evaluate(
      () =>
        tour.engine === firstEngine && tour.canvas === firstCanvas && !tour.engine.r.getContext().isContextLost()
    )
  );
  assert.equal(
    await page.evaluate(
      () => performance.getEntriesByType('resource').filter((x) => /^https?:/.test(x.name)).length
    ),
    0
  );
  // Both scene names and timestamps open the same cut, from any entry.
  const open = async (entry, query) => {
    const url = pathToFileURL(prefix + entry + '.html');
    url.search = 'test=1&' + query;
    await page.goto(url.href);
  };
  await open('太阳当空照', 'place=rig');
  assert.equal(await page.evaluate(() => tour.site.scene.id), 'rig');
  await open('太阳当空照', 't=131.817');
  assert.equal(await page.evaluate(() => playerFilm.world.director.id), 'touch');
  assert(await page.evaluate(() => sunTrack.paused));
  await key('v');
  assert.equal(await page.evaluate(() => tour.site.scene.id), 'touch');
  await open('荒诞乐园', 'film=sun&t=11.35');
  assert.equal(await page.evaluate(() => playerFilm.world.director.id), 'window');
  await open('index', 'place=251');
  assert.equal(await page.evaluate(() => tour.site.scene.id), 'handUp');
  assert.deepEqual(errors, []);
  console.log(
    recorded ? '本地录音' : '无私有音频的静音预览',

    parks.length +
      ' 个世界，同一画布，' +
      sites.size +
      ' 个地图位置，' +
      films.school.ids.length +
      ' 个实地入口，10 处进出暂停帧，续播、音轨和移动布局通过。'
  );
} catch (e) {
  console.error(
    await page.evaluate(() => ({
      title: document.title,
      place: window.tour?.site?.id,
      film: window.playerFilm?.index,
      play: !document.querySelector('#sunTrack').paused,
    }))
  );
  await take('failure');
  throw e;
} finally {
  await browser.close();
}
