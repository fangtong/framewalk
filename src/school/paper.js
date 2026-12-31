import { PI, sin, rng, tint } from '../world.js';
import { star } from '../cast.js';
import { words } from '../type.js';
import { arm } from '../sky/players.js';
import { s, key, worldAt } from '../sky/motion.js';
import { paperPlane, pencil, pencilInk } from './tokens.js';

const page = 0xfff7dd,
  ink = 0x1f4461,
  teal = 0x237c8b;
export function exercise(parent, aged = false) {
  const paper = parent.node();
  paper.name = 'book';
  const p = paper.node(0, 0, 0).rot(-PI / 2);
  const cream = aged ? 0xeec58d : page;
  p.box(0, 0, -0.091, 2.409, 3.016, 0.094, teal)
    .box(0, 0, -0.031, 2.365, 2.958, 0.072, cream, 0, 0, 0, 0.281)
    .box(0, 1.182, 0.017, 2.116, 0.018, 0.021, 0xc5564b)
    .box(0, 1.138, 0.017, 2.116, 0.009, 0.021, 0xc5564b);
  for (let i = 0; i < 13; i++) p.box(0, 0.981 - i * 0.176, 0.014, 2.11, 0.006, 0.009, 0x7a99a5, 0, 0, 0, 0.152);
  for (let i = -6; i <= 6; i++) {
    p.box(-1.143, i * 0.206, 0.033, 0.087, 0.086, 0.012, 0x7b674d).box(
      -1.173,
      i * 0.206,
      0.059,
      0.174,
      0.034,
      0.034,
      0x678296
    );
  }
  return paper;
}
function wish(w, old) {
  const note = exercise(w, old);
  const surface = note.node(0, 0.028, 0).rot(-PI / 2);
  words(surface, '我的愿望', -0.042, 1.311, 0.027, 0.138, { ...pencilInk, face: 0x8a493c, bottom: 0x8a493c });
  const type = words(surface, '快点长大', 0, 0.483, 0.029, 0.344, {
    ...pencilInk,
    face: old ? 0x57434d : ink,
    spacing: 1.289,
  });
  type.letters.forEach((l, i) => {
    l.rotation.z = [0.063, -0.058, 0.117, -0.044][i];
    l.position.y = [0, -0.021, 0.011, -0.024][i];
  });
  const stroke = surface.node(-0.93, 0.227, 0.024);
  for (let i = 0; i < 36; i++)
    stroke.box(
      i * 0.051,
      0.011 * sin(i * 0.249),
      0,
      0.054,
      0.026,
      0.022,
      old ? 0xa65444 : 0xe6422b,
      0,
      0,
      0,
      0.264
    );
  // The doodle is made of pencil strokes and is the only illustration on the page.
  const art = surface.node(0, -0.731, 0.026);
  const orange = old ? 0xb46739 : 0xd26339,
    navy = old ? 0x465c66 : 0x316986;
  for (const d of [-1, 1]) {
    art.line(0.193 + d * 0.156, -0.096, 0, 0.197 + d * 0.226, -0.427, 0, 0.028, navy);
    art.line(0.216 + d * 0.159, 0.095, 0, 0.213 + d * 0.373, -0.032, 0, 0.026, navy);
    art.line(0.185 + d * 0.196, -0.427, 0, 0.211 + d * 0.284, -0.408, 0, 0.04, ink);
    art.box(0.202 + 0.102 * d, 0.317, 0.01, 0.03, 0.061, 0.014, ink);
  }
  art
    .box(0.204, 0.379, 0.002, 0.458, 0.048, 0.018, orange)
    .box(0.204, 0.479, 0.001, 0.397, 0.147, 0.012, orange)
    .box(0.05, 0.312, 0.003, 0.106, 0.209, 0.018, orange)
    .box(0.207, 0.191, 0.002, 0.074, 0.02, 0.021, ink)
    .box(0.215, 0.035, 0.004, 0.328, 0.202, 0.018, navy)
    .box(0.214, -0.098, 0.006, 0.394, 0.117, 0.017, navy)
    .box(0.426, 0.128, 0, 0.081, 0.511, 0.021, orange, 0, 0, 0.063);
  star(art, 0.359, 0.461, 0.032, 0.123, 0xfcbf32, 0.411);
  const house = art.node(-0.568, -0.176, 0);
  house
    .box(0, 0, 0, 0.396, 0.376, 0.026, 0xffdb94)
    .box(0.01, -0.039, 0.026, 0.126, 0.259, 0.018, navy)
    .box(0, 0.194, 0.03, 0.516, 0.047, 0.019, orange);
  for (const d of [-1, 1]) house.line(0, 0.374, 0.01, d * 0.26, 0.19, 0.01, 0.04, orange);
  art.line(-0.949, -0.451, 0, 0.946, -0.451, 0, 0.032, 0x43826f);
  star(art, -0.67, 0.362, 0.027, 0.249, 0xf2a138, 0.36);
  note.stroke = stroke;
  return note;
}
export function tabletop(w, old) {
  const r = rng(231);
  for (let j = -9; j <= 9; j++) {
    w.box(0, -0.111, j * 0.478, 18, 0.178, 0.476, tint(old ? 0x705555 : 0xc67b48, r(0.927, 1.043)));
    for (let i = 0; i < 21; i++)
      w.box(
        r(-3, 3),
        -0.021,
        j * 0.478 + r(-0.194, 0.194),
        r(0.037, 0.287),
        0.004,
        0.012,
        tint(old ? 0x725650 : 0xd0925d, r(0.868, 1.12))
      );
  }
  for (let k = 0; k < 3; k++) {
    const p = pencil(w);
    p.at(-1.836 - k * 0.132, 0.052, 0.423 + k * 0.061).rot(-PI / 2, 0, -0.121 + 0.026 * k);
  }
  const eraser = w.node(1.476, 0.062, -0.759).rot(0, 0.206, 0);
  eraser
    .box(0, 0, 0, 0.251, 0.138, 0.474, 0xffebd2)
    .box(0, 0, 0.054, 0.274, 0.155, 0.257, 0x228993)
    .box(0, 0.079, -0.043, 0.271, 0.014, 0.046, 0xfb5842);
}
export function paper(o) {
  const { w, id } = o,
    old = id === 'read';
  tabletop(w, old);
  w.sun.set(old ? 0.48 : -0.544, 0.814, 0.283).normalize();
  w.span = 3.9;
  w.shadow = 0.47;
  w.fx.vignette = 0.427;
  w.fx.bloom = 0.127;
  w.dream = 0.077;
  w.palette = old
    ? [0x17223a, 0x24526a, 0x5f769b, 0xe4b98b, 0x82859e, 0, 0.739, 0]
    : [0x5c8cf4, 0xffebb3, 0xb9e4fb, 0xffdcad, 0xb3c5d5, 0.2, 0, 0];
  const note = wish(w, old),
    plane = paperPlane(w);
  note.at(0, 0.127, 0).rot(0, 0.062, 0);
  const pen = pencil(w);
  const sleeve = w.node();
  sleeve.visible = !w.exploring;
  const hand = arm(sleeve, 1, {
    length: 1.083,
    tailored: true,
    shoulder: [1.72, 0.86, 1.912],
    ...(old ? { fabric: 0x344965, cuff: 0xb9c2d3 } : {}),
  });
  return (t) => {
    const underline = s(t, 35.522, 36.352);
    const tx = -0.882 + 1.804 * underline;
    plane.visible = old;
    pen.visible = !old && (!w.exploring || w.performing);
    w.iris = 0.61;
    w.muted = old ? 0.189 : 0;
    note.stroke.size(old ? 1 : Math.max(0.0001, underline), 1, 1);
    if (old) {
      const slide = s(t, 101.326, 102.433);
      const [x, y, z] = key(t, [
        [99.207, -0.885, 0.348, 0.136],
        [100.58, 0.698, 0.361, 0.087],
        [101.302, 1.583, 0.877, 1.202],
        [102.597, 1.326, 0.953, 1.096],
      ]);
      hand.place([x + 0.152, y, z + 0.132, 0.12, 0.059, 0, PI + 0.278, { elbow: [1.763, 1.061, 1.503] }]);
      plane
        .write()
        .at(3.164 - 2.731 * slide, 0.406 + 0.22 * slide, 1.013 - 0.445 * slide)
        .rot(0.051, -0.101 + slide * 0.161, -0.052 * slide)
        .size(1.371);
      o.lamp([-0.743, 0.846, -0.649], 0.41, 0xffb64a);
      if (!o.j)
        o.cam([-0.349, 3.667, 1.617, 0.028, 0.123, -0.069, 42], [-0.169, 3.14, 1.196, 0.017, 0.114, -0.382, 39]);
      else o.cam([0.476, 3.544, 1.564, 0.632, 0.291, 0.581, 39], [0.131, 2.791, 1.652, 0.135, 0.513, 0.86, 36]);
    } else {
      pen.at(tx, 0.189, -0.229 - 0.085 * tx).rot(0.213, -0.092, -0.489);
      const up = s(t, 36.354, 36.744);
      pen.position.y += 0.241 * up;
      hand.place(worldAt(pen, 0.15, 0.536, 0.041).concat(0.813, 0.083, 0.224, -1.596, [[1.32, 0.65, 0.56]]));
      o.cam([-0.349, 3.667, 1.617, 0.028, 0.123, -0.069, 42], [-0.169, 3.14, 1.196, 0.017, 0.114, -0.382, 39]);
    }
  };
}
