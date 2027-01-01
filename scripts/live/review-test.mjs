import { openFilm } from '../browser.mjs';
import { title } from '../../src/live/story.js';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const vertical = process.env.MOTION === '1';
const dir = '.renders/encore/qa/';
mkdirSync(dir, { recursive: true });
const file = pathToFileURL(resolve(title + (vertical ? '-动作复查.html' : '-复盘.html'))).href;
const { browser, page, errors } = await openFilm(1440, 1, true, file);
const snap = (id) =>
  page.screenshot({
    path: dir + (vertical ? 'motion-' : 'review-') + id + '.jpg',
    type: 'jpeg',
    quality: 92,
    fullPage: false,
  });
const status = () =>
  page.evaluate(() => {
    const v = document.querySelector('video');
    const test = (id) => {
      const canvas = document.getElementById(id);
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.canvas.width = 48;
      ctx.canvas.height = 27;
      ctx.drawImage(canvas, 0, 0, 48, 27);
      return Array.from(ctx.getImageData(0, 0, 48, 27).data).reduce((s, v, i) => s + (i % 4 !== 3 ? v : 0), 0);
    };
    return {
      at: v.currentTime,
      first: test('a'),
      last: test('b'),
      name: document.querySelector('#reel').innerText,
      selected: document.querySelector('#choices [aria-current=true] b').innerText,
      atFrame: +document.querySelector('input').value,
      duration: v.duration,
      playing: !v.paused,
      speed: v.playbackRate,
      loop: v.loop,
      location: document.querySelector('#walk').href,
      frame: document.querySelector('#goto').href,
      ready:
        v.readyState >= 2 &&
        v.videoWidth === document.querySelector('#a').width * 2 &&
        v.videoHeight === document.querySelector('#a').height,
    };
  });
const decoded = () =>
  page.waitForFunction(() => {
    const v = document.querySelector('video');
    return (
      !v.seeking &&
      v.readyState >= 2 &&
      v.videoWidth === document.querySelector('#a').width * 2 &&
      v.videoHeight === document.querySelector('#a').height
    );
  });
const layouts = [];
try {
  page.setDefaultTimeout(12000);
  await decoded();
  const first = await status();
  console.log('first', first);
  assert(first.first > 100000 && first.last > 100000);
  assert.equal(first.name, vertical ? '长音换字' : '鼓面上色');
  assert.equal(first.speed, vertical ? 0.5 : 1);
  if (vertical) {
    assert.equal(await page.textContent('#seekTime'), '00:35.783');
    assert(first.frame.includes('film=encore&t=35.783'));
    assert.equal(await page.locator('#numbers tr').count(), 3);
    assert.equal(await page.locator('#line polyline').count(), 2);
    assert.equal(await page.locator('#here').evaluate((p) => p.style.visibility), 'visible');
  }
  assert.equal(first.name, first.selected);
  for (const w of [1440, 1070, 810, 390, 320]) {
    const h = w > 1100 ? 940 : w > 460 ? 820 : 844;
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => document.fonts.ready);
    const issue = await page.evaluate(() => {
      const list = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) list.push('overflow');
      for (const b of document.querySelectorAll('button,a,figure,aside,canvas,input')) {
        const r = b.getBoundingClientRect();
        if (!r.width) continue;
        if (r.x < -0.2 || r.right > innerWidth + 0.2) list.push([b.id || b.tagName, r.x, r.right]);
        if (b.matches('a,button') && b.scrollWidth > b.clientWidth + 2) list.push(['clipped', b.innerText]);
      }
      return list;
    });
    layouts.push([w, issue]);
    if (w === 1440 || w === 390) {
      await snap(w);
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
      assert(
        await page.evaluate(() => Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight) < 2)
      );
      await snap(w + '-end');
      if (vertical) {
        await page.locator('#changes').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await snap(w + '-data');
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
  }
  console.log('layout', JSON.stringify(layouts));
  await page.setViewportSize({ width: 1280, height: 820 });
  const items = page.locator('#choices button');
  assert.equal(await items.count(), 8);
  for (let i = 0; i < 8; i++) {
    await items.nth(i).click();
    await page.waitForFunction(() => {
      const v = document.querySelector('video');
      return v.currentTime > 0.19 && !v.paused && v.readyState >= 2;
    });
    const a = await status();
    assert(a.ready && a.name === a.selected && a.first !== a.last);
    await page.waitForFunction((t) => document.querySelector('video').currentTime > t + 0.132, a.at);
    const b = await status();
    assert(a.first !== b.first && a.last !== b.last);
    await page.keyboard.press('Space');
    await decoded();
    const paused = await status();
    assert(!paused.playing);
    await page.keyboard.press('ArrowRight');
    await decoded();
    const step = await status();
    assert.equal(step.atFrame, paused.atFrame + 1);
    await page.locator('#prev').click();
    await decoded();
    const back = await status();
    assert.equal(back.atFrame, paused.atFrame);
    assert.equal(back.first, paused.first);
    assert.equal(back.last, paused.last);
    console.log(i + 1, b.name, b.duration, step.atFrame);
  }
  if (vertical) {
    await page.locator('#jumpSail').click();
    await decoded();
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0.1);
    const quarter = await status();
    assert(quarter.playing && quarter.speed === 0.25 && quarter.name === '长音换字');
    await page.locator('#speed').click();
    assert.equal((await status()).speed, 1);
  }
  await page.locator('[data-side="after"]:is(button)').click();
  assert(!(await page.isVisible('#a')) && (await page.isVisible('#b')));
  await page.locator('[data-side="before"]:is(button)').click();
  assert((await page.isVisible('#a')) && !(await page.isVisible('#b')));
  await page.locator('#jumpBowl').click();
  await decoded();
  const slowed = await status();
  assert.equal(slowed.speed, 0.5);
  assert.equal(slowed.name, '体育场开灯');
  await page.waitForFunction(() => document.querySelector('video').currentTime > 0.534);
  await page.locator('#play').click();
  await page.locator('#loop').click();
  assert(!(await status()).loop);
  const files = await page.locator('a[href]').evaluateAll((arr) => arr.map((a) => a.getAttribute('href')));
  for (const link of files) if (!link.startsWith('#')) assert(existsSync(link.split('?')[0]), link);
  assert.equal(
    await page.evaluate(
      () => performance.getEntriesByType('resource').filter((e) => e.name.startsWith('http')).length
    ),
    0
  );
  await page.locator('#walk').click();
  await page.waitForFunction(() => document.body.classList.contains('exploring'));
  assert.equal(await page.textContent('#place-name'), '跨年体育场');
  assert.deepEqual(errors, []);
  assert(layouts.every(([, r]) => !r.length));
  console.log('八段对照播放、逐帧前后、单画面、慢放、链接和手机布局通过。');
} finally {
  await browser.close();
}
