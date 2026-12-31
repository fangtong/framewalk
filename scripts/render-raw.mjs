// Render sequential, uncompressed WebGL frames over loopback and pipe to FFmpeg.
// No screen recording, realtime frame skipping, browser controls or temporary PNGs.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { readFile, mkdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { openFilm } from './browser.mjs';

import { springAudio, springVocals } from './spring-audio.mjs';
import { films } from '../src/film.js';
const story = process.env.STORY === 'midnight' ? 'zt' : process.env.STORY || 'spring';
if (!['spring', 'zt', 'full'].includes(story)) throw Error('STORY must be spring, zt or full');
process.env.STORY = story;
const night = story !== 'spring',
  long = story === 'full';
const { title, duration, sound } = films[story];
const width = +(process.env.WIDTH || (long ? 1280 : 1920)),
  height = (width * 9) / 16;
const fps = +(process.env.FPS || 60),
  start = +(process.env.START || 0),
  end = +(process.env.END || duration);
const total = Math.round((end - start) * fps);
const audio = resolve(process.env.AUDIO || (night ? 'assets/' + sound : springAudio));
const file = resolve(process.env.OUTPUT || '.renders/' + title + '-raw.mp4');
const master = !long && process.env.MASTER === '1';
const passThrough = (night || springVocals) && !process.env.AUDIO && start === 0 && end === duration;
const quality = +(process.env.QUALITY || 2);
if (
  width > (long ? 1280 : 1920) ||
  width < 320 ||
  width % 32 ||
  start < 0 ||
  end > duration ||
  total <= 0 ||
  fps < 1
)
  throw Error('Check WIDTH, FPS, START and END');
await mkdir(dirname(file), { recursive: true });
await stat(audio);
const html = await readFile('index.html'),
  key = '/' + randomUUID() + '/';
const frameSize = width * height * 4;
const params = [
  '-nostdin',
  '-hide_banner',
  '-loglevel',
  'warning',
  '-y',
  '-f',
  'rawvideo',
  '-pixel_format',
  'rgba',
  '-video_size',
  width + 'x' + height,
  '-framerate',
  String(fps),
  '-i',
  'pipe:0',
  ...(passThrough ? [] : ['-ss', String(start)]),
  '-i',
  audio,
  '-map',
  '0:v:0',
  '-map',
  '1:a:0',
  '-vf',
  'vflip,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
  '-colorspace',
  'bt709',
  '-color_range',
  'tv',
  ...(long
    ? ['-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-maxrate', '4200k', '-bufsize', '6800k']
    : master
      ? ['-c:v', 'hevc_videotoolbox', '-b:v', '58M', '-spatial_aq', '1', '-tag:v', 'hvc1']
      : [
          '-c:v',
          'libx264',
          '-crf',
          process.env.CRF || '16',
          '-preset',
          process.env.PRESET || 'fast',
          '-threads',
          '8',
        ]),
  '-g',
  String(fps * 2),
  ...(passThrough
    ? ['-c:a', 'copy', '-movie_timescale', '44100']
    : ['-af', 'apad', '-t', String(total / fps), '-c:a', 'aac', '-b:a', '256k', '-ar', '48000']),
  '-movflags',
  '+faststart',
  '-metadata',
  'title=' + title,
  '-metadata',
  'comment=原创体素动画 · Three.js',
  file,
];
const ff = spawn('ffmpeg', params, { stdio: ['pipe', 'inherit', 'inherit'] });
const finished = once(ff, 'close');
let failed,
  received = 0;
ff.stdin.on('error', (err) => {
  failed = err;
});
ff.on('exit', (code) => {
  if (code) failed = Error('Encoder exited with code ' + code);
});
const server = createServer(async (req, res) => {
  try {
    const path = req.url.split('?')[0];
    if (req.method === 'GET' && path === key) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(html);
      return;
    }
    if (
      path !== key + received ||
      req.method !== 'POST' ||
      Number(req.headers['content-length']) !== frameSize ||
      received >= total ||
      failed
    ) {
      res.writeHead(400);
      res.end(String(failed || 'Unrecognized frame'));
      return;
    }
    let bytes = 0;
    for await (const chunk of req) {
      if (failed) throw failed;
      bytes += chunk.length;
      if (!ff.stdin.write(chunk)) await once(ff.stdin, 'drain');
    }
    if (bytes !== frameSize) throw Error('Frame truncated');
    received++;
    res.writeHead(204);
    res.end();
  } catch (e) {
    failed = e;
    res.writeHead(500);
    res.end(String(e));
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
  const session = await openFilm(width, quality, false, 'http://127.0.0.1:' + server.address().port + key);
  browser = session.browser;
  const { page, errors } = session;
  console.log('Output', file, width + 'x' + height, fps + ' fps', total + ' frames');
  const begin = Date.now();
  for (let base = 0; base < total; base += 120) {
    const stop = Math.min(base + 120, total);
    await page.evaluate(
      async ({ base, stop, fps, start }) => {
        const gl = window.film.engine.r.getContext();
        const { width, height } = gl.canvas;
        let buf = new Uint8Array(width * height * 4);
        for (let i = base; i < stop; i++) {
          window.render(start + i / fps);
          if (gl.isContextLost()) throw Error('Lost WebGL context');
          gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, buf);
          const error = gl.getError();
          if (error !== gl.NO_ERROR) throw Error('WebGL ' + error + ' at ' + i);
          const res = await fetch(String(i), { method: 'POST', body: buf });
          if (!res.ok) throw Error(await res.text());
        }
      },
      { base, stop, fps, start }
    );
    if (failed || errors.length) throw failed || Error(errors.join('\n'));
    console.log(
      received + '/' + total,
      Math.round((1000 * received) / (Date.now() - begin)) + ' fps',
      ((Date.now() - begin) / 1000).toFixed(1) + 's'
    );
  }
  if (received !== total) throw Error('Wrong frame count');
  ff.stdin.end();
  const [code] = await finished;
  if (code) throw Error('FFmpeg returned ' + code);
} finally {
  if (browser) await browser.close();
  server.closeAllConnections();
  server.close();
  if (ff.exitCode === null) ff.kill('SIGTERM');
}
