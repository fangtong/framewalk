// Test the walkable network using the same collision queries as the live
// visitor. A sign embedded behind a fence must fail even if it has a map card.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { openFilm } from './browser.mjs';
import { films } from '../src/film.js';
import { EYE } from '../src/collision.js';
import { sites } from '../src/visit.js';

const { browser, page, errors } = await openFilm(768, 0, 'test=1');
const folder = '.renders/school/';
mkdirSync(folder, { recursive: true });
try {
  await page.context().setOffline(true);
  await page.waitForFunction(() => window.tour?.active);
  const ids = [17, 102, ...films.school.ids];
  const log = [];
  for (const id of ids) {
    const data = await page.evaluate(
      ({ id, eye, concert }) => {
        const t = window.tour;
        t.enter(id);
        const p = t.position,
          start = p.clone(),
          city = t.city;
        const signs = t.w.pins.filter((pin) => id >= 200 || pin.action === 203 || pin.action === concert);
        const blocked =
          t.fly || !city.canFly(p.x, p.y, p.z) || city.intersects(p.x, p.z, p.y - eye + 0.065, p.y + 0.044);
        const stride = 0.339,
          step = 0.36;
        // Search from the real entrance, with the actors still in the set.
        // Each edge uses small sub-steps to prevent jumps through railings.
        const open = [{ u: 0, v: 0, y: p.y }],
          visited = new Set(['0,0']);
        const reached = new Map();
        const dirs = [
          [0, -1],
          [0, 1],
          [1, 0],
          [-1, 0],
        ];
        let n = 0;
        while (n < open.length && n < 18500 && reached.size < signs.length) {
          const { u, v, y } = open[n++];
          const x = start.x + stride * u,
            z = start.z + stride * v;
          p.set(x, y, z);
          const pin = t.nearby();
          if (signs.includes(pin) && !reached.has(pin)) reached.set(pin, p.toArray());
          for (const [i, j] of dirs) {
            const key = [u + i, v + j].join(',');
            if (visited.has(key)) continue;
            p.set(x, y, z);
            if (!city.move(p, i * stride, j * stride)) continue;
            if (Math.abs(p.x - x - i * stride) + Math.abs(p.z - z - j * stride) > 0.001) continue;
            const floor = city.landing(p.x, p.z, p.y - eye + 0.046);
            if (floor == null || Math.abs(floor + eye - y) > step + 0.006) continue;
            visited.add(key);
            open.push({ u: u + i, v: v + j, y: floor + eye });
          }
        }
        p.copy(start);
        return {
          id,
          name: t.site.title,
          start: start.toArray(),
          blocked,
          n,
          signs: signs.map((pin) => ({
            title: pin.title,
            action: pin.action,
            x: pin.x,
            z: pin.z,
            at: reached.get(pin) ?? null,
          })),
        };
      },
      { id, eye: EYE, concert: films.concert.home }
    );
    log.push(data);
  }
  const bad = log.filter(
    (s) => s.blocked || s.signs.some((p) => !p.at || (Number.isInteger(p.action) && !sites.has(p.action)))
  );
  const endpoints = log.flatMap((s) => s.signs);
  writeFileSync(folder + 'routes.json', JSON.stringify(log, null, 2));
  for (const s of bad)
    console.error(
      s.id,
      s.name,
      s.blocked ? '落脚点被挡' : '',
      s.signs
        .filter((p) => !p.at)
        .map((p) => p.title)
        .join(' '),
      s.n
    );
  console.log(
    log.length +
      ' 处落脚点，' +
      endpoints.filter((p) => p.at).length +
      '/' +
      endpoints.length +
      ' 个指引可步行抵达。'
  );
  assert(log.find((s) => s.id === 17).signs.some((p) => p.action === 203));
  assert(log.find((s) => s.id === 102).signs.some((p) => p.action === 203));
  const gate = log.find((s) => s.id === 203);
  for (const { home } of [films.spring, films.midnight, films.school]) {
    assert(log.find((s) => s.id === home).signs.some((p) => p.action === films.concert.home && p.at));
  }
  for (const k of [17, 102, 208, 233, 234, 238, 240, 'plane']) assert(gate.signs.some((p) => p.action === k));
  assert.deepEqual(
    bad.map((s) => s.id),
    []
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
