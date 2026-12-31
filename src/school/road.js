import { PI, sin } from '../world.js';
import { s, bell, motes } from '../sky/motion.js';
import { street, clouds, gate, skyline, building, pennants, tree } from '../sky/campus.js';
import { student, companion } from '../sky/players.js';
import { adult } from './adult.js';

export function road(o) {
  const { w, id } = o,
    school = id === 'school';
  street(w, { road: false, school: true });
  const sky = clouds(w, 12);
  const dust = motes(w, { w: 8, h: 10, d: 18, pink: true, total: 148, seed: 317 });
  skyline(w, false, -7, 38);
  if (id === 'rush') {
    for (const d of [-1, 1])
      for (let i = 0; i < 4; i++)
        tree(w, d * (5.773 + 0.238 * i), 0, 12.6 + 4.539 * i, 1.444 + 0.167 * i, 241 + i + 5 * d);
    building(w, 1.546, -0.119, 32.461, 0.83, false, PI);
    pennants(w, 0, 6.242, 23.287, 20.332, 1.555, 19);
  }
  const front = gate(w, 0, 0, -5, 1.15);
  building(w, 0, 0, -24, 1.078);
  pennants(w, 0, 10.227, -10, 29, 1.981, 23);
  const a = school ? null : adult(o),
    g = school ? student(o) : null,
    c = school ? companion(o) : null;
  w.span = 13.3;
  w.haze = [10, 54];
  w.sun.set(0.817, 0.843, 0.553).normalize();
  w.dream = 0.234;
  return (t, now) => {
    sky(now);
    dust(now, 1.41);
    front.clock.hand.rotation.z = 0.043 * sin(t * 3.22);
    if (school) {
      if (w.exploring && !w.performing) {
        g.at(1.19, 0.01, 4.03, {
          scale: 0.97,
          smile: true,
          bag: true,
          yaw: -0.153,
          turn: 0.118,
          nod: 0.045 * sin(now * 2.4),
          left: [1.04, 1.863 + 0.086 * sin(now * 6.4), 0.69, 0.1, -1.092, 0.58 * sin(now * 6.4)],
        });
        c.at(-1.26, 0.03 + 0.192 * Math.max(0, sin(now * 3)) ** 4, 4.31, {
          yaw: 0.24,
          scale: 0.814,
          smile: true,
          wave: 0.76 + 0.22 * sin(now * 6.4),
        });
        front.clock.hand.rotation.z = -0.22 * now;
        return;
      }
      const z = 2.267 - 3.223 * (t - 13.35);
      g.at(1.093, 0.021, z, { scale: 0.869, step: 0.811, smile: true, bag: true, yaw: PI + 0.069 * sin(t * 4) });
      c.at(-1.095, 0.051 + 0.057 * o.lift, z + 0.11, { yaw: PI, scale: 0.67, wave: 0.56, step: 0.97 });
      o.cam([-6.646, 3.019, 10.111, -1.215, 3.814, -5.177, 36], [3.109, 3.193, 7.822, 0.321, 3.423, -4.956, 41]);
      w.fx.flash = 0.11 * bell(t, 13.35, 0.248);
      return;
    }
    const dt = t - 114.83,
      z = 15.761 - dt * 3.118;
    const phase = o.ph + 0.109,
      run = 0.813;
    const x = 0.128 * sin(phase * 0.971);
    const worried = s(t, 114.837, 116.551);
    const pull = bell(t, 119.607, 0.517);
    a.at(x, 0.048, z, {
      yaw: PI,
      step: run,
      phase,
      bag: true,
      breath: 1.401,
      lean: 0.119,
      turn: -0.09 - 0.061 * sin(phase * 0.43),
      sad: 0.59 - 0.38 * s(t, 120.22, 125.334),
      tilt: 0.019,
      blink: false,
      nod: -0.121 - 0.146 * s(t, 119.614, 122.163),
      shut: bell(t, 116.803, 0.092),
      wet: 0.83 * worried * (1 - s(t, 117.54, 118.18)),
      drop: s(t, 116.37, 117.906),
      left: [0.524, 0.929 + pull * 0.163, 0.669, 0.719, 0.198, 0.256],
      right: [-0.915, 0.41 + 0.252 * sin(phase), 0.347 + 0.696 * sin(phase), 0.76, 0.333, -0.356],
    });
    w.footlights.set(0, 1.121, z);
    w.lightCenter.set(0, 2.34, z);
    w.muted = 0.074;
    w.iris = 1.036;
    if (o.j === 0)
      o.cam(
        [-1.231, 3.824, z - 5.912, 0.044, 3.52, z - 0.128, 36],
        [-0.573, 3.759, z - 4.892, 0, 3.552, z - 0.063, 36]
      );
    if (o.j === 1) o.cam([-4.699, 3.223, z - 1.411, 0, 3.217, z, 44], [-4.202, 3.031, z + 4.03, 0, 3.111, z, 44]);
    if (o.j === 2)
      o.cam([1.474, 2.523, z + 7.521, 0, 3.386, z - 3.51, 41], [0.871, 2.03, z + 7.261, 0, 2.532, z, 39]);
    if (o.j === 3)
      o.cam([4.224, 2.278, z - 6.491, 0.008, 2.569, z, 41], [0.796, 3.046, z - 5.874, 0, 3.427, z - 0.142, 38]);
  };
}
