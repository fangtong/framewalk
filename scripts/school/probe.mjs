import { openCapture } from '../browser.mjs';
import { edition, shots, root } from './edition.mjs';
import { writeFileSync } from 'node:fs';
const { browser, page, errors } = await openCapture(edition, 320, 0);
try {
  const result = [];
  const stride = Number(process.env.STRIDE || 1);
  await page.evaluate(() => {
    window.film.showLyrics = false;
    window.sample = window.makeProbe();
  });
  for (const s of shots) {
    const k = await page.evaluate(
      ({ frame, frames, stride }) => {
        let result = [];
        for (let i = frame; i < frame + frames; i += stride) {
          window.film.render(i / 60);
          const w = window.film.world;
          result.push([+(i / 60).toFixed(4), ...window.sample(w.fx.focus).map((x) => +x.toFixed(3))]);
        }
        return result;
      },
      { frame: s.frame, frames: s.frames, stride }
    );
    const max = (k) => k.slice().sort((a, b) => b.at(-1) - a.at(-1))[0];
    const ranked = k.map(([t, n, r, m, d]) => [t, n, r, m, d, Math.max(n * 3.8, r, m)]);
    const worst = max(ranked);
    if (worst[5] > 0.21) console.log(s.number, s.id, worst);
    result.push({ id: s.number, name: s.id, k, worst });
    if (errors.length) throw Error(errors.join('\n'));
  }
  writeFileSync(root + 'depth.json', JSON.stringify(result));
  console.log(
    '已检查深度',
    result.reduce((a, b) => a + b.k.length, 0)
  );
} finally {
  await browser.close();
}
