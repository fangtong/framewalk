// Decode a local export in real time with the browser's built-in video
// player. No Three.js code runs on this page. Presentation callbacks may
// coalesce at v-sync, so they are kept separate from actual dropped frames.
import { openFilm } from '../browser.mjs';
import { resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const folder = process.env.REPORT || '.renders/encore/perf/after';
await mkdir(folder, { recursive: true });
for (const movie of process.argv.slice(2)) {
  const u = pathToFileURL(resolve(movie)).href;
  const { page, browser, errors } = await openFilm(1024, 1, true, u);
  try {
    await page.waitForFunction(() => document.querySelector('video')?.readyState >= 2);
    const run = await page.evaluate(async () => {
      const v = document.querySelector('video');
      v.pause();
      v.muted = true;
      v.loop = false;
      v.currentTime = 0;
      if (v.seeking) await new Promise((r) => v.addEventListener('seeked', r, { once: true }));
      const records = [],
        waits = [];
      const sampling = (t, s) => {
        records.push([
          t,
          s.mediaTime,
          s.expectedDisplayTime,
          s.presentedFrames,
          s.processingDuration * 1000,
          v.getVideoPlaybackQuality().droppedVideoFrames,
        ]);
        if (!v.ended) v.requestVideoFrameCallback(sampling);
      };
      const q0 = v.getVideoPlaybackQuality();
      for (const ev of ['stalled', 'waiting', 'error'])
        v.addEventListener(ev, () => waits.push([ev, v.currentTime]));
      v.requestVideoFrameCallback(sampling);
      const done = new Promise((ok, fail) => {
        v.onended = ok;
        v.onerror = () => fail(Error(v.error.message));
      });
      await v.play();
      await done;
      const q = v.getVideoPlaybackQuality();
      return {
        duration: v.duration,
        width: v.videoWidth,
        height: v.videoHeight,
        dropped: q.droppedVideoFrames - q0.droppedVideoFrames,
        total: q.totalVideoFrames - q0.totalVideoFrames,
        waits,
        records,
      };
    });
    const { records, ...info } = run;
    const stats = (col) => {
      const a = col.sort((a, b) => a - b);
      return [0.5, 0.95, 0.99, 1].map((k) => +a[Math.floor(k * (a.length - 1))].toFixed(2));
    };
    info.frameGapMs = stats(records.slice(1).map((r, i) => r[2] - records[i][2]));
    info.decoderMs = stats(records.map((r) => r[4]));
    info.callbacks = records.length;
    console.log(basename(movie), info);
    await writeFile(folder + '/' + basename(movie, '.mp4') + '-screen.json', JSON.stringify({ info, records }));
    assert.deepEqual(errors, []);
    assert(run.total > run.duration * 59);
    assert(run.dropped < run.total * 0.005);
  } finally {
    await browser.close();
  }
}
