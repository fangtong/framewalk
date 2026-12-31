import { PI, sin, cos, out, canvas, range, rng, mix, clip } from './world.js';
import { screen } from './invitation.js';
import { openDelay } from './keyboard.js';
import { desk } from './workshop.js';
import { adult } from './school/adult.js';
import { plane } from './sky/props.js';
import { northStar, halo } from './lantern.js';
import { key, meter, bell, s, arc } from './sky/motion.js';

function wallpaper() {
  const c = canvas(1920, 1080);
  const r = rng(682);
  c.scale(2, 2);
  const sky = c.createLinearGradient(0, 0, 0, 538);
  for (const [n, col] of [
    [0, '#121f41'],
    [0.43, '#3c568b'],
    [0.81, '#dd817c'],
    [1, '#ffcc8a'],
  ])
    sky.addColorStop(n, col);
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 294; i++) {
    c.fillStyle = i % 7 ? '#ffddab77' : '#fff6ce';
    c.fillRect(r(0, 960), r(0, 329), i % 7 ? 2 : 4, 2);
  }
  for (let j = 0; j < 2; j++)
    for (let x = 0; x < 960; ) {
      let width = Math.floor(r(21, 72)),
        y = r(328, 428) + j * 42;
      c.fillStyle = j ? '#1b2343' : '#384563';
      c.fillRect(x, y, width, 560 - y);
      for (let k = 0; k < 4; k++) c.fillRect(x + k * 4, y - k * 4, width - k * 8, 4);
      for (let i = x + 4; i < x + width - 6; i += 9)
        for (let z = y + 8; z < 540; z += 14) {
          c.fillStyle = r() < 0.39 ? '#f9c070' : '#49648d';
          c.fillRect(i, z, 5, 7);
        }
      x += width;
    }
  c.fillStyle = '#ffe9a3';
  for (let j = -10; j <= 10; j++) {
    const w = 2 * Math.round(Math.sqrt(108 - j * j));
    c.fillRect(828 - 2 * w, 75 + 4 * j, 4 * w, 4);
  }
  return c.canvas;
}
export function letter(w) {
  const f = desk(w, false, '03:17'),
    ctx = canvas(1920, 1080);
  const tex = f.panel(ctx.canvas, 0, 3.631, 0.696, 8.953, 5.036);
  const bg = wallpaper();
  const o = { w, t: 0, ph: 0 };
  const a = adult(o);
  const paper = plane(w, 1.062);
  paper.userData.moving = true;
  const flare = halo(w, 1.7, 4.641, -0.403, 7.81, 0xffc85e, 0.146);
  const glitter = range(42, (i) => [
    northStar(w, 0, 0, 0, 0.139, i % 2 ? 0xffc466 : 0xfff4c3),
    i * 2.399,
    w.rand(0.23, 1.6),
  ]);
  w.fx.vignette = 0.361;
  w.fx.bloom = 0.174;
  const question = '能带我回去听完那堂课吗？';
  let last;
  w.tick((elapsed, _, now) => {
    const t = elapsed - openDelay,
      v = Math.max(0, t);
    if (t !== last) {
      screen(ctx, bg, v, question, false);
      tex.refresh();
      last = t;
    }
    o.t = w.exploring ? now : elapsed;
    Object.assign(o, meter(Math.max(0, t)));
    const click = bell(t, 2.076, 0.104);
    a.at(-1.543, 0.009, 4.984, {
      yaw: PI - 0.179,
      turn: -0.241,
      nod: -0.077 + 0.137 * click,
      lean: 0.142,
      tilt: 0.032,
      work: false,
    });
    for (const d of [-1, 1])
      a.touch(
        d < 0 ? 0 : 1,
        [-1.329 - d * 0.543, 2.054 + 0.042 * cos(77 * t + (d * PI) / 2), 3.349 + d * 0.112],
        0.562,
        0.159,
        0,
        PI
      );
    const zoom = s(elapsed, 0.057, 1.017),
      menu = s(t, 0.702, 0.906) - s(t, 1.277, 1.558);
    const send = s(t, 1.673, 2.098),
      fly = s(t, 2.09, 3.598);
    const x = mix(1.194, 1.688, zoom) - 0.388 * menu + 0.278 * send - 0.543 * fly;
    const y = 4.796 - 0.244 * menu + 0.212 * fly;
    w.cam(
      x + 1.567 * (1 - zoom) + 1.376 * arc(zoom),
      y + 0.842 * (1 - zoom) + 0.573 * fly,
      13.867 - 7.081 * zoom + 0.787 * menu + 1.412 * fly,
      x,
      y - 1.314 * (1 - zoom) - 0.286 * fly,
      -0.974,
      34.4,
      -0.034 * (1 - zoom) + 0.043 * menu - 0.088 * fly
    );
    const p = clip((t - 2.079) / 1.521);
    const path = key(
      t,
      [
        [2.079, 4.291, 4.384, -0.948, 2.998],
        [2.478, 3.617, 4.506, 0.754, 3.558],
        [2.984, 0.529, 5.081, 3.211, 4.197],
        [3.323, 0.193, 5.335, 5.153, 5.088],
        [3.604, 1.401, 5.196, 8.282, 5.474],
      ],
      true
    );
    paper.visible = p > 0;
    paper
      .at(...path.slice(0, 3))
      .rot(0.34 + 0.439 * sin(p * 6.126), path[3], 0.147 * cos(7 * p))
      .size(0.137 + 0.96 * out(p * 2.31));
    flare.position.set(path[0], path[1], path[2] - 0.155);
    flare.material.opacity = 0.093 + 0.088 * click + 0.421 * arc(p);
    for (const [star, k, r] of glitter) {
      star.visible = p > 0 && p < 1;
      star
        .at(path[0] + r * sin(k) * arc(p), path[1] + 0.691 * r * cos(k) * arc(p), path[2] - 0.433 - r)
        .rot(0, 0, 2 * p + k)
        .size(0.001 + arc(p) * 0.216);
    }
    w.fx.streak = 0.164 * arc(p) + 0.812 * s(t, 3.39, 3.6);
    w.fx.flash = 0.101 * click + 0.619 * s(t, 3.475, 3.6);
  });
}
