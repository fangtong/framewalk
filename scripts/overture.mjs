// Compile the first two bars only. Every AAC packet of the short recording,
// including decoder pre-roll, is then stream-copied at its original rate.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, renameSync } from 'node:fs';
import assert from 'node:assert/strict';
import { pickup, pickupSamples } from '../src/score.js';
import { rng } from '../src/world.js';

const temp = '.renders/overture/';
mkdirSync(temp, { recursive: true });
const ff = (args, input) =>
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-xerror', '-y', ...args], {
    input,
    maxBuffer: 16 * 1024 * 1024,
  });
const hz = 44100;
const samples = pickupSamples - 2048;
const noise = rng(8119);
const stereo = new Float32Array(samples * 2);
// Unpitched key travel, plastic return, mouse and paper sweep. No music
// is synthesized. The music bed comes from the user's full recording.
function sound(at, seconds, pan, signal) {
  for (let i = 0; i < seconds * hz; i++) {
    const p = i + Math.round(at * hz);
    if (p >= samples) break;
    const value = signal(i / hz, i / hz / seconds);
    stereo[2 * p] += value * Math.sqrt(1 - pan);
    stereo[2 * p + 1] += value * Math.sqrt(1 + pan);
  }
}
function tap(at, pan, level, body) {
  const pitch = noise(0.88, 1.12);
  for (const up of [false, true]) {
    let f = 0;
    sound(at + (up ? 0.039 : 0), 0.084, pan, (t) => {
      const x = noise(-1, 1);
      f += (x - f) * 0.22;
      const transient = (x - f) * 0.7 * Math.exp(-365 * t);
      const thud = (f + 0.43 * Math.sin(t * pitch * body)) * Math.exp(-t * 114);
      return (up ? 0.37 : 1) * level * (transient + thud);
    });
  }
}
for (const [i, t] of [0.027, 0.101, 0.183, 0.267, 0.367, 0.431, 0.51, 0.582, 0.675, 0.746].entries())
  tap(t, i % 2 ? 0.12 : -0.18, noise(0.16, 0.24), 2802);
for (const [t, x] of [
  [0.855, -0.27],
  [1.263, -0.31],
  [1.669, 0.17],
])
  tap(t, x, 0.34, 6877);
tap(2.075, 0.27, 0.52, 1634);
for (const dir of [-1, 1]) {
  let near = 0,
    far = 0;
  sound(2.045 + (dir + 1) * 0.053, 0.53, dir * 0.65, (t, u) => {
    near += (noise(-1, 1) - near) * (0.048 + 0.37 * u);
    far += (near - far) * 0.084;
    return (near - far) * 0.28 * Math.sin(Math.PI * u) ** 2;
  });
  sound(2.879 + dir * 0.011, 0.355, dir * 0.79, (t, u) => {
    near += (noise(-1, 1) - near) * (0.015 + 0.19 * u);
    return near * 0.385 * u * Math.sin(Math.PI * u);
  });
}
ff(
  [
    '-f',
    'f32le',
    '-ar',
    String(hz),
    '-ac',
    '2',
    '-i',
    'pipe:0',
    '-i',
    'assets/zt-full.m4a',
    '-filter_complex',
    '[1:a]atrim=start=26.456:end=29.75,asetpts=PTS-STARTPTS,volume=-2.4dB,afade=t=in:d=0.018[brass];' +
      '[brass][0:a]amix=inputs=2:normalize=0:duration=shortest,afade=t=out:st=3.195:d=0.055,atrim=end_sample=' +
      samples,
    '-c:a',
    'aac',
    '-b:a',
    '224k',
    '-movie_timescale',
    '44100',
    temp + 'lead.m4a',
  ],
  Buffer.from(stereo.buffer)
);
writeFileSync(
  temp + 'join.ffconcat',
  "file 'lead.m4a'\nduration " + pickup.toFixed(6) + "\nfile '../../assets/zt.m4a'\n"
);
const staged = temp + 'mixed.m4a';
ff([
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  temp + 'join.ffconcat',
  '-copyts',
  '-avoid_negative_ts',
  'disabled',
  '-c:a',
  'copy',
  '-movie_timescale',
  '44100',
  staged,
]);
for (const format of ['data', 's16le']) {
  const read = (path) =>
    ff(['-i', path, '-map', '0:a:0', '-c:a', format === 'data' ? 'copy' : 'pcm_s16le', '-f', format, '-']);
  const src = read('assets/zt.m4a'),
    dst = read(staged);
  const pre = format === 'data' ? dst.length - src.length : 4 * pickupSamples;
  assert.ok(src.equals(dst.subarray(pre)), 'Short recording changed (' + format + ')');
}
renameSync(staged, 'assets/zt-stage.m4a');
console.log('Opening', pickup, 's · short AAC payload and decoded audio verified');
