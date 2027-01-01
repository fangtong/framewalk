import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { rng } from '../../src/world.js';
import { intro, samples } from '../../src/live/story.js';
import { cut, length, pickup, omitted } from '../../src/live/encore.js';
import { strokes } from '../../src/live/cues.js';

export const recording = '.sound/live.mp3';
export const track = '.sound/live-stage.m4a';
export function edition() {
  const checksum = createHash('sha256').update(readFileSync(recording)).digest('hex');
  if (checksum !== '99b8e7a6683850f9b1a4825583d75a3a06c231cf3cd2dec8ef522f4878385506')
    throw Error('请选择为本场演出排过时码的原录音');
  const files = [recording, 'scripts/live/audio.mjs', 'src/live/cues.js', 'src/live/story.js'];
  if (existsSync(track) && files.every((f) => statSync(f).mtimeMs <= statSync(track).mtimeMs)) return track;
  return fullTrack(switches(intro));
}
function switches(time) {
  const hz = 44100,
    count = Math.round(time * hz),
    mix = new Float32Array(2 * count),
    rnd = rng(1429);
  // Physical switches only. End this bus at sample 158760 so the supplied
  // stereo master starts on the next sample with no fade, stretch or overlap.
  function switchNoise(start, duration, volume, pan, attack) {
    let dull = 0,
      air = 0;
    for (let i = 0; i < duration * hz; i++) {
      const j = i + Math.round(start * hz);
      if (j >= count) break;
      const v = rnd(-1, 1),
        t = i / hz,
        u = t / duration;
      dull += (v - dull) * 0.171;
      air += (v - air) * 0.019;
      const a = attack
        ? 0.46 * (v - dull) * Math.exp(-t * 440) +
          0.862 * (dull - air) * Math.exp(-t * 86) +
          0.642 * air * Math.exp(-t * 44)
        : air * Math.sin(u * Math.PI) ** 1.8;
      mix[j * 2] += a * (1 - pan) * volume;
      mix[j * 2 + 1] += a * (1 + pan) * volume;
    }
  }
  for (const [i, t] of strokes.entries()) {
    let x = rnd(-0.32, 0.25),
      v = i === strokes.length - 1 ? 0.912 : i <= 1 ? 0.485 : 0.298;
    const at = time === intro ? t : (t * time) / intro;
    switchNoise(at, 0.117, v, x, true);
    switchNoise(at + 0.051, 0.07, v * 0.37, x, true);
  }
  switchNoise(time - 0.354, 0.354, 0.738, 0.021, false);
  return mix;
}
function fullTrack(mix) {
  const tmp = '.sound/live-encoding.m4a';
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-nostdin',
      '-y',
      '-f',
      'f32le',
      '-ar',
      '44100',
      '-ac',
      '2',
      '-i',
      'pipe:0',
      '-i',
      recording,
      '-filter_complex',
      '[0:a][1:a]concat=n=2:v=0:a=1[a]',
      '-map',
      '[a]',
      '-ar',
      '44100',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-movie_timescale',
      '44100',
      '-movflags',
      '+faststart',
      tmp,
    ],
    { input: Buffer.from(mix.buffer) }
  );
  renameSync(tmp, track);
  return track;
}
export const highlightTrack = '.sound/live-encore.m4a';
export function encoreAudio() {
  const master = edition();
  const inputs = [master, 'src/live/encore.js'];
  if (existsSync(highlightTrack) && inputs.every((f) => statSync(f).mtimeMs <= statSync(highlightTrack).mtimeMs))
    return highlightTrack;
  const rate = 44100;
  const audio = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-nostdin', '-i', recording, '-ac', '2', '-ar', String(rate), '-f', 'f32le', 'pipe:1'],
    { maxBuffer: 8e7 }
  );
  const raw = new Float32Array(audio.buffer, audio.byteOffset, audio.byteLength / 4);
  const mix = new Float32Array(2 * rate * length);
  const start = Math.round(pickup * rate),
    center = Math.round((cut - pickup) * rate);
  const skip = Math.round(omitted * rate),
    wing = Math.round(0.02 * rate);
  if (raw.length !== 2 * samples || mix.length !== 2 * (start + samples - skip))
    throw Error('Concert edit length differs from the source');
  // Leave the two channels in phase. Only a 40 ms equal-power transition
  // straddles the guitar attack. Read the rest from the supplied recording.
  mix.set(switches(pickup));
  mix.set(raw.subarray(0, 2 * (center - wing)), 2 * start);
  for (let i = center - wing; i < center + wing; i++) {
    const u = ((i - center + wing) * Math.PI) / (4 * wing);
    for (let c = 0; c < 2; c++)
      mix[2 * (i + start) + c] = Math.cos(u) * raw[2 * i + c] + Math.sin(u) * raw[2 * (i + skip) + c];
  }
  mix.set(raw.subarray(2 * (center + wing + skip)), 2 * (center + wing + start));
  const tmp = '.sound/live-encore.tmp.m4a';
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
      String(rate),
      '-ac',
      '2',
      '-i',
      'pipe:0',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-movie_timescale',
      String(rate),
      '-movflags',
      '+faststart',
      tmp,
    ],
    { input: Buffer.from(mix.buffer) }
  );
  renameSync(tmp, highlightTrack);
  return highlightTrack;
}
