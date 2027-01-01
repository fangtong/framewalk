// Rehearse against the actual articulated models in the exported file.
// All distances here are measured after parent transforms. Checking a cue's
// timestamp alone can't catch a stick passing a tom or a floating palm.
import { openFilm } from '../browser.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { title, intro, places, duration, shots } from '../../src/live/story.js';
import { lyrics } from '../../src/live/score.js';
import { hits, strokes, presses } from '../../src/live/pulse.js';
import { colors } from '../../src/live/splashes.js';

const file = pathToFileURL(resolve((process.env.FINAL ? '' : '.renders/') + title + '.html')).href;
const { browser, page, errors } = await openFilm(640, 0, false, file, 'live');
const output = '.renders/encore';
try {
  const result = await page.evaluate(
    ({ places, shots, hits, strokes, presses, colors, lyrics, intro, duration }) => {
      const film = window.film;
      const data = {
        stick: [],
        pick: [],
        keys: [],
        lips: [],
        mic: [],
        feet: [],
        listen: [],
        paint: [],
        run: [],
        jump: [],
        count: 0,
      };
      const vec = (obj, xyz = [0, 0, 0]) => obj.localToWorld(obj.position.clone().set(...xyz));
      const local = (obj, xyz) => obj.worldToLocal(xyz);
      for (const place of places) {
        const i = shots.findIndex((s) => s.place === place.place);
        const w = film.scene(i);
        const has = (r) => r + intro >= place.start && r + intro < place.end;
        const play = (t) => {
          w.frame(t - place.start, place.end - place.start, t);
          w.scene.updateMatrixWorld(true);
        };
        const mark = (group, r, err, extra = {}) =>
          data[group].push({
            id: place.id,
            t: +(r + intro).toFixed(5),
            frame: Math.round((r + intro) * 60),
            ms: 1000 * (Math.round((r + intro) * 60) / 60 - r - intro),
            err,
            ...extra,
          });
        if (w.kit)
          for (const [j, times] of hits.entries())
            for (const { at, kind, value } of times) {
              if (!has(at)) continue;
              play(at + intro);
              const tip = w.kit.tips[j];
              const delta = vec(tip.touch).distanceTo(vec(tip.surface, tip.point));
              const grip = vec(tip.axis).distanceTo(vec(tip.ball));
              play(Math.round((at + intro) * 60) / 60);
              const frameGap = vec(tip.touch).distanceTo(vec(tip.surface, tip.point));
              mark('stick', at, delta, { grip, kind, value, frameGap });
            }
        if (w.guitar)
          for (const { at, value } of strokes) {
            if (!has(at)) continue;
            play(at + intro);
            const { contact, g } = w.guitar;
            const p = local(g, vec(contact));
            play(Math.round((at + intro) * 60) / 60);
            const f = local(g, vec(contact));
            mark('pick', at, Math.max(Math.abs(p.y), Math.abs(p.z - 0.213)), { value, offset: f.y });
          }
        if (w.keyboard)
          for (const [j, times] of presses.entries())
            for (const { at, slot, value } of times) {
              if (!has(at)) continue;
              play(at + intro);
              const { notes, tips } = w.keyboard;
              const p = local(notes[slot], vec(tips[j]));
              mark('keys', at, Math.abs(p.y - 0.052), { slot, value, offset: Math.abs(p.x) });
            }
        if (w.lead)
          for (const row of lyrics)
            for (const [j, at] of row.strikes.entries()) {
              if (!has(at - intro)) continue;
              play(at + 0.054);
              const { opening, listen, word } = w.lead;
              mark('lips', at - intro, word === row.parts[j] ? 0 : 1, { opening, listen, c: row.parts[j] });
            }
        for (const event of colors[place.id] || []) {
          play(event.at + intro);
          const q = w.paintCue;
          const gap =
            q.anchor === 'drum'
              ? q.origin.distanceTo(vec(w.kit.tips[q.hand].touch))
              : q.anchor === 'pick'
                ? q.origin.distanceTo(vec(w.guitar.contact))
                : 0;
          mark('paint', event.at, Math.abs(q.age), { gap, ink: q.ink, anchor: q.anchor, measured: event.measured });
        }
        for (let j = Math.round(place.start * 60); j < Math.round(place.end * 60); j++) {
          const t = j / 60;
          play(t);
          data.count++;
          const rig = w.lead;
          if (!rig) continue;
          const { root, lips, grille, feet, listen, opening, leap } = rig;
          const dist = vec(lips).distanceTo(vec(grille));
          const soles = feet.map(({ boot }) => local(root, vec(boot, [0, -0.88, 0.097])));
          const err = Math.abs(Math.min(...soles.map((p) => p.y)));
          if (leap < 0.0001) mark('feet', t - intro, err);
          if (listen > 0.82) mark('listen', t - intro, opening, { dist });
          if (opening > 0.25 && listen < 0.02) mark('mic', t - intro, dist);
          if (place.id === 'heart') data.run.push([t, ...soles.flatMap((p) => [p.y, p.z + root.position.z])]);
          if (place.id === 'final' && leap > 0) data.jump.push([t, leap]);
        }
        film.clear();
      }
      return data;
    },
    { places, shots, hits, strokes, presses, colors, lyrics, intro, duration }
  );
  assert.equal(errors.length, 0);
  await mkdir(output, { recursive: true });
  await writeFile(output + '/metrics.json', JSON.stringify(result));
  const agg = (rows, key = 'err') => {
    const a = rows.map((row) => Math.abs(row[key])).sort((a, b) => a - b);
    return [a[0], a[Math.floor(0.5 * a.length)], a[Math.floor(0.95 * a.length)], a.at(-1)].map(
      (n) => +n.toFixed(5)
    );
  };
  const summary = { count: result.count };
  for (const k of ['stick', 'pick', 'keys', 'paint', 'lips', 'feet', 'mic', 'listen']) {
    const rows = result[k];
    const item = { samples: rows.length, error: agg(rows) };
    if (k === 'stick') {
      item.grip = agg(rows, 'grip');
      item.frameGap = agg(rows, 'frameGap');
    }
    if (k === 'pick' || k === 'keys') item.horiz = agg(rows, 'offset');
    if (k === 'paint') {
      item.gap = agg(rows, 'gap');
      item.measured = rows.filter((q) => q.measured).length;
    }
    if (k === 'lips') {
      item.open = rows.filter((q) => q.opening > 0.056).length;
      item.answer = rows.filter((q) => q.listen > 0.82).length;
    }
    if (k === 'listen') item.dist = agg(rows, 'dist');
    if (['stick', 'pick', 'keys', 'paint'].includes(k)) {
      item.snap = agg(rows, 'ms');
      item.attacks = rows.filter((q) => q.value > 0).length;
    }
    summary[k] = item;
  }
  summary.jump = result.jump.reduce((a, b) => (a[1] > b[1] ? a : b));
  summary.walkSlip = Math.max(
    ...result.run
      .slice(1)
      .flatMap((row, i) =>
        [1, 3].map((j) => (row[j] + result.run[i][j] < 0.0001 ? Math.abs(row[j + 1] - result.run[i][j + 1]) : 0))
      )
  );
  console.log(
    JSON.stringify(summary, null, 1).replace(/\[\s*([\d.,\s]+)\]/g, (_, v) => '[' + v.replace(/\s/g, '') + ']')
  );
  await writeFile(output + '/motion.json', JSON.stringify(summary, null, 2));
  assert.equal(result.count, Math.round(duration * 60));
  for (const k of ['stick', 'keys', 'pick', 'paint', 'lips', 'feet', 'listen'])
    assert(summary[k].error[3] < 0.001, k);
  assert(summary.stick.grip[3] < 0.0001 && summary.keys.horiz[3] < 0.001);
  assert(summary.walkSlip < 0.001);
  assert(summary.mic.error[3] < 0.39);
  assert(summary.stick.frameGap[3] < 0.0001 && summary.paint.gap[3] < 0.0001);
  assert.equal(summary.lips.open + summary.lips.answer, 348);
  assert.equal(summary.listen.error[3], 0);
  assert.equal(summary.paint.measured, 52);
  assert.equal(summary.paint.samples, 54);
  assert(result.lips.every((r) => (r.listen > 0.82 ? r.opening === 0 : r.opening > 0.056)));
  assert(result.listen.every((r) => r.dist > 0.875));
} finally {
  await browser.close();
}
