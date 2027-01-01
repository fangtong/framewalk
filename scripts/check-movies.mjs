// Decode every delivered video and audio stream, including all chapter boundaries.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { films } from '../src/film.js';
import { pickupSamples } from '../src/score.js';

import { springAudio, springVocals } from './spring-audio.mjs';
const list = process.argv.slice(2);
const published = [films.spring, films.zt, films.full, films.live];
const files = list.length
  ? list
  : [
      ...published.slice(0, 2).flatMap(({ title }) => [title + '.mp4', title + '-轻量版.mp4']),
      '荒诞乐园-完整版-轻量版.mp4',
    ];
const audioHash = (file) =>
  execFileSync(
    'ffmpeg',
    ['-nostdin', '-v', 'error', '-i', file, '-map', '0:a:0', '-c', 'copy', '-f', 'hash', '-hash', 'sha256', '-'],
    { encoding: 'utf8' }
  ).trim();
// AAC packets can survive a remux even when an edit list trims the end.
// Verify the actual decoded stereo samples following the new opening too.
function stereoPCM(file) {
  return execFileSync(
    'ffmpeg',
    ['-nostdin', '-v', 'error', '-xerror', '-i', file, '-map', '0:a:0', '-c:a', 'pcm_s16le', '-f', 's16le', '-'],
    { maxBuffer: 20 * 1024 * 1024 }
  );
}
for (const file of files) {
  const probe = JSON.parse(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_format', '-show_streams', '-show_chapters', '-of', 'json', file],
      { encoding: 'utf8' }
    )
  );
  const { streams, format, chapters } = probe,
    vid = streams.filter((s) => s.codec_type === 'video'),
    sound = streams.filter((s) => s.codec_type === 'audio');
  const title = format.tags.title;
  const portrait = title === films.encore.title + '-竖屏精华版';
  const film = portrait || title === films.encore.title + '-精华版' ? films.encore : published.find((f) => f.title === title);
  assert(film, 'Unexpected movie title ' + title);
  const want = film.markers ?? film.chapters.filter(
    (_, i) => film !== films.spring || [0, 1, 6, 8, 11, 14, 17, 18, 22, 24, 25, 26, 28, 29, 30].includes(i)
  );
  assert.equal(chapters.length, want.length);
  for (const [i, c] of chapters.entries()) {
    assert.equal(c.tags.title, want[i][1]);
    assert(Math.abs(+c.start_time - want[i][0]) < 0.001);
    assert(Math.abs(+c.end_time - (want[i + 1]?.[0] ?? film.duration)) < 0.001);
  }
  assert.equal(vid.length, 1);
  assert.equal(sound.length, 1);
  const v = vid[0],
    a = sound[0];
  const width = film === films.encore ? (portrait ? 720 : 1280) : /(?:-lite|-compact|-轻量版)\.mp4$/.test(file) ? 1280 : 1920;
  assert.equal(v.width, width);
  assert.equal(v.height, portrait ? 1280 : (width * 9) / 16);
  assert.equal(v.codec_name, 'h264');
  assert.equal(a.codec_name, 'aac');
  assert.equal(a.channels, 2);
  assert.equal(v.pix_fmt, 'yuv420p');
  assert.equal(v.avg_frame_rate, '60/1');
  assert.equal(+v.nb_frames, Math.round(film.duration * 60));
  const original = film === films.spring && springVocals;
  assert.equal(+a.sample_rate, film.sound || original || film === films.live || film === films.encore ? 44100 : 48000);
  assert(Math.abs(+v.duration - film.duration) <= 0.5 / 60 + 0.00001);
  assert(Math.abs(+format.duration - film.duration) < 0.001);
  // The reference has 90.880 s of AAC under exactly 90.900 s of picture.
  assert(Math.abs(+a.duration - (original ? 90.88 : film.duration)) < 0.001);
  if (original) {
    assert.equal(+a.start_time, 0);
    assert.equal(audioHash(file), audioHash(springAudio), 'Spring AAC packets changed');
    assert.ok(stereoPCM(file).equals(stereoPCM(springAudio)), 'Spring AAC offset or trim changed');
  }
  if (film.sound) {
    assert.equal(audioHash(file), audioHash('assets/' + film.sound), 'Audio packets changed');
    assert.equal(+a.start_time, 0);
  }
  if (film === films.zt) {
    const body = stereoPCM(file).subarray(4 * pickupSamples);
    assert.ok(stereoPCM('assets/zt.m4a').equals(body), 'Changed short recording or inaccurate cue time');
  }
  if (film === films.live || film === films.encore) {
    assert.equal(v.width, portrait ? 720 : 1280);
    assert.equal(+a.start_time, 0);
    assert.equal(+v.start_time, 0);
    assert(+format.size < (film === films.live ? 100 : 45) * 1024 * 1024);
    const { edition, encoreAudio } = await import('./live/audio.mjs');
    assert.equal(audioHash(file), audioHash(film === films.live ? edition() : encoreAudio()), 'Concert audio packets changed');
  }
  if (film === films.full) assert.equal(v.width, 1280);
  execFileSync(
    'ffmpeg',
    ['-nostdin', '-v', 'error', '-xerror', '-i', file, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'],
    { stdio: 'inherit' }
  );
  console.log(
    file,
    v.width + 'x' + v.height,
    v.nb_frames + ' frames',
    v.duration + ' s',
    chapters.length + ' chapters',
    Math.round(format.size / 1048576) + ' MiB · decode OK'
  );
}
