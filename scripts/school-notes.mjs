// A readable cue sheet for a source checkout, even without the local
// recording and the MP4s. Share the exact shot and lyric cues with the board.
import { mkdirSync, writeFileSync } from 'node:fs';
import { sun } from '../src/school.js';
import { timecode, timestamp } from '../src/sky/score.js';
import { edit } from './storyboard/edits.mjs';

const { board } = edit('sun');
const { chapters, shots, fps, lines } = board;
const text = [
  '# 太阳当空照 · 再听一遍 · 逐镜表',
  '',
  '加完班的她想回去听完一堂课。怎样认出小时候的自己？先看发夹，再看两个人的动作。',
  '',
  '时码按每秒 ' +
    fps +
    ' 帧计算，最后两位为帧号。每镜的出点即下一镜的入点。动作落点和原录音位置均精确到毫秒，二者相差四秒。歌声一栏按演唱顺序标出每一句，句序旁的字对应动作发生时的歌声。',
  '',
  '本表与分镜听审页共用[镜头时间线](../src/school-score.js)。本地打开 `分镜听审/index.html#sun/59`，按 **H** 可直接复看两只手相贴的动作。[制作复盘](再听一遍.md)说明了实景入口和检查方法。',
];
for (const [i, chapter] of chapters.entries()) {
  text.push(
    '',
    '## ' + (i + 1) + '　' + chapter.name,
    '',
    '| 镜 | 入镜 – 出镜 | 地点和机位 | 动作落点 | 原录音 | 歌声或节奏 | 画面 |',
    '| ---: | --- | --- | ---: | ---: | --- | --- |'
  );
  for (let n = chapter.first; n < (chapters[i + 1]?.first ?? shots.length); n++) {
    const s = shots[n],
      hit = s.hitFrame / fps;
    const line = lines.findIndex((l) => l.start <= hit && hit < l.end);
    const cue = line < 0 ? s.accent : '第 ' + (line + 1) + ' 句' + s.accent.slice(2);
    const start = timecode(s.frame / fps);
    const end = timecode(shots[n + 1] ? shots[n + 1].frame / fps : board.duration);
    text.push(
      '| ' +
        [
          String(n + 1).padStart(3, '0'),
          start + ' – ' + end,
          s.name + ' · ' + s.lens,
          timestamp(hit),
          hit < sun.pickup ? '序幕' : timestamp(hit - sun.pickup),
          cue,
          s.action,
        ].join(' | ') +
        ' |'
    );
  }
}
mkdirSync('docs', { recursive: true });
writeFileSync('docs/再听一遍-分镜.md', text.join('\n') + '\n');
console.log('docs/再听一遍-分镜.md', chapters.length + ' 章', shots.length + ' 镜');
