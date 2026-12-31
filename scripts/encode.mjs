// High-resolution delivery using WebCodecs on a hardware-accelerated browser.
// Every decoded timestamp is verified before muxing, so an encoder that drops
// or reorders frames cannot silently shorten the animation.
import { openFilm } from './browser.mjs';
import { open, mkdir, stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve, dirname } from 'node:path';
import { films } from '../src/film.js';
import { buildSound } from './school-audio.mjs';
import { springAudio, springVocals } from './spring-audio.mjs';
const story = process.env.STORY === 'midnight' ? 'zt' : process.env.STORY || 'spring';
if (!['spring', 'zt', 'full', 'sun'].includes(story))
  throw Error('STORY must be spring, zt, full or sun');
process.env.STORY = story;
const sun = story === 'sun',
  night = !sun && story !== 'spring',
  long = story === 'full';
const { duration, sound } = films[story];
const title = films[story].title;
const width = +(process.env.WIDTH || (long ? 1280 : 1920)),
  height = (width * 9) / 16;
const fps = +(process.env.FPS || 60),
  start = +(process.env.START || 0),
  end = +(process.env.END || duration);
if (
  !Number.isInteger(width) ||
  width > (long ? 1280 : 1920) ||
  width % 32 ||
  width < 320 ||
  !Number.isFinite(fps) ||
  fps <= 0 ||
  start < 0 ||
  end > duration ||
  !(end > start)
) {
  throw Error(
    'Check WIDTH (multiple of 32, maximum 1920, full cut maximum 1280), FPS, START and END (inside the selected movie)'
  );
}
const total = Math.round((end - start) * fps);
const codec = process.env.CODEC || 'avc1.64002a';
const compact = long && process.env.COMPACT !== '0';
const hevc = codec.startsWith('hvc'),
  rate = (compact ? 34 : +(process.env.RATE || (long ? 5.3 : width <= 1280 ? 5.9 : 35))) * 1000000;
const name = long ? '荒诞乐园-完整版-轻量版' : title + (width <= 1280 || compact ? '-轻量版' : '');
const out = resolve(process.env.OUTPUT || '.renders/' + name + '.mp4');
const audio = resolve(
  process.env.AUDIO || (sun ? buildSound() : night ? 'assets/' + sound : springAudio)
);
const offset = +(process.env.OFFSET || 0);
const passThrough =
  (sun || night || (story === 'spring' && springVocals)) &&
  !process.env.AUDIO && offset === 0 && start === 0 && end === duration;
const path = out + (hevc ? '.hevc.tmp' : '.h264.tmp');
await mkdir(dirname(out), { recursive: true });
await stat(audio);
const { page, browser, errors } = await openFilm(width, +(process.env.QUALITY || 2));
const file = await open(path, 'w');
const started = Date.now();
let markers;
try {
  const { markers: chapters } = await page.evaluate(() => window.timeline);
  markers = chapters
    .filter(
      ([s], j) => sun || night || j === 0 || [1, 6, 8, 11, 14, 17, 18, 22, 24, 25, 26, 28, 29, 30].includes(j)
    )
    .filter(([s]) => s < end);
  console.log(width, height, codec, rate, fps, total, 'frames');
  const chunkLength = 60;
  let count = 0;
  for (let base = 0; base < total; base += chunkLength) {
    const stop = Math.min(total, base + chunkLength);
    const result = await page.evaluate(
      async ({ base, stop, start, fps, width, height, hevc, codec, rate, chapters }) => {
        const config = {
          width,
          height,
          codec,
          bitrate: rate,
          latencyMode: 'quality',
          framerate: fps,
          hardwareAcceleration: 'prefer-hardware',
          ...(hevc ? { hevc: { format: 'annexb' } } : { avc: { format: 'annexb' } }),
        };
        const chunks = [],
          timestamps = [];
        let fail = null;
        const encoder = new window.VideoEncoder({
          output: (chunk) => {
            const data = new Uint8Array(chunk.byteLength);
            chunk.copyTo(data);
            chunks.push(data);
            timestamps.push(chunk.timestamp);
          },
          error: (err) => {
            fail = String(err);
          },
        });
        encoder.configure(config);
        const canvas = document.querySelector('canvas');
        const micros = (i) => Math.round((1e6 * i) / fps);
        for (let i = base; i < stop; i++) {
          if (fail) throw Error(fail);
          const t = start + i / fps;
          window.render(t);
          if (window.film.engine.r.getContext().isContextLost()) throw Error('GPU context unavailable');
          const frame = new window.VideoFrame(canvas, {
            timestamp: micros(i),
            duration: micros(i + 1) - micros(i),
          });
          encoder.encode(frame, { keyFrame: i === base || chapters.some(([s]) => s <= t && s > t - 1 / fps) });
          frame.close();
          if (encoder.encodeQueueSize > 8)
            await new Promise((resolve) => encoder.addEventListener('dequeue', resolve, { once: true }));
        }
        await encoder.flush();
        encoder.close();
        if (fail) throw Error(fail);
        if (timestamps.length !== stop - base) throw Error('Unexpected frame count ' + timestamps.length);
        for (let i = base; i < stop; i++)
          if (timestamps[i - base] !== micros(i))
            throw Error('Unexpected encoded time at ' + i + ' ' + timestamps.slice(0, 8).join(','));
        const blob = new Blob(chunks);
        return await new Promise((res, rej) => {
          const reader = new FileReader();
          reader.onload = () => res(reader.result.split(',')[1]);
          reader.onerror = rej;
          reader.readAsDataURL(blob);
        });
      },
      { base, stop, start, fps, width, height, hevc, codec, rate, chapters }
    );
    if (errors.length) throw Error(errors.join('\n'));
    const bytes = Buffer.from(result, 'base64');
    await file.writeFile(bytes);
    count += bytes.length;
    console.log(
      stop + '/' + total,
      Math.round((1000 * stop) / (Date.now() - started)) + ' fps',
      Math.round(count / 1048576) + ' MiB'
    );
  }
} finally {
  await file.close();
  await browser.close();
}
const metadata =
  ';FFMETADATA1\ntitle=' +
  title +
  '\n' +
  markers
    .flatMap(([time, title], i) => {
      const from = Math.max(0, time - start),
        to = Math.min(end, markers[i + 1]?.[0] ?? end) - start;
      if (to <= from) return [];
      return [
        '[CHAPTER]',
        'TIMEBASE=1/1000',
        'START=' + Math.round(from * 1000),
        'END=' + Math.round(to * 1000),
        'title=' + title,
      ];
    })
    .join('\n') +
  '\n';
// A temporary elementary stream keeps frame ordering deterministic. Two
// software passes balance bits over the entire 720p song with no second
// playable long version. The source audio is only muxed on the last pass.
const passLog = path + '.stats';
const compactVideo = [
  '-c:v',
  'libx264',
  '-preset',
  'medium',
  '-threads',
  '7',
  '-pix_fmt',
  'yuv420p',
  '-b:v',
  '3920k',
  '-maxrate',
  '6500k',
  '-bufsize',
  '7800k',
  '-g',
  '120',
  '-passlogfile',
  passLog,
];
if (compact) {
  const analysis = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-loglevel',
      'error',
      '-y',
      '-r',
      String(fps),
      '-f',
      hevc ? 'hevc' : 'h264',
      '-i',
      path,
      '-an',
      ...compactVideo,
      '-pass',
      '1',
      '-f',
      'null',
      '-',
    ],
    { stdio: 'inherit' }
  );
  if ((await once(analysis, 'close'))[0] !== 0) throw Error('Unable to analyze lightweight export');
  console.log('720p bitrate pass completed');
}
const args = [
  '-loglevel',
  'error',
  '-nostdin',
  '-y',
  '-r',
  String(fps),
  '-f',
  hevc ? 'hevc' : 'h264',
  '-i',
  path,
  ...(passThrough ? [] : ['-ss', String(start + offset)]),
  '-i',
  audio,
  '-f',
  'ffmetadata',
  '-i',
  'pipe:0',
  '-map_metadata',
  '2',
  '-map_chapters',
  '2',
  '-map',
  '0:v:0',
  '-map',
  '1:a:0',
  ...(compact ? [...compactVideo, '-pass', '2'] : ['-c:v', 'copy']),
  ...(hevc && !compact ? ['-tag:v', 'hvc1'] : []),
  ...(passThrough
    ? ['-c:a', 'copy']
    : ['-af', 'apad', '-t', String(total / fps), '-c:a', 'aac', '-ar', '48000', '-b:a', sun ? '320k' : '256k']),
  ...(passThrough ? ['-movie_timescale', sun ? '48000' : '44100'] : []),
  ...(passThrough && night ? ['-metadata', 'comment=音乐《荒诞乐园》 · ZT'] : []),
  '-movflags',
  '+faststart',
  '-metadata',
  'title=' + title,
  out,
];
const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
ff.stdin.end(metadata);
if ((await once(ff, 'close'))[0] !== 0) throw Error('Unable to mux the final movie');
const { unlink } = await import('node:fs/promises');
await unlink(path);
if (compact)
  for (const suffix of ['-0.log', '-0.log.mbtree'])
    await unlink(passLog + suffix).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
    });
console.log('Wrote', out);
