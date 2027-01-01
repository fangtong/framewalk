import { openFilm } from '../browser.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { encore, originalTime, setTime, cut } from '../../src/live/encore.js';
import { title, places, intro } from '../../src/live/story.js';
import { colors } from '../../src/live/splashes.js';
import { nearest, unit } from '../../src/live/pulse.js';
import { phraseAt } from '../../src/live/expression.js';

const dir = '.renders/encore/qa';
await mkdir(dir, { recursive: true });
const url = pathToFileURL(resolve((process.env.PREVIEW === '1' ? '.renders/' : '') + title + '-精华版.html')).href;
const { page, browser, errors } = await openFilm(1024, 1, 'test=1&t=0', url, 'encore');
const seek = (t) =>
  page.evaluate((t) => {
    const seek = document.getElementById('seek');
    seek.value = t;
    seek.dispatchEvent(new Event('input', { bubbles: true }));
  }, t);
const photo = (label) => page.screenshot({ type: 'jpeg', quality: 92, path: dir + '/' + label + '.jpg' });
const view = () =>
  page.evaluate(() => {
    const film = window.playerFilm,
      stage = document.getElementById('stage'),
      a = document.getElementById('encoreTrack');
    const bounds = (selector) => {
      const { x, y, right, bottom, width, height } = document.querySelector(selector).getBoundingClientRect();
      return { x, y, right, bottom, width, height };
    };
    return {
      cut: stage.dataset.cut,
      at: a.currentTime,
      paused: a.paused,
      muted: a.muted,
      shot: film.index + 1,
      version: film.movie.world,
      time: film.time,
      vertical: !!film.portrait,
      cc:
        film.showLyrics &&
        !film.externalCaptions &&
        !!film.marquee.active &&
        document.querySelector('#cc').getAttribute('aria-pressed') === 'true',
      canvas: bounds('canvas'),
      bar: bounds('#bar'),
      tour: bounds('#visit'),
      map: bounds('#switch-cut'),
      external: bounds('#phone-lines'),
      loss: film.engine.r.getContext().isContextLost(),
    };
  });
try {
  page.setDefaultTimeout(14000);
  await page.waitForFunction(
    () => window.playerFilm?.index === 0 && document.getElementById('encoreTrack').readyState >= 1
  );
  assert.equal(await page.evaluate(() => document.getElementById('encoreTrack').duration), 60);
  const first = await view();
  assert.equal(first.cut, 'encore');
  assert(first.paused && !first.vertical);
  // Compare the actors in world space, independent of the visitor's lens.
  // Freeze the audio clock within one paint to exclude browser seek latency.
  await page.evaluate(() => {
    window.sampleCast = (w) => {
      const coords = (n) => n.getWorldPosition(n.position.clone()).toArray();
      const nodes = [
        w.lead?.free,
        w.lead?.grille,
        w.guitar?.contact,
        w.guitar?.grip,
        ...(w.keyboard?.tips ?? []),
        ...(w.kit?.tips.map((q) => q.touch) ?? []),
      ];
      return [
        w.beatOffset,
        w.lead?.opening ?? 0,
        w.lead?.at ?? 0,
        w.paintCue?.age ?? 0,
        ...(w.paintCue?.origin.toArray() ?? []),
        ...nodes.filter(Boolean).flatMap(coords),
      ];
    };
  });
  const snaps = [];
  for (const shot of encore.shots) {
    const t = shot.hit;
    await seek(t);
    const picture = await view();
    assert.equal(picture.shot, shot.number);
    assert(!picture.loss);
    const before = await page.evaluate(() => window.sampleCast(window.playerFilm.world));
    await page.keyboard.press('v');
    await page.waitForFunction(() => window.tour.active);
    await page.keyboard.press('b');
    await page.waitForFunction(() => window.tour.music && !window.tour.track.paused);
    const poses = await page.evaluate((at) => {
      const tour = window.tour;
      const sample = () => {
        tour.track.currentTime = at;
        tour.paint();
        return window.sampleCast(tour.w);
      };
      const entry = sample();
      tour.perform('replay');
      return [entry, sample()];
    }, picture.time);
    picture.errors = poses.map((p) => {
      assert.equal(p.length, before.length);
      return Math.max(...p.map((v, i) => Math.abs(v - before[i])));
    });
    assert(
      picture.errors.every((n) => n < 0.001),
      JSON.stringify(picture)
    );
    snaps.push(picture);
    await page.keyboard.press('b');
    await page.keyboard.press('v');
    await page.waitForFunction(() => !window.tour.active && window.playerFilm.index >= 0);
  }
  for (const [i, t] of [2.977, 4.196, 14.832, 20.577, 31.956, 38.927, 49.723, 59.92].entries()) {
    await seek(t);
    await page.keyboard.press('v');
    await page.waitForFunction(() => window.tour.active);
    const site = await page.evaluate(() => [
      window.tour.site.id,
      window.tour.baseClock(),
      window.tour.story,
      window.tour.track.id,
      window.tour.track.currentTime,
    ]);
    assert.equal(site[0], encore.shots.findLast((s) => s.start <= t).place);
    assert(Math.abs(site[1] - setTime(t)) < 0.002);
    assert.equal(site[2], 'encore');
    assert.equal(site[3], 'encoreTrack');
    assert(Math.abs(site[4] - t) < 0.002);
    if (i === 3) {
      // Replaying the ice lake uses the hand pose from the first refrain,
      // but the singer and the colour wave must follow the current take.
      await page.keyboard.press('b');
      await page.waitForFunction(() => window.tour.music && !window.tour.track.paused);
      await page.keyboard.press('e');
      await page.waitForFunction(() => window.tour.w.performing && window.tour.track.currentTime < 20);
      await page.waitForFunction(() => window.tour.track.currentTime >= 20.465);
      const lake = await page.evaluate(() => {
        const w = window.tour.w;
        return [w.concertTime, w.lead.at, w.paintCue.at, w.paintCue.age, w.beatOffset];
      });
      console.log('冰湖重演', lake);
      assert.equal(lake[1], phraseAt(lake[0]).at);
      assert.equal(lake[4], 128);
      assert.equal(lake[2], nearest(colors.bloom[0].at + 128 * unit).at);
      assert(Math.abs(lake[2] + lake[3] + intro - lake[0]) < 1e-6);
      await page.keyboard.press('b');
      await page.waitForFunction(() => !window.tour.music);
    }
    if (i === 2) {
      await page.keyboard.press('x');
      assert.equal(await page.evaluate(() => window.tour.angle), 1);
      await photo('calendar');
    }
    await page.keyboard.press('v');
    await page.waitForFunction(() => !window.tour.active && window.playerFilm.index >= 0);
    const resume = await view();
    assert.equal(resume.version, 'encore');
    assert(resume.paused && Math.abs(resume.time - t) < 0.002);
  }
  await seek(39.329);
  for (const [width, height] of [
    [390, 844],
    [360, 640],
    [430, 932],
    [932, 430],
    [390, 844],
    [1194, 834],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction((v) => !!window.playerFilm.portrait === v, width < height);
    const screen = await view();
    assert(screen.cc && !screen.loss && Math.abs(screen.time - 39.329) < 0.002);
    assert(
      Math.abs(screen.canvas.width / screen.canvas.height - (width < height ? 9 / 16 : 16 / 9)) < 0.008,
      JSON.stringify(screen)
    );
    assert(screen.canvas.right <= width + 0.01 && screen.canvas.bottom <= height + 0.01, JSON.stringify(screen));
    if (width < height) {
      assert.equal(screen.external.height, 0);
      assert(screen.canvas.y >= screen.map.bottom && screen.canvas.y >= screen.tour.bottom);
      assert(screen.bar.y >= screen.canvas.bottom - 0.1);
      assert(screen.bar.bottom <= height + 0.01);
    }
    await photo('screen-' + width);
  }
  await page.keyboard.press('c');
  assert(!(await view()).cc);
  await page.keyboard.press('c');
  assert((await view()).cc);
  await seek(cut - 0.279);
  await page.keyboard.press('Space');
  await page.waitForFunction((t) => window.playerFilm.time > t + 0.28, cut);
  const next = await view();
  assert.equal(next.version, 'encore');
  assert(!next.paused && !next.muted);
  await page.keyboard.press('v');
  await page.waitForFunction(() => window.tour.active && window.tour.music && !window.tour.track.paused);
  const start = await page.evaluate(() => window.tour.track.currentTime);
  await page.waitForFunction((t) => window.tour.track.currentTime > t + 0.317, start);
  const music = await page.evaluate(() => [
    window.tour.track.currentTime,
    window.tour.w.concertTime,
    window.tour.w.venueTime,
  ]);
  assert(Math.abs(originalTime(music[0]) - music[1]) < 0.25);
  await page.keyboard.press('v');
  assert((await view()).time > start);
  await page.keyboard.press('Space');
  await seek(39.632);
  await page.keyboard.press('v');
  await page.keyboard.press('b');
  await page.waitForFunction(() => window.tour.music && !window.tour.track.paused);
  await page.keyboard.press('e');
  await page.waitForFunction(() => window.tour.w.performing);
  const sound = await page.evaluate(() => window.tour.track.currentTime);
  assert(Math.abs(sound - encore.startFor(442)) < 0.95);
  await page.keyboard.press('m');
  await page.waitForFunction(() => document.getElementById('atlas').open);
  assert.equal(await page.locator('#places [data-place]').count(), 48);
  await photo('map');
  await page.locator('#shortcuts button').filter({ hasText: '精华' }).click();
  await page.waitForFunction(() => !window.tour.active && window.playerFilm.movie.world === 'encore');
  await page.keyboard.press('v');
  await page.locator('#watch').click();
  await page.waitForFunction(() => !window.tour.active && window.playerFilm.movie.world === 'live');
  assert(await page.evaluate(() => document.getElementById('encoreTrack').paused));
  await page.goto(url + '?test=1');
  await page.waitForFunction(() => window.playerFilm?.movie.world === 'encore' && window.playerFilm.time > 0.06);
  assert.equal(
    await page.evaluate(
      () => performance.getEntriesByType('resource').filter((e) => e.name.startsWith('http')).length
    ),
    0
  );
  await page.keyboard.press('Space');
  await writeFile(dir + '/screens.json', JSON.stringify(snaps));
  console.log('42 镜进场和重演的动作比对、8 次原位返回、横竖旋转、字幕、地图和录音切换通过。');
  // Step the scene graph at the exact attacks, including the alternative
  // camera angles that use an earlier verse on the same beat.
  const punches = encore.shots.flatMap((s, i) => {
    const delta = encore.segments[i].beatOffset;
    if (s.start < intro - 1.4) return [];
    return (colors[places[s.scene].id] || []).flatMap((e) => {
      const a = delta ? nearest(e.at + delta * unit).at : e.at;
      const t = s.start + a + intro - originalTime(s.start);
      return t >= s.start && t < s.end ? [{ t, anchor: e.anchor, source: s.source }] : [];
    });
  });
  const words = encore.lyrics.flatMap((l) => l.strikes.map((at, i) => ({ t: at + 0.054, letter: l.parts[i] })));
  const stats = await page.evaluate(
    ({ words, punches }) => {
      const f = window.playerFilm;
      const result = { frames: 0, vocal: 0, reply: 0, paint: 0, bad: [] };
      f.engine.draw = () => {};
      f.showLyrics = false;
      const check = (t) => {
        f.render(t);
        if (f.engine.r.getContext().isContextLost() || !f.world.camera.position.toArray().every(Number.isFinite))
          throw Error('frame ' + t);
        return f.world;
      };
      for (let j = 0; j < 3600; j++) {
        const w = check(j / 60);
        if (w.lead && w.lead.listen > 0.82 && w.lead.opening > 0.001) result.bad.push(['listen', j]);
        result.frames++;
      }
      for (const { t, letter } of words) {
        const { lead } = check(t);
        if (lead?.word !== letter) result.bad.push([t, letter, lead?.word]);
        if (lead?.listen > 0.82 && lead.opening === 0) result.reply++;
        else if (lead?.opening > 0.056) result.vocal++;
        else result.bad.push(['lip', t, letter, lead?.opening]);
      }
      f.turnPortrait();
      for (const { t, anchor, source } of punches) {
        const w = check(t + 0.000001),
          p = w.paintCue;
        if (!p || Math.abs(p.age) > 0.00001 || p.anchor !== anchor)
          result.bad.push([source, anchor, t, p?.anchor, p?.age]);
        else {
          w.camera.updateMatrixWorld(true);
          const pt = p.origin.clone().project(w.camera);
          const radius = Math.max(Math.abs(pt.x), Math.abs(pt.y));
          if (!(radius <= 0.8 && Math.abs(pt.z) <= 1)) result.bad.push(['portrait', source, anchor, t, radius]);
          else result.paint++;
        }
      }
      return result;
    },
    { words, punches }
  );
  console.log(stats);
  assert.deepEqual(stats.bad, []);
  assert.equal(stats.vocal + stats.reply, 103);
  assert.equal(stats.paint, 24);
  await writeFile(dir + '/encore.json', JSON.stringify(stats));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
