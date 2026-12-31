import { openCapture } from '../browser.mjs';
import { edition, shots, root } from './edition.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
mkdirSync(root, { recursive: true });
const { browser, page, errors } = await openCapture(edition, 416, 0);
const subset = process.argv.slice(2).map(Number);
const gaps = [],
  measurements = [];
try {
  const selected = shots.filter((x) => !subset.length || subset.includes(x.chapter + 1));
  const input = selected.flatMap((shot) => {
    const take = (n) =>
      Array.from({ length: n }, (_, i) => shot.start + Math.floor((i * (shot.frames - 1)) / (n - 1)) / 60);
    return [...new Set([shot.hit, ...take(Math.max(4, Math.ceil(shot.frames / 14)))])].map((t) => ({
      t,
      n: shot.number,
    }));
  });
  for (let i = 0; i < input.length; i += 60) {
    const samples = await page.evaluate(
      (tests) => {
        const src = document.getElementById('film');
        const off = document.createElement('canvas');
        off.width = 96;
        off.height = 54;
        const ctx = off.getContext('2d', { willReadFrequently: true });
        const film = window.film;
        film.showLyrics = false;
        return tests.map(({ t, n }) => {
          const stats = window.render(t);
          const c = film.world.camera;
          if (![...c.projectionMatrix.elements, ...c.matrixWorld.elements].every(Number.isFinite))
            throw Error('无效相机 ' + t);
          if (stats.shot !== n) throw Error('镜次不符 ' + JSON.stringify([t, n, stats]));
          ctx.drawImage(src, 0, 0, 96, 54);
          const a = ctx.getImageData(0, 0, 96, 54).data;
          let sum = 0,
            energy = 0,
            black = 0,
            white = 0;
          for (let i = 0; i < a.length; i += 4) {
            const l = a[i] * 0.26 + a[i + 1] * 0.63 + a[i + 2] * 0.11;
            sum += l;
            energy += l * l;
            black += l < 3;
            white += l > 252;
          }
          const s = a.length / 4,
            m = sum / s,
            std = Math.sqrt(energy / s - m * m);
          return {
            n,
            t: +t.toFixed(3),
            m: +m.toFixed(1),
            std: +std.toFixed(1),
            black: black / s,
            white: white / s,
          };
        });
      },
      input.slice(i, i + 60)
    );
    for (const d of samples) {
      measurements.push(d);
      if (d.m < 12 || d.m > 242 || d.std < 12 || d.black > 0.78 || d.white > 0.68) gaps.push(d);
    }
    if (errors.length) throw Error(errors.join('\n'));
  }
  writeFileSync(root + 'exposure.json', JSON.stringify(measurements));
  console.log(
    selected.length,
    '镜',
    measurements.length,
    '次采样',
    '平均亮度范围',
    Math.min(...measurements.map((q) => q.m)),
    Math.max(...measurements.map((q) => q.m)),
    '异常',
    gaps.length
  );
  if (gaps.length) throw Error(JSON.stringify(gaps.slice(0, 15)));
} finally {
  await browser.close();
}
