// Measure overlaps of the actual oriented voxel boxes after the pose has
// been solved. Some contact is intentional (a hand grips a pencil). Rank
// depths and record their time so we can inspect both sides of the contact.
import assert from 'node:assert/strict';
import { fps } from '../../src/sky/score.js';
import { openCapture } from '../browser.mjs';
import { writeFileSync } from 'node:fs';
import { mkdirSync } from 'node:fs';
import { sun } from '../../src/school.js';
const { shots, places: scenes, duration } = sun;
const totalFrames = Math.round(duration * fps);
const check = process.argv.includes('--check');
const stride = check ? 1 : Number(process.env.STRIDE || 6);
assert(Number.isInteger(stride) && stride >= 1);
const { browser, page, errors } = await openCapture('sun', 320, 0);
const groups = process.argv.slice(2).filter((s) => s !== '--check');
const root = '.renders/sun/';
mkdirSync(root, { recursive: true });
const results = [];
try {
  for (const scene of scenes.filter((p) => !groups.length || groups.includes(p.id) || groups.includes(p.set))) {
    const frames = shots
      .slice(scene.first, scene.first + scene.count)
      .flatMap((s) => [
        s.frame,
        ...Array.from({ length: Math.floor((s.frames - 1) / stride) }, (_, i) => s.frame + (i + 1) * stride),
        s.frame + s.frames - 1,
        Math.round(s.hit * fps),
      ]);
    const stats = await page.evaluate(
      ({ scene, frames, fps }) => {
        const film = window.film;
        film.render(scene.start);
        const w = film.world,
          matrix = w.matrixWorld.clone();
        const A = (x, y, z) => [x, y, z],
          dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
          cross = (a, b) => A(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
        const length = (a) => Math.sqrt(dot(a, a));
        const abs = Math.abs;
        const sum = (v, axis) => abs(dot(v[0], axis)) + abs(dot(v[1], axis)) + abs(dot(v[2], axis));
        function overlap(a, b) {
          const delta = A(a.x - b.x, a.y - b.y, a.z - b.z);
          if (abs(delta[0]) >= a.dx + b.dx || abs(delta[1]) >= a.dy + b.dy || abs(delta[2]) >= a.dz + b.dz)
            return 0;
          let answer = Infinity;
          function test(axis) {
            const norm = length(axis);
            if (norm < 1e-9) return true;
            const depth = (sum(a.basis, axis) + sum(b.basis, axis) - abs(dot(delta, axis))) / norm;
            if (depth < answer) answer = depth;
            return depth > 0;
          }
          for (const v of a.basis) if (!test(v)) return 0;
          for (const v of b.basis) if (!test(v)) return 0;
          for (const v of a.basis) for (const u of b.basis) if (!test(cross(v, u))) return 0;
          return answer;
        }
        function part(name) {
          return {
            name,
            boxes: [],
            x0: Infinity,
            y0: Infinity,
            z0: Infinity,
            x1: -Infinity,
            y1: -Infinity,
            z1: -Infinity,
          };
        }
        function add(g, m, i) {
          const x = m[12],
            y = m[13],
            z = m[14];
          if (Math.abs(x) > 10 || y > 9 || y < -0.6 || Math.abs(z) > 25) return;
          const dx = (abs(m[0]) + abs(m[4]) + abs(m[8])) * 0.5,
            dy = (abs(m[1]) + abs(m[5]) + abs(m[9])) * 0.5,
            dz = (abs(m[2]) + abs(m[6]) + abs(m[10])) * 0.5;
          if (Math.max(dx, dy, dz) < 0.065 || Math.min(dx, dy, dz) < 0.007) return;
          g.x0 = Math.min(g.x0, x - dx);
          g.x1 = Math.max(g.x1, x + dx);
          g.y0 = Math.min(g.y0, y - dy);
          g.y1 = Math.max(g.y1, y + dy);
          g.z0 = Math.min(g.z0, z - dz);
          g.z1 = Math.max(g.z1, z + dz);
          g.boxes.push({
            i,
            x,
            y,
            z,
            dx,
            dy,
            dz,
            basis: [
              A(m[0] / 2, m[1] / 2, m[2] / 2),
              A(m[4] / 2, m[5] / 2, m[6] / 2),
              A(m[8] / 2, m[9] / 2, m[10] / 2),
            ],
          });
        }
        function relevant(x, y) {
          const pair = x + ':' + y;
          if (x === y) return false;
          if (
            /^(hand|sleeve|elbow)/.test(x) &&
            /^(hand|sleeve|elbow)/.test(y) &&
            x.endsWith('-1') === y.endsWith('-1')
          )
            return false;
          if (
            /^(braid\d:face|elbow-?1:(student|suit)|face:(student|suit)|foot\d:student|sock\d:student|leg-?1:(shoe|suit)|paw-?1:friend|friend:paw|student:tail|braid0:braid1|seat:desk)/.test(
              pair
            )
          )
            return false;
          return /hand|face|elbow|sleeve|shoe|plane|pencil|suit|student|leg|foot|rucksack|braid|satchel|friend|paw|tail|phone|files|book|planter/.test(
            pair
          );
        }
        const found = {},
          low = {},
          motion = {},
          lengths = {},
          turns = {},
          last = new Map(),
          joints = [];
        const visible = (n) => n && n.visible && (!n.parent || visible(n.parent));
        const meshes = [];
        w.traverse((n) => {
          if (
            n.name &&
            /^(hand|face|sleeve|elbow|shoe|overshoe|plane|pencil|satchel|friend|foot|grip|paw)/.test(n.name)
          )
            joints.push(n);
          // A light-only caster never renders as a solid actor.
          if (!n.isInstancedMesh || !n.layers.test(w.camera.layers) || n.instanceMatrix.usage === 35048) return;
          let obj = n;
          while (obj && !obj.name) obj = obj.parent;
          if (obj) meshes.push([obj.name, n, obj.userData.markHeight]);
        });
        for (const frame of frames) {
          const t = frame / fps;
          const span = film.movie.segments?.[film.index];
          const local = t - scene.start + (span?.from ?? 0);
          w.frame(local, span?.length ?? scene.end - scene.start, span ? span.base + local : t);
          w.updateMatrixWorld(true);
          for (const node of joints) {
            const n = node.name;
            if (!visible(node)) {
              last.delete(node);
              continue;
            }
            const e = node.matrixWorld.elements,
              p = e.slice(12, 15);
            if (!p.every(Number.isFinite)) throw Error('Bad pose ' + n + ' at ' + frame);
            const previous = last.get(node);
            const q = node.quaternion.toArray();
            if (previous) {
              const angle =
                (2 * Math.acos(Math.min(1, Math.abs(q.reduce((d, v, i) => d + v * previous.q[i], 0))))) /
                (frame - previous.frame);
              if (!turns[n] || angle > turns[n].angle) turns[n] = { angle: +angle.toFixed(4), at: +t.toFixed(4) };
              const speed = Math.hypot(...p.map((x, i) => x - previous.p[i])) / (frame - previous.frame);
              if (!motion[n] || speed > motion[n].speed)
                motion[n] = { speed: +speed.toFixed(4), at: +t.toFixed(4) };
            }
            if (/^(elbow|sleeve)/.test(n)) {
              const d = Math.hypot(...e.slice(4, 7));
              if (!lengths[n] || d > lengths[n].length) lengths[n] = { length: +d.toFixed(4), at: +t.toFixed(4) };
            }
            last.set(node, { frame, p, q });
          }
          const parts = new Map();
          for (const [label, n, markHeight] of meshes) {
            let obj = n;
            while (obj && obj.visible) obj = obj.parent;
            if (obj) continue;
            const name = label === 'heightRule' ? 'door' : label;
            if (!parts.has(name)) parts.set(name, part(name));
            const g = parts.get(name);
            for (let i = 0; i < n.count; i++) {
              n.getMatrixAt(i, matrix);
              const stripe = markHeight != null && abs(matrix.elements[13] - markHeight) < 0.0001;
              matrix.premultiply(n.matrixWorld);
              if (stripe && !parts.has('redLine')) parts.set('redLine', part('redLine'));
              add(stripe ? parts.get('redLine') : g, matrix.elements, i);
            }
          }
          const list = Array.from(parts.values()).sort((a, b) => (a.name < b.name ? -1 : 1));
          for (const [i, g] of list.entries()) {
            if (g.y0 < -0.006 && g.name !== 'car' && (!low[g.name] || low[g.name].value > g.y0))
              low[g.name] = { value: +g.y0.toFixed(3), at: +t.toFixed(3) };
            for (let j = i + 1; j < list.length; j++) {
              const h = list[j];
              if (
                !relevant(g.name, h.name) ||
                g.x1 < h.x0 ||
                g.x0 > h.x1 ||
                g.y1 < h.y0 ||
                g.y0 > h.y1 ||
                g.z1 < h.z0 ||
                g.z0 > h.z1
              )
                continue;
              const key = g.name + ':' + h.name;
              let depth = 0,
                best;
              for (const a of g.boxes) {
                if (
                  a.x + a.dx < h.x0 ||
                  a.x - a.dx > h.x1 ||
                  a.y + a.dy < h.y0 ||
                  a.y - a.dy > h.y1 ||
                  a.z + a.dz < h.z0 ||
                  a.z - a.dz > h.z1
                )
                  continue;
                for (const b of h.boxes) {
                  const d = overlap(a, b);
                  if (d > depth) {
                    depth = d;
                    best = [a, b].map((b) => [b.i, ...[b.x, b.y, b.z, b.dx, b.dy, b.dz].map((x) => +x.toFixed(3))]);
                  }
                }
              }
              if (depth < (key === 'hand1:redLine' ? 0.0001 : 0.006)) continue;
              const item = (found[key] ??= { key, depth: 0, count: 0, first: t, last: t, spans: [] });
              const span = item.spans.at(-1);
              if (span && span[1] === frame - 1) span[1] = frame;
              else item.spans.push([frame, frame]);
              item.first = Math.min(item.first, t);
              item.last = Math.max(item.last, t);
              item.count++;
              if (depth > item.depth) {
                item.depth = depth;
                item.at = t;
                item.boxes = best;
              }
            }
          }
        }
        return {
          name: scene.id,
          frames: frames.length,
          low,
          motion,
          lengths,
          turns,
          hits: Object.values(found).sort((a, b) => b.depth - a.depth),
        };
      },
      { scene, fps, frames: [...new Set(frames)].sort((a, b) => a - b) }
    );
    results.push(stats);
    if (errors.length) throw Error(errors.join('\n'));
  }
  assert(results.length, 'No matching scene');
  const out = root + (process.env.REPORT || 'overlaps') + '.json';
  writeFileSync(out, JSON.stringify(results, null, 2));
  if (check) {
    const issues = [];
    // A hand closes around a small object. Judge these contacts separately
    // from a rigid prop going through a table, doorway, or someone's face.
    for (const scene of results) {
      for (const hit of scene.hits) {
        const held = /grip:hand|hand-?1:(pencil|satchel|phone)|gardenflower:hand/.test(hit.key);
        const solid =
          /desk:|:desk|:seat|seat:|door:face|braid.:door|door:plane|:overshoe|overshoe.:|book:face|face:grip|book:satchel|planter|quilt|bed:/.test(
            hit.key
          );
        if (hit.depth > (solid ? 0.04 : held ? 0.16 : 0.105)) issues.push([scene.name, hit.key, hit.at, hit.depth]);
      }
      for (const [name, p] of Object.entries(scene.low)) {
        if (p.value < -0.025) issues.push([scene.name, name, p.at, p.value]);
      }
      for (const [name, p] of Object.entries(scene.turns)) {
        if (p.angle > (/^hand/.test(name) ? 0.44 : 0.72)) issues.push([scene.name, name, p.at, p.angle]);
      }
      for (const [name, p] of Object.entries(scene.motion)) {
        if (p.speed > 0.22) issues.push([scene.name, name, p.at, p.speed]);
      }
    }
    if (!groups.length) {
      assert.equal(
        results.reduce((n, s) => n + s.frames, 0),
        totalFrames
      );
      function touch(scene, pair, at) {
        const h = results.find((x) => x.name === scene).hits.find((x) => x.key === pair);
        const frame = Math.round(at * fps);
        assert(
          h?.spans.some(([from, to]) => from <= frame && frame <= to),
          scene + ' lost contact at ' + at + 's'
        );
      }
      touch('drift', 'hand-1:pencil', 51.017);
      touch('sleeve', 'hand1:satchel', 59.033);
      touch('weight', 'briefcase:hand-1', 83.017);
      touch('home', 'hand1:satchel', 102.7);
      touch('setDown', 'hand-1:satchel', 145.15);
      touch('setDown', 'hand1:phone', 146.55);
      touch('unfinished', 'hand1:plane', 150.45);
      // Check the two glass encounters and the final gesture in the
      // actual film, not just the individual poses used in the scan.
      const anchors = await page.evaluate(
        (times) =>
          times.map((t) => {
            window.render(t);
            const world = window.film.world,
              positions = {};
            world.updateMatrixWorld(true);
            world.traverseVisible((node) => {
              if (!['suit', 'student'].includes(node.parent?.name)) return;
              if (!['hand1', 'hand-1', 'face'].includes(node.name)) return;
              positions[node.parent.name + '/' + node.name] = node.matrixWorld.elements.slice(12, 15);
            });
            return positions;
          }),
        [11.35, 131.817, 158.55, 161.5]
      );
      for (const p of anchors.slice(0, 2)) {
        for (const [key, side] of [
          ['suit/hand1', -1],
          ['student/hand-1', 1],
        ]) {
          const [x, y, z] = p[key];
          assert(Math.hypot(x - side * 0.126, y - 2.482, z - 0.846) < 0.002, 'Hands missed window ' + key);
        }
      }
      for (const role of ['student', 'suit']) {
        const p = anchors[2];
        assert(p[role + '/hand-1'][1] > p[role + '/face'][1] + 0.48, role + ' did not raise a hand');
      }
      assert(!anchors[3]['student/face'] && anchors[3]['suit/hand-1'][1] > 3.6, 'Final pose lost');
      assert.deepEqual(errors, []);
    }
    assert.deepEqual(
      issues,
      [],
      'Unexpected intersections or pose jumps. See ' + out + '\n' + JSON.stringify(issues)
    );
  }
  console.log(results.length + ' scenes, ' + results.reduce((n, a) => n + a.frames, 0) + ' poses. ' + out);
} finally {
  await browser.close();
}
