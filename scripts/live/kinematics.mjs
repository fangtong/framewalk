// Per-frame 3D and screen positions at the exact delivery rate.
// Sample the same film, camera and performer rig as the encoded movie.
import { openFilm } from '../browser.mjs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import { title } from '../../src/live/story.js';
import assert from 'node:assert/strict';
const folder = process.env.REPORT || '.renders/encore/perf/after';
const file = pathToFileURL(resolve(process.env.SOURCE || '.', title + '.html')).href;
await mkdir(folder, { recursive: true });
for (const format of process.argv.slice(2)) {
  const vertical = format === 'portrait';
  const { page, browser, errors } = await openFilm(
    vertical ? 720 : 1280,
    0,
    false,
    file,
    format === 'full' ? 'live' : 'encore'
  );
  try {
    const all = await page.evaluate((vertical) => {
      const f = window.film;
      if (vertical) f.turnPortrait();
      f.showLyrics = false;
      f.engine.draw = () => {};
      const a = [];
      for (let i = 0; i < Math.round(f.movie.duration * 60); i++) {
        f.render(i / 60);
        const w = f.world,
          c = w.camera,
          s = f.movie.shots[f.index];
        c.updateMatrixWorld();
        const at = {
          i,
          shot: s.number,
          source: s.source ?? s.number,
          fov: c.fov,
          ink: w.paintCue?.age,
          lead: w.lead?.at,
        };
        const point = (id, node, x = 0, y = 0, z = 0) => {
          if (!node) return;
          const p = node.localToWorld(c.position.clone().set(x, y, z));
          const side = vertical ? 720 : 1280,
            height = vertical ? 1280 : 720;
          const pos = p.clone().project(c);
          at[id] = [(pos.x * side) / 2, (pos.y * height) / 2, p.x, p.y, p.z].map((v) => +v.toFixed(7));
        };
        const l = w.lead,
          g = w.guitar;
        if (l) {
          point('head', l.head, 0, 0.45, 0.55);
          point('top', l.head, -0.42, 0.89, 0.56);
          point('neck', l.body, 0, 1.48, 0.22);
          point('free', l.free);
          point('grille', l.grille);
          point('hand', l.hand);
          point('heel', l.feet[0].boot, 0, -0.88, 0.097);
        }
        if (g) {
          point('cat', g.head, 0, 0.03, 0.53);
          point('pick', g.contact);
          point('grip', g.grip);
        }
        point('drummer', w.kit?.head);
        point('mallet', w.kit?.tips[0].touch);
        point('rabbit', w.keyboard?.head);
        point('keys', w.keyboard?.tips[0]);
        a.push(at);
      }
      return a;
    }, vertical);
    await writeFile(folder + '/' + format + '-pose.json', JSON.stringify(all));
    console.log(format, all.length);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
