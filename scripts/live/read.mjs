import { openFilm } from '../browser.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { places, title } from '../../src/live/story.js';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const file = pathToFileURL(resolve(title + '-图文剧本.html')).href;
const { browser, page, errors } = await openFilm(1440, 1, true, file);
const dir = '.renders/live/program/';
await mkdir(dir, { recursive: true });
page.setDefaultTimeout(8500);
const picture = (name) => page.screenshot({ path: dir + name + '.jpg', quality: 92, type: 'jpeg' });
const go = async (id) =>
  page.evaluate(async (id) => {
    const pane = document.getElementById(id);
    pane.scrollIntoView({ block: 'start', behavior: 'instant' });
    await Promise.all([...pane.querySelectorAll('img')].map((im) => im.decode()));
  }, id);
try {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.cast article').count(), 4);
  assert.equal(await page.locator('.act').count(), 9);
  assert.equal(await page.locator('.buttons button').count(), places.length);
  await picture('cover');
  await go('act7');
  await picture('arena');
  await page.locator('#act7 .listen').click();
  await page.waitForFunction(
    () => document.getElementById('song').currentTime > 136.05 && !document.getElementById('song').paused
  );
  assert.equal(await page.getAttribute('#follow', 'aria-pressed'), 'true');
  await page.evaluate(() => {
    let s = document.getElementById('seek');
    s.value = 151;
    s.dispatchEvent(new Event('input'));
  });
  await page.waitForFunction(() => document.querySelector('#act7 .plate').dataset.stage === '42');
  await page.click('#toggle');
  assert(await page.evaluate(() => document.getElementById('song').paused));
  assert.equal(await page.textContent('#locate b'), '轮到你唱');
  const all = await page.evaluate(async () => {
    const jumps = [];
    for (const btn of document.querySelectorAll('.buttons button')) {
      btn.click();
      const panel = btn.closest('.plate'),
        img = panel.querySelector('img');
      await Promise.race([
        img.decode(),
        new Promise((_, reject) => setTimeout(() => reject(Error('剧照加载失败 ' + img.alt)), 3000)),
      ]);
      const site = new URL(panel.querySelector('.enter').href),
        board = new URL(panel.querySelector('.board').href);
      jumps.push([site.searchParams.get('place'), +board.hash.slice(1), img.alt, img.naturalWidth]);
    }
    return jumps;
  });
  assert.deepEqual(
    all,
    places.map((s) => [s.id, s.first + 1, s.name, 960])
  );
  const issues = [];
  for (const width of [1440, 1024, 875, 760, 600, 390, 360, 320]) {
    await page.setViewportSize({ width, height: width > 740 ? 810 : 844 });
    await go('act5');
    const r = await page.evaluate(() => ({
      body: document.body.scrollWidth,
      header: document.querySelector('header').scrollWidth,
      player: document.querySelector('.bar').scrollWidth,
      client: innerWidth,
      menu: document.querySelector('.contents').scrollWidth,
    }));
    if (r.body > r.client || r.header > r.client || r.player > r.client) issues.push(r);
    if (width === 390) {
      await picture('mobile');
      await go('top');
      await picture('mobile-top');
    }
  }
  await page.setViewportSize({ width: 1200, height: 700 });
  await go('act7');
  await page.locator('button[data-stage="42"]').click();
  await page.locator('#act7 .enter').click();
  await page.locator('body.exploring').waitFor();
  assert.equal(await page.textContent('#place-name'), '轮到你唱');
  await page.goto(file + '#act5');
  await page.locator('button[data-stage="32"]').click();
  await page.locator('#act5 .board').click();
  await page.waitForFunction(() => document.querySelector('#shotid')?.textContent === '068');
  assert.deepEqual(errors, []);
  assert.deepEqual(issues, []);
  console.log('图文剧本 9 幕、48 张剧照及舞台链接匹配。原声、跟读、分镜与手机布局均通过。');
} finally {
  await browser.close();
}
