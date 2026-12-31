// Render the full film once. The small copy uses that exact frame sequence,
// chapter table and audio stream. A failed check leaves any existing master intact.
import { execFileSync } from 'node:child_process';
import { renameSync, mkdirSync, statSync, unlinkSync } from 'node:fs';
import { validateRecording } from './recording.mjs';
import { fps } from '../../src/sky/score.js';
import { root, stem, edition, duration } from './edition.mjs';
const hd = stem + '.mp4';
const light = stem + '-轻量版.mp4';
mkdirSync(root, { recursive: true });
const run = (script, args = [], env = {}) =>
  execFileSync(process.execPath, ['scripts/' + script + '.mjs', ...args], {
    env: { ...process.env, ...env },
    stdio: 'inherit',
  });
const ffmpeg = (args) =>
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-nostdin', '-xerror', ...args], { stdio: 'inherit' });
const deliver = (name) => {
  run('school/verify', [root + name]);
  const size = statSync(root + name).size / 1048576;
  if (name === light && size >= 100) throw Error('轻量版超过 100 MiB');
  renameSync(root + name, name);
  console.log(name + ' 已校验并导出，' + size.toFixed(2) + ' MiB');
};
validateRecording();
if (!process.argv.includes('--light-only')) {
  run('build');
  run('encode', [], {
    STORY: edition,
    WIDTH: '1920',
    QUALITY: '2',
    RATE: '40',
    FPS: String(fps),
    START: '0',
    END: String(duration),
    AUDIO: '',
    OFFSET: '0',
    OUTPUT: root + hd,
    CODEC: 'avc1.64002a',
  });
  deliver(hd);
}
if (!process.argv.includes('--hd-only')) {
  const compact = [
    '-threads',
    '4',
    '-i',
    hd,
    '-map',
    '0:v:0',
    '-vf',
    'scale=1280:720:flags=lanczos',
    '-c:v',
    'libx264',
    '-threads',
    '7',
    '-preset',
    'medium',
    '-pix_fmt',
    'yuv420p',
    '-b:v',
    '4350k',
    '-maxrate',
    '7000k',
    '-bufsize',
    '9000k',
    '-g',
    '120',
    '-passlogfile',
    root + 'compact',
  ];
  ffmpeg([...compact, '-pass', '1', '-an', '-map_chapters', '-1', '-f', 'null', '-']);
  console.log('720p 码率分析已完成');
  ffmpeg([
    ...compact,
    '-pass',
    '2',
    '-map',
    '0:a:0',
    '-c:a',
    'copy',
    '-map_chapters',
    '0',
    '-map_metadata',
    '0',
    '-movie_timescale',
    '48000',
    '-movflags',
    '+faststart',
    root + light,
  ]);
  deliver(light);
  for (const suffix of ['-0.log', '-0.log.mbtree']) {
    try {
      unlinkSync(root + 'compact' + suffix);
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
}
