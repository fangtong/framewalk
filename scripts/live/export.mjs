// Rebuild the concert without touching the other three stand-alone players.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { title } from '../../src/live/story.js';
import { edition, recording } from './audio.mjs';

const run = (file, args = [], env = {}) =>
  execFileSync(process.execPath, ['scripts/' + file + '.mjs', ...args], {
    stdio: 'inherit',
    env: { ...process.env, PREVIEW: '0', SILENT_LIVE: '0', ONLY_FILM: 'live', STORY: 'live', ...env },
  });
if (!existsSync(recording)) throw Error('请将这次使用的完整录音放在 ' + recording + ' 再导出。');
edition();
mkdirSync('.renders/live', { recursive: true });
const movie = title + '-轻量版.mp4';
const temp = resolve('.renders/live', movie);
run('build', [], { PREVIEW: '1' });
run('live/cards', [], { SAVE: '1', FINAL: '' });
run('build');
run('live/cover');
run('encode', [], { FPS: '60', WIDTH: '1920', COMPACT: '1', QUALITY: '2', OUTPUT: temp });
run('check-movies', [temp]);
renameSync(temp, movie);
run('storyboard/build', ['live']);
run('live/program');
console.log('已生成 720p60 轻量版、互动现场、封面、图文剧本和分镜听审页。');
