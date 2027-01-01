// Run at the project root: node scripts/storyboard/build.mjs [spring|zt|full|sun|live ...]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { edit, editions } from './edits.mjs';
import { publishLibrary } from './library.mjs';
import { renderBoard, timeline } from './render.mjs';

const dest = '分镜听审';
const scratch = '.renders/storyboard';
const args = process.argv.slice(2);
const ids = args.length === 1 && args[0] === '--index' ? [] : args.length ? args : Object.keys(editions);
assert(
  ids.every((id) => Object.hasOwn(editions, id)),
  '可选版本为 spring、zt、full、sun、live'
);
mkdirSync(dest, { recursive: true });
mkdirSync(scratch, { recursive: true });

function verifyMovie(file, { shots, fps, duration, chapters }) {
  assert(existsSync(file), '请将已导出的 ' + file + ' 放在项目根目录');
  const probe = JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-of',
      'json',
      '-show_entries',
      'stream=nb_frames,avg_frame_rate,start_time,duration:format=duration:chapter=start_time:chapter_tags=title',
      file,
    ])
  );
  const [video] = probe.streams;
  assert.equal(+video.start_time, 0);
  assert.equal(video.avg_frame_rate, fps + '/1');
  assert.equal(+video.nb_frames, Math.round(duration * fps));
  // A complete audio take can extend a fraction of a frame past the last
  // picture. Check each clock independently and keep the original tail.
  const pictureEnd = +video.nb_frames / fps;
  assert(Math.abs(+video.duration - pictureEnd) < 0.001);
  assert(Math.abs(+probe.format.duration - Math.max(duration, pictureEnd)) < 0.001);
  // The first film exports only selected cuts as MP4 chapters.
  for (const ch of probe.chapters) {
    const frame = Math.ceil((+ch.start_time - 0.0005) * fps);
    const scene = shots.some((s) => s.frame === frame && s.name === ch.tags.title);
    const act = chapters.some((c) => shots[c.first].frame === frame && c.name === ch.tags.title);
    assert(scene || act, file + ' 章节不匹配 ' + ch.tags.title);
  }
}

function extract(file, shots, dir) {
  // Bounded groups keep long edits within FFmpeg's expression depth limit.
  const groups = [];
  for (let i = 0; i < shots.length; i += 30) {
    groups.push(
      '(' +
        shots
          .slice(i, i + 30)
          .map((s) => 'eq(n,' + s.hitFrame + ')')
          .join('+') +
        ')'
    );
  }
  const filter =
    "[0:v:0]select='" + groups.join('+') + "',split[a][b];" + '[a]scale=960:540[still];[b]scale=192:108[thumb]';
  const output = (label, q) => [
    '-map',
    '[' + label + ']',
    '-fps_mode',
    'passthrough',
    '-threads',
    '1',
    '-q:v',
    q,
    join(dir, label + '%d.jpg'),
  ];
  execFileSync(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-xerror',
      '-threads',
      '2',
      '-i',
      file,
      '-filter_complex_threads',
      '1',
      '-filter_complex',
      filter,
      ...output('still', '3'),
      ...output('thumb', '5'),
    ],
    { stdio: 'inherit' }
  );
  const image = (label, i) =>
    'data:image/jpeg;base64,' + readFileSync(join(dir, label + (i + 1) + '.jpg')).toString('base64');
  return shots.map((_, i) => ({ image: image('still', i), thumb: image('thumb', i) }));
}

for (const id of ids) {
  const { stem, audio, video, board } = edit(id);
  if (id === 'sun') (await import('../school-audio.mjs')).buildSound();
  if (id === 'live') (await import('../live/audio.mjs')).edition();
  verifyMovie(video, timeline(board));
  const dir = mkdtempSync(join(scratch, id + '-'));
  try {
    const stills = extract(video, board.shots, dir);
    const html = await renderBoard(board, { audio, stills, movie: '../' + video, home: 'index.html' });
    const out = join(dest, stem + '-分镜.html');
    const tmp = join(dir, 'board.tmp');
    writeFileSync(tmp, html);
    renameSync(tmp, out);
    console.log(out, board.chapters.length + ' 章', stills.length + ' 镜', board.lines.length + ' 句');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

await publishLibrary();
