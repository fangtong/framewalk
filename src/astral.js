import { PI, TAU, sin, cos, max, clip, smooth, mix, range, pick, tint, mod } from './world.js';
import { star, duo, actor } from './cast.js';
import {
  gold,
  honey,
  brass,
  ivory,
  ink,
  plum,
  berry,
  scarlet,
  lilac,
  teal,
  aqua,
  dream,
  halo,
  shaft,
  disc,
  ring,
  northStar,
  nightSky,
  shutterClock,
  cog,
  floatingLights,
} from './lantern.js';
import { instance, xform, paint } from './world.js';
import { catHead, rainCat } from './menagerie.js';
import { paperBoat } from './tide.js';
function orb(n, x, y, z, r, c, glow = 0.467) {
  const b = n.node(x, y, z, r);
  for (let i = -9; i <= 9; i++) {
    const h = i * 0.104,
      d = 2 * Math.sqrt(1 - h * h);
    for (let j = 0; j < 5; j++) {
      const a = (j * PI) / 5;
      b.box(0, h, 0, d, 0.116, d * 0.331, i % 6 === 1 ? tint(c, 1.334) : c, 0, a, 0, glow);
    }
  }
  return b;
}
export function orbit(w) {
  dream(w, 'violet', 0, 3, 0);
  nightSky(w, -14.414, 13.41, -27, 5.381);
  const floor = w.node().rot(PI / 2);
  disc(floor, 0, 0, 0, 10, 0.671, 0x3e2456, 0.31, 60);
  for (let i = 0; i < 7; i++)
    ring(floor, 0, 0, -0.37, 9.522 - i * 1.413, 0.054, 0.062, i % 2 ? gold : teal, 0.911, 80);
  const dome = w.node(0, 0.183, -3.077);
  const sun = orb(dome, 0, 5.23, 0, 1.739, gold, 1.03);
  halo(sun, 0, 0, 1, 5.863, gold, 0.684);
  const tracks = [];
  for (let j = 0; j < 5; j++) {
    const tilted = dome.node(0, 5.227, 0).rot(PI / 2 - 0.222 * cos(j * 1.22), 0.398 * sin(j * 1.92), j * 0.891);
    const radius = 2.977 + 1.407 * j;
    ring(tilted, 0, 0, 0, radius, 0.047, 0.046, j % 2 ? gold : ivory, 0.955, 80);
    const axle = tilted.node(),
      s = 0.513 + 0.133 * j;
    const planet = orb(axle, radius, 0, 0, s, [0xc03d60, teal, 0xb756ff, 0x5897ff, 0xff8a48][j], 0.699);
    if (j % 2 === 0) {
      const b = planet.node().rot(0.472, 0.063, 0.72);
      for (let k = 0; k < 3; k++) ring(b, 0, 0, 0, 1.333 + 0.151 * k, 0.102, 0.051, honey, 0.813, 37);
    }
    halo(planet, 0, 0, 0, 4.191, j % 2 ? teal : lilac, 0.357);
    tracks.push(axle);
  }
  for (let j = 0; j < 18; j++) {
    const a = (TAU * j) / 18;
    if (cos(a) > 0.26 && !w.exploring) continue;
    const portico = w.node(10.151 * sin(a), 4.933, 10.151 * cos(a)).rot(0, a);
    portico.box(0, 0, 0, 0.264, 9.862, 0.296, brass).box(0, 4.881, 0, 3.713, 0.332, 0.419, brass);
    star(portico, 0, 4.667, -0.384, 0.823, honey, 0.944);
    if (!(j % 3)) {
      const dial = shutterClock(portico, 1.724, -0.74, 0.091, 1.449);
      dial.g.rotation.y = PI;
      w.tick((t, p, u) => (dial.minute.rotation.z = u * 2.525));
    }
  }
  // The astronomer turns a brass telescope towards the red planet.
  const cat = catHead(w, -2.316, 2.781, 3.117, 0.908);
  w.box(-2.316, 1.045, 3.117, 2.429, 1.947, 1.543, ink);
  const tube = w.node(0.139, 2.721, 4.437);
  for (let i = 0; i < 3; i++)
    tube.line(0, 0, 0, 1.425 * sin((i * TAU) / 3), -2.334, 1.348 * cos((i * TAU) / 3), 0.134, brass);
  const lens = tube.node();
  for (let j = 0; j < 5; j++) {
    const cap = lens.node(-1.537 + j * 0.814, 0, 0).rot(0, PI / 2);
    disc(cap, 0, 0, 0, 0.214 + 0.119 * j, 0.832, j % 2 ? plum : brass, 0.503, 12);
    ring(cap, 0, 0, 0.373, 0.209 + 0.117 * j, 0.067, 0.132, honey, 0.9, 22);
    if (j === 4) disc(cap, 0, 0, 0.424, 0.582, 0.053, teal, 0.96, 18);
  }
  const note = actor(w, 'cub', 3.327, 0.383, 3.99, 0.881);
  note.nod = -0.376;
  note.yaw = -0.541;
  floatingLights(w, 229);
  w.tick((t, p, u) => {
    cat.rotation.y = 0.258 + 0.198 * cos(u * 2.864);
    lens.rotation.z = 0.303 + 0.168 * sin(u * 2.114);
    lens.rotation.y = -0.587 + 0.176 * cos(u * 1.903);
    tracks.forEach((a, j) => (a.rotation.z = j * 1.63 + (u * (j % 2 ? -1 : 1) * 2.271) / (1 + 0.523 * j)));
    w.cam(
      6.517 - 12.65 * p,
      6.793 - 3.111 * p,
      18.091 - 3.781 * p,
      -0.67,
      4.541 - 1.334 * p,
      0.078 + 1.112 * p,
      38.355,
      0.046 * sin(u)
    );
  });
}
export function hourglass(w) {
  dream(w, 'backstage', 0, 4, 0);
  nightSky(w, -10.713, 11.435, -32.749, 5.718);
  w.sea(-0.042, 0x261533);
  const glass = w.node(0, 4.383, 0);
  for (let d of [-1, 1]) {
    const cap = glass.node(0, d * 4.012, 0).rot(PI / 2);
    disc(cap, 0, 0, 0, 3.563, 0.355, plum, 0.426, 30);
    for (let k of [-1, 1]) ring(cap, 0, 0, 0.183 * k, 3.459, 0.134, 0.191, brass, 0.861, 58);
    ring(cap, 0, 0, 0.081 * d, 3.134, 0.051, 0.187, honey, 1.024, 58);
    for (let j = 0; j < 48; j++) {
      const a = (TAU * j) / 48;
      cap.box(3.523 * sin(a), 3.523 * cos(a), 0, 0.107, 0.215, 0.099, j % 3 ? aqua : honey, 0, 0, -a, 1.19);
      if (!d || j % 4) continue;
      const g = glass.node().rot(0, a);
      if (d > 0 && j % 8 === 0) {
        g.box(0, 0, 3.374, 0.168, 7.892, 0.198, brass);
        for (const h of [-3.434, 3.434]) g.box(0, h, 3.381, 0.34, 0.818, 0.324, gold, 0, 0, 0.08, 0.655);
      }
      let last = 0.075;
      for (let i = 1; i <= 16; i++) {
        const rad = 0.075 + 2.68 * smooth(0, 1, i / 16);
        g.line(0, (i - 1) * 0.24 * d, last, 0, i * 0.24 * d, rad, 0.033, teal, 0.853);
        last = rad;
      }
    }
  }
  const sand = glass.node().rot(PI / 2),
    pile = glass.node(0, -3.821, 0).rot(PI / 2);
  for (let j = 0; j < 21; j++) {
    const f = j / 21;
    disc(
      sand,
      0,
      0,
      -0.13 - j * 0.105,
      0.084 + 2.432 * smooth(0.0, 1, (0.13 + j * 0.105) / 3.834),
      0.126,
      j % 3 ? gold : honey,
      0.937,
      12
    );
    disc(pile, 0, 0, -j * 0.061, 2.499 - 2.433 * f, 0.094, j % 3 ? gold : honey, 0.866, 16);
  }
  const dust = instance(glass, 715, true);
  const seeds = range(715, (i) => {
    paint(dust, i, i % 5 === 0 ? ivory : gold, 1.176);
    return [w.rand(0, TAU), w.rand(0.01, 0.22), w.rand(0.034, 0.113), w.rand()];
  });
  const wheels = range(17, (i) => {
    const d = i % 2 ? 1 : -1;
    return cog(
      w,
      d * w.rand(4.316, 17.74),
      w.rand(-0.6, 10.265),
      w.rand(-12, -2),
      w.rand(1.148, 3.664),
      24,
      i % 4 ? brass : berry
    );
  });
  const raft = paperBoat(w, -3.714, 0, 3.543, 0.768);
  const child = actor(raft.hull, 'girl', 0, 1.309, 0, 0.963);
  child.root.rotation.y = 0.939;
  child.nod = -0.328;
  halo(glass, 0, -2.513, -0.191, 6.447, gold, 0.557);
  floatingLights(w, 438);
  w.tick((t, p, u) => {
    wheels.forEach((c, i) => (c.rotation.z = 0.431 * u * ((i % 3) - 1) + i * 0.173));
    raft.g.position.x = mix(-5.739, -1.178, p);
    for (let i = 0; i < 715; i++) {
      const [a, r, l, b] = seeds[i];
      const h = mod(b + u * 0.873, 1),
        k = h * h;
      const rad = r * (1 + k) + max(0, k - 0.831) * 11.073;
      xform(
        dust,
        i,
        rad * sin(a + 0.912 * u),
        0.364 - 3.741 * k + 0.359 * sin(13.719 * k),
        rad * cos(a + 0.912 * u),
        l,
        l * 1.458,
        l,
        a,
        u,
        a
      );
    }
    dust.instanceMatrix.needsUpdate = true;
    pile.scale.z = 0.764 + 0.447 * p;
    w.cam(
      -8.655 + 13.736 * p,
      6.052 + 1.875 * cos(PI * p),
      15.672 - 3.164 * p,
      -0.743,
      4.094 - 0.459 * p,
      0,
      36.271 - 0.584 * p,
      0.063 * cos(u)
    );
  });
}
// A travelling wave runs down the spine into a bifurcated tail. Segment
// origins are joints so the blue and white markings stay connected.
function whale(w, s, phase) {
  const body = w.node(0, 0, 0, s);
  const palette = [0x4a4ebe, 0x5659ce, 0x4658ad, 0x4460ca];
  let spine = body;
  for (let j = -10; j <= 18; j++) {
    const r = j < 0 ? Math.sqrt(1 - (j / 10.057) ** 2) : 1 - 0.867 * smooth(0, 17, j);
    if (j >= 2 && j % 4 === 2) {
      const joint = spine.node(j === 2 ? -0.419 : -0.84, 0, 0);
      w.tick((t, p, u) => (joint.rotation.z = 0.176 * sin(u * 3.297 + phase - j * 0.306)));
      spine = joint;
    }
    const x = -0.21 * (j < 2 ? j : (j - 2) % 4);
    const blue = palette[(j + 12) % 4];
    const dy = 0.084 * sin(0.25 * j);
    spine
      .box(x, dy, 0, 0.253, 1.669 * r, 1.681 * r, blue, 0, 0, 0, 0.36)
      .box(x, dy + 0.282 * r, 0, 0.252, 1.517 * r, 1.247 * r, blue)
      .box(x, dy, 0, 0.251, 0.897 * r, 2.034 * r, blue)
      .box(x, dy - 0.625 * r, 0, 0.25, 0.597 * r, 1.823 * r, j % 2 ? 0x93e7fb : 0xb9ddff, 0, 0, 0, 0.777)
      .box(x, dy - 0.957 * r, 0, 0.254, 0.239 * r, 1.261 * r, aqua, 0, 0, 0, 0.765);
    if (j % 3 === 0)
      for (let d of [-1, 1]) {
        spine.box(x, dy + 0.294 * r, d * 1.03 * r, 0.141, 0.074 * r, 0.044, teal, 0, 0, 0.58, 1.251);
        spine.box(x + 0.067, dy + 0.657 * r, d * 0.85 * r, 0.093, 0.091 * r, 0.089, honey, 0, 0, 0.19, 1.119);
      }
  }
  for (let d of [-1, 1]) {
    const fluke = spine.node(-0.1, 0.013, 0);
    for (let j = 0; j < 10; j++) {
      const f = j / 10;
      fluke
        .box(
          -0.367 - 0.942 * f * f,
          0.199 * f,
          d * (0.058 + 0.161 * j),
          0.93 - 0.678 * f,
          0.243 - 0.106 * f,
          0.204,
          0x5b61cd
        )
        .box(
          -0.027 - 0.555 * f * f - 0.297 * f,
          0.169 * f,
          d * (0.082 + 0.161 * j),
          0.201,
          0.178,
          0.223,
          aqua,
          0,
          0,
          0,
          1.149
        );
    }
    const fin = body.node(-0.144, -0.142, 0.826 * d);
    for (let j = 0; j < 9; j++) {
      const f = j / 8;
      fin
        .box(-0.863 * f * f, 0, d * 0.169 * j, 0.843 - 0.569 * f, 0.163, 0.234, 0x6569db)
        .box(0.39 - 0.865 * f * f - 0.27 * f, -0.043, d * 0.169 * j, 0.128, 0.131, 0.202, teal, 0, 0, 0, 0.953);
    }
    w.tick((t, p, u) => (fin.rotation.x = d * (0.376 + 0.377 * sin(u * 3.22 + phase))));
    const face = body.node(0.817, -0.067, 0.981 * d).rot(0, d > 0 ? 0.193 : PI - 0.193);
    disc(face, 0, 0, 0, 0.166, 0.079, ink, 0.269, 13);
    face.box(0.049, 0.056, 0.058, 0.071, 0.099, 0.038, ivory, 0, 0, 0, 1.249);
    face.box(-0.179, -0.175, 0, 0.246, 0.084, 0.046, 0xff8a92, 0, 0, 0, 0.966);
    for (let j = 0; j < 5; j++)
      body.box(
        1.211 + 0.123 * j,
        -0.268 - 0.043 * j,
        d * (0.825 - 0.053 * j),
        0.146,
        0.058,
        0.122,
        ink,
        0,
        0,
        -0.339
      );
  }
  return body;
}
export function whales(w) {
  dream(w, 'violet', 0, 4, -2);
  w.sea(0.003, 0x241d62);
  nightSky(w, 4.201, 10.77, -25.33, 8.824);
  const parent = whale(w, 2.065, 0),
    calf = whale(w, 0.85, 1.384);
  const ship = paperBoat(w, -3.758, 0, 4.683, 0.727);
  const duoBoat = duo(ship.hull, 0, 1.252, 0, 0.734, 2.15);
  duoBoat.set({ wave: 1, nod: -0.38 });
  const splash = instance(w, 464, true);
  const spray = range(464, (j) => {
    paint(splash, j, j % 3 ? aqua : ivory, 1.037);
    return [w.rand(-3.5, 3.5), w.rand(-1.213, 1.278), w.rand(0.044, 0.157), w.rand(0.072, 5.735), w.rand(0, 1.373)];
  });
  for (let j = 0; j < 16; j++) {
    const rip = w.node(0, 0.048, -4.614).rot(PI / 2);
    ring(rip, 0, 0, 0, 2 + j * 0.749, 0.088, 0.051, j % 4 ? lilac : teal, 0.846, 27, j * 1.192, 1.469);
    rip.scale.y = 0.379;
    w.tick((t, p, u) => (rip.position.x = 1.54 * sin(1.316 * u + j)));
  }
  floatingLights(w, 439, [32, 23, 25], [0, 10, -3]);
  w.tick((t, p, u) => {
    const a = w.exploring ? mod(0.081 * u + 0.187, 1) : p;
    const b = clip(a * 1.114 - 0.089);
    parent.at(-10.137 + 20.342 * a, 2.622 + 4.027 * sin(PI * a), -5.444).rot(-0.129, -0.179, 0.652 * cos(PI * a));
    calf.at(-9.841 + 14.226 * b, 1.64 + 2.084 * sin(PI * b), -0.131).rot(-0.141, -0.18, 0.776 * cos(PI * b));
    ship.g.position.x = -3.99 + 4.67 * p;
    for (const [j, [x, z, s, h, start]] of spray.entries()) {
      const life = mod(u - start, 2.348);
      const peak = h * (1 - (life - 1) ** 2);
      xform(
        splash,
        j,
        x * (1 + 0.871 * life) - 1.214,
        peak,
        z * (1 + life * 1.119) - 4.186,
        s,
        s * (2.516 - 0.901 * life),
        s,
        life,
        0,
        -0.233 * x
      );
    }
    splash.instanceMatrix.needsUpdate = true;
    w.cam(
      5.168 - 9.674 * p,
      2.221 + 0.54 * sin(PI * p),
      18.951 - 2.14 * p,
      -4.625 + 9.254 * p,
      3.193 + 0.971 * sin(PI * p),
      -1.447,
      35.673,
      0.077 * cos(PI * p)
    );
  });
}
export function fish(n, x, y, z, s, c = gold) {
  const b = n.node(x, y, z, s);
  for (let j = -4; j <= 4; j++) {
    const r = Math.sqrt(1 - (j / 4.491) ** 2);
    b.box(j * 0.226, 0, 0, 0.25, 1.157 * r, 0.756 * r, j === 1 || j === -2 ? ivory : c, 0, 0, 0, 0.713);
  }
  const tail = b.node(-0.957, 0, 0);
  for (let j = 0; j < 5; j++) tail.box(-0.1 * j, 0, 0, 0.121, 0.281 + 0.206 * j, 0.151, c, 0, 0, 0, 0.814);
  b.box(-0.04, 0.568, 0, 0.391, 0.348, 0.187, c, 0, 0, -0.528, 0.642);
  for (let d of [-1, 1]) {
    b.box(0.537, 0.104, 0.357 * d, 0.221, 0.221, 0.128, ink);
    b.box(0.596, 0.151, 0.43 * d, 0.074, 0.083, 0.034, ivory, 0, 0, 0, 1.161);
  }
  n.world.tick((t, p, u) => (tail.rotation.y = 0.827 * sin(9.734 * u + z)));
  return b;
}
export function cathedral(w) {
  dream(w, 'backstage', 0, 3.713, 0);
  w.haze = [7, 38];
  w.palette[1] = 0x183856;
  w.palette[2] = 0x143c6a;
  w.box(0, -0.617, -3, 40, 1.22, 49, 0x1b234a);
  const r = w.rand;
  const rose = w.node(0, 7.52, -16);
  disc(rose, 0, 0, 0, 7, 0.346, 0x141741);
  for (let j = 0; j < 16; j++) {
    const petal = rose.node().rot(0, 0, (j * TAU) / 16);
    for (let h = 0; h < 21; h++) {
      const f = h / 21,
        v = 0.1 + 1.759 * sin(PI * f);
      petal.box(0, 1.097 + 0.265 * h, 0.235, v, 0.258, 0.173, j % 2 ? 0x4067e5 : 0x08b8cf, 0, 0, 0, 0.996);
      petal.box(0, 1.097 + 0.265 * h, 0.356, v * 0.413, 0.215, 0.141, j % 2 ? 0xf377f2 : aqua, 0, 0, 0, 1.189);
    }
  }
  for (let r of [6.982, 6.725, 2.162, 1.324]) ring(rose, 0, 0, 0.442, r, 0.106, 0.156, gold, 0.918, 62);
  northStar(rose, 0, 0, 0.739, 2.722);
  for (let i = -4; i <= 3; i++) {
    const z = 3.813 * i;
    ring(w, 0, 6.169, z, 6.813, 0.723, 0.97, 0x372d65, 0.234, 32, -PI / 2, PI);
    ring(w, 0, 6.169, z, 6.458, 0.142, 1.082, teal, 0.913, 32, -PI / 2, PI);
    for (let d of [-1, 1]) {
      const b = w.node(6.76 * d, 0, z);
      b.box(0, 2.974, 0, 0.82, 6.487, 0.893, 0x462f6b).box(0, 0.343, 0, 1.716, 0.727, 1.766, plum);
      for (let h of [1.075, 4.932, 5.935]) b.box(0, h, 0, 1.064, 0.211, 1.158, brass, 0, 0, 0, 0.788);
      if (!(i % 2)) shaft(w, 2.82 * d, 12.87, z, 14.704, 1.865, 0x62aefa, 0.238 * d, 0.235);
      for (let j = 0; j < 7; j++) {
        const coral = b.node(d * r(-2.084, 1.121), 0.033, r(-1.794, 1.747), r(0.346, 1.156));
        const c = pick([teal, 0xf0477a, 0xc958aa, 0x6f67eb], r);
        coral.box(0, 0.883, 0, 0.17, 1.943, 0.192, c, 0, 0, 0, 0.651);
        for (let n = 1; n < 4; n++) {
          const sign = n % 2 ? 1 : -1;
          coral.line(0, 0.34 * n, 0, 0.441 * sign, 1.02 + 0.308 * n, 0, 0.143, c, 0.661);
          coral.box(0.431 * sign, 1.245 + 0.279 * n, 0, 0.156, 0.638, 0.18, c, 0, 0, 0, 0.79);
          coral.box(0.431 * sign, 1.568 + 0.28 * n, 0, 0.169, 0.172, 0.18, ivory, 0, 0, 0, 0.994);
        }
      }
    }
  }
  const swimmers = range(29, (i) =>
    fish(w, 0, 0, i * 0.167, i % 7 === 0 ? 0.948 : r(0.167, 0.537), i % 4 ? gold : scarlet)
  );
  const girl = actor(w, 'girl', 0, 2, 0, 0.909);
  girl.air = 1;
  girl.nod = -0.177;
  const cat = rainCat(w, 0, 0, 0, 0.839);
  cat.swim = true;
  const dome = cat.body.node(0, 3.417, 0);
  for (const [x, y] of [
    [0, 0],
    [0.086, 1.057],
    [0.924, 0.2],
  ]) {
    const meridian = dome.node().rot(x, y);
    ring(meridian, 0, 0, 0, 1.977, 0.037, 0.044, aqua, 0.884, 48);
  }
  const bubbles = range(92, (j) => {
    const g = w.node(r(-7, 7), 0, r(-10, 6), r(0.045, 0.247));
    ring(g, 0, 0, 0, 1, 0.065, 0.071, aqua, 1, 16);
    g.box(0.566, 0.543, 0, 0.21, 0.268, 0.146, ivory, 0, 0, 0.79, 1.234);
    return g;
  });
  floatingLights(w, 417, [17, 15, 25], [0, 6, -4]);
  w.tick((t, p, u) => {
    const diving = w.exploring || w.cue === 'breakfast';
    cat.root.visible = diving;
    girl.root.visible = !diving;
    const swimmer = diving ? cat.root : girl.root;
    swimmer.at(-2.812 + 4.247 * p, 1.629 + 1.122 * sin(PI * p), 0.258).rot(0.265, 0.517, -0.411);
    swimmers.forEach((g, i) => {
      const d = i % 4 ? 1 : -1,
        a = mod(4.254 * i + u * (2.818 + 0.876 * cos(i)), 18);
      g.at(
        d * (a - 9),
        2.361 + 2.28 * (1 + cos(1.897 * i)) + 0.718 * sin(2.166 * u + i),
        -6.419 + 7.915 * sin(i * 2.62)
      ).rot(0, (d > 0 ? 0 : PI) + 0.283 * sin(1.72 * u + i), 0.182 * cos(i + u * 2.166));
    });
    if (diving)
      swimmers[0]
        .at(0.472 + 3.999 * p, 3.186 + sin(PI * p), 1.891)
        .rot(0, -0.43, 0.195 * cos(5.348 * u))
        .size(0.712);
    bubbles.forEach((g, i) => (g.position.y = mod(1.58 * u + 2.71 * i, 12.431)));
    w.cam(
      -3.511 + 5.613 * p,
      2.276 + 2.386 * p,
      12.271 - 5.087 * p,
      -0.857 + 1.621 * p,
      4.192,
      -2.214,
      41.062,
      0.131 * cos(PI * p)
    );
  });
}
