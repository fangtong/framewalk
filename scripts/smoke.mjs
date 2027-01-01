import { openFilm } from './browser.mjs';
import { strict as assert } from 'node:assert';
import { mkdir } from 'node:fs/promises';
await mkdir('.renders', { recursive: true });
const { page, browser, errors } = await openFilm(1152, 1, 'film=spring');
const state = () =>
  page.evaluate(() => {
    const el = (id) => document.getElementById(id);
    const a = el('track');
    return {
      t: a.currentTime,
      position: Number(el('seek').value),
      paused: a.paused,
      muted: a.muted,
      loop: el('loop').getAttribute('aria-pressed'),
      title: el('sequence').textContent,
      duration: a.duration,
      local: a.src.startsWith('blob:'),
      size: document.querySelector('canvas').width,
      scroll: document.body.scrollWidth,
      screen: window.innerWidth,
      hidden: el('stage').hidden,
    };
  });
try {
  await page.waitForTimeout(830);
  console.log('loaded', await state());
  console.log(
    await page.evaluate(() => [
      document.getElementById('track').readyState,
      document.getElementById('track').error?.message,
      document.getElementById('track').src.length,
      document.getElementById('hint').hidden,
    ])
  );
  if ((await state()).paused) await page.locator('#hint').click({ timeout: 2000 });
  await page.waitForFunction(() => document.getElementById('track').currentTime > 0.35, null, { timeout: 6000 });
  let playing = await state();
  console.log('started', playing);
  assert.ok(!playing.hidden && playing.position > 0);
  const instrumental = process.env.SPRING_INSTRUMENTAL === '1';
  assert.equal(await page.locator('#cc').evaluate((el) => el.hidden), instrumental);
  if (!instrumental) {
    assert.ok(await page.locator('#track').evaluate((el) => el.src.startsWith('data:audio/mp4;base64,')));
    assert.ok(Math.abs(playing.duration - 90.88) < 0.01);
  } else {
    assert.ok(Math.abs(playing.duration - 90.9) < 0.12);
  }
  await page.keyboard.press('Space');
  await page.waitForTimeout(148);
  const stop = await state();
  assert.ok(stop.paused);
  await page.keyboard.press('m');
  assert.equal((await state()).muted, !stop.muted);
  await page.keyboard.press('ArrowRight');
  assert.ok((await state()).position >= stop.position + 4.89);
  await page.keyboard.press('l');
  assert.equal((await state()).loop, 'false');
  const bounds = await page.locator('#seek').boundingBox();
  await page.mouse.click(bounds.x + bounds.width * 0.5095, bounds.y + 9);
  await page.waitForTimeout(157);
  const seek = await state();
  console.log('scrub', seek);
  assert.equal(seek.title, '稳稳接住');
  await page.screenshot({ path: '.renders/player.png' });
  await page.keyboard.press('Space');
  await page.waitForTimeout(340);
  assert.ok((await state()).position > seek.position + 0.14);
  await page.setInputFiles('#file', 'assets/spring.mp3');
  await page.waitForTimeout(285);
  console.log('drop', await state());
  assert.ok((await state()).local);
  await page.keyboard.press('o');
  assert.equal((await state()).local, false);
  await page.keyboard.press('Space');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(366);
  const mobile = await state();
  assert.equal(mobile.scroll, mobile.screen);
  await page.keyboard.press('r');
  await page.keyboard.press('ArrowRight');
  await page.screenshot({ path: '.renders/mobile.png' });
  await page.setViewportSize({ width: 1140, height: 757 });
  await page.keyboard.press('l');
  await page.keyboard.press('Space');
  await page.keyboard.press('End');
  await page.waitForTimeout(285);
  const end = await state();
  console.log('loop', end);
  assert.ok(end.position < 1.8 && !end.paused);
  assert.equal(errors.length, 0);
  console.log('PLAYER OK');
} finally {
  await browser.close();
}
