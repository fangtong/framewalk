import { T, PI, TAU, sin, cos, clip, mix, smooth, mod, range, rng, instance, paint, xform } from '../world.js';
import { pulseAt, atIndex } from './score.js';
export const ease = (x) => smooth(0, 1, x);
export const lerp = (a, b, f) => a.map((n, i) => mix(n, b[i], f));
export const arc = (x) => 4 * clip(x) * (1 - clip(x));
export const ramp = (t, a, b) => clip((t - a) / (b - a));
export const s = (t, a, b) => smooth(a, b, t);
export const bell = (t, a, d = 0.24) => Math.exp(-(((t - a) / d) ** 2));
export const windowed = (t, a, b, d = 0.2) => s(t, a, a + d) * s(t, b, b - d);
export const wave = (x) => 0.5 - 0.5 * cos(TAU * x);
export const worldAt = (n, ...p) => n.localToWorld(new T.Vector3(...p)).toArray();
export function key(t, marks, linear = false) {
  const i = atIndex(marks, t, (k) => k[0]);
  if (i < 0) return marks[0].slice(1);
  if (i === marks.length - 1) return marks[i].slice(1);
  const a = marks[i],
    b = marks[i + 1],
    p = (t - a[0]) / (b[0] - a[0]);
  return lerp(a.slice(1), b.slice(1), linear ? p : ease(p));
}
export function orient(n, a, b, w = 1) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const len = v.length();
  n.at(...lerp(a, b, 0.5)).size(w, Math.max(len, 0.0001), w);
  n.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return n;
}
export function beam(n, w, c, e = 0) {
  const h = n.node();
  h.box(0, 0, 0, w, 1, w, c, 0, 0, 0, e);
  return (a, b) => orient(h, a, b);
}
export function groupBatch(n, count, make) {
  const mesh = instance(n, count, true);
  const pts = range(count, (i) => {
    const p = make(i);
    paint(mesh, i, p.color, p.glow || 0);
    return p;
  });
  function render(fn) {
    pts.forEach((p, i) => {
      let m = fn(p, i);
      if (!m || m[3] < 0.0003) xform(mesh, i, 0, -500, 0, 0.00001);
      else xform(mesh, i, ...m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { mesh, pts, render };
}
export function motes(
  n,
  { total = 140, x = 0, y = 0, z = 0, w = 22, h = 15, d = 15, warm = false, pink = false, seed = 345 } = {}
) {
  const rd = rng(seed);
  const M = groupBatch(n, total, (i) => ({
    color: pink
      ? [0xff98b0, 0xffc7d2, 0xfff1cf, 0xffb991][i % 4]
      : warm
        ? [0xffbe56, 0xffed96, 0xff8349][i % 3]
        : i % 2
          ? 0xf7f9e0
          : 0x93e9ff,
    glow: pink ? 0.3 : warm ? 1.21 : 0.85,
    x: x + rd(-w, w),
    y: rd(0, h),
    z: z + rd(-d, d),
    r: rd(0.014, pink ? 0.112 : 0.055),
    f: rd(0.55, 1.8),
    a: rd(0, 10),
  }));
  return (t, breeze = 1) =>
    M.render((o) => {
      const a = t * o.f + o.a,
        q = o.r * (0.73 + 0.26 * cos(a * 2));
      return [
        x + mod(o.x - x + w + t * breeze * 0.61 * o.f, w * 2) - w + 0.47 * cos(a),
        y + mod(o.y - t * o.f * (pink ? 0.88 : 0.41), h),
        o.z + 0.63 * sin(a),
        q,
        q * (pink ? 0.38 : 0.9),
        q * (pink ? 1.48 : 1),
        a,
        a * 0.6,
        a * 0.8,
      ];
    });
}
export function burst(n, pos, count, colors, seed = 877) {
  const r = rng(seed);
  const M = groupBatch(n, count, (i) => ({
    color: colors[i % colors.length],
    glow: r(0.6, 1.32),
    dx: r(-1, 1),
    dy: r(0.1, 1.1),
    dz: r(-0.83, 0.83),
    v: r(0.45, 1.32),
    s: r(0.039, 0.185),
    lag: r(0, 0.09),
    a: r(0, 4),
  }));
  return (u, width = 3, h = 2, at = pos, g = 1.14) =>
    M.render((p) => {
      const f = (u - p.lag) * p.v;
      if (f < 0 || f > 1.4) return null;
      const l = p.s * (1 - smooth(0.55, 1.37, f)),
        a = p.a + f * 6;
      return [
        at[0] + width * p.dx * f,
        at[1] + h * (p.dy * f * 2 - g * f * f),
        at[2] + width * p.dz * f,
        l,
        l,
        l,
        a,
        -a * 0.6,
        a * 0.4,
      ];
    });
}
export function meter(t) {
  const beat = pulseAt(t),
    ticks = beat % 1,
    ph = beat * PI;
  return {
    beat,
    ticks,
    ph,
    kick: Math.exp(-5 * ticks),
    step: sin(ph),
    lift: Math.abs(sin(ph)),
    bar: Math.floor(beat / 8),
  };
}
export function prepare(w, scene) {
  const o = { w, scene, id: scene.id };
  o.cam = (a, b = a, f = o.v, e = 0.38) => {
    const pose = (k) => [...k.slice(0, 6), k[6] ?? 34, k[7] ?? 0];
    const p = lerp(pose(a), pose(b), mix(f, ease(f), e));
    if (!p.every(Number.isFinite)) throw Error('相机参数无效 ' + scene.id + ' ' + o.t);
    w.cam(...p);
    if (o.shake) {
      const m = o.shake;
      w.camera.position.x += m * 0.085 * sin(o.t * 51);
      w.camera.position.y += m * 0.06 * cos(o.t * 72);
      w.camera.rotateZ(m * 0.012 * sin(o.t * 46));
    }
  };
  o.set = (t, shot) => {
    o.t = t;
    o.shot = shot;
    o.j = shot.view;
    o.u = ramp(t, scene.start, scene.end);
    o.v = ramp(t, shot.start, shot.end);
    o.shake = 0;
    Object.assign(o, meter(t));
    o.punch = bell(t, shot.hit, 0.106);
    w.fx.streak = 0;
    w.fx.flash = 0;
    w.glowPower = 0;
  };
  o.lamp = (xyz, power = 1, color = 0xff8f32) => {
    w.glowAt.set(...xyz);
    w.glowPower = power;
    w.glowTint = color;
  };
  return o;
}
