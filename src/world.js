import * as T from 'three';
import * as GLSL from './shaders.js';
export { T };
export const { sin, cos, PI, abs, max, min, pow, sqrt, floor, round } = Math,
  TAU = PI * 2;
export const clip = (x, a = 0, b = 1) => min(b, max(a, x)),
  mix = (a, b, t) => a + (b - a) * t;
export function smooth(a, b, t) {
  t = clip((t - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function out(t) {
  return 1 - pow(1 - clip(t), 3);
}
export function pop(t) {
  t = clip(t) - 1;
  return 1 + 2.55 * t * t * t + 1.55 * t * t;
}
export function mod(t, d) {
  return t - d * floor(t / d);
}
export const bump = (t, a, b, d = 0.2) => smooth(a, a + d, t) * smooth(b, b - d, t);
export const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export function rng(s = 1) {
  return (a = 0, b = 1) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return mix(a, b, s / 4294967296);
  };
}
export function tint(a, f) {
  return (
    (clip(round((a >> 16) * f), 0, 255) << 16) +
    (clip(round(((a >> 8) & 255) * f), 0, 255) << 8) +
    clip(round((a & 255) * f), 0, 255)
  );
}
export function blend(a, b, f) {
  return (
    (round(mix(a >> 16, b >> 16, f)) << 16) +
    (round(mix((a >> 8) & 255, (b >> 8) & 255, f)) << 8) +
    round(mix(a & 255, b & 255, f))
  );
}
export const rgb = (a, v = new T.Vector3()) => v.set((a >> 16) / 255, ((a >> 8) & 255) / 255, (a & 255) / 255);
export const pick = (a, r) => a[floor(r(0, a.length))];
const temp = new T.Object3D(),
  vect = new T.Vector3();
const unit = new T.BoxGeometry(),
  sharedPlane = new T.PlaneGeometry();
const u = (value) => ({ value });
const uniforms = (dict) => Object.fromEntries(Object.entries(dict).map(([k, v]) => [k, u(v)]));
export const styles = {
  day: [0x298ee5, 0xfff4d7, 0xb2daf0, 0xfff3d8, 0xa8b6d4, 0.8, 0, 0],
  sky: [0x4488df, 0xfff4fa, 0xc8dcee, 0xfff7eb, 0xadc0e7, 0.86, 0, 0],
  snow: [0x4b82bf, 0xf0faff, 0xbdd9ef, 0xfff7e4, 0xabc5ed, 0.67, 0, 0],
  rose: [0x7459c2, 0xffc493, 0xf4bdbe, 0xffd395, 0xbc94cd, 0.65, 0.2, 0.17],
  blue: [0x334a95, 0xffbc98, 0xbc96ba, 0xffcf86, 0x9083c9, 0.54, 0.34, 0.35],
  night: [0x0c1246, 0x756ad1, 0x4d508e, 0xffcb9d, 0x8384bb, 0.16, 1, 1],
  violet: [0x100830, 0x8d4baf, 0x44256f, 0xffc1ae, 0x8880c1, 0.04, 1, 1],
  twilight: [0x151039, 0x9e62b6, 0x694579, 0xffc07a, 0x9988b6, 0.19, 0.9, 1],
  backstage: [0x09071e, 0x32123d, 0x2f173d, 0xffcb9b, 0x8174a2, 0, 1, 0.78],
  rain: [0x475885, 0xa8cadc, 0x8398b9, 0xc5daf7, 0x97aacf, 0.8, 0.28, 0],
  ember: [0x230e24, 0xb83916, 0xc44d1b, 0xff8825, 0x9a5264, 0.3, 0.8, 0],
  ink: [0x05091e, 0x141e48, 0x101839, 0xa0dfff, 0x818cd6, 0, 1, 0.45],
  room: [0x39acfe, 0xfff5ba, 0xffdeba, 0xffe4ad, 0xb9b7d6, 0.7, 0, 0],
};
export class Node extends T.Group {
  constructor(parent, x = 0, y = 0, z = 0, scale = 1) {
    super();
    this.items = [];
    this.world = parent?.world || this;
    if (parent) parent.add(this);
    this.at(x, y, z);
    this.size(scale);
  }
  at(x = 0, y = 0, z = 0) {
    this.position.set(x, y, z);
    return this;
  }
  rot(x = 0, y = 0, z = 0) {
    this.rotation.set(x, y, z);
    return this;
  }
  size(x, y = x, z = x) {
    this.scale.set(x, y, z);
    return this;
  }
  node(...a) {
    return new Node(this, ...a);
  }
  // Box transforms use center positions, with +Z facing the audience.
  box(x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0, em = 0) {
    this.items.push(x, y, z, w, h, d, color, rx, ry, rz, em);
    return this;
  }
  line(x, y, z, xx, yy, zz, width, color, em = 0) {
    const dx = xx - x,
      dy = yy - y,
      dz = zz - z;
    const len = Math.hypot(dx, dy, dz);
    if (len < 0.0001) return;
    temp.quaternion.setFromUnitVectors(up, vect.set(dx, dy, dz).normalize());
    this.box(
      (xx + x) / 2,
      (yy + y) / 2,
      (zz + z) / 2,
      width,
      len + 0.003,
      width,
      color,
      temp.rotation.x,
      temp.rotation.y,
      temp.rotation.z,
      em
    );
  }
  compile() {
    if (!this.items.length) return;
    let a = this.items,
      count = a.length / 11;
    let mesh = instance(this, count);
    for (let i = 0, j = 0; i < count; i++, j += 11) {
      xform(mesh, i, a[j], a[j + 1], a[j + 2], a[j + 3], a[j + 4], a[j + 5], a[j + 7], a[j + 8], a[j + 9]);
      paint(mesh, i, a[j + 6], a[j + 10]);
    }
    this.items.length = 0;
  }
  // Planes are reserved for artwork on physical surfaces (CRT, fine lettering, paper).
  panel(canvas, x, y, z, w, h, alpha = false, pixel = false) {
    let map = new T.CanvasTexture(canvas);
    map.generateMipmaps = !pixel;
    if (pixel) {
      map.minFilter = T.NearestFilter;
      map.magFilter = T.NearestFilter;
    }
    map.anisotropy = 4;
    const mat = new T.MeshBasicMaterial({
      map,
      transparent: alpha,
      alphaTest: alpha ? 0.032 : 0,
      side: T.DoubleSide,
    });
    const m = new T.Mesh(sharedPlane, mat);
    m.position.set(x, y, z);
    m.scale.set(w, h, 1);
    m.refresh = () => {
      map.needsUpdate = true;
    };
    this.add(m);
    this.world.trash.push(map, mat);
    return m;
  }
}
const up = new T.Vector3(0, 1, 0);
export function instance(n, count, dynamic = false) {
  const geom = unit.clone();
  geom.setAttribute('glow', new T.InstancedBufferAttribute(new Float32Array(count), 1));
  const mesh = new T.InstancedMesh(geom, n.world.optics?.blocks ?? n.world.engine.material, count);
  mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  if (dynamic) {
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
  }
  mesh.layers.enable(1);
  n.add(mesh);
  n.world.trash.push(mesh, geom);
  n.world.blocks += count;
  return mesh;
}
export function xform(mesh, i, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
  temp.position.set(x, y, z);
  temp.rotation.set(rx, ry, rz);
  temp.scale.set(w, h, d);
  temp.updateMatrix();
  mesh.setMatrixAt(i, temp.matrix);
}
export function paint(mesh, i, color, em = 0) {
  mesh.instanceColor.setXYZ(i, (color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255);
  mesh.geometry.attributes.glow.setX(i, em);
}
export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}
export class World extends Node {
  constructor(engine, seed) {
    super(null);
    this.engine = engine;
    this.rand = rng(seed + 8569);
    this.scene = new T.Scene();
    this.scene.add(this);
    this.trash = [];
    this.ticks = [];
    this.rigs = [];
    this.blocks = 0;
    this.fx = { bloom: 0.24, streak: 0, flash: 0, vignette: 0.42, ao: 1, focus: 0 };
    this.lightCenter = new T.Vector3(0, 1, 0);
    this.span = 20;
    this.sun = new T.Vector3(-0.62, 1, 0.52).normalize();
    this.haze = [19, 88];
    this.theme('day');
    this.shadow = 0.7;
    this.cam(0, 4.6, 15, 0, 3.2, 0);
  }
  theme(style, other, t = 0) {
    let a = styles[style],
      b = styles[other] || a;
    this.palette = a.map((c, i) => (i < 5 ? blend(c, b[i], t) : mix(c, b[i], t)));
  }
  cam(x, y, z, X = 0, Y = 3.2, Z = 0, fov = 34, roll = 0) {
    const c = this.camera || (this.camera = new T.PerspectiveCamera(fov, 16 / 9, 0.11, 320));
    c.position.set(x, y, z);
    c.fov = fov;
    c.lookAt(X, Y, Z);
    c.rotateZ(roll);
    c.updateProjectionMatrix();
    this.fx.focus = c.position.distanceTo(vect.set(X, Y, Z));
  }
  sea(y = 0, color = 0x249ccb) {
    const o = (this.seaMesh = new T.Mesh(sharedPlane, this.engine.waterMat));
    o.position.y = y;
    o.rotation.x = -PI / 2;
    o.scale.set(350, 350, 1);
    this.add(o);
    this.waterColor = color;
  }
  tick(fn) {
    this.ticks.push(fn);
    return fn;
  }
  finish() {
    this.traverse((n) => {
      if (n.isInstancedMesh) return;
      if (n instanceof Node) n.compile();
    });
    return this;
  }
  frame(t, d, global) {
    global += this.phase || 0;
    this.fx.streak = 0;
    this.fx.flash = 0;
    for (const fn of this.ticks) fn(t, t / d, global, d);
    for (const fn of this.rigs) fn(t, t / d, global, d);
  }
  free() {
    for (const obj of this.trash) obj.dispose();
    this.trash.length = 0;
    this.scene.clear();
  }
}
function target(w, h, samples = 0, depth = true) {
  const rt = new T.WebGLRenderTarget(w, h, { samples, depthBuffer: depth });
  if (depth) rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
  return rt;
}
export class Engine {
  constructor(el, width = 1280, quality = 1) {
    const r = (this.r = new T.WebGLRenderer({
      canvas: el,
      powerPreference: 'high-performance',
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: false,
    }));
    r.info.autoReset = false;
    this.U = uniforms({
      time: 0,
      dream: 0,
      footlights: new T.Vector3(),
      night: 0,
      stars: 0,
      clouds: 0,
      zenith: rgb(0),
      horizon: rgb(0),
      water: rgb(0),
      sunDir: rgb(0),
      sunTint: rgb(0),
      shadowTint: rgb(0),
      fogColor: rgb(0),
      mirrorY: -500,
      hazeStart: 20,
      hazeEnd: 90,
      lightVP: new T.Matrix4(),
      sunDepth: null,
      shadowStrength: 0.72,
      texel: 0,
      reflection: null,
    });
    const shader = (vertexShader, fragmentShader, uniforms = this.U, opts = {}) =>
      new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...opts });
    this.material = shader(GLSL.blockVertex, GLSL.blockFragment);
    this.waterMat = shader(GLSL.waterVertex, GLSL.waterFragment);
    this.sky = new T.Mesh(
      new T.BoxGeometry(480, 480, 480),
      shader(GLSL.skyVertex, GLSL.skyFragment, this.U, { side: T.BackSide, depthWrite: false })
    );
    this.baseSky = this.sky.material;
    this.sky.renderOrder = 1000;
    this.sky.frustumCulled = false;
    this.light = new T.OrthographicCamera(-20, 20, 20, -20, 1, 200);
    this.light.layers.set(1);
    this.depth = new T.MeshDepthMaterial();
    this.mirror = new T.PerspectiveCamera();
    this.ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.B = uniforms({ delta: new T.Vector2(), src: null, extract: true });
    this.blur = shader(GLSL.screenVertex, GLSL.blurFragment, this.B);
    this.P = uniforms({
      src: null,
      dep: null,
      glare: null,
      near: 0,
      far: 0,
      pixel: new T.Vector2(),
      foreground: false,
      frustum: new T.Vector2(),
      streak: 0,
      bloom: 0,
      ao: 0,
      vignette: 0,
      flash: 0,
      focus: 0,
    });
    this.post = shader(GLSL.screenVertex, GLSL.postFragment, this.P);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.post);
    this.quad.frustumCulled = false;
    this.resize(width, quality);
  }
  resize(width, q = this.quality, aspect = 16 / 9) {
    const w = max(16, round(width / 16) * 16),
      h = max(8, round(w / aspect));
    if (this.width === w && this.height === h && q === this.quality) return;
    this.width = w;
    this.height = h;
    this.quality = q;
    const s = [1024, 2048, 3072][q],
      k = q === 2 ? 2 : 3;
    if (this.main) for (const o of [this.main, this.ref, this.sun, this.b1, this.b2]) o.dispose();
    this.main = target(w, h, q === 0 ? 0 : 4);
    this.ref = target(floor(w / k), floor(h / k));
    this.sun = target(s, s);
    this.b1 = target(w / 4, floor(h / 4), 0, false);
    this.b2 = target(w / 4, floor(h / 4), 0, false);
    this.U.sunDepth.value = this.sun.depthTexture;
    this.U.texel.value = 1 / s;
    this.r.setSize(w, h, false);
    this.P.pixel.value.set(1 / w, 1 / h);
  }
  draw(world, clock, letters, output = null) {
    const { r, U, P, B, light, sky } = this,
      { scene, camera: c, palette: p, span, fx } = world;
    r.info.reset();
    // Effects belong to the set. Adjacent preloaded sets use the same WebGL
    // context without changing the current sky, lights or depth of field.
    sky.material = world.optics?.sky ?? this.baseSky;
    world.optics?.update(world);
    if (sky.parent !== scene) scene.add(sky);
    U.time.value = world.freezeAt ?? clock;
    U.dream.value = world.dream || 0;
    if (world.footlights) U.footlights.value.copy(world.footlights);
    else U.footlights.value.set(0, 0, 0);
    U.shadowStrength.value = world.shadow;
    U.hazeStart.value = world.haze[0];
    U.hazeEnd.value = world.haze[1];
    ['zenith', 'horizon', 'fogColor', 'sunTint', 'shadowTint'].forEach((k, i) => rgb(p[i], U[k].value));
    U.clouds.value = p[5];
    U.night.value = p[6];
    U.stars.value = p[7];
    U.sunDir.value.copy(world.sun);
    light.position.copy(world.lightCenter).addScaledVector(world.sun, 94);
    light.lookAt(world.lightCenter);
    light.left = -span;
    light.right = span;
    light.bottom = -span;
    light.top = span;
    light.updateProjectionMatrix();
    light.updateMatrixWorld();
    U.lightVP.value.multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse);
    scene.overrideMaterial = this.depth;
    r.setRenderTarget(this.sun);
    r.render(scene, light);
    scene.overrideMaterial = null;
    if (world.seaMesh && c.position.y > world.seaMesh.position.y) {
      let m = this.mirror,
        y = world.seaMesh.position.y;
      world.seaMesh.visible = false;
      U.mirrorY.value = y - 0.01;
      m.copy(c);
      m.position.y = y * 2 - c.position.y;
      c.getWorldDirection(vect);
      vect.y *= -1;
      m.up.set(0, 1, 0).applyQuaternion(c.quaternion);
      m.up.y *= -1;
      m.lookAt(vect.add(m.position));
      r.setRenderTarget(this.ref);
      r.render(scene, m);
      U.mirrorY.value = -500;
      world.seaMesh.visible = true;
      rgb(world.waterColor, U.water.value);
      U.reflection.value = this.ref.texture;
    }
    r.setRenderTarget(this.main);
    r.render(scene, c);
    // An in-world dissolve uses this same camera before any caption or bloom
    // pass. Give it a second lighting pass too, so the cast shadow fades.
    if (world.composite) world.composite(this, () => {
      scene.overrideMaterial = this.depth;
      r.setRenderTarget(this.sun);
      r.render(scene, light);
      scene.overrideMaterial = null;
    });
    if (letters) letters.draw(r);
    this.quad.material = this.blur;
    B.src.value = this.main.texture;
    B.delta.value.set(1.32 / this.b1.width, 0);
    B.extract.value = true;
    r.setRenderTarget(this.b1);
    r.render(this.quad, this.ortho);
    B.src.value = this.b1.texture;
    B.delta.value.set(0, 1.32 / this.b1.height);
    B.extract.value = false;
    r.setRenderTarget(this.b2);
    r.render(this.quad, this.ortho);
    this.quad.material = world.optics?.post ?? this.post;
    P.src.value = this.main.texture;
    P.foreground.value = !!letters?.active;
    P.glare.value = this.b2.texture;
    P.dep.value = this.main.depthTexture;
    P.near.value = c.near;
    P.far.value = c.far;
    const th = Math.tan((c.fov * PI) / 360);
    P.frustum.value.set(th * c.aspect, th);
    for (const key in fx) P[key].value = fx[key];
    if (this.quality === 0) {
      P.ao.value = 0;
      P.focus.value = 0;
    }
    r.setRenderTarget(output);
    r.render(this.quad, this.ortho);
  }
}
