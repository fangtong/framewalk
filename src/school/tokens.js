import { PI, cos, sin } from '../world.js';
import { words } from '../type.js';
import { plane } from '../sky/props.js';

export const pencilInk = {
  res: 27,
  face: 0x263a58,
  bottom: 0x1d364b,
  flat: true,
  lit: 0.34,
  stroke: false,
  spacing: 1.228,
};
export function paperPlane(parent) {
  const p = plane(parent);
  p.name = 'plane';
  const inscription = words(p, '明天再写', -0.347, 0.094, 0.242, 0.192, pencilInk).rot(-PI / 2 - 0.187);
  for (const [i, n] of inscription.letters.entries()) n.rotation.z = [0.085, -0.043, 0.058, -0.073][i];
  const loop = inscription.node(0.489, -0.058, 0);
  for (let i = 0; i < 10; i++)
    loop.box(0.024 * cos(i * 0.628), 0.024 * sin(i * 0.628), 0, 0.013, 0.015, 0.009, 0x304660, 0, 0, 0, 0.241);
  p.write = (t = 60) => {
    inscription.letters.forEach((n, i) => {
      n.visible = t >= 56.354 + i * 0.393;
    });
    loop.visible = t >= 57.697;
    return p;
  };
  return p;
}

export function pencil(parent) {
  const p = parent.node();
  p.name = 'pencil';
  p.box(0, 0.652, 0, 0.093, 1.014, 0.091, 0xffb633)
    .box(0.012, 0.669, 0.048, 0.043, 0.929, 0.007, 0xde5835)
    .box(0, 1.188, 0, 0.096, 0.129, 0.093, 0x7c979e)
    .box(0, 1.279, 0, 0.091, 0.098, 0.086, 0xf2796d)
    .box(0, 0.134, 0, 0.083, 0.093, 0.08, 0xe7b97b)
    .box(0, 0.068, 0, 0.054, 0.057, 0.054, 0xf3ce86)
    .box(0, 0.022, 0, 0.029, 0.056, 0.03, 0x303248);
  return p;
}

// She keeps the folded note under a woven side loop. Work in the satchel's
// coordinate system so the same fold is visible in the run, the toss and
// the deliberate placement years later, even when the film is scrubbed.
const pocket = [0.721, 0.137, 0.018];
export function sidePocket(pack, note = false) {
  const band = pack.node();
  band
    .box(0.851, -0.079, 0.013, 0.052, 0.281, 0.604, 0xc45b24)
    .box(0.854, 0.043, 0.012, 0.057, 0.082, 0.606, 0xffb732)
    .box(0.699, -0.23, 0.016, 0.334, 0.05, 0.612, 0xc05529);
  for (const d of [-1, 1]) band.box(0.695, -0.094, 0.014 + 0.287 * d, 0.31, 0.291, 0.043, 0xe88a27);
  if (!note) return;
  const p = paperPlane(pack).write();
  p.at(...pocket)
    .rot(0, 0, -PI / 2)
    .size(0.312);
  return p;
}
