import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { lineAt } from '../../src/storyboard/time.js';

const source = (name) => readFileSync(new URL('../../src/storyboard/' + name, import.meta.url), 'utf8');

// Convert frame numbers to half-open playback ranges. Keep the recording's final fractional frame.
export function timeline(board) {
  const { fps, duration, chapters, shots, lines = [] } = board;
  const total = Math.round(duration * fps);
  assert(Number.isInteger(fps) && fps > 0 && Number.isFinite(duration) && total > 0);
  assert.equal(shots[0]?.frame, 0);
  assert.equal(chapters[0]?.first, 0);
  const acts = chapters.map(({ first, name }, i) => {
    assert(name && Number.isInteger(first) && first > (chapters[i - 1]?.first ?? -1) && first < shots.length);
    return { first, name, color: chapters[i].color, start: shots[first].frame / fps };
  });
  for (const [i, l] of lines.entries()) {
    assert(l.start >= (lines[i - 1]?.end ?? 0) && l.start < l.end && l.end <= duration, '歌词区间 ' + (i + 1));
    assert(l.parts.length && l.parts.length === l.times.length);
    for (const [k, t] of l.times.entries()) {
      assert(l.parts[k] && t >= l.start && t < l.end && (k === 0 || t > l.times[k - 1]), '歌词标记 ' + (i + 1));
    }
  }
  const cuts = shots.map((shot, i) => {
    const { frame, hitFrame, name, lens, accent, action } = shot;
    const out = shots[i + 1]?.frame ?? total;
    assert(Number.isInteger(frame) && Number.isInteger(hitFrame) && frame <= hitFrame && hitFrame < out,
      '第 ' + (i + 1) + ' 镜的动作落点越界');
    assert(name && lens && accent && action, '第 ' + (i + 1) + ' 镜的分镜说明缺失');
    const hit = hitFrame / fps;
    const start = frame / fps;
    const end = shots[i + 1] ? out / fps : duration;
    const chapter = acts.findLastIndex((ch) => ch.first <= i);
    return { ...shot, start, end, out, hit, chapter, lyric: shot.lyric ?? lineAt(lines, hit)?.parts.join('') ?? '' };
  });
  return { ...board, lines, shots: cuts, chapters: acts };
}

function waveform(file, duration) {
  const rate = 12000;
  const pcm = execFileSync('ffmpeg', [
    '-nostdin', '-v', 'error', '-threads', '1', '-i', file, '-map', '0:a:0',
    '-ar', String(rate), '-ac', '1', '-f', 's16le', '-',
  ], { maxBuffer: Math.ceil(rate * 2 * (duration + 1)) });
  const samples = pcm.length / 2;
  assert(Math.abs(samples / rate - duration) < 0.04, file + ' 与分镜时长不符');
  const n = Math.min(1600, samples);
  const values = Array.from({ length: n }, (_, i) => {
    const from = Math.floor(i * samples / n), to = Math.floor((i + 1) * samples / n);
    let sum = 0;
    for (let j = from; j < to; j++) sum += pcm.readInt16LE(2 * j) ** 2;
    return Math.sqrt(sum / (to - from));
  });
  const peak = Math.max(1, ...values);
  return values.map((rms) => Math.round(255 * (rms / peak) ** 0.72));
}

// A pre-production board can omit images; individual entries can also be null until rendered.
export async function renderBoard(board, { audio, stills = [], movie, home }) {
  const model = timeline(board);
  assert(!stills.length || stills.length === model.shots.length);
  assert(/\.(mp3|m4a)$/i.test(audio), '需要 MP3 或 M4A 录音');
  const mime = /\.mp3$/i.test(audio) ? 'audio/mpeg' : 'audio/mp4';
  const song = 'data:' + mime + ';base64,' + readFileSync(audio).toString('base64');
  return renderPage({ ...model, wave: waveform(audio, model.duration), stills, movie, audio: song, home });
}

// Reuse the exact audio, frames and timing from each published page, including on partial builds.
export function readBoard(html) {
  const marker = '<script id="data" type="application/json">';
  const pos = html.indexOf(marker);
  assert(pos >= 0, '找不到分镜数据');
  const data = JSON.parse(html.slice(pos + marker.length, html.indexOf('</script>', pos)));
  assert(data.audio && data.shots, '请先重新构建单曲听审页');
  return data;
}

export function renderLibrary(items) {
  assert(items.length && items.every((item) => item.id && item.stills[item.cover]?.image));
  // Both films for 太阳当空照 share one copy of the original recording.
  const tracks = new Map();
  const entries = items.map(({audio, ...item}) => {
    if (!tracks.has(audio)) tracks.set(audio, tracks.size);
    return { ...item, trackIndex: tracks.get(audio) };
  });
  return renderPage({ items: entries, tracks: [...tracks.keys()] });
}

async function renderPage(data) {
  const js = await build({
    entryPoints: ['src/storyboard/app.js'], bundle: true, write: false,
    charset: 'utf8', minify: true, format: 'iife', target: 'es2022',
  });
  return source('board.html')
    .replace('/*STYLES*/', () => source('board.css'))
    .replace('/*PLAYER*/', () => js.outputFiles[0].text.replaceAll('</script', '<\\/script'))
    .replace('__DATA__', () => JSON.stringify(data).replaceAll('<', '\\u003c'));
}
