import { PI, TAU, sin, cos } from './world.js';
import { star, duo } from './cast.js';
import { wheel } from './town.js';
import { gold, brass, ink, plum, berry, teal, disc, ring, crescent, lantern } from './lantern.js';
import { tent, steward } from './bigtop.js';
// The last crossing is through the doors of a clockwork miniature on the desk.
export function plaything(w, x, y, z, size) {
  const g = w.node(x, y, z, size);
  const base = g.node(0, 0, 0).rot(0.5 * PI);
  for (const [h, r, c] of [
    [0.103, 2.689, ink],
    [0.239, 2.944, brass],
    [0.394, 2.828, berry],
    [0.563, 2.902, brass],
    [0.716, 2.781, plum],
  ]) {
    disc(base, 0, 0, -h, r, 0.181, c, 0.42, 36);
  }
  for (let i = 0; i < 52; i++) {
    const a = (i * TAU) / 52;
    g.box(2.832 * sin(a), 0.406, 2.832 * cos(a), 0.131, 0.123, 0.11, i % 3 ? gold : teal, 0, a, 0.785, 1.213);
  }
  const crown = g.node(0, 0.824, 0);
  tent(crown, 0, -0.301, 0.287, [berry, 0xffc185], true);
  wheel(crown, -1.781, 1.936, -0.532, 0.279);
  const mask = steward(crown, 1.345, 0.056, 1.378, 0.321);
  crescent(crown, 0.661, 3.531, -0.731, 1.21);
  for (const d of [-1, 1]) {
    lantern(crown, d * 0.781, 0.781, 1.355, 0.514);
    star(crown, d * 0.667, 0.132, 2.092, 0.28, gold);
  }
  const tiny = duo(crown, 0, 0.04, 1.974, 0.254, 2.558);
  tiny.set({ happy: true, wave: 0.708 });
  const crank = g.node(2.854, 0.462, 0);
  crank.box(0.53, 0, 0, 1.13, 0.148, 0.111, brass);
  for (const d of [-1, 1]) {
    const axis = crank.node(1.073, d * 0.292, 0);
    ring(axis, 0, 0, 0, 0.279, 0.085, 0.158, gold, 0.704, 18);
  }
  w.tick((t, p, u) => {
    crank.rotation.x = 2.754 * u;
    mask.g.rotation.y = -0.411 + 0.136 * sin(u * 2.342);
  });
  return { g, crown };
}
