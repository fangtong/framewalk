import { openFilm } from './browser.mjs';
import { writeFile, mkdir } from 'node:fs/promises';
const dir = '.renders';
await mkdir(dir, { recursive: true });
const { page, browser, errors } = await openFilm(
  Number(process.env.WIDTH || 1280),
  Number(process.env.QUALITY || 2)
);
try {
  for (const t of process.argv.slice(2).map(Number)) {
    const res = await page.evaluate((t) => {
      const start = performance.now();
      window.render(t);
      const canvas = document.querySelector('canvas');
      let img = canvas.toDataURL('image/jpeg', 0.95);
      return {
        img,
        stats: [
          window.film.world.blocks,
          window.film.engine.r.info.render.calls,
          Math.round(performance.now() - start),
        ],
      };
    }, t);
    if (errors.length) throw Error('WebGL failed');
    console.log(t, ...res.stats);
    await writeFile(
      dir + '/' + (process.env.PREFIX || '') + t + '.jpg',
      Buffer.from(res.img.split(',')[1], 'base64')
    );
  }
} finally {
  await browser.close();
}
