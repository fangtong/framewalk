import { out, vertical } from './reels.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { title, places } from '../../src/live/story.js';
import assert from 'node:assert/strict';

const root = '.renders/encore/';
const text = (f) => readFileSync(f, 'utf8');
const data = (p, type = 'image/jpeg') =>
  'data:' + type + ';base64,' + readFileSync(out + '/' + p).toString('base64');
const reels = JSON.parse(text(out + '/reels.json')).map((q) => ({
  ...q,
  stage: places.find((p) => p.place === q.place).name,
  thumb: data(q.key + '-small.jpg'),
  poster: data(q.key + '.jpg'),
  src: data(q.key + '.mp4', 'video/mp4'),
}));
const motion = JSON.parse(text(root + 'motion.json'));
const master = JSON.parse(text(root + 'qa/full.json'));
const encore = JSON.parse(text(root + 'qa/encore.json'));
assert.equal(master.image.frames, motion.count);
const checks = {
  voice: motion.lips.open,
  respond: motion.lips.answer,
  drums: motion.stick.samples,
  strums: motion.pick.samples,
  piano: motion.keys.samples,
  waves: motion.paint.samples,
  observed: motion.paint.measured,
  closed: motion.listen.samples,
  frames: motion.count,
  flashes: encore.paint,
  examined: master.sound.samples.length,
  time: master.sound.offset,
  colors: vertical ? JSON.parse(text(root + 'qa/portrait.json')).bowl : master.bowl,
};
const stats = vertical ? JSON.parse(text(root + 'perf/after/summary.json')) : null;
const name = title + (vertical ? '-动作复查.html' : '-复盘.html');
let template = text('src/live/review.html');
if (vertical)
  template = template
    .replace('演唱会复盘', '动作复查')
    .replace('<body>', '<body class="motion">')
    .replace('现场复盘', '动作复查')
    .replace('方块乐队 · 2027 跨年演唱会', '竖屏精华 · 同步慢放 · 60 帧')
    .replaceAll('初版', '上版')
    .replaceAll('width="768" height="432"', 'width="504" height="896"')
    .replace('全场时间', '精华版时间')
    .replace('八处改动', '八段动作')
    .replace('href="#result">评分与依据', 'href="#changes">动作数据')
    .replace('href="把明年唱给你-动作复查.html">动作复查', 'href="把明年唱给你-复盘.html">创作复盘')
    .replace('同一份录音、同一条时间线，逐段对看上版与新版。', '这里对比你看过的上一版竖屏精华和本次修改。')
    .replace('<!--MOVEMENT-->', () => text('src/live/movement.html'));
const output = template
  .replace('/*REVIEW_JS*/', () => text('src/live/review.js'))
  .replace('/*LOCAL_DATA*/', () => JSON.stringify({ reels, checks, stats }).replaceAll('<', '\\u003c'));
writeFileSync(name, output);
console.log(name, reels.length + ' 段独立对照', Math.round(Buffer.byteLength(output) / 1048576) + ' MiB');
