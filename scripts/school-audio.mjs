import { execFileSync } from 'node:child_process';
import { statSync, existsSync, renameSync } from 'node:fs';
import { music, validateRecording } from './school/recording.mjs';
import { openDelay, typed, presses } from '../src/keyboard.js';
import { leadIn } from '../src/school-score.js';
import { rng } from '../src/world.js';

export const track = '.sound/sun.m4a';
export function buildSound() {
  validateRecording();
  const inputs = [music, 'scripts/school-audio.mjs', 'src/school-score.js', 'src/keyboard.js'];
  if (existsSync(track) && inputs.every((file) => statSync(file).mtimeMs <= statSync(track).mtimeMs)) return track;
  // Keyboard action, key return and air displaced by the paper. No background
  // music under the question. The recording is placed sample-for-sample after it.
  const rate = 48000,
    samples = rate * leadIn,
    mix = new Float32Array(samples * 2),
    rand = rng(97);
  function sound(at, length, level, pan, sample) {
    const n = Math.round(length * rate),
      first = Math.round(at * rate);
    for (let j = 0; j < n && j + first < samples; j++) {
      const i = 2 * (j + first),
        x = sample(j / rate, j / n) * level;
      mix[i] += x * (1 - pan);
      mix[i + 1] += x * (1 + pan);
    }
  }
  function switchDown(at, depth, pan) {
    let old = 0,
      slow = 0;
    sound(at, 0.077, depth, pan, (t) => {
      const noise = rand(-1, 1);
      old += 0.46 * (noise - old);
      slow += 0.118 * (old - slow);
      return (
        (old - slow) * Math.exp(-257 * t) +
        slow * Math.exp(-68 * t) +
        0.18 * Math.exp(-127 * t) * Math.sin(1050 * t)
      );
    });
    sound(at + 0.033, 0.041, depth * 0.39, pan, (t) => rand(-1, 1) * Math.exp(-385 * t));
  }
  typed.forEach((t, i) => switchDown(openDelay + t, 0.19 + 0.03 * (i % 3), rand(-0.23, 0.17)));
  presses.forEach((t, i) => switchDown(openDelay + t, i === 3 ? 0.49 : 0.275, 0.27));
  let low = 0,
    high = 0;
  sound(2.512, 1.478, 0.134, 0.026, (t, u) => {
    const x = rand(-1, 1);
    const rush = Math.exp(-((u - 0.904) ** 2) / 0.0067);
    low += 0.024 * (x - low);
    high += (0.074 + 0.198 * rush) * (x - high);
    return (high - low) * (0.63 * Math.sin(Math.PI * u) ** 2 + 1.34 * rush) * Math.min(1, (1 - u) * 34);
  });
  for (let i = 0; i < 16; i++) {
    const t = 2.585 + 0.094 * i * 0.83;
    sound(
      t,
      0.031,
      0.02 + 0.015 * Math.cos(i * 1.212),
      0.5 - i * 0.054,
      (x, u) => rand(-1, 1) * Math.exp(-212 * x) * Math.sin(Math.PI * u)
    );
  }
  const tmp = '.sound/sun-new.m4a';
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-nostdin',
      '-y',
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      'pipe:0',
      '-i',
      music,
      '-filter_complex',
      '[0:a][1:a]concat=n=2:v=0:a=1[a]',
      '-map',
      '[a]',
      '-c:a',
      'aac',
      '-b:a',
      '320k',
      '-ar',
      '48000',
      '-movie_timescale',
      '48000',
      '-movflags',
      '+faststart',
      tmp,
    ],
    { input: Buffer.from(mix.buffer) }
  );
  renameSync(tmp, track);
  return track;
}
