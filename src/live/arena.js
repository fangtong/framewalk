import { PI, TAU, sin, cos, abs, smooth, mod, range, pop } from '../world.js';
import { fireworks } from '../nature.js';
import { ring, halo, shaft } from '../lantern.js';
import { star } from '../cast.js';
import { words, label } from '../type.js';
import { burst } from '../sky/motion.js';
import { title } from './story.js';
import { heartArc } from './islands.js';
import { digits } from './dreams.js';
import {
  dark,
  iron,
  cream,
  cyan,
  blue,
  red,
  yellow,
  rose,
  peach,
  white,
  sides,
  round,
  hoop,
  emblem,
  deck,
  speaker,
  monitors,
  truss,
  beams,
  stageSides,
  starWall,
  dust,
  cannons,
  audience,
} from './rig.js';
function house(o) {
  const { w, id } = o,
    warm = ['gold', 'change', 'final', 'bow'].includes(id);
  const colors = warm ? [yellow, cream, red, peach] : [cyan, rose, blue, cream];
  w.theme('ink', warm ? 'twilight' : 'night', 0.31);
  w.haze = [37, 116];
  w.span = 29;
  w.fx.bloom = 0.484;
  w.glowPower = 1.136;
  w.glowTint = warm ? 0xffb444 : 0x78e9ff;
  starWall(w, 0, 18, -43, 69, 19, cream, 222);
  const high = id === 'final' || id === 'bowl' || id === 'wings' || id === 'change';
  const catwalk = id === 'heart' || id === 'wave';
  // Fan pit, lower and upper bowl. The stage is cut into a gap between the stands.
  const bowl = {
    angle: 2.58,
    radius: 13.442,
    step: 1.079,
    tier: true,
    size: 0.677,
    rise: 0.646,
    gap: 0,
    z: 0,
    floor: -0.828,
    colors,
  };
  audience(o, high ? 7 : 5, bowl);
  audience(o, high ? 7 : 5, { ...bowl, radius: 21.239, floor: 4.163 });
  if (high) audience(o, 4, { ...bowl, radius: 29.198, floor: 9.179, rise: 0.631, size: 0.88 });
  audience(o, 6, {
    angle: 1.916,
    z: 0,
    radius: 7.072,
    gap: catwalk ? 2.971 : 1.134,
    rise: 0.081,
    floor: -1.004,
    colors,
    size: 0.734,
  });
  w.box(0, -1.424, 0, 76, 0.54, 75, 0x151229);
  for (let j = 0; j < 3; j++) {
    const h = [3.743, 8.728, 12.046][j],
      d = [20.466, 28.432, 33.472][j];
    hoop(w, 0, h, 0, d, 0.139, colors[j], 1.183, 109);
    hoop(w, 0, h - 0.293, 0, d, 0.099, colors[j + 1], 1.063, 109);
  }
  for (let i = 0; i < 47; i++) {
    const a = (i * TAU) / 47,
      d = 33.661;
    const g = w.node(sin(a) * d, 6.544, cos(a) * d).rot(0, a);
    g.box(0, 0, 0, 0.372, 13.588, 0.361, iron)
      .box(0, 5.833, 0, 5.033, 1.226, 2.61, dark)
      .box(0, 6.457, -1.118, 3.754, 0.143, 0.327, colors[i % 4], 0, 0, 0, 1.411);
    for (let j = -2; j <= 2; j++) {
      g.box(j * 0.724, 6.071, -1.36, 0.431, 0.322, 0.281, cream, 0, 0, 0, 1.414);
      g.box(j * 0.724, 5.619, -1.359, 0.431, 0.343, 0.282, colors[j + 2] ?? white, 0, 0, 0, 1.169);
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.33) * TAU) / 12,
      x = 25.44 * sin(a),
      z = 25.44 * cos(a);
    if (id === 'final' && z > 15 && x > -5 && x < 14) continue;
    const g = w.node(x, 0, z).rot(0, a);
    truss(g, 0, -0.138, 0, 16.287, 0, iron, 0.852);
    g.box(0, 15.671, 0, 2.894, 0.987, 1.071, dark);
    const lamp = g.node(0, 15.59, -0.326);
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 5; k++)
        lamp.box(k * 0.534 - 1.067, j * 0.426 - 0.168, -0.315, 0.389, 0.329, 0.193, colors[i % 4], 0, 0, 0, 1.69);
    const cone = shaft(lamp, 0, -0.144, -0.356, 27, 3.765, colors[i % 4], 0, 0.132);
    const glare = halo(lamp, 0, 0.06, -0.681, 9.296, colors[i % 4], 0.543);
    o.on(() => {
      const on =
        id === 'bowl' ? smooth(132.247 + mod(i + 3, 12) * 0.066, 132.614 + mod(i + 3, 12) * 0.066, o.raw) : 1;
      lamp.visible = on > 0;
      cone.rot(0.791 + 0.227 * cos(o.ph * 0.219 + i), 0, 0.281 * sin(o.ph * 0.24 + i));
      cone.children[0].material.uniforms.strength.value = on * (0.086 + 0.05 * o.kick);
      glare.material.opacity = on * (0.519 + 0.279 * o.kick);
    });
  }
}
function spine(o, number = false) {
  const { w, deck: n, id } = o,
    c = number ? yellow : cyan;
  deck(o, { radius: 6.594, face: 0x222146, band: 0x682153, rim: c });
  const back = n.node(0, 0, -0.656);
  for (let k = 0; k < 3; k++)
    ring(
      back,
      0,
      1.223,
      -7.579 - k * 0.351,
      8.289 + k * 0.632,
      0.141,
      0.197,
      [c, rose, c][k],
      1.108,
      61,
      -PI * 0.554,
      PI * 1.11
    );
  stageSides(o, { x: 7.632, z: -4.746, h: 9.101, bar: false, c, alt: rose, beam: false });
  beams(
    o,
    back,
    sides.flatMap((s) => [
      [s * 7.583, 8.163, -4.432, -s * 0.576],
      [s * 5.155, 7.816, -6.186, -s * 0.439],
      [s * 2.726, 8.224, -6.387, s * 0.479],
    ]),
    [c, rose, white],
    0.15,
    0.487
  );
  for (const s of sides) {
    const wing = w.node(10.376 * s, 4.28, -4.145).rot(0, -0.422 * s);
    wing
      .box(0, 0, 0, 4.151, 8.532, 0.561, dark)
      .box(0, 0, 0.223, 3.881, 8.176, 0.127, c, 0, 0, 0, 0.853)
      .box(0, 0, 0.292, 3.698, 7.96, 0.081, 0x351346);
    for (let i = 0; i < 19; i++) {
      if (abs(i - 9) < 5) continue;
      wing.box(0, (i - 9) * 0.394, 0.389, 2.952, 0.121, 0.07, i % 2 ? c : rose, 0, 0, 0, 0.957);
    }
    emblem(wing, 0, 0, 0.48, 1.656, c);
    speaker(n, s * 4.939, 0, -1.375, 0.876, number ? red : cyan).rot(0, -0.426 * s);
    for (let i = 0; i < 10; i++) {
      n.box(s * (6.425 + 0.568 * i), -0.247, -2.246, 0.667, 0.721, 8.551, iron);
      n.box(s * (6.425 + 0.568 * i), 0.153, -2.246, 0.18, 0.049, 8.551, i % 2 ? rose : c, 0, 0, 0, 0.942);
    }
  }
  if (number) {
    scoreboard(o);
  } else if (id !== 'wings') {
    const big = heartArc(back, 0, 5.262, -5.985, 3.517, rose);
    const mark = emblem(back, 0, 5.528, -5.826, 1.456, yellow);
    o.on(() => {
      mark.size(1.423 + 0.171 * o.kick);
      big.size(3.341 + 0.193 * o.kick);
    });
  }
  if (!['heart', 'wave'].includes(id)) monitors(n, 2.632, 2.628, c);
}
function scoreboard(o) {
  const { deck: n, id } = o;
  const board = n.node(0, 5.994, -5.928, o.w.portrait ? 0.61 : 1);
  board
    .box(0, 0, 0, 12.008, 4.347, 0.434, 0x511533)
    .box(0, 0, 0.183, 11.752, 4.041, 0.248, yellow, 0, 0, 0, 0.446)
    .box(0, 0, 0.329, 11.521, 3.832, 0.162, dark);
  function digit(g, c, face) {
    for (const [j, row] of digits[c].entries())
      for (const [i, v] of Array.from(row).entries()) {
        const color = v === '1' ? face : 0x472139;
        g.box((i - 2) * 0.434, (3 - j) * 0.447, 0, 0.389, 0.402, 0.144, color, 0, 0, 0, v === '1' ? 1.285 : 0.074);
      }
  }
  for (let i = 0; i < 4; i++) {
    const g = board.node((i - 1.5) * 2.737, 0, 0.556);
    const last = i === 3;
    const face = g.node(0, 0, 0.152);
    digit(face, '2026'[i], last ? cyan : 0xffd57a);
    if (last) {
      g.box(0, 0, 0, 2.484, 3.364, 0.189, dark);
      digit(g.node(0, 0, -0.157).rot(PI), '7', 0xffda64);
      o.on(() => {
        const turn = id === 'change' ? smooth(154.649, 155.553, o.raw) : 1;
        g.rotation.x = PI * turn;
        face.visible = turn < 0.311;
      });
    }
  }
  for (const s of sides)
    for (let j = 0; j < 35; j++)
      board.box((j - 17) * 0.337, s * 1.959, 0.422, 0.129, 0.143, 0.134, white, 0, 0, 0, 1.196);
  const glow = halo(board, 3.941, 0, 0.901, 6.778, yellow, 0.634);
  o.on(() => {
    const shift = smooth(154.822, 155.69, o.raw);
    board.position.y = 5.891 + 0.17 * sin(o.ph * 0.544);
    glow.material.opacity = id === 'change' ? 0.76 * sin(PI * shift) : 0.089;
  });
}
function goldenWings(o) {
  const { deck: n, w } = o;
  const groups = [];
  for (const s of sides) {
    const mount = n.node(0.596 * s, 2.451, -4.659);
    for (let i = 0; i < 10; i++) {
      const g = mount.node(0.679 * s, 0, -i * 0.124);
      const l = 3.646 + i * 0.517;
      g.box(0.5 * l * s, 0, 0, l, 0.597, 0.278, 0xe58029, 0, 0, 0, 0.356)
        .box(0.5 * l * s, 0.029, 0.136, l * 0.96, 0.36, 0.139, i % 2 ? yellow : cream, 0, 0, 0, 1.016)
        .box((l + 0.126) * s, 0, 0, 0.416, 0.33, 0.279, 0xffde79, 0, 0, 0, 0.889)
        .box((l + 0.418) * s, 0, 0, 0.267, 0.116, 0.227, white, 0, 0, 0, 1.515);
      groups.push({ g, s, i });
    }
  }
  const pillar = w.node(0, -0.718, 0);
  for (let j = 0; j < 6; j++) pillar.box(0, 0.498 + j, 0, 9.279 - j * 0.227, 1.015, 8.634, j % 2 ? iron : 0x8f334c);
  o.on(() => {
    const up = smooth(137.273, 138.99, o.raw);
    n.position.y = 4.776 * up;
    pillar.size(1, 0.017 + 0.795 * up, 1);
    for (const { g, s, i } of groups) {
      const f = pop((o.raw - 136.026 - i * 0.081) / 0.819);
      g.rotation.z = s * (-0.116 + f * (0.09 + i * 0.097) + 0.046 * sin(o.ph * 0.42));
      g.size(0.036 + 0.982 * f, 1, 1);
    }
  });
}
function catwalk(o) {
  const { w, deck: n } = o;
  w.glowPower = 0.281;
  n.box(0, -0.278, 4.793, 3.281, 0.47, 10.634, 0x9d214f);
  for (let j = 0; j < 9; j++) {
    n.box(0, 0.021, 1.584 + j * 0.956, 3.223, 0.063, 0.925, j % 2 ? 0xdf3e70 : 0xcd305f, 0, 0, 0, 0.118);
  }
  for (const s of sides) n.box(s * 1.609, 0.084, 5.451, 0.11, 0.146, 9.346, cream, 0, 0, 0, 1.227);
  const lamp = heartArc(n, 0, 0.153, 5.814, 5.366, rose);
  lamp.rot(-PI / 2);
  const dots = range(96, (i) => {
    const a = (i * TAU) / 96,
      d = 5.722;
    return n
      .node(
        d * sin(a) ** 3,
        0.157,
        5.814 - d * (0.8125 * cos(a) - 0.3125 * cos(a * 2) - 0.125 * cos(a * 3) - 0.0625 * cos(a * 4))
      )
      .box(0, 0, 0, 0.171, 0.161, 0.167, 0xffca79, 0, 0, 0, 1.48);
  });
  o.on(() => dots.forEach((g, i) => g.size(0.946 + 0.53 * cos(i * 0.282 - o.ph))));
  if (o.id === 'wave') {
    const g = w.node(3.645, 0.698, 8.819);
    g.box(0, 0, 0, 0.081, 0.956, 0.083, yellow);
    star(g, 0, 0.417, 0, 0.641, cream, 1.061);
    halo(g, 0, 0.439, 0, 2.534, 0xff9835, 0.531);
    o.on(() => g.rot(0, 0, 0.283 * sin(o.ph * 0.42)));
  }
}
function special(o) {
  const { w, deck: n, id } = o;
  if (id === 'answer') {
    deck(o, { radius: 3.531, band: 0xb9285b, face: 0x591d45, rim: rose });
    w.box(0, -0.343, -7.324, 3.177, 0.531, 9.367, 0x9d214f);
    for (const s of sides) w.box(s * 1.582, -0.072, -7.324, 0.11, 0.108, 9.366, cream, 0, 0, 0, 1.429);
    beams(
      o,
      w,
      [
        [4.832, 12.4, -3.571, -0.372],
        [-4.832, 12.4, -3.571, 0.372],
      ],
      [cyan, rose],
      0.163,
      0.342
    );
    w.iris = 1.171;
    w.glowTint = 0xffdab5;
    return;
  }
  spine(o, ['change', 'final'].includes(id));
  if (id === 'wings') goldenWings(o);
  if (['heart', 'wave'].includes(id)) catwalk(o);
  if (['gold', 'bow', 'final'].includes(id))
    dust(o, id === 'gold' ? 728 : 406, [yellow, cream, peach], [13, 12, 11], -0.749, 2.679);
  if (id === 'change' || id === 'final') {
    for (const s of sides) {
      const source = [s * 5.765, 0, -0.568];
      const shower = burst(n, source, 157, [yellow, cream, peach, white], s === 1 ? 892 : 789);
      o.on(() => {
        const elapsed =
          w.exploring && !w.performing ? mod(o.live, 2.66) : o.raw - (id === 'change' ? 155.453 : 157.217);
        shower(elapsed * 0.622, 2.081, 6.164, source, 0.961);
      });
    }
  }
  if (id === 'final' || id === 'bow') {
    for (let i = 0; i < 21; i++) {
      const c = [red, cream, cyan, yellow, rose, peach][i % 6];
      const h = 9.18 + 4.64 * (i % 3) + 1.57 * cos(i * 0.194);
      const a = i % 2 ? 1 : -1,
        d = 7.027 + mod(i * 4.12, 17);
      fireworks(
        w,
        d * a,
        h,
        -12.424 - (i % 4) * 3.447,
        0.142 + i * 0.153,
        3.597 + (i % 3) * 1.456,
        c,
        id === 'bow' ? 0 : 3.712,
        148
      );
    }
    cannons(o, 5.211, 1.762, 6.888, [yellow, cream, peach], 4);
  }
}
function close(o) {
  const { w, deck: n } = o;
  w.theme('backstage');
  w.haze = [13, 78];
  w.glowTint = 0xffaa5d;
  w.iris = 0.626;
  w.glowPower = 0.434;
  round(n, 0, -0.172, 0, 3.822, 0.341, 0x1c1534);
  starWall(w, 0, 7.156, -15.624, 22.468, 11.366, 0xffd6a7, 121);
  const credits = words(w, title, 3.012, 2.663, -2.568, 1.241, {
    face: 0xffefb5,
    bottom: 0xffc36d,
    rim: 0x712834,
    res: 29,
    spacing: 1.169,
    lit: 1.028,
  });
  if (w.portrait) credits.at(0, 5.207, -2.368).size(0.567);
  const foot = w.portrait ? w.node(0, 3.913, -2.199) : w.node(3.124, 0.924, -2.199);
  label(foot, '2 0 2 7     ·     明 年 见', 0, 0.34, 0, 5.19, 0.592, null, '#ffba6b', { weight: 710 });
  for (const s of sides) star(foot, s * 2.741, 0.364, 0.089, 0.29, 0xffe290, 1.016);
  const g = shaft(w, 0, 7.733, 0.086, 7.917, 2.054, 0xffbf66, 0, 0.164);
  const left = w.node(w.portrait ? 0 : -1.731, 0.213, 0);
  halo(left, 0, 0.557, 0.028, 8.923, 0xff6224, 0.283);
  o.on(() => {
    const f = smooth(166.033, 166.583, o.raw);
    credits.letters.forEach((q, i) => {
      const v = pop((o.raw - 166.002 - i * 0.047) / 0.433);
      q.size(0.012 + v);
      q.position.y = -0.496 * (1 - v);
    });
    foot.size((0.014 + 0.996 * f) * (w.portrait ? 0.69 : 1));
    g.children[0].material.uniforms.strength.value = 0.144 - 0.076 * f;
  });
}
export function stadium(o) {
  if (o.id === 'goodnight') {
    close(o);
    return;
  }
  house(o);
  special(o);
}
