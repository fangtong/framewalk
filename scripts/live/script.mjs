import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { shots, markers, intro, title, duration, sections, places } from '../../src/live/story.js';
import { lyrics } from '../../src/live/score.js';
import { timestamp, timecode } from '../../src/storyboard/time.js';
import { mark } from './notes.mjs';
import assert from 'node:assert/strict';

export const pad = (k) => String(k).padStart(3, '0');
const story = await readFile('docs/' + title + '-演唱会剧本.md', 'utf8');
assert.equal(shots.length, 100);
assert.equal(places.length, 48);
assert.equal(lyrics.length, 53);
assert.equal(
  lyrics.reduce((n, l) => n + l.strikes.length, 0),
  348
);
const out = [
  '# ' + title + ' · 逐镜表',
  '方块乐队 · 2027 跨年演唱会　｜　' +
    shots.length +
    ' 镜　' +
    places.length +
    ' 景　' +
    markers.length +
    ' 幕　' +
    timestamp(duration),
  '[演唱会剧本](' +
    title +
    '-演唱会剧本.md) · [分镜听审](../分镜听审/' +
    title +
    '-分镜.html) · [进入现场](../' +
    title +
    '.html)',
  '每镜的入点用「分:秒:帧」表示，每秒 60 帧。出点为下一镜入点。定帧和原曲两栏均为分、秒和毫秒，定帧采用成片时间，原曲采用你提供的 MP3 时间。开场的 216 帧是导播台段落。',
  '点击镜号可在互动版停到该镜的动作落点，点击场景名可直接进入对应的舞台。',
];
for (const [index, [at, name]] of markers.entries()) {
  const first = shots.find((s) => s.chapter === index),
    cues = shots.filter((s) => s.chapter === index);
  const next = markers[index + 1]?.[0] ?? duration;
  assert.equal(first.start, at);
  assert(story.includes(timestamp(at)) && story.includes(name), name);
  out.push(
    '## ' + String(index + 1).padStart(2, '0') + '　' + name + '　' + timestamp(at) + ' – ' + timestamp(next),
    sections[index][2],
    '| 镜号 | 入点 | 定帧 | 原曲 | 舞台 | 机位 | 声音 | 表演与调度 |\n| --- | --- | --- | --- | --- | --- | --- | --- |'
  );
  const rows = [];
  for (const s of cues) {
    const { lens, accent } = mark(s);
    const cue = lyrics.findIndex((v) => v.at <= s.hit && s.hit < v.end);
    const group = cue < 0 ? accent : '第 ' + (cue + 1) + ' 句 · ' + accent;
    const file = '../' + title + '.html';
    const shot = '[' + pad(s.number) + '](' + file + '?film=live&t=' + s.hit.toFixed(6) + ')';
    const site = '[' + s.name + '](' + file + '?place=' + places[s.scene].id + ')';
    const line = [
      shot,
      timecode(s.frame, 60),
      timestamp(s.hit),
      s.hit >= intro ? timestamp(s.hit - intro) : '—',
      site,
      lens,
      group,
      s.action,
    ];
    rows.push('| ' + line.join(' | ') + ' |');
  }
  out[out.length - 1] += '\n' + rows.join('\n');
}
out.push('成片结束于 ' + timestamp(duration) + '。音频保留全部尾音，最后一帧画面与音频终点的差距小于半帧。');
await mkdir('docs', { recursive: true });
await writeFile('docs/' + title + '-分镜.md', out.join('\n\n') + '\n');
console.log('剧本和逐镜表吻合，已写入 ' + shots.length + ' 镜。');
