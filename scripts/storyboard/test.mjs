// Tests only the listening copies. No GPU, 3D rendering, or shared build outputs.
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { films } from '../../src/film.js';
import { timestamp, timecode } from '../../src/storyboard/time.js';
import { springVocals } from '../spring-audio.mjs';
import { edit } from './edits.mjs';
import { availableEditions } from './library.mjs';
import { renderBoard, timeline } from './render.mjs';

const expected = { spring: [31, springVocals ? 237 : 0], zt: [37, 89], full: [98, 165], sun: [70, 384] };
const published = availableEditions();
if (published.includes('live')) expected.live = [100, 348];
for (const id of Object.keys(expected)) assert(published.includes(id), '缺少听审页 ' + id);
const scratch = '.renders/storyboard';
mkdirSync(scratch, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
  headless: true,
  args: ['--disable-gpu', '--mute-audio'],
});

// Checking currentTime alone misses seeks that decode the final frame of the preceding shot.
async function checkMovieFrames(page, { shots, fps }) {
  const mismatch = await page.evaluate(
    async ({ shots, fps }) => {
      const video = document.querySelector('video');
      const rows = document.querySelectorAll('#list button');
      const hit = document.querySelector('#hit');
      const displayed = (button) =>
        new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(Error('成片定帧超时 ' + video.currentTime)), 4000);
          video.requestVideoFrameCallback((_, frame) => {
            clearTimeout(timeout);
            resolve(Math.round(frame.mediaTime * fps));
          });
          button.click();
        });
      for (const [i, shot] of shots.entries()) {
        const first = await displayed(rows[i]);
        // A cut can land exactly on its accent. Chrome need not emit a
        // second video-frame callback for seeking to the already shown frame.
        // Move one frame into this shot before testing its hit button.
        if (shot.frame === shot.hitFrame) {
          const inside = await displayed({
            click: () => {
              video.currentTime = (shot.frame + 1.1) / fps;
            },
          });
          if (inside !== shot.frame + 1) return { shot: i + 1, inside };
        }
        const target = await displayed(hit);
        if (first !== shot.frame || target !== shot.hitFrame) return { shot: i + 1, first, target };
      }
      return null;
    },
    { shots, fps }
  );
  assert.deepEqual(mismatch, null, '成片帧号与分镜不符 ' + JSON.stringify(mismatch));
}

async function checkDraft() {
  const { board, audio } = edit('spring');
  const invalid = structuredClone(board);
  invalid.shots[0].hitFrame = -1;
  assert.throws(() => timeline(invalid), /落点越界/);
  const url = pathToFileURL(scratch + '/draft.html');
  writeFileSync(url, await renderBoard(board, { audio }));
  const page = await browser.newPage();
  await page.goto(url.href);
  assert(await page.isHidden('#mode'));
  assert(await page.isVisible('#slate'));
  await page.click('#next');
  assert.equal(await page.textContent('#slateText'), board.shots[1].action);
  await page.close();
  console.log('无视频、无定帧的文字分镜通过');
}

async function checkLibrary() {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true });
  const errors = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text().slice(0, 120));
  });
  const index = pathToFileURL('分镜听审/index.html');
  await page.goto(pathToFileURL('分镜听审/稳稳地接住你-分镜.html').href);
  await page.click('#home');
  await page.waitForURL(index.href);
  const chapters = published.reduce((n, id) => n + edit(id).board.chapters.length, 0);
  assert.equal(await page.locator('#albums article').count(), published.length);
  assert.equal(await page.locator('#albums nav a').count(), chapters);
  assert.equal(await page.locator('audio').count(), 0);
  await page.screenshot({ path: scratch + '/index-desktop.png' });
  if (springVocals) {
    const { audio } = edit('spring');
    assert(readFileSync(index, 'utf8').includes(readFileSync(audio).toString('base64')));
    await page.fill('#search', '我可以生成一张');
    assert.equal(await page.locator('#matches a[href="#spring/25"]').count(), 1);
  }
  await page.fill('#search', '唱歌的邮筒');
  await page.click('#matches a[href="#full/49"]');
  await page.waitForSelector('#player');
  assert.equal(await page.textContent('#shotid'), '049');
  assert.equal(await page.textContent('#edition'), '完整版');
  await page.click('#byMovie');
  await page.click('#play');
  await page.waitForFunction(() => document.querySelector('video').currentTime > 97.4);
  await page.selectOption('#switch', 'zt');
  await page.waitForFunction(() => document.querySelector('#edition')?.textContent === '短版');
  assert.equal(await page.locator('audio').count(), 1);
  assert(await page.evaluate(() => [...document.querySelectorAll('audio,video')].every((el) => el.paused)));
  await page.click('#home');
  await page.waitForSelector('#library');
  assert.equal(await page.inputValue('#search'), '唱歌的邮筒');
  await page.fill('#search', '');
  await page.click('.album[href="#full"]');
  await page.waitForFunction(() => document.querySelector('audio')?.readyState >= 2);
  assert.equal(await page.textContent('#shotid'), '049');
  assert(await page.locator('audio').evaluate((el) => el.currentTime > 97.4));
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('#shotid'), '050');
  await page.goBack();
  await page.waitForSelector('#library');
  await page.goForward();
  await page.waitForSelector('#player');
  assert.equal(await page.textContent('#shotid'), '050');
  await page.click('#home');
  await page.waitForSelector('#library');
  for (const id of published.filter((id) => films[id].shots)) {
    await page.click('.album[href="#' + id + '"]');
    await page.waitForFunction(() => document.querySelector('audio')?.readyState >= 2);
    assert.equal(await page.textContent('#title'), films[id].title);
    assert.equal(await page.locator('#list button').count(), films[id].shots.length);
    if (await page.isVisible('#byMovie')) {
      await page.click('#byMovie');
      await page.waitForFunction(() => {
        const v = document.querySelector('video');
        return v.readyState >= 2 && !v.seeking;
      });
      await checkMovieFrames(page, {
        fps: 60,
        shots: films[id].shots.map((s) => ({ frame: s.frame, hitFrame: Math.round(60 * s.hit) })),
      });
    }
    await page.click('#home');
    await page.waitForSelector('#library');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: scratch + '/index-mobile.png', fullPage: true });
  await page.tap('#albums a[href="#spring/15"]');
  await page.waitForSelector('#player');
  assert.equal(await page.textContent('#shotid'), '015');
  assert.equal(await page.textContent('#title'), '稳稳地接住你');
  await page.tap('#home');
  await page.waitForSelector('#library');
  for (const width of [320, 390, 768, 800, 1366]) {
    await page.setViewportSize({ width, height: 844 });
    assert(
      await page.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth &&
          [...document.querySelectorAll('#albums nav')].every((n) => n.scrollWidth <= n.clientWidth + 1)
      )
    );
  }

  // A detached index must play each track without opening standalone pages.
  const dir = mkdtempSync(scratch + '/portable-');
  try {
    const copy = pathToFileURL(dir + '/index.html');
    copyFileSync(index, copy);
    const requests = [];
    page.on('request', (req) => {
      if (!/^(data|blob):/.test(req.url())) requests.push(req.url());
    });
    await page.goto(copy.href);
    for (const id of published) {
      const count = edit(id).board.shots.length;
      await page.tap('.album[href="#' + id + '"]');
      await page.waitForFunction(() => document.querySelector('audio')?.readyState >= 2);
      assert.equal(await page.locator('#list button').count(), count);
      await page.tap('#play');
      await page.waitForFunction(() => document.querySelector('audio').currentTime > 0.05);
      await page.tap('#home');
      await page.waitForSelector('#library');
      assert.equal(await page.locator('audio,video').count(), 0);
    }
    assert.deepEqual(requests, [copy.href]);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    rmSync(dir, { recursive: true, force: true });
  }
  console.log('听审目录、跨版本搜索、章节跳转、切换与续听、浏览历史及离线单文件播放通过');
}

async function check(id) {
  const { board, stem, audio } = edit(id);
  const film = films[id];
  const { chapters, shots, lines, duration, fps } = board;
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 90));
  });
  page.on('request', (req) => {
    if (!/^(file|data|blob):/.test(req.url())) errors.push(req.url().slice(0, 90));
  });
  const url = pathToFileURL('分镜听审/' + stem + '-分镜.html');
  const html = readFileSync(url, 'utf8');
  assert(html.includes(readFileSync(audio).toString('base64')), '内嵌音轨不匹配 ' + stem);
  const cueCount = lines.reduce((sum, l) => sum + l.times.length, 0);
  if (expected[id]) assert.deepEqual([shots.length, cueCount], expected[id]);
  if (id === 'spring' && springVocals) {
    assert.equal(board.edition, '原声版');
    assert.equal(lines.length, 38);
    assert.equal(lines[0].start, 3.232);
    for (const [scene, line] of [
      [13, 16],
      [17, 21],
    ]) {
      const part = lines[line].parts.indexOf('住');
      assert.equal(shots[scene].hitFrame, Math.ceil(lines[line].times[part] * fps));
    }
  }
  await page.goto(url.href + '#2');
  await page.waitForFunction(() => document.querySelector('audio').readyState >= 2);
  assert(Math.abs((await page.locator('#audio').evaluate((a) => a.duration)) - duration) < 0.04);
  assert.equal(await page.textContent('#shotid'), '002');
  assert.equal(await page.locator('#list button').count(), shots.length);
  assert.equal(await page.locator('#acts button').count(), chapters.length);

  const seen = await page.evaluate(async () => {
    const el = (id) => document.getElementById(id);
    const images = new Set();
    const cuts = [];
    for (const btn of document.querySelectorAll('#list button')) {
      btn.click();
      const at = el('audio').currentTime;
      el('hit').click();
      const hit = el('audio').currentTime;
      await el('still').decode();
      const thumb = btn.querySelector('img');
      thumb.loading = 'eager';
      await thumb.decode();
      if (el('still').naturalWidth !== 960 || thumb.naturalWidth !== 192) throw Error('定帧尺寸异常');
      images.add(el('still').src);
      cuts.push({
        at,
        hit,
        name: el('scene').textContent,
        number: +el('shotid').textContent,
        text: el('note').textContent,
        active: btn.hasAttribute('aria-current'),
        time: el('cuts').textContent,
        label: el('time').textContent,
      });
    }
    return { cuts, unique: images.size };
  });
  assert.equal(seen.unique, shots.length);
  for (const [i, got] of seen.cuts.entries()) {
    const s = shots[i];
    const end = shots[i + 1]?.frame ?? Math.round(fps * duration);
    assert(s.frame / fps >= film.chapters[i][0] - 1e-8 && (s.frame - 1) / fps < film.chapters[i][0]);
    assert(Math.abs(got.at - s.frame / fps) < 0.001 && Math.abs(got.hit - s.hitFrame / fps) < 0.001);
    assert(got.active && got.number === i + 1 && got.name === s.name && got.text === s.action);
    assert.equal(got.time, timecode(s.frame, fps) + ' – ' + timecode(end, fps));
    assert.equal(got.label, timestamp(s.hitFrame / fps));
  }
  const mismatch = await page.evaluate((lines) => {
    const input = document.getElementById('seek');
    for (const line of lines) {
      for (const [i, time] of line.times.entries()) {
        input.value = time + 0.001;
        input.dispatchEvent(new Event('input'));
        const active = document.querySelector('#words .singing');
        if (active?.textContent !== line.parts[i] || active !== active.parentElement.children[i]) return time;
      }
    }
    return null;
  }, lines);
  assert.equal(mismatch, null, '歌词高亮不符 ' + mismatch);

  for (const [i, ch] of chapters.entries()) {
    await page.locator('#acts button').nth(i).click();
    assert.equal(+(await page.textContent('#shotid')), ch.first + 1);
  }
  await page.click('#find');
  await page.fill('#query', shots[1].accent);
  assert((await page.locator('#list button:visible').count()) > 0);
  await page.fill('#query', '002');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  assert.equal(await page.textContent('#shotid'), '002');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('#shotid'), '003');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('h');
  assert.equal(await page.textContent('#time'), timestamp(shots[1].hitFrame / fps));
  await page.click('#follow');
  assert.equal(await page.getAttribute('#follow', 'aria-pressed'), 'false');
  await page.click('#follow');
  await page.click('#help');
  assert(await page.isVisible('#guide'));
  await page.keyboard.press('Escape');

  const range = await page.locator('#seek').boundingBox();
  await page.mouse.click(range.x + range.width * 0.4, range.y + range.height / 2);
  assert(Math.abs((await page.locator('#audio').evaluate((a) => a.currentTime)) / duration - 0.4) < 0.003);
  await page.selectOption('#speed', '0.5');
  await page.click('#loop');
  assert.equal(await page.getAttribute('#loop', 'aria-pressed'), 'true');
  const start = shots[1].frame / fps,
    end = shots[2].frame / fps;
  await page.locator('#seek').evaluate((el, t) => {
    el.value = t;
    el.dispatchEvent(new Event('input'));
  }, end - 0.09);
  await page.click('#play');
  await page.waitForFunction(
    ([start, end]) => {
      const a = document.querySelector('audio');
      return !a.paused && a.playbackRate === 0.5 && a.currentTime > start + 0.035 && a.currentTime < end - 0.16;
    },
    [start, end]
  );
  await page.keyboard.press('Space');
  assert.equal(await page.textContent('#shotid'), '002');
  assert(await page.locator('#audio').evaluate((a) => a.paused));
  await page.keyboard.press('l');
  await page.keyboard.press('h');
  const hit = shots[1].hitFrame / fps;
  await page.click('#byMovie');
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v.readyState >= 2 && !v.seeking;
  });
  const movie = await page.locator('#video').evaluate((v) => [v.currentTime, v.playbackRate, v.videoWidth]);
  assert(Math.abs(movie[0] - hit) < 0.002, '成片落点 ' + movie[0] + ' / ' + hit);
  assert.deepEqual(movie.slice(1), [0.5, 1280]);
  await checkMovieFrames(page, board);
  await page.locator('#list button').nth(1).click();
  await page.click('#hit');
  await page.selectOption('#speed', '1');
  await page.click('#play');
  await page.waitForFunction((t) => document.querySelector('video').currentTime > t + 0.05, hit);
  await page.keyboard.press('v');
  await page.waitForFunction(
    () => document.querySelector('video').paused && !document.querySelector('audio').paused
  );
  await page.keyboard.press('Space');
  assert(await page.locator('#audio').evaluate((a) => a.paused));
  assert.equal(await page.isVisible('#warning'), false);

  const example = { spring: 18, zt: 15, full: 49, sun: 25, live: 88 }[id] ?? Math.ceil(shots.length / 2);
  await page
    .locator('#list button')
    .nth(example - 1)
    .click();
  await page.click('#hit');
  await page.screenshot({ path: scratch + '/' + id + '-desktop.png' });
  for (const width of [1366, 1024, 960, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    );
    const layout = await page.evaluate(() => {
      const list = document.getElementById('list');
      const controls = document.querySelector('.controls');
      const nav = document.getElementById('acts').getBoundingClientRect();
      const ch = document.querySelector('#acts [aria-current]').getBoundingClientRect();
      return [
        document.body.scrollWidth <= innerWidth,
        controls.scrollWidth <= controls.clientWidth + 1,
        ch.left >= nav.left - 1 && ch.right <= nav.right + 1,
        list.clientHeight > 180 && list.scrollHeight > list.clientHeight,
      ];
    });
    assert(layout.every(Boolean), stem + ' 布局 ' + width + ' ' + layout);
    if (width === 390) await page.screenshot({ path: scratch + '/' + id + '-mobile.png', fullPage: true });
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    stem,
    shots.length + ' 镜、' + cueCount + ' 歌词标记，入镜帧、动作帧、循环、慢放、成片切换、布局通过'
  );
}

try {
  await checkLibrary();
  await checkDraft();
  for (const id of published) await check(id);
} finally {
  await browser.close();
}
