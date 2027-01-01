import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { title } from '../../src/live/story.js';
import { encoreAudio } from './audio.mjs';

const work = '.renders/encore';
mkdirSync(work, { recursive: true });
encoreAudio();
const run = (name, args = [], options = {}) =>
  execFileSync(process.execPath, ['scripts/' + name + '.mjs', ...args], {
    env: { ...process.env, PREVIEW: '0', ONLY_FILM: 'live', SILENT_LIVE: '0', STORY: 'encore', ...options },
    stdio: 'inherit',
  });
if (process.env.SKIP_BUILD !== '1') run('build');
const deliver = [];
for (const vertical of [false, true]) {
  const file = title + (vertical ? '-竖屏精华版' : '-精华版') + '.mp4';
  const staged = resolve(work, file);
  run('encode', [], {
    FPS: '60',
    COMPACT: '1',
    QUALITY: '2',
    WIDTH: vertical ? '1008' : '1920',
    PORTRAIT: vertical ? '1' : '0',
    OUTPUT: staged,
  });
  run('check-movies', [staged]);
  deliver.push([staged, file]);
}
run('live/cover', [], { PORTRAIT: '1', STORY: 'live' });
for (const pair of deliver) renameSync(...pair);
console.log('横屏、竖屏已通过检查。两版采用同一份 60 秒音频。');
