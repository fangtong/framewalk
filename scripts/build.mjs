import { sunMix, liveMix, encoreMix } from './soundtracks.mjs';
import { films, movieFor } from '../src/film.js';
import { build } from 'esbuild';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { springAudio, springMime, springVocals } from './spring-audio.mjs';

const { outputFiles } = await build({
  define: { SPRING_INSTRUMENTAL: String(!springVocals) },
  entryPoints: ['src/app.js'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  minify: true,
  write: false,
});
async function data(file, mime) {
  return 'data:' + mime + ';base64,' + (await readFile(file)).toString('base64');
}
const thumbs = {};
for (const file of await readdir('assets/places').catch(() => [])) {
  if (/^\d+\.webp$/.test(file) && movieFor(parseInt(file, 10))) thumbs[parseInt(file, 10)] = await data('assets/places/' + file, 'image/webp');
}
const notice = await readFile('assets/THREE-LICENSE.txt', 'utf8');
const script =
  '/*\n' +
  notice +
  '\n*/\nwindow.thumbnails=' +
  JSON.stringify(thumbs) +
  ';\n' +
  outputFiles[0].text.replaceAll('</script', '<\\/script');
async function soundtrack(muted, mix) {
  if (muted === '1') return '';
  return 'src="' + (await data(mix(), 'audio/mp4')) + '"';
}
const sunSong = await soundtrack(process.env.SILENT_SUN, sunMix);
const concertSong = await soundtrack(process.env.SILENT_LIVE, liveMix);
const shortSong = await soundtrack(process.env.SILENT_LIVE, encoreMix);
const shell = (await readFile('src/shell.html', 'utf8'))
  .replace('/*LOADING_STYLE*/', await readFile('src/loading.css', 'utf8'))
  .replace('/*SOUND*/', await data(springAudio, springMime))
  .replace('/*NIGHT_SOUND*/', await data('assets/zt-full.m4a', 'audio/mp4'))
  .replace('/*ZT_SOUND*/', await data('assets/zt-stage.m4a', 'audio/mp4'))
  .replace('/*SUN_SOUND*/', () => sunSong)
  .replace('/*LIVE_SOUND*/', () => concertSong)
  .replace('/*ENCORE_SOUND*/', () => shortSong)
  .replace('/*TOUR_STYLE*/', await readFile('src/roam.css', 'utf8'))
  .replace('<!--TOUR-->', await readFile('src/roam.html', 'utf8'))
  .replace('/*APP*/', () => script);
// The browser parses the embedded tracks in order. Mark the portion of the
// document already received without fetching the page a second time.
const player = shell.replace(/<\/audio>/g, (tag, offset) => {
  const percent = Math.floor(100 * (offset + tag.length) / shell.length);
  return tag + '<script>document.getElementById("arrival").value=' + percent + '</script>';
});
const dest = process.env.PREVIEW === '1' ? '.renders/' : '';
if (dest) await mkdir(dest, { recursive: true });

const entries = [
  [films.midnight, 'index', '荒诞乐园'],
  [films.spring, '稳稳地接住你', '稳稳地接住你'],
  [films.midnight, '荒诞乐园', '荒诞乐园'],
  [films.sun, '太阳当空照', '太阳当空照-轻量版'],
  [films.live, films.live.title, films.live.title + '-轻量版'],
  [films.encore, films.live.title + '-精华版', films.live.title + '-精华版'],
].filter(([movie]) => !process.env.ONLY_FILM || movie.world === process.env.ONLY_FILM ||
  (process.env.ONLY_FILM === 'live' && movie === films.encore));
for (const [movie, entry, download] of entries) {
  const html = player
    .replace('data-home="17"', 'data-home="' + movie.home + '" data-story="' + movie.world + '"')
    .replace('<title>稳稳地接住你 · 场景漫游</title>', '<title>' + movie.title + ' · 场景漫游</title>')
    .replace('href="稳稳地接住你.mp4"', 'href="' + download + '.mp4"');
  await writeFile(dest + entry + '.html', html);
}
console.log(
  'FrameWalk',
  entries.length,
  '个入口 ·',
  Object.keys(thumbs).length,
  '张场景卡 · 太阳当空照' + (sunSong ? '已装入' : '静音预览') +
    ' · ' + films.live.title + (concertSong ? '已装入' : '静音预览')
);
