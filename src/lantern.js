import { T, PI, TAU, sin, cos, abs, max, min, range, tint, canvas } from './world.js';
import { heart } from './cast.js';
import { confetti, ribbon, fir } from './nature.js';
import { label, mono, font } from './type.js';

export const gold = 0xffbc51,
  brass = 0xb36537,
  honey = 0xffdf99,
  ivory = 0xffedcc,
  ink = 0x1b112f,
  plum = 0x412350,
  berry = 0x92204c,
  wine = 0x5b1239,
  scarlet = 0xe73b59,
  lilac = 0xaf87f6,
  teal = 0x43e0d6,
  aqua = 0x95f6ff;
export const carnival = [0xa73562, 0x5a3a9c, 0x3097ab, 0xb75c50, 0x6a407a, 0x304c95];
const cache = new Map();

export function dream(w, style = 'violet', x = 0, y = 0, z = 0) {
  w.theme(style);
  w.dream = 1;
  w.footlights = new T.Vector3(x, y, z);
  w.sun.set(-0.46, 1, 0.31).normalize();
  w.haze = style === 'backstage' ? [13, 53] : [21, 86];
  w.shadow = 0.424;
  w.fx.bloom = 0.49;
  w.fx.ao = 1.08;
  w.fx.vignette = 0.633;
  w.span = 28;
  w.lightCenter.set(x, y, z);
}
// Soft light is applied in world space and occluded by the geometry in front.
export function halo(n, x, y, z, size, color, opacity = 0.42) {
  if (!cache.has('glow')) {
    const ctx = canvas(128, 128);
    const rad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [stop, alpha] of [
      [0, 1],
      [0.13, 0.74],
      [0.36, 0.325],
      [0.7, 0.069],
      [1, 0],
    ])
      rad.addColorStop(stop, 'rgba(255,255,255,' + alpha + ')');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 128, 128);
    cache.set('glow', new T.CanvasTexture(ctx.canvas));
  }
  const material = new T.SpriteMaterial({
    map: cache.get('glow'),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity,
    color,
  });
  const sprite = new T.Sprite(material);
  sprite.scale.set(size, size, 1);
  sprite.position.set(x, y, z);
  sprite.renderOrder = 1011;
  n.add(sprite);
  n.world.trash.push(material);
  return sprite;
}
export function shaft(n, x, y, z, height, radius, color, angle = 0, strength = 0.135) {
  // Translucent cone of stage light, soft on the silhouette.
  const geom = new T.ConeGeometry(radius, height, 32, 1, true);
  const mat = new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) }, strength: { value: strength } },
    vertexShader: `varying vec3 nrm,eye;varying float gradient;void main(){vec4 p=modelViewMatrix*vec4(position,1.);nrm=normalize(normalMatrix*normal);eye=normalize(-p.xyz);gradient=uv.y;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 nrm,eye;varying float gradient;uniform vec3 tint;uniform float strength;void main(){float k=smoothstep(.0,.7,abs(dot(normalize(nrm),normalize(eye))));gl_FragColor=vec4(tint,strength*k*smoothstep(.0,.24,gradient)*(.35+1.4*gradient));}`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const g = n.node(x, y, z);
  const light = new T.Mesh(geom, mat);
  light.position.y = -height / 2;
  light.renderOrder = 1010;
  g.add(light);
  n.world.trash.push(geom, mat);
  g.rotation.z = angle;
  return g;
}
export function disc(n, x, y, z, r, depth, c, em = 0.35, steps = 26) {
  const h = (2 * r) / steps;
  for (let j = 0; j < steps; j++) {
    const dy = h * (j + 0.5) - r;
    n.box(x, y + dy, z, Math.sqrt(max(0.0001, r * r - dy * dy)) * 2, h * 1.011, depth, c, 0, 0, 0, em);
  }
}
export function ring(n, x, y, z, r, thickness, d, c, em = 0.5, count = 48, a0 = 0, arc = TAU) {
  for (let i = 0; i < count; i++) {
    const a = a0 + ((i + 0.5) * arc) / count;
    n.box(
      x + r * sin(a),
      y + r * cos(a),
      z,
      (r + thickness * 0.49) * Math.tan((arc / count) * 0.5) * 2.015,
      thickness,
      d,
      c,
      0,
      0,
      -a,
      em
    );
  }
}
export function crescent(n, x, y, z, r, tilt = 0.25) {
  const g = n.node(x, y, z).rot(0, 0, tilt);
  const count = 68,
    h = (r * 2) / count,
    dx = r * 0.445,
    dy = r * 0.249,
    inner = r * 0.895;
  for (let j = 0; j < count; j++) {
    const v = -r + h * (j + 0.5),
      out = Math.sqrt(max(0, r * r - v * v)),
      core = inner * inner - (v - dy) * (v - dy);
    const right = core > 0 ? min(out, dx - Math.sqrt(core)) : out;
    if (right + out > 0.02)
      g.box(
        (right - out) / 2,
        v,
        0,
        right + out,
        h * 1.027,
        r * 0.142,
        j % 6 ? 0xffefa7 : 0xffe590,
        0,
        0,
        0,
        1.154
      );
  }
  halo(g, -r * 0.45, -r * 0.35, -0.5, r * 3.27, 0xffab78, 0.262);
  halo(g, 0, 0, -1, r * 4, 0xce7eff, 0.19);
  return g;
}
export function northStar(n, x, y, z, s, c = honey) {
  const g = n.node(x, y, z, s);
  for (let i = -4; i <= 4; i++) {
    const l = 1 / (1 + abs(i) * 1.54);
    g.box(0, i * 0.122, 0, l, 0.128, 0.128, c, 0, 0, 0, 1.21);
  }
  return g;
}
export function nightSky(w, moonX = 8, moonY = 12, z = -28, s = 4, stars = 135) {
  if (s > 0) crescent(w, moonX, moonY, z, s, 0.323);
  const r = w.rand;
  const twinkle = range(stars, (i) => {
    const a = r(0, TAU),
      d = r(19, 43),
      h = r(4, 27);
    const g = northStar(w, d * sin(a), h, d * cos(a), 1, i % 3 === 2 ? aqua : honey);
    return [g, r(0.067, 0.442), r(0, TAU)];
  });
  for (let i = 0; i < 82; i++) {
    const a = (i * TAU) / 82,
      d = r(43, 56),
      x = sin(a) * d,
      zz = cos(a) * d,
      h = 5 + sin(a * 7) * 2.75 + r(-1, 5.6);
    const b = w.node(x, 0, zz).rot(0, Math.PI + a);
    b.box(0, -2, 0, 5, 5, 5, 0x27164e).box(0, h * 0.5, 0, 4.228, h, 3.112, 0x412d61);
    for (let j = 0; j < 6; j++) b.box(0, h + j * 0.818, 0, 4.26 - j * 0.717, 0.91, 3.689 - j * 0.591, 0x2b1a50);
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 4; k++)
        if (r() > 0.43)
          b.box(
            (j - 0.5) * 1.13,
            h - 1 - k * 1.244,
            1.57,
            0.367,
            0.789,
            0.093,
            k % 2 ? 0xff984c : 0xffdf97,
            0,
            0,
            0,
            1.148
          );
    if (i % 2 === 0) fir(b, -1, 0, 2.34, r(1.2, 3.8));
  }
  w.tick((t, p, g) => {
    for (const [n, sz, k] of twinkle) n.size(sz * (0.786 + 0.342 * sin(g * 2.43 + k)));
  });
}
export function bunting(n, x, y, z, length, depth, num = 24) {
  const pos = (q) => [x + (q - 0.5) * length, y - sin(q * PI) * depth, z];
  const line = range(num + 1, (i) => pos(i / num));
  ribbon(n, line, ink, 0.034, 0.065);
  for (let j = 0; j <= num; j++) {
    const [a, b, d] = line[j],
      c = j % 4 === 0 ? 0xff6c87 : j % 3 === 1 ? aqua : 0xffce69;
    n.box(a, b - 0.094, d, 0.095, 0.174, 0.092, brass)
      .box(a, b - 0.212, d, 0.149, 0.172, 0.17, c, 0, 0, 0, 1.369)
      .box(a, b - 0.316, d, 0.069, 0.075, 0.093, c, 0, 0, 0, 1.343);
  }
}
export function drape(n, x, y, z, width, h, red = berry) {
  const g = n.node(x, y, z);
  for (let i = 0; i < 32; i++) {
    const a = (i + 0.5) / 32,
      dx = width * (a - 0.5),
      l = h * (1 - 0.024 * cos(PI * a * 5));
    const v = 0.74 + 0.35 * sin(a * 12 * PI);
    g.box(dx, -l * 0.5, v * 0.246, width / 31, l, 0.518, tint(red, v))
      .box(dx, -l + 0.318, v * 0.246, width / 30.8, 0.071, 0.558, gold, 0, 0, 0, 0.56)
      .box(dx, -l + 0.159, v * 0.246, width / 30.8, 0.176, 0.589, brass);
  }
  return g;
}
export function archBulbs(n, x, y, z, w, h, count = 13) {
  for (const d of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const a = i / (count - 1) - 0.5;
      n.box(x + (w * d) / 2, y + a * h, z, 0.121, 0.121, 0.109, i % 2 ? honey : gold, 0, 0, 0, 1.378);
    }
    for (let i = 1; i < Math.ceil((count * w) / h); i++) {
      const a = i / Math.ceil((count * w) / h) - 0.5;
      n.box(x + w * a, y + (d * h) / 2, z, 0.121, 0.126, 0.109, i % 2 ? honey : gold, 0, 0, 0, 1.378);
    }
  }
}
export function lantern(n, x, y, z, s = 1, c = 0xffb352) {
  const g = n.node(x, y, z, s);
  g.box(0, 0.48, 0, 0.076, 0.175, 0.081, brass)
    .box(0, 0.34, 0, 0.369, 0.142, 0.34, brass)
    .box(0, 0.233, 0, 0.568, 0.083, 0.567, gold, 0, 0, 0, 0.39)
    .box(0, -0.041, 0, 0.39, 0.525, 0.396, c, 0, 0, 0, 1.229)
    .box(0, -0.317, 0, 0.507, 0.074, 0.514, brass)
    .box(0, -0.423, 0, 0.264, 0.164, 0.24, gold, 0, 0, 0, 0.291);
  for (const d of [-1, 1]) for (const k of [-1, 1]) g.box(0.213 * d, -0.057, 0.209 * k, 0.044, 0.572, 0.053, ink);
  g.box(0, -0.652, 0, 0.081, 0.312, 0.082, scarlet);
  return g;
}
// Both sides of the midnight transition use the same bezel and ticks.
export function clockRim(g, mechanical) {
  ring(g, 0, 0, 0.133, 1, 0.106, 0.341, brass, 0.35);
  ring(g, 0, 0, 0.322, 0.992, 0.034, 0.083, honey, 0.94);
  ring(g, 0, 0, 0.172, 0.766, 0.015, 0.041, gold, 0.741);
  for (let j = 0; j < 60; j++) {
    const a = (j * TAU) / 60,
      b = j % 5 === 0;
    g.box(
      sin(a) * 0.883,
      cos(a) * 0.883,
      0.143,
      b ? 0.046 : 0.015,
      b ? 0.135 : 0.046,
      0.08,
      b ? ivory : gold,
      0,
      0,
      -a,
      1.076
    );
    if (mechanical && b) g.box(sin(a) * 1.049, cos(a) * 1.049, -0.06, 0.116, 0.183, 0.14, brass, 0, 0, -a, 0.673);
  }
}
export function shutterClock(n, x, y, z, s = 1, mechanical = false) {
  const g = n.node(x, y, z, s);
  disc(g, 0, 0, 0, 1, 0.22, plum, 0.24, 38);
  clockRim(g, mechanical);
  if (mechanical) {
    for (let j = 0; j < 12; j++) {
      const a = (j * TAU) / 12;
      label(
        g,
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][j],
        sin(a) * 0.64,
        cos(a) * 0.64,
        0.178,
        0.244,
        0.141,
        null,
        '#ffdfa6',
        { family: mono }
      );
    }
  }
  const hour = g.node(0, 0, 0.236),
    minute = g.node(0, 0, 0.284);
  hour
    .box(0, 0.213, 0, 0.076, 0.589, 0.047, gold, 0, 0, 0, 0.97)
    .box(0, 0.494, 0, 0.117, 0.117, 0.061, gold, 0, 0, 0.785, 0.96);
  minute.box(0, 0.283, 0, 0.029, 0.929, 0.027, ivory, 0, 0, 0, 1.249);
  minute.box(0, 0.744, 0, 0.068, 0.067, 0.048, scarlet, 0, 0, 0.785, 1.294);
  g.box(0, 0, 0.32, 0.171, 0.168, 0.074, scarlet, 0, 0, 0.785, 0.968);
  return { g, hour, minute };
}
export function cog(n, x, y, z, r, count = 24, c = brass) {
  const g = n.node(x, y, z, r);
  ring(g, 0, 0, 0, 0.837, 0.186, 0.121, c, 0.27, 42);
  ring(g, 0, 0, 0.061, 0.794, 0.023, 0.029, gold, 0.68, 42);
  ring(g, 0, 0, 0, 0.193, 0.115, 0.151, c, 0.31, 24);
  for (let j = 0; j < count; j++) {
    const a = (TAU * j) / count;
    g.box(0.949 * sin(a), 0.949 * cos(a), 0, 3.28 / count, 0.141, 0.128, c, 0, 0, -a, 0.31);
  }
  for (let j = 0; j < 6; j++) {
    const a = (TAU * j) / 6;
    g.box(0.49 * sin(a), 0.49 * cos(a), 0, 0.067, 0.673, 0.094, c, 0, 0, -a, 0.28).box(
      0.677 * sin(a),
      0.677 * cos(a),
      0.068,
      0.073,
      0.074,
      0.092,
      honey,
      0,
      0,
      -a,
      0.54
    );
  }
  return g;
}
export function ticket(n, x = 0, y = 0, z = 0, s = 1) {
  const g = n.node(x, y, z, s);
  // A perforated theatre ticket with a printed reverse side.
  for (let j = -11; j <= 11; j++) {
    const l = 4.79 - (Math.abs(j) === 11 ? 0.36 : Math.abs(j) === 10 ? 0.159 : Math.abs(j) < 2 ? 0.233 : 0);
    g.box(0, j * 0.1, 0, l, 0.102, 0.114, 0xfac770, 0, 0, 0, 0.719);
  }
  for (const d of [-1, 1]) {
    const f = g.node(0, 0, d * 0.065).rot(0, d === 1 ? 0 : PI);
    f.box(-0.423, 0, 0, 3.522, 1.961, 0.038, 0x61233a, 0, 0, 0, 0.6).box(
      -0.424,
      0,
      0.026,
      3.433,
      1.878,
      0.037,
      0xffdf95,
      0,
      0,
      0,
      0.79
    );
    const ctx = canvas(768, 412);
    ctx.fillStyle = '#ffe1a2';
    ctx.fillRect(0, 0, 768, 412);
    ctx.fillStyle = '#671f3f';
    ctx.textAlign = 'center';
    ctx.font = 'bold 41px ' + mono;
    ctx.fillText('✦   M I D N I G H T   ✦', 384, 67);
    ctx.fillRect(29, 97, 710, 6);
    ctx.fillRect(29, 290, 710, 5);
    ctx.font = '900 152px ' + font;
    ctx.fillText('荒诞乐园', 384, 247);
    ctx.font = 'bold 48px ' + font;
    ctx.fillText('双人票   ·   第 13 排   ·   00:00', 384, 365, 699);
    f.panel(ctx.canvas, -0.423, 0, 0.056, 3.343, 1.794);
    for (let j = -7; j <= 7; j++) f.box(1.49, j * 0.144, 0.022, 0.026, 0.083, 0.037, ink);
    const tile = f.node(1.843, 0.146, 0.033).rot(0, 0, -PI / 2);
    label(tile, 'No. 0013', 0, 0, 0.026, 1.336, 0.361, null, '#5a1f37', { family: mono });
    heart(f, 1.835, -0.772, 0.061, 0.064, berry, 0.394);
  }
  return g;
}
export function butterfly(n, x, y, z, s = 1, c = teal) {
  const g = n.node(x, y, z, s);
  g.box(0, 0, 0, 0.088, 0.441, 0.121, gold, 0, 0, 0, 0.94);
  for (const side of [-1, 1]) {
    const wing = g.node();
    wing
      .box(0.235 * side, 0.109, 0, 0.363, 0.335, 0.078, c, 0, 0, 0.489 * side, 1.48)
      .box(0.462 * side, 0.249, 0, 0.165, 0.177, 0.079, ivory, 0, 0, 0.244 * side, 1.45)
      .box(0.172 * side, -0.165, 0, 0.246, 0.231, 0.092, lilac, 0, 0, -0.517 * side, 1.37);
    g.line(0, 0.185, 0, 0.103 * side, 0.321, 0, 0.024, honey, 1.4);
    n.world.tick((t, p, time) => {
      wing.rotation.y = (0.762 + 0.724 * sin(time * 17.74 + x)) * side;
    });
  }
  halo(g, 0, 0, 0, 2.1, c, 0.38);
  return g;
}
export function floatingLights(w, num = 348, area = [36, 18, 24], origin = [0, 7, 0]) {
  confetti(w, 'light', num, area, origin, [0xffcb56, 0xddacff, 0xff9873, 0x89fdff, 0xfffcc5]);
}
