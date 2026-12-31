import { build } from 'esbuild';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
const { outputFiles } = await build({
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
  if (/^\d+\.webp$/.test(file)) thumbs[parseInt(file, 10)] = await data('assets/places/' + file, 'image/webp');
}
const notice = await readFile('assets/THREE-LICENSE.txt', 'utf8');
const script =
  '/*\n' +
  notice +
  '\n*/\nwindow.thumbnails=' +
  JSON.stringify(thumbs) +
  ';\n' +
  outputFiles[0].text.replaceAll('</script', '<\\/script');
const player = (await readFile('src/shell.html', 'utf8'))
  .replace('/*SOUND*/', await data('assets/spring.mp3', 'audio/mpeg'))
  .replace('/*NIGHT_SOUND*/', await data('assets/zt-full.m4a', 'audio/mp4'))
  .replace('/*ZT_SOUND*/', await data('assets/zt-stage.m4a', 'audio/mp4'))
  .replace('/*TOUR_STYLE*/', await readFile('src/roam.css', 'utf8'))
  .replace('<!--TOUR-->', await readFile('src/roam.html', 'utf8'))
  .replace('/*APP*/', () => script);
const dest = process.env.PREVIEW === '1' ? '.renders/' : '';
if (dest) await mkdir(dest, { recursive: true });
await writeFile(dest + 'index.html', player);
const night = player
  .replace('data-home="17"', 'data-home="102"')
  .replace('<title>稳稳地接住你 · 场景漫游</title>', '<title>荒诞乐园 · 场景漫游</title>')
  .replace('href="稳稳地接住你.mp4"', 'href="荒诞乐园.mp4"');
await writeFile(dest + '荒诞乐园.html', night);
