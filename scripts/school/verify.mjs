import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { basename } from 'node:path';
import { root, shots, chapters, shotAt, pickup, totalFrames, duration, movie } from './edition.mjs';
import { music } from './recording.mjs';
import { fps } from '../../src/sky/score.js';

const cmd = (binary, args) => execFileSync(binary, ['-v', 'error', ...args], { maxBuffer: 190e6 });
const decode = (file) => {
  const raw = cmd('ffmpeg', [
    '-nostdin',
    '-i',
    file,
    '-map',
    '0:a:0',
    '-ar',
    '12000',
    '-ac',
    '1',
    '-f',
    'f32le',
    '-',
  ]);
  return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
};
const ref = decode(music);
const positions = Array.from(
  new Set(
    [
      0.25,
      ...shots.filter((s) => s.hit >= pickup).map((s) => s.hit - pickup),
      ...movie.lyrics.flatMap((line) => line.strikes.map((t) => t - pickup)),
    ].map((t) => Math.max(0.19, Math.min(t, ref.length / 12000 - 0.19)))
  )
);
function compare(pcm, at) {
  const center = Math.round(at * 12000);
  let best = { at, score: -1 };
  for (let d = -480; d <= 480; d++) {
    let x = 0,
      y = 0,
      xy = 0;
    for (let i = center - 2130; i < center + 2130; i += 2) {
      x += ref[i] * ref[i];
      y += pcm[i + d] * pcm[i + d];
      xy += ref[i] * pcm[i + d];
    }
    const score = xy / Math.sqrt(x * y);
    if (score > best.score) best = { at, offset: d / 12, score };
  }
  return best;
}
function pixels(file) {
  const raw = cmd('ffmpeg', [
    '-nostdin',
    '-threads',
    '4',
    '-i',
    file,
    '-vf',
    'scale=96:54:flags=area',
    '-an',
    '-fps_mode',
    'passthrough',
    '-pix_fmt',
    'gray',
    '-f',
    'rawvideo',
    '-',
  ]);
  const N = 96 * 54;
  assert.equal(raw.length, N * totalFrames);
  const cuts = new Set(shots.map((s) => s.frame));
  const repeats = [],
    events = [],
    black = [],
    frames = [];
  let repeated = 0;
  for (let i = 0; i < totalFrames; i++) {
    const start = i * N;
    let sum = 0,
      ss = 0,
      d = 0;
    for (let k = start; k < start + N; k++) {
      const v = raw[k];
      sum += v;
      ss += v * v;
      if (i > 0) d += Math.abs(v - raw[k - N]);
    }
    const m = sum / N,
      std = Math.sqrt(ss / N - m * m);
    const event = {
      frame: i,
      t: +(i / fps).toFixed(4),
      shot: shotAt(i / fps).number,
      delta: +(d / N).toFixed(3),
      m: +m.toFixed(1),
      std: +std.toFixed(1),
    };
    if (m < 9 || m > 247 || std < 8) black.push(event);
    if (!cuts.has(i)) events.push(event);
    if (!d && i > 0) repeated++;
    else {
      if (repeated >= 10) repeats.push([i - repeated - 1, repeated]);
      repeated = 0;
    }
    frames.push(event);
  }
  const unusual = events.sort((a, b) => b.delta - a.delta).slice(0, 24);
  return { unusual, black, repeats };
}
for (const file of process.argv.slice(2)) {
  const {
    streams,
    format,
    chapters: marks,
  } = JSON.parse(cmd('ffprobe', ['-show_streams', '-show_format', '-show_chapters', '-of', 'json', file]));
  const video = streams.find((s) => s.codec_type === 'video'),
    audio = streams.find((s) => s.codec_type === 'audio');
  console.log(
    file,
    video.codec_name,
    video.width + '×' + video.height,
    video.avg_frame_rate,
    video.nb_frames + '帧',
    audio.codec_name,
    audio.sample_rate + 'Hz',
    audio.channels + 'ch',
    format.duration + 's',
    marks.length + '章'
  );
  assert.equal(video.codec_name, 'h264');
  assert.equal(audio.codec_name, 'aac');
  assert.equal(video.pix_fmt, 'yuv420p');
  assert.equal(video.width, file.includes('轻量版') ? 1280 : 1920);
  assert.equal(video.width * 9, video.height * 16);
  assert.equal(+video.nb_frames, totalFrames);
  assert.equal(video.avg_frame_rate, '60/1');
  for (const s of [audio, video]) {
    assert.equal(+s.start_time, 0);
    assert.ok(Math.abs(+s.duration - duration) < 1 / fps);
  }
  assert.equal(+audio.sample_rate, 48000);
  assert.equal(audio.channels, 2);
  assert.equal(marks.length, chapters.length);
  marks.forEach((m, i) => {
    assert.ok(Math.abs(+m.start_time - chapters[i].start) < 0.001);
    assert.equal(m.tags.title, chapters[i].name);
  });
  const pcm = decode(file).subarray(Math.round(pickup * 12000));
  const matches = positions.map((t) => compare(pcm, t));
  const maxOffset = Math.max(...matches.map((m) => Math.abs(m.offset)));
  const weakest = Math.min(...matches.map((m) => m.score));
  console.log(
    '音频互相关',
    matches.length + ' 个位置，最大偏移 ' + maxOffset.toFixed(3) + 'ms，最低相关系数 ' + weakest.toFixed(5)
  );
  const { unusual, black, repeats } = pixels(file);
  const log = { file, matches, unusual, black, repeats };
  mkdirSync(root, { recursive: true });
  writeFileSync(root + basename(file) + '.json', JSON.stringify(log, null, 2));
  console.log(
    '逐帧异常曝光 ' + black.length + '，连续重复帧组 ' + repeats.length,
    '镜内帧差最大的时间点',
    unusual.slice(0, 10).map((e) => [e.t, e.delta])
  );
  assert.ok(weakest > 0.96 && maxOffset < 4);
  assert.equal(black.length, 0);
  assert.equal(repeats.length, 0);
}
