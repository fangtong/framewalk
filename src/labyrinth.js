import { T, PI, TAU, sin, cos, abs, floor, max, smooth, mix, out, range, mod } from './world.js';
import { star, mini, actor } from './cast.js';
import { balloon, fir } from './nature.js';
import { lamp, house } from './town.js';
import {
  gold,
  honey,
  brass,
  ivory,
  ink,
  plum,
  berry,
  wine,
  scarlet,
  lilac,
  teal,
  aqua,
  carnival,
  dream,
  halo,
  disc,
  ring,
  northStar,
  nightSky,
  bunting,
  drape,
  archBulbs,
  lantern,
  shutterClock,
  cog,
  butterfly,
  floatingLights,
} from './lantern.js';
import { tent, topHat } from './bigtop.js';

// The figures in the looking glasses move independently, like miniature stages.
function glass(w, side, z, i) {
  const g = w.node(5.266 * side, 0.093, z).rot(0, -side * 0.86);
  g.box(0, 2.689, -0.126, 4.387, 5.193, 0.539, ink)
    .box(0, 2.644, 0.167, 4.091, 4.936, 0.417, brass)
    .box(0, 2.645, 0.334, 3.795, 4.753, 0.175, i % 2 ? 0x381652 : 0x102e52, 0, 0, 0, 0.561);
  for (const d of [-1, 1]) {
    g.box(d * 2.122, 2.78, 0.192, 0.194, 6.011, 0.271, berry);
    g.box(d * 2.073, 2.72, 0.39, 0.045, 5.471, 0.076, honey, 0, 0, 0, 0.95);
    g.box(d * 1.793, 2.599, 0.449, 0.043, 4.657, 0.063, i % 2 ? lilac : aqua, 0, 0, 0, 0.942);
    star(g, d * 2.11, 5.675, 0.376, 0.492, gold, 1.16);
  }
  for (let j = 0; j < 2; j++) g.box(0, 0.377 + j * 4.613, 0.423, 3.608, 0.066, 0.063, gold, 0, 0, 0, 0.789);
  archBulbs(g, 0, 2.647, 0.436, 3.922, 4.94, 11);
  const o = shutterClock(g, 0, 5.541, 0.194, 0.884);
  for (let j = 0; j < 11; j++)
    northStar(
      g,
      sin(5.329 * j) * 1.36,
      0.834 + mod(1.891 * j, 3.883),
      0.486,
      j % 3 ? 0.104 : 0.273,
      j % 2 ? honey : aqua
    );
  const resident =
    (i + side + 9) % 3 === 0 ? actor(g, 'cub', 0, 0.711, 1.232, 1.227) : actor(g, 'girl', 0, 0.453, 1.136, 1.106);
  resident.root.rotation.y = side * 0.127;
  const beam = halo(g, 0, 2.63, 0.662, 5.291, i % 2 ? 0xc854ff : 0x34daff, 0.57);
  w.tick((t, p, u) => {
    o.minute.rotation.z = side * (u * 2.25 + i);
    o.hour.rotation.z = i + u * 0.64;
    resident.step = 0.235;
    resident.yaw = 0.406 * sin(u * 2.211 + i * 1.69);
    resident.happy = (i + (side === 1 ? 1 : 0)) % 3 === 0;
    resident.nod = 0.246 * cos(u * 3.023 + i * 1.03);
    resident.wave = 0.58 + 0.38 * sin(i * 2.027 + u * 3.76);
    beam.material.opacity = 0.317 + 0.166 * sin(u * 4.449 + i);
  });
}
export function mirrors(w) {
  dream(w, 'backstage', 0, 1, -3);
  w.haze = [7.6, 41.344];
  w.box(0, -0.402, -1.697, 22, 0.762, 58, ink);
  for (let j = -24; j <= 21; j++) {
    const z = j * 1.201;
    for (let k = -8; k <= 8; k++)
      w.box(k * 1.201, -0.04, z, 1.191, 0.114, 1.191, (k + j) % 2 ? 0x25132b : 0xa9608a);
    for (const side of [-1, 1]) {
      w.box(side * 2.84, 0.03, z, 0.053, 0.037, 1.201, gold, 0, 0, 0, 0.85);
      w.box(side * 2.65, 0.03, z, 0.07, 0.04, 1.201, plum);
      if (j % 2) w.box(side * 2.424, 0.027, z, 0.227, 0.031, 0.227, gold, 0, 0.785, 0, 0.9);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 8; i++) glass(w, side, -25.238 + i * 5.635, i);
    drape(w, side * 9.5, 9.238, -1, 2.363, 9.313, berry)
      .rot(0, PI / 2)
      .size(25, 1, 1);
  }
  for (let j = 0; j < 11; j++) {
    const z = -26 + 5.201 * j;
    bunting(w, 0, 7.482, z, 14, 0.771, 18);
    lantern(w, 0, 6.062, z, 1.112, j % 2 ? 0xffb336 : 0x92fff3);
    w.box(0, 8.64, z, 18, 0.43, 0.514, brass);
    for (let d of [-1, 1]) w.box(d * 7.657, 4.349, z, 0.581, 8.695, 0.598, plum);
  }
  w.box(0, 9.2, -1, 20, 1, 58, 0x221136);
  const exit = shutterClock(w, 0, 3.838, -29.277, 4.952, true);
  const hero = actor(w, 'girl', 0, 0.022, 0, 1.146);
  hero.worried = true;
  const lead = butterfly(w, 0, 0, 0, 0.779);
  const echoes = range(15, (i) => northStar(w, 0, 0, 0, 1, i % 4 === 0 ? honey : teal));
  floatingLights(w, 612, [12, 7, 46], [0, 3, -4]);
  const route = (k, u) => [
    1.488 * sin(k * 10.343 - 0.69),
    3.489 + 0.376 * sin(u * 3.44) + smooth(0.718, 1, k) * 2.113,
    -6.631 + 20.761 * k,
  ];
  w.tick((t, p, u) => {
    exit.hour.rotation.z = 2.114 * u;
    exit.minute.rotation.z = -3.213 * u;
    const a = sin(PI * p),
      warp = smooth(0.813, 1, p),
      run = sin(p * 8.312);
    const x = run * 0.961,
      z = -10.54 + 20.697 * p,
      h = 2.211 * warp;
    hero.root.at(x, 0.027 + h, z).rot(0, 0.29 * cos(p * 8.312), -0.263 * warp);
    hero.step = 1.05 - warp;
    hero.air = warp;
    hero.yaw = 0.391 * cos(p * 7.545);
    hero.nod = -0.178 - 0.203 * warp;
    lead.at(...route(p, u)).rot(0, 0.414 * cos(u * 2.54), -0.431 * cos(u * 3.12));
    for (const [i, e] of echoes.entries()) {
      e.at(...route(p - 0.0087 * i, u - 0.035 * i)).size((0.182 - i * 0.008) * (0.64 + 0.4 * sin(5.7 * u + i)));
    }
    w.footlights.set(x, 0.983, z + 1.7);
    w.cam(
      -1.42 * cos(p * 7.311),
      2.212 + 1.091 * a + warp * 0.697,
      z + 8.263 + 0.977 * a - 0.615 * warp,
      x * 0.673,
      2.107 + 0.419 * a + h,
      z,
      40.261 + 9.73 * a,
      -0.069 * sin(p * 8.553) + 0.656 * warp
    );
    w.fx.streak = 0.28 + 0.725 * warp;
    w.fx.flash = 0.431 * (1 - out(t / 0.58)) + 0.344 * warp;
  });
}
function boulevard(w, flip) {
  const deck = w.node(0, flip ? 14.719 : 0, 0).rot(0, 0, flip ? PI : 0);
  deck.box(0, -0.442, 1, 27, 0.777, 62, plum);
  for (let j = -22; j <= 20; j++) {
    const z = j * 1.377;
    for (let i = -5; i <= 5; i++)
      deck.box(i * 1.388, -0.108, z, 1.366, 0.214, 1.356, (i + j) % 2 ? 0x372843 : 0x50375e);
    for (const side of [-1, 1]) {
      deck.box(side * 3.221, 0.011, z, 0.164, 0.056, 1.377, honey, 0, 0, 0, 0.633);
      if (j % 4 === 0) {
        lamp(deck, side * 4.371, 0, z, 1.135, true);
        halo(deck, side * 4.371, 3.321, z, 2.085, 0xff7755, 0.45);
      }
      if (j % 3 === 0) {
        const n = deck.node(side * 6.978, 0, z).rot(0, (-side * PI) / 2);
        house(
          n,
          0,
          0.042,
          0,
          0.91,
          carnival[mod(j + (side === 1 ? 2 : 5) + (flip ? 1 : 0), 6)],
          (j % 2 === 0) !== flip ? 2 : 3,
          true,
          plum
        );
        if (j % 2 === 0) lantern(n, 1.547, 2.912, 1.022, 1.23);
        mini(n, -0.218, 0, 1.406, 0.784, j % 2 === 0 ? 0xffaf6d : 0xf3675d);
      }
    }
  }
}
export function invert(w) {
  dream(w, 'violet', 0, 5, 0);
  nightSky(w, -2, 8.417, -34, 6.514);
  boulevard(w, false);
  boulevard(w, true);
  for (let j = 0; j < 7; j++) {
    const g = w.node((j % 2 === 0 ? -1 : 1) * 4.552, 6.542, -18.62 + j * 6.66);
    const a = balloon(g, 0, -1.193, 0, 0.861 + 0.22 * sin(j * 4.71), j % 3 ? scarlet : lilac);
    w.tick((t, p, u) => {
      g.rotation.z = j * 2.83 - u * 0.811;
      a.rotation.y = u * 1.073 + j;
    });
  }
  const hero = actor(w, 'girl', 0, 0.088, -6, 1.296),
    lead = butterfly(w, 0, 0, 0, 0.953);
  const hoops = range(10, (j) => {
    const o = w.node(0, 7.391, -27.514 + j * 5.942);
    ring(o, 0, 0, 0, 7.515, 0.131, 0.71, brass, 0.549);
    ring(o, 0, 0, 0.361, 7.318, 0.049, 0.096, j % 2 ? lilac : honey, 1.132);
    for (let i = 0; i < 36; i++) {
      const a = (TAU * i) / 36;
      o.box(7.096 * cos(a), 7.096 * sin(a), 0, 0.178, 0.164, 0.168, i % 2 ? teal : honey, 0, 0, a, 1.244);
    }
    return o;
  });
  floatingLights(w, 590, [17, 15, 42], [0, 7, -2]);
  w.tick((t, p, u) => {
    const lift = smooth(0.157, 0.831, p),
      roll = smooth(0.198, 0.869, p),
      a = sin(PI * lift),
      x = 1.047 * sin(p * 7.227),
      z = -12.231 + p * 20.944;
    const y = lift * 14.6 + 0.057;
    hero.root.at(x, y, z).rot(0, 0.281 * cos(p * 6.217), -PI * lift);
    hero.worried = true;
    hero.nod = -0.281;
    hero.step = 1 - a;
    hero.air = a;
    const guide = smooth(0.042, 0.693, p);
    lead
      .at(-1.574 * cos(p * 6.629), 3.56 + guide * 7.576 + 0.739 * cos(u * 3.159), z + 2.456)
      .rot(0, 0.16, -PI * guide + 0.237 * cos(u * 3.165));
    for (const [i, g] of hoops.entries()) g.rotation.z = (i % 2 ? 1 : -1) * u * 0.342;
    w.footlights.set(x, y + (1 - 2 * lift) * 1.8, z);
    const cy = 2.86 + 9.017 * lift;
    w.cam(
      -2.122 * sin(p * 6.43),
      cy + 0.41 * a,
      z + 10.097 + 3.63 * a,
      0.677 * x,
      cy - 0.426 * (1 - 2 * lift),
      z,
      39.561 + 18.621 * a,
      -PI * roll + 0.06 * cos(2 * PI * p)
    );
    w.fx.flash = 0.34 * (1 - out(t / 0.59));
    w.fx.streak = 0.127 + 0.447 * a;
  });
}
// Change the endpoints of a real cylindrical or square linkage without stretching its caps.
const Y = new T.Vector3(0, 1, 0),
  axis = new T.Vector3();
export function link(n, color = gold, w = 0.027, em = 1, rail = false) {
  const g = n.node();
  g.box(0, 0, 0, w, 1, w, color, 0, 0, 0, em);
  if (rail) g.box(0.044, 0, w * 0.487, w * 0.18, 1, 0.055, honey, 0, 0, 0, 0.876);
  return (x, y, z, ex, ey, ez) => {
    axis.set(ex - x, ey - y, ez - z);
    const length = axis.length();
    g.visible = length > 0.001;
    g.at((x + ex) / 2, (y + ey) / 2, (z + ez) / 2).size(1, max(0.001, length), 1);
    if (g.visible) g.quaternion.setFromUnitVectors(Y, axis.normalize());
  };
}
function longLegs(w) {
  const chassis = w.node();
  chassis.userData.moving = true;
  const spider = chassis.node(),
    axle = spider.node();
  ring(axle, 0, 0, 0, 5.357, 0.278, 0.334, brass, 0.561, 64);
  ring(axle, 0, 0, 0.113, 5.871, 0.134, 0.167, honey, 1.012, 64);
  ring(axle, 0, 0, -0.011, 3.761, 0.314, 0.383, wine, 0.243, 54);
  ring(axle, 0, 0, 0.147, 3.899, 0.071, 0.14, gold, 0.941, 54);
  const cars = range(14, (i) => {
    const a = (TAU * i) / 14,
      x = 5.641 * sin(a),
      y = 5.641 * cos(a);
    axle.line(0, 0, 0, x, y, 0, 0.108, gold, 0.911);
    axle.line(0, 0, 0, 5.269 * sin(a - 0.168), 5.269 * cos(a - 0.168), 0, 0.046, ivory, 0.85);
    for (let k = 0; k < 5; k++) {
      const an = a + (k * TAU) / 70;
      axle.box(5.345 * sin(an), 5.345 * cos(an), 0.236, 0.165, 0.168, 0.145, k % 2 ? honey : teal, 0, 0, -an, 1.37);
    }
    const c = axle.node(x, y, 0.374);
    c.box(0, -0.912, 0, 1.536, 0.438, 1.009, carnival[i % 6])
      .box(0, -1.145, 0, 1.169, 0.171, 0.82, brass)
      .box(0, 0.144, 0, 1.682, 0.18, 1.108, i % 2 ? wine : plum)
      .box(0, 0.272, 0, 1.248, 0.104, 0.893, brass)
      .box(0, 0.015, 0.468, 1.711, 0.092, 0.197, gold, 0, 0, 0, 1.147);
    for (let d of [-1, 1]) c.box(d * 0.651, -0.392, 0, 0.057, 0.991, 0.166, brass);
    if (i !== 2) mini(c, 0, -0.816, 0.059, 0.767, i % 2 ? 0xef7544 : 0xb676bb);
    else {
      const cub = actor(c, 'cub', 0, -0.811, 0.316, 0.507);
      cub.wave = 1;
      cub.nod = 0.148;
      halo(c, 0, -0.398, 0.121, 3.772, 0xff7665, 0.579);
    }
    return c;
  });
  const hub = shutterClock(spider, 0, 0, 0.646, 2.325, true);
  const crown = topHat(spider, -0.433, 2.144, 1.324, 1.433).rot(0, 0, 0.19);
  for (let d of [-1, 1]) {
    const eye = spider.node(0.631 * d, 0.446, 1.566);
    eye.box(0, 0, 0, 0.445, 0.653, 0.226, ink, 0, 0, -d * 0.217);
    eye.box(0, 0, 0.15, 0.162, 0.427, 0.136, d < 0 ? teal : honey, 0, 0, 0, 1.45);
    for (let j = 0; j < 5; j++)
      spider.box(
        d * (0.119 + j * 0.173),
        -0.53 + 0.019 * j * j,
        1.572,
        0.138,
        0.178 + 0.036 * sin((j * PI) / 4),
        0.191,
        ivory,
        0,
        0,
        d * j * 0.109,
        1.017
      );
    spider.box(d * 0.859, -0.064, 1.591, 0.264, 0.222, 0.169, scarlet, 0, 0, 0.782, 0.811);
  }
  const legs = [-1, 1].map((side) => {
    const boot = chassis.node(),
      joint = chassis.node(),
      hip = chassis.node();
    boot
      .box(0, 0.223, 0, 2.997, 0.468, 1.284, ink)
      .box(0.224, 0.591, 0, 2.638, 0.478, 1.14, scarlet)
      .box(-0.431, 0.994, 0, 1.082, 0.889, 1.07, berry)
      .box(-0.452, 1.499, 0, 1.318, 0.337, 1.313, gold, 0, 0, 0, 0.777)
      .box(1.129, 0.833, 0, 0.952, 0.278, 1.189, berry);
    for (let j = 0; j < 3; j++)
      boot.box(-0.378, 0.729 + 0.202 * j, 0.551, 0.676, 0.073, 0.106, honey, 0, 0, 0.143, 1.054);
    for (const g of [joint, hip]) {
      disc(g, 0, 0, 0, 0.667, 0.768, berry, 0.418, 14);
      ring(g, 0, 0, 0.397, 0.587, 0.113, 0.146, brass, 0.884, 21);
      northStar(g, 0, 0, 0.601, 0.738, honey);
    }
    return {
      boot,
      joint,
      hip,
      side,
      upper: link(chassis, 0x492248, 0.431, 0.33, true),
      lower: link(chassis, brass, 0.344, 0.417, true),
    };
  });
  const walk = (x, clock, phase) => {
    chassis.position.x = x;
    const drop = abs(cos(phase * TAU)) * 0.435,
      h = 9.782 + drop;
    spider.position.y = h;
    spider.rotation.z = 0.068 * sin(phase * TAU);
    crown.rotation.z = 0.164 + 0.054 * cos(phase * TAU);
    axle.rotation.z = -clock * 0.536;
    hub.minute.rotation.z = -3.641 * clock;
    hub.hour.rotation.z = 2.236 * clock;
    cars.forEach((c, i) => (c.rotation.z = -axle.rotation.z + 0.144 * cos(phase * TAU + i * 0.584)));
    for (const leg of legs) {
      const d = leg.side,
        step = mod(phase + (d === 1 ? 0.5 : 0), 1);
      const lift = step < 0.5 ? 0 : sin(TAU * (step - 0.5)) ** 2;
      // The foot is planted through the first half of the gait.
      const a = (0.25 - step + smooth(0.5, 1, step)) * 4.638;
      const footX = d * 2.168 + 0.42 + a,
        ankle = 1.535 + lift * 1.59,
        z = d * 0.413;
      const hipX = d * 1.689,
        hipY = h - 4.164;
      const kneeX = mix(hipX, footX - 0.437, 0.56) + 1.131 + lift * 0.78,
        kneeY = (hipY + ankle) * 0.5 + 0.113;
      leg.boot.at(footX, ankle - 1.534, z).rot(0, 0.12 * lift, 0.22 * sin(2 * TAU * step) * (step > 0.5 ? 1 : 0));
      leg.hip.at(hipX, hipY, z);
      leg.joint.at(kneeX, kneeY, z);
      leg.lower(kneeX, kneeY, z, footX - 0.437, ankle, z);
      leg.upper(kneeX, kneeY, z, hipX, hipY, z);
    }
  };
  return { chassis, walk };
}
export function stroll(w) {
  dream(w, 'violet', 0, 6, -1);
  w.sea(-0.086, 0x382557);
  nightSky(w, 15.576, 16.132, -30, 6.335);
  for (let j = -8; j <= 8; j++) {
    const x = 4.87 * j,
      far = -16.844 - sin(j * 2.742) * 1.3;
    house(w, x, 0.077, far, 1.153, carnival[mod(j, 6)], 3 + floor(1.481 + sin(j * 4.744) * 1.524), true, ink);
    lamp(w, x, 0.009, far + 2.381, 1.063, true);
    if (j % 2 === 0) fir(w, x + 1.385, -0.041, far + 2.793, 1.777);
  }
  for (const d of [-1, 1]) {
    const roof = w.node(d * 13.4, 0, 11.589);
    roof.box(0, 2.051, 0, 22.12, 4.192, 5.251, wine).box(0, 4.286, 0, 22.423, 0.399, 5.564, plum);
    for (let j = -9; j < 9; j++)
      roof.box(j * 1.236, 4.514, 0.321, 1.208, 0.101, 4.969, j % 2 === 0 ? 0x704052 : 0x592d57);
    for (let j = 0; j < 5; j++) house(w, d * (8.126 + j * 4.53), 0, 10.127, 1.133, carnival[(j + 2) % 6], 2, true);
    bunting(roof, 0, 5.464, -2.756, 22.487, 0.764, 27);
    tent(w, d * 26.413, -9.231, 1.044, [wine, ivory]);
    lantern(w, d * 3.1, 3.796, 8.912, 1.25);
  }
  w.box(0, -0.538, -16.636, 80, 1.186, 7.716, ink);
  w.box(0, -0.488, -3.013, 84, 0.988, 3.78, plum);
  for (let j = -18; j <= 18; j++) {
    w.box(j * 1.659, 0.03, -3.072, 1.635, 0.073, 3.661, 0x733856).box(
      j * 1.659,
      -0.008,
      -1.184,
      1.651,
      0.127,
      0.184,
      gold,
      0,
      0,
      0,
      0.758
    );
    if (j % 3 === 0) lantern(w, j * 1.659, 0.449, -1.278, 0.73);
  }
  const giant = longLegs(w);
  giant.chassis.position.z = -3;
  const g = actor(w, 'girl', -4.37, 4.576, 10.561, 0.981);
  const mote = butterfly(w, -3.711, 8.72, 9.912, 0.713);
  floatingLights(w, 634, [45, 19, 32], [0, 7, -3]);
  w.tick((t, p, u) => {
    const travel = smooth(0.178, 0.89, p);
    giant.walk(-6.37 + t * 3.312, u, (w.exploring ? u : t) * 0.714);
    g.root.rotation.y = PI - 0.549 - 0.946 * travel;
    g.nod = -0.386;
    g.reach = 0.38 + sin(u * 2) * 0.181;
    mote.at(-3.737 + 6.951 * travel, 7.765 + 3.15 * travel + 0.62 * sin(u * 3), 9.492 - 7.215 * travel);
    const push = smooth(0.705, 1, p);
    w.cam(
      -5.861 + 8.011 * p,
      7.158 + 2.221 * sin(p * 2.367),
      20.423 + 5.925 * sin(p * PI) - 10.816 * push,
      -5.754 + 12.353 * p,
      8.415 + 0.85 * push,
      -1.966,
      39.424 + 4.052 * sin(p * PI) - 6.51 * push,
      -0.054 + 0.067 * p
    );
    w.fx.streak = 0.751 * push;
  });
}
// Taut gold lines connect the marionette to the clockwork ceiling.
export function puppet(w, cub, top = 11.786, scale = 1) {
  const silk = [];
  for (const d of [-1, 1])
    for (const k of [-1, 1])
      silk.push({
        d,
        k,
        thread: link(w, k > 0 ? honey : gold, scale * 0.0165, 1.172),
        bead: w.node(),
      });
  for (const { bead } of silk)
    bead.box(0, 0, 0, scale * 0.117, scale * 0.116, scale * 0.121, scarlet, 0, 0, 0.785, 0.759);
  const point = new T.Vector3();
  return (fraction = 0) => {
    for (const { d, k, thread, bead } of silk) {
      cub.head.localToWorld(point.set(0.693 * d, 0.547, 0.418 * k));
      const x = scale * 1.75 * d,
        z = scale * 0.697 * k;
      point.lerp(new T.Vector3(x, top, z), fraction);
      thread(point.x, point.y, point.z, x, top, z);
      bead.position.copy(point);
      bead.visible = fraction < 0.997;
    }
  };
}
export function mechanism(w) {
  dream(w, 'backstage', 0, 0.271, 0);
  const layers = [];
  for (let k = 0; k < 5; k++) {
    const g = w.node(0, 0, -4.33 - 4.829 * k);
    ring(g, 0, 0, 0, 5.11, 0.096, 0.128, k % 2 ? honey : lilac, 1.071, 68);
    ring(g, 0, 0, 0, 5.514, 0.389, 0.732, k % 2 ? berry : plum, 0.43, 68);
    for (let j = 0; j < 36; j++) {
      const a = (j * TAU) / 36;
      g.box(
        4.779 * sin(a),
        4.779 * cos(a),
        0,
        j % 3 ? 0.046 : 0.101,
        j % 3 ? 0.177 : 0.418,
        0.111,
        j % 3 === 0 ? ivory : lilac,
        0,
        0,
        -a,
        1.25
      );
    }
    const teeth = range(9, (j) => {
      const a = (j * TAU) / 9;
      return cog(g, 6.372 * sin(a), 6.372 * cos(a), 0, 2.141, 21, j % 3 === 0 ? berry : brass);
    });
    layers.push({ g, teeth });
  }
  const watch = shutterClock(w, 0, 0, -28, 5.366, true);
  const arms = range(7, (i) => {
    const n = w.node(0, 0, 0);
    const a = (TAU * i) / 7,
      x = cos(a) * 7.564,
      y = sin(a) * 7.564;
    const hand = cog(n, x, y, 1.349, 2.535, 28, i % 2 === 0 ? plum : brass);
    return [n, hand];
  });
  const cub = actor(w, 'cub', 0, -1, 0, 1.343);
  const lines = puppet(w, cub, 10.55, 1.414);
  const light = halo(w, 0, -0.663, -2.332, 9.623, 0xff5e34, 0.255);
  floatingLights(w, 484, [22, 17, 28], [0, 0, -5]);
  w.tick((t, p, u) => {
    const down = smooth(2.78, 4.06, t),
      shift = sin(TAU * p);
    const y = -1.376 + 0.311 * cos(u * 4.61) - 4.631 * down;
    cub.root
      .at(0.723 * sin(u * 2.17), y, 0.142 + 0.199 * cos(u * 3.312))
      .rot(-0.116, 0.43 * sin(u * 3.134), 0.192 * cos(u * 2.616));
    cub.worried = true;
    cub.air = 0.718;
    cub.nod = 0.254 * cos(u * 3.073);
    cub.wave = 0.58 * abs(sin(u * 2.433));
    watch.minute.rotation.z = u * 3;
    watch.hour.rotation.z = -u;
    light.material.opacity = 0.31 + 0.079 * shift;
    for (const [i, row] of layers.entries()) {
      row.g.rotation.z = (i % 2 ? 1 : -1) * u * (0.291 + 0.11 * i);
      for (const [j, tooth] of row.teeth.entries()) tooth.rotation.z = (j % 2 ? 1 : -1) * u * 0.883;
    }
    for (const [i, [ax, disc]] of arms.entries()) {
      ax.rotation.z = 0.45 * u;
      disc.rotation.z = i - u * 1.352;
    }
    w.cam(
      2.043 * cos(1.33 * PI * p),
      -0.191 + 1.76 * shift - 6.641 * down,
      13.885 - 6.524 * out(p) + 2.11 * down,
      0,
      0.486 + 0.34 * shift - 4.7 * down,
      0,
      41.239 - 5.742 * p,
      0.28 * shift + 1.141 * down
    );
    w.fx.streak = 0.927 * (1 - out(t / 0.781)) + 0.741 * down;
    w.fx.flash = smooth(0.889, 1, p) * 0.691;
  });
  w.rigs.push(() => lines());
}
