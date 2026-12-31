import { mkdirSync } from 'node:fs';
import { openFilm } from '../browser.mjs';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

// Exercise actual pointer capture, pinch and touch targeting in a mobile browser
// context. The check uses Chromium's touch protocol, not a simulated mouse click.
const folder = '.renders/school/';
mkdirSync(folder, { recursive: true });
const url = pathToFileURL((process.env.PREVIEW === '1' ? '.renders/' : '') + '太阳当空照.html');
url.search = 'test=1';
const { browser, errors } = await openFilm(640, 0, 'test=1');
try {
  const ctx = await browser.newContext({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5300);
  page.on('pageerror', (e) => errors.push(String(e)));
  await ctx.setOffline(true);
  await page.goto(url.href);
  await page.waitForFunction(() => window.tour?.active);
  const wire = await ctx.newCDPSession(page);
  const drag = async (from, to) => {
    const point = (type, coords) =>
      wire.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: coords.map(([x, y], id) => ({ id, x, y, force: 1 })),
      });
    await point('touchStart', from);
    for (let i = 1; i <= 8; i++) {
      await point(
        'touchMove',
        from.map((p, j) => p.map((v, k) => v + ((to[j][k] - v) * i) / 8))
      );
      await page.waitForTimeout(26);
    }
    await point('touchEnd', []);
  };
  const tap = (id) => page.locator('#' + id).tap();
  const grab = async (name) =>
    page.screenshot({ type: 'jpeg', quality: 91, scale: 'css', path: folder + name + '.jpg' });
  const view = () =>
    page.evaluate(() => ({
      r: tour.zoom,
      az: tour.yaw,
      target: tour.position.toArray(),
      id: tour.site.id,
    }));
  const checkButtons = async (buttons) => {
    for (const name of buttons.split(' ')) {
      const status = await page.locator('#' + name).evaluate((b) => {
        const { x, y, width, height } = b.getBoundingClientRect();
        const p = document.elementFromPoint(x + width * 0.5, y + height * 0.5);
        return { ok: b === p || b.contains(p), x, y, width, height };
      });
      assert.ok(status.ok, name + ' 被挡住 ' + JSON.stringify(status));
    }
  };
  const card = async (n) => {
    await page.locator('[data-place="' + n + '"]').tap();
    await page.waitForFunction((n) => tour.active && tour.site.id === n, n);
  };
  await grab('touch-home');
  await checkButtons('map-button watch pad up walk fly');
  const a = await view();
  assert.equal(a.id, 203);
  await drag([[275, 440]], [[145, 390]]);
  const b = await view();
  assert.ok(Math.abs(a.az - b.az) > 0.3);
  await drag(
    [
      [146, 419],
      [241, 419],
    ],
    [
      [96, 419],
      [294, 419],
    ]
  );
  assert.ok((await view()).r < b.r * 0.7);
  const pad = await page.locator('#pad').boundingBox();
  await drag([[pad.x + 51, pad.y + 51]], [[pad.x + 89, pad.y + 46]]);
  const c = await view();
  assert.ok(Math.hypot(...c.target.map((x, i) => x - b.target[i])) > 0.16);
  assert.equal(await page.evaluate(() => tour.pad.x), 0);
  await tap('home-button');
  assert.deepEqual(await view(), a);
  await tap('fly');
  await checkButtons('up down pad');
  await tap('walk');
  await tap('map-button');
  await grab('touch-map');
  await card(238);
  await page.waitForFunction(() => tour.cue?.action === 'replay');
  await checkButtons('map-button watch-here interact home-button photo-button pad up');
  await tap('interact');
  await page.waitForFunction(() => tour.w.performing);
  await grab('touch-shadow');
  await checkButtons('map-button watch-here home-button photo-button pad up');
  await tap('watch-here');
  await page.waitForFunction(() => !tour.active && playerFilm.time > 29.76);
  await tap('play');
  const t = await page.evaluate(() => playerFilm.time);
  assert(t < 32.3, '从影子长街走进对应的分镜');
  await checkButtons('phone-now phone-next play cc visit switch-cut');
  await tap('phone-next');
  const next = await page.evaluate(() => playerFilm.time);
  assert(next > t);
  await grab('touch-caption');
  await tap('cc');
  assert.equal(await page.evaluate(() => playerFilm.showLyrics), false);
  await tap('cc');
  await tap('visit');
  assert.equal((await view()).id, 238);
  await tap('watch-here');
  assert(Math.abs((await page.evaluate(() => playerFilm.time)) - next) < 0.05);
  await tap('switch-cut');
  await card(234);
  await page.waitForFunction(() => tour.cue?.action === 'replay');
  await grab('touch-portrait');
  await checkButtons('map-button interact watch walk fly photo-button pad up');
  const download = page.waitForEvent('download');
  await tap('photo-button');
  const saved = await download;
  const name = folder + 'photo-test.png';
  await saved.saveAs(name);
  const pixels = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-i',
    name,
    '-vf',
    'scale=60:80:flags=area',
    '-pix_fmt',
    'gray',
    '-f',
    'rawvideo',
    '-',
  ]);
  assert.ok(Math.max(...pixels) - Math.min(...pixels) > 125);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(240);
  await grab('touch-wide');
  await checkButtons('map-button interact watch home-button photo-button pad up');
  await tap('map-button');
  await grab('touch-wide-map');
  await card(251);
  await tap('watch-here');
  await page.waitForFunction(() => !tour.active && playerFilm.time > 155.01);
  await tap('play');
  await grab('touch-film');
  await checkButtons('visit play switch-cut cc fullscreen');
  await page.setViewportSize({ width: 360, height: 740 });
  await page.waitForTimeout(220);
  await checkButtons('visit play switch-cut cc phone-now');
  await tap('switch-cut');
  await card(217);
  await grab('touch-awake');
  await tap('map-button');
  await page.locator('[data-park="spring"]').tap();
  await card(17);
  assert.equal(
    await page.evaluate(() => [...document.querySelectorAll('audio')].filter((a) => !a.paused).length),
    0
  );
  assert.deepEqual(errors, []);
  console.log('真触控事件通过。拖动、双指缩放、摇杆、步行、飞行、拍照、横竖屏、歌词定位、进出影片及跨场景地图。');
} catch (err) {
  const p = browser.contexts().at(-1).pages().at(-1);
  await p.screenshot({ type: 'jpeg', scale: 'css', path: folder + 'error-touch.jpg' });
  throw err;
} finally {
  await browser.close();
}
