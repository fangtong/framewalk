import { World, T, PI } from './world.js';
import { glyph, label } from './type.js';
import { star } from './cast.js';
import { configureLighting } from './sky/lighting.js';
import { prepare } from './sky/motion.js';
import { station } from './school-road.js';
import { student } from './sky/players.js';
import { adult } from './school/adult.js';
import { daylight } from './sky/campus.js';

// One set, one camera. The commuter leans down so her eyes and her younger
// self's eyes line up across the train window for the jacket photograph.
export function schoolCover(film, { clean = false } = {}) {
  const { engine } = film;
  const w = new World(engine, 923);
  configureLighting(w);
  w.glowAt = new T.Vector3();
  w.footlights = new T.Vector3(0, 1.96, 0.011);
  daylight(w, 0);
  const o = prepare(w, { id: 'window', start: 0, end: 8 });
  const t = 4.371;
  o.set(t, { start: 0, end: 8, view: 1, hit: t });
  const light = station(w, { poster: true }),
    grown = adult(o),
    girl = student(o);
  if (!clean) {
    const type = w.node(0, 4.504, 2.043, 0.879);
    for (const [i, ch] of Array.from('太阳当空照').entries()) {
      const letter = type
        .node((i - 2) * 0.942, [0.014, 0.067, 0.103, 0.067, 0.016][i], 0)
        .rot(0, 0, [0.064, 0.033, -0.041, -0.014, -0.054][i]);
      glyph(letter, ch, 0.012, -0.055, -0.124, 0.787, {
        res: 32,
        face: 0xc35c27,
        bottom: 0xb9452f,
        rim: 0x552035,
        lit: 0.471,
        flat: true,
      });
      glyph(letter, ch, 0, 0, 0, 0.783, {
        res: 32,
        face: 0xfffeed,
        bottom: 0xffcf59,
        rim: 0x682b34,
        lit: 0.829,
        flat: true,
      });
    }
    for (const d of [-1, 1]) {
      star(type, d * 2.562, 0.021, 0.031, 0.351, 0xffcf62, 0.96);
      star(type, d * 2.832, -0.147, 0.053, 0.113, 0xffdf85, 1.17);
    }
    const plate = w.node(0, 0.996, 1.943, 0.878).rot(0, 0, 0.041);
    plate
      .box(0, 0, 0, 1.99, 0.547, 0.075, 0x66303d)
      .box(0, 0.026, 0.033, 1.964, 0.516, 0.077, 0xffdb9a, 0, 0, 0, 0.231)
      .box(0, 0.026, 0.073, 1.902, 0.454, 0.063, 0x923a33);
    label(plate, '再 听 一 遍', 0, 0.008, 0.115, 1.563, 0.335, null, '#fff7d9');
    for (const d of [-1, 1]) plate.box(d * 0.837, 0.038, 0.11, 0.059, 0.059, 0.012, 0xffde8b, 0, 0, PI / 4, 0.958);
  }
  w.finish();
  light(t, t, 0);
  grown.at(-1.487, 0.017, 0.249, {
    yaw: 0.518,
    turn: 0.187,
    lean: 0.074,
    crouch: 0.561,
    tilt: 0.096,
    nod: 0.129,
    sad: 0.566,
    smile: 0.134,
    wet: 0.947,
    drop: 0.397,
    work: true,
    blink: false,
  });
  girl.at(1.41, 0.031, 0.114, {
    scale: 1.085,
    yaw: -0.491,
    turn: -0.176,
    lean: 0.035,
    smile: true,
    bag: true,
    tilt: -0.062,
    nod: -0.116,
    blink: false,
  });
  for (const [actor, d, index] of [
    [grown, -1, 1],
    [girl, 1, 0],
  ]) {
    actor.touch(index, [d * 0.13, 2.301, 0.954], 0.038, -PI / 2, 0, 0, {
      elbow: [d * 0.697, d === 1 ? 1.451 : 1.795, 0.974],
    });
    const q = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, (-d * PI) / 2));
    actor.hands[index].palm.quaternion.copy(
      q.premultiply(actor.body.getWorldQuaternion(new T.Quaternion()).invert())
    );
  }
  w.theme('day');
  w.sun.set(0.846, 0.943, 0.509).normalize();
  w.dream = 0.151;
  w.haze = [6.19, 38];
  w.span = 10.23;
  w.fx.bloom = 0.159;
  w.fx.vignette = 0.436;
  w.cam(0, 2.991, 9.476, 0, 2.63, 0.557, 36.8);
  w.iris = 0.838;
  o.lamp([0.17, 2.498, 1.317], 0.857, 0xffd996);
  engine.draw(w, t);
  w.free();
  return engine.r.domElement;
}
