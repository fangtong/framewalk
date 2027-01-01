import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, renameSync, writeFileSync } from 'node:fs';
import { encore } from '../../src/live/encore.js';
import { title, shotAt } from '../../src/live/story.js';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
export const vertical = process.env.MOTION === '1';
export const out = '.renders/encore/' + (vertical ? 'compare-motion' : 'compare');
const file = title + (vertical ? '-竖屏精华版.mp4' : '-轻量版.mp4');
const before = vertical
  ? resolve(process.env.PREVIOUS_DIR || '.renders/encore/perf/before', file)
  : process.env.PREVIOUS || '.renders/encore/v1/' + file;
if (!existsSync(before)) throw Error('找不到用于对照的本地录像 ' + before);
assert.notEqual(resolve(file), resolve(before));
const run = (...args) =>
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-nostdin', ...args.map(String)], { stdio: 'inherit' });
const fresh = (path, list) => existsSync(path) && list.every((s) => statSync(s).mtimeMs <= statSync(path).mtimeMs);
const source = new URL(import.meta.url);
const motion = [
  [
    'first',
    '回头收麦',
    2.2,
    4.017,
    3.63,
    401,
    '开口、收声，再转头。',
    '先看星澜的下巴，再看麦克风。换字时嘴形先动，肩膀和手臂顺着上一拍慢慢收住。',
  ],
  [
    'pick',
    '阿炭拨弦',
    4.017,
    5.6,
    4.42,
    424,
    '拨片穿过弦，手腕继续走。',
    '看红色吉他和白色爪尖。过弦那一瞬依旧干脆，肩膀和脑袋只跟随重拍轻轻摆动。',
  ],
  [
    'keys',
    '桃桃落键',
    15.733,
    17.86,
    16.55,
    435,
    '按下去有力，抬起来留一点时间。',
    '视线跟着桃桃左右交替的手。手指先压住键面，抬手时顺着弧线移向下一组琴键。',
  ],
  [
    'bowl',
    '体育场开灯',
    23.4,
    26.117,
    24.5,
    438,
    '看鼓槌落下，再看整圈看台。',
    '鼓槌沿原路弹起。切到体育场后，色彩由舞台向看台散开，镜头沿原来的路线向前推。',
  ],
  [
    'walk',
    '走向台前',
    33.083,
    34.867,
    33.68,
    440,
    '脚踩准拍子，肩膀跟着换重心。',
    '俯拍时盯住头顶的星星。脚踏上台面，重心向前移，换气和换字不会截断这一步。',
  ],
  [
    'sail',
    '长音换字',
    34.867,
    36.583,
    35.783,
    405,
    '看 35.78 秒，星澜的下巴和话筒。',
    '上版换字时头突然向下一沉，接着就反弹。现在把尾音的收势延长，嘴形切到下个字，头和手仍接着往前走。',
  ],
  [
    'listen',
    '递麦收麦',
    38.417,
    42.24,
    39.86,
    442,
    '手臂先伸出去，身体再往前靠。',
    '递麦前手腕先动，等台下接唱时收住口型。唱完再把话筒带回身边，手肘和肩膀一起放松。',
  ],
  [
    'leap',
    '起跳落地',
    49.033,
    51.65,
    49.917,
    445,
    '先压低重心，再一口气跳起来。',
    '观察鞋底离开台面的瞬间。起跳时肩膀不再多点一下，落地时鞋底先碰到台面，膝盖和上身接着卸力。',
  ],
];
const samples = vertical
  ? motion
  : [
      [
        'voice',
        '第一次开口',
        3.6,
        6.27,
        4.77,
        401,
        '唱到第三个字，停。',
        '初版的第一个字早了约 0.30 秒，还提前唱出了下个字。现在让星澜先吸气，唱到「也」就收声，转头等乐队。',
      ],
      [
        'snare',
        '鼓面上色',
        48.3,
        50.8,
        48.78,
        414,
        '鼓槌落在哪儿，颜色就从哪儿漫开。',
        '第一下敲出青蓝，第二下从镲边甩出玫红。看笔触最密的地方，它一直跟着乐器走。',
      ],
      [
        'tear',
        '擦过眼角',
        52.87,
        55.98,
        54.77,
        415,
        '手势在唱到眼泪之前就开始了。',
        '她先抬起手，闭眼时指尖刚好经过眼角。再把手放低，给下一句留一口气。镜头贴近时能看清脸颊的圆弧。',
      ],
      [
        'lake',
        '冰湖开花',
        74.75,
        79.45,
        75.91,
        420,
        '一朵花要用三拍开完。',
        '第一圈蓝色从靴底跑出去，粉色在另一拍接手。最后一次俯拍把整朵花留在画面里。',
      ],
      [
        'strings',
        '贴弦独奏',
        109.14,
        112.87,
        109.74,
        430,
        '右手过弦，左手走指板。',
        '拨片先抬起，在重音穿过琴弦，接着顺势落下。红色从弦边散开，避开阿炭的眼睛和按弦的爪子。',
      ],
      [
        'bowl',
        '体育场开灯',
        135.71,
        139.02,
        136.22,
        438,
        '先把看台的颜色收回来。',
        '鼓一响，蓝紫色从舞台推向看台。前排灯棒先亮，远处的座位随后跟上。留一点灰，下一次着色才有空间。',
      ],
      [
        'listen',
        '把麦递给你',
        149.83,
        154.1,
        152.39,
        442,
        '轮到台下唱，她才真正停下来。',
        '旧版已经把麦送出去了，嘴还在跟唱。新版停住口型，手拢向耳朵，闭眼笑了一下。录音保持原声，没有另加欢呼。',
      ],
      [
        'leap',
        '尾音起跳',
        160.42,
        163.8,
        161.62,
        445,
        '先屈膝，长音顶点腾空，下一拍站稳。',
        '星澜与阿炭一起跃起，桃桃和波点继续演奏。落地时膝盖再弯一次，脚边的玫红才向外炸开。',
      ],
    ];
mkdirSync(out, { recursive: true });
const playlist = [];
for (const [key, name, from, to, focus, place, headline, caption] of samples) {
  const scene = vertical ? encore.shots.findLast((s) => s.start <= focus) : shotAt(focus);
  assert.equal(scene.place, place, name);
  const start = Math.round(from * 60),
    frames = Math.round(to * 60) - start;
  const path = out + '/' + key + '.mp4',
    tmp = out + '/' + key + '.tmp.mp4';
  if (!fresh(path, [source, file, before])) {
    const args = ['-ss', start / 60, '-t', frames / 60];
    const size = vertical ? '504:896' : '768:432';
    const pane = 'setpts=PTS-STARTPTS,scale=' + size + ':flags=lanczos,setsar=1';
    run(
      ...args,
      '-i',
      before,
      ...args,
      '-i',
      file,
      '-filter_complex',
      '[0:v]' + pane + '[old];[1:v]' + pane + '[after];[old][after]hstack=inputs=2[ab]',
      '-map',
      '[ab]',
      '-map',
      '1:a:0',
      '-map_metadata',
      '-1',
      '-map_chapters',
      '-1',
      '-t',
      frames / 60,
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      'medium',
      '-crf',
      '20',
      '-maxrate',
      '6500k',
      '-bufsize',
      '5200k',
      '-pix_fmt',
      'yuv420p',
      '-g',
      '24',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '44100',
      '-movie_timescale',
      '44100',
      '-movflags',
      '+faststart',
      tmp
    );
    renameSync(tmp, path);
  }
  const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', path]));
  const [v, a] = info.streams;
  assert.equal(+v.nb_frames, frames);
  assert.equal(v.avg_frame_rate, '60/1');
  assert.deepEqual([v.width, v.height], vertical ? [1008, 896] : [1536, 432]);
  assert(Math.abs(+a.duration - frames / 60) < 0.001);
  const poster = out + '/' + key + '.jpg';
  const frame = Math.round(focus * 60) - start;
  if (!fresh(poster, [path])) run('-ss', frame / 60, '-i', path, '-frames:v', 1, '-q:v', '2', poster);
  const thumb = out + '/' + key + '-small.jpg';
  if (!fresh(thumb, [path]))
    run(
      '-ss',
      Math.round(focus * 60) / 60,
      '-i',
      file,
      '-frames:v',
      1,
      '-vf',
      vertical ? 'scale=144:256:flags=lanczos,crop=144:110:0:65' : 'scale=248:-2:flags=lanczos',
      '-q:v',
      '2',
      thumb
    );
  playlist.push({ key, name, start, frames, focus: frame, place, headline, caption });
  console.log(key, frames, 'frames', Math.round(statSync(path).size / 1024) + ' KiB');
}
writeFileSync(out + '/reels.json', JSON.stringify(playlist, null, 2));
