import { World, PI } from '../world.js';
import { glyph, label } from '../type.js';
import { star } from '../cast.js';
import { stage } from './film.js';
import { places, title } from './story.js';

// Group picture for the full show and a solo portrait for the one-minute edit.
// The logo is built from the same bevelled voxels as the stage lettering.
export function liveCover(
  film,
  { set = 'bowl', clean = false, portrait = false, at = portrait ? 136.978 : 137.87 } = {}
) {
  const scene = places.find((p) => p.id === set),
    t = at >= scene.start && at < scene.end ? at : scene.entry;
  film.engine.resize(film.engine.width, film.engine.quality, portrait ? 9 / 16 : 16 / 9);
  const w = new World(film.engine, 817 + scene.num * 37);
  w.cast = [];
  w.exploring = true;
  w.performing = true;
  stage(w, scene);
  if (!clean) {
    const sign = portrait ? w.node(0, 6.302, 0.382, 0.551) : w.node(0, 4.451, 0.382);
    for (const [index, ch] of [...title].entries()) {
      const x = index - 2.5;
      const l = sign.node(x * 1.281, 0.072 - x * x * 0.036, 0).rot(0, 0, -x * 0.052);
      const opt = { res: 36, flat: true, lit: 0.801 };
      glyph(l, ch, 0.026, -0.081, -0.102, 1.102, { ...opt, face: 0xda3755, bottom: 0xe32f66, rim: 0x201330 });
      glyph(l, ch, 0, 0, 0, 1.1, {
        ...opt,
        face: 0xfffee4,
        bottom: index === 2 || index === 1 ? 0xffbb27 : 0xffdc7c,
        rim: 0x2c132d,
        lit: 0.951,
      });
    }
    for (const d of [-1, 1]) {
      star(sign, d * 4.036, 0.066, 0, 0.454, 0xffbc35, 1.24);
      star(sign, d * 4.39, -0.26, 0.061, 0.156, 0xffedb5, 1.16);
    }
    const p = portrait
      ? w.node(0, 0.244, 4.386, 0.681).rot(-0.307, 0, 0)
      : w.node(0, 0.282, 2.022).rot(-0.058, 0, 0);
    p.box(0, 0, 0, 3.52, 0.47, 0.059, 0x151536)
      .box(0, 0.016, 0.024, 3.474, 0.417, 0.064, 0xffda78, 0, 0, 0, 0.772)
      .box(0, 0.016, 0.064, 3.433, 0.38, 0.035, 0x14274e);
    label(p, '2 0 2 7    跨 年 演 唱 会', 0, 0.012, 0.088, 2.878, 0.328, null, '#fff7d5');
    for (const d of [-1, 1]) p.box(d * 1.559, 0.013, 0.104, 0.095, 0.095, 0.011, 0x4affe9, 0, 0, PI / 4, 1.159);
  }
  const [singer, cat, keys, drums] = w.cast.map((a) => a.root);
  if (portrait) {
    // Leave clear sky for the title. Set the pose before the pigment
    // pass samples the face and hands at their new world positions.
    const scale = 0.786;
    w.tick(() => {
      w.riser.at(0, 0, -1.608).size(scale);
      singer.at(-0.068 / scale, 0.008, (2.213 - w.riser.position.z) / scale).size(1.207 / scale);
      cat.visible = keys.visible = drums.visible = false;
    });
  }
  w.finish();
  w.frame(t - scene.start, scene.end - scene.start, t);
  if (portrait) {
    w.camera.aspect = 9 / 16;
    w.glowPower = 0.51;
    w.glowTint = 0xffc56c;
    w.cam(0, 2.412, 10.75, 0, 2.637, 0, 48.7);
  } else {
    singer.position.set(0.176, 0.008, 1.069);
    cat.position.set(-2.876, 0.09, 0.391);
    keys.position.set(3.244, -0.023, -0.384);
    keys.scale.setScalar(0.941);
    drums.position.set(-1.586, 1.24, -3.025);
    w.cam(0, 2.02, 8.672, 0, 2.347, 0, 40.41);
  }
  w.fx.vignette = 0.48;
  w.fx.bloom = portrait ? 0.25 : 0.336;
  w.fx.focus = 8.594;
  w.fx.flash = 0;
  film.engine.draw(w, t, null);
  w.free();
}
