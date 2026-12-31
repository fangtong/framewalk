import { T, max, min, sin, cos } from './world.js';

// Build a broad-phase grid directly from the box instances making up the set.
// Fine scenery (petals, glyph pixels, props) never becomes an invisible barrier.
const cell = 2.5;
const key = (x, z) => x * 65536 + z;
const grid = (n) => Math.floor(n / cell);
export const EYE = 1.66;
const radius = 0.228,
  step = 0.364,
  eps = 0.018;
export class City {
  constructor(w, place) {
    this.cells = new Map();
    this.place = place;
    this.floorLimit = w.seaMesh?.position.y ?? place.minY ?? -8;
    this.slope = place.id === 6 ? -Math.tan(0.115) : 0;
    this.people = [];
    this.origin = new T.Vector3();
    this.temp = new T.Matrix4();
    this.world = w;
    w.scene.updateMatrixWorld(true);
    this.scan(w);
    this.cast(w);
  }
  scan(node) {
    if (!node.visible || node.userData.moving || node.userData.character) return;
    if (node.isInstancedMesh && node.instanceMatrix.usage !== T.DynamicDrawUsage) {
      for (let i = 0; i < node.count; i++) {
        node.getMatrixAt(i, this.temp);
        this.temp.premultiply(node.matrixWorld);
        this.block(this.temp.elements);
      }
    }
    for (const child of node.children) this.scan(child);
  }
  block(a) {
    const x = a[12],
      y = a[13],
      z = a[14];
    if (Math.abs(x) > 90 || Math.abs(z) > 92 || y > 66 || y < this.floorLimit - 5) return;
    const sx = Math.hypot(a[0], a[1], a[2]),
      sy = Math.hypot(a[4], a[5], a[6]),
      sz = Math.hypot(a[8], a[9], a[10]);
    if (!sx || !sy || !sz) return;
    // The main ski slope is handled analytically instead of its much larger bounding box.
    if (this.slope && sx > 110 && sz > 68) return;
    const horizontal = Math.abs(a[5]) / sy > 0.97;
    const extentX = (Math.abs(a[0]) + Math.abs(a[4]) + Math.abs(a[8])) * 0.5;
    const extentZ = (Math.abs(a[2]) + Math.abs(a[6]) + Math.abs(a[10])) * 0.5;
    const extentY = (Math.abs(a[1]) + Math.abs(a[5]) + Math.abs(a[9])) * 0.5;
    const top = y + extentY,
      bottom = y - extentY;
    if (top < this.floorLimit - 0.07) return;
    const flatFace = horizontal || Math.abs(a[9]) / sz > 0.9999 || Math.abs(a[1]) / sx > 0.9999;
    const surface =
      flatFace &&
      (horizontal
        ? sx * sz > 0.31 && min(sx, sz) > 0.125
        : extentX * extentZ > 0.078 && min(extentX, extentZ) > 0.061);
    const barrier =
      (extentY > 0.245 && max(extentX, extentZ) > 0.103 && extentX * extentZ > 0.009) ||
      (extentY > 0.1 && max(extentX, extentZ) > 0.61) ||
      (min(extentX, extentZ) > 0.032 && extentY > 0.052 && max(extentX, extentZ) > 1.06);
    if (!surface && !barrier) return;
    const useAngle = Math.abs(a[5]) / sy > 0.999;
    const box = {
      x,
      z,
      top,
      bottom,
      surface,
      barrier,
      hx: useAngle ? sx * 0.5 : extentX,
      hz: useAngle ? sz * 0.5 : extentZ,
      c: useAngle ? a[0] / sx : 1,
      s: useAngle ? a[2] / sx : 0,
    };
    const lx = grid(x - extentX - 0.36),
      hx = grid(x + extentX + 0.36),
      lz = grid(z - extentZ - 0.36),
      hz = grid(z + extentZ + 0.36);
    for (let i = lx; i <= hx; i++)
      for (let j = lz; j <= hz; j++) {
        const k = key(i, j);
        if (!this.cells.has(k)) this.cells.set(k, []);
        this.cells.get(k).push(box);
      }
  }
  cast(w) {
    this.people.length = 0;
    for (const a of w.cast) {
      const p = a.root.getWorldPosition(new T.Vector3());
      const s = a.root.getWorldScale(this.origin).x;
      if (s < 0.2 || !a.root.visible) continue;
      // The mascot's body overhangs its boots. Leave an open passage between them.
      if (a.isCub && s > 3) {
        for (const side of [-1, 1])
          this.people.push({
            x: p.x + side * s * 0.55,
            z: p.z,
            top: p.y + s * 0.55,
            bottom: p.y,
            hx: s * 0.214,
            hz: s * 0.328,
            c: 1,
            s: 0,
          });
        this.people.push({
          x: p.x,
          z: p.z,
          top: p.y + s * 2,
          bottom: p.y + s * 0.393,
          hx: s * 1.06,
          hz: s * 0.743,
          c: 1,
          s: 0,
        });
      } else
        this.people.push({
          x: p.x,
          z: p.z,
          top: p.y + s * (a.height ?? (a.isCub ? 2.09 : 3.23)),
          bottom: p.y,
          hx: s * (a.isCub ? 0.929 : 0.724),
          hz: s * (a.isCub ? 0.627 : 0.695),
          c: 1,
          s: 0,
        });
    }
  }
  touches(b, x, z, r) {
    const dx = x - b.x,
      dz = z - b.z;
    const u = max(0, Math.abs(dx * b.c + dz * b.s) - b.hx);
    const v = max(0, Math.abs(-dx * b.s + dz * b.c) - b.hz);
    return u * u + v * v <= r * r;
  }
  floor(x, z, ceil = Infinity, margin = 0.075) {
    let result = -Infinity;
    if (this.slope && Math.abs(x) < 65 && Math.abs(z) < 44 && this.slope * x - 0.024 <= ceil)
      result = this.slope * x - 0.024;
    const local = this.cells.get(key(grid(x), grid(z)));
    if (local)
      for (const b of local) {
        if (b.top <= result || b.top > ceil || !b.surface || !this.touches(b, x, z, margin)) continue;
        result = b.top;
      }
    return result;
  }
  intersects(x, z, lo, hi, r = radius) {
    const local = this.cells.get(key(grid(x), grid(z)));
    if (local)
      for (const b of local) {
        if ((b.barrier || b.surface) && b.top > lo + eps && b.bottom < hi - eps && this.touches(b, x, z, r))
          return true;
      }
    for (const b of this.people)
      if (b.top > lo + eps && b.bottom < hi - eps && this.touches(b, x, z, r)) return true;
    return false;
  }
  support(x,z,limit) {
    // Check a step under the same footprint as the body. A narrower floor
    // probe makes slow walkers hit the vertical riser before lifting a foot.
    return this.floor(x,z,limit,radius);
  }
  landing(x, z, limit) {
    // A safe floor must fit the player's whole body, not just the eye.
    const ground = this.support(x, z, limit);
    if (!Number.isFinite(ground) || this.intersects(x, z, ground + 0.068, ground + EYE + 0.085)) return;
    return ground;
  }
  safeSpot(x, y, z, range = 2.8) {
    for (let ring = 0; ring <= range; ring += 0.2) {
      const count = 1 + Math.floor(ring * 19);
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count;
        const X = x + sin(a) * ring,
          Z = z + cos(a) * ring;
        const h = this.landing(X, Z, y + 0.27);
        if (h != null && h > this.floorLimit - 0.02) return [X, h + EYE, Z];
      }
    }
  }
  canFly(x, y, z) {
    if (Math.abs(x) > 86 || Math.abs(z) > 89 || y > 66 || y < this.floorLimit + 0.27) return false;
    if (this.slope && y < this.slope * x + 0.19) return false;
    return !this.intersects(x, z, y - 0.138, y + 0.142, 0.132);
  }
  // Split large displacements to prevent tunneling through thin fences.
  move(p, dx, dz, fly = false) {
    const n = max(1, Math.ceil(Math.hypot(dx, dz) / 0.097));
    let moved = false;
    for (let k = 0; k < n; k++)
      for (const axis of ['x', 'z']) {
        const delta = (axis === 'x' ? dx : dz) / n;
        if (!delta) continue;
        const x = axis === 'x' ? p.x + delta : p.x,
          z = axis === 'z' ? p.z + delta : p.z;
        if (fly) {
          if (this.canFly(x, p.y, z)) {
            p[axis] += delta;
            moved = true;
          }
          continue;
        }
        const feet = p.y - EYE,
          ground = this.support(x, z, feet + step);
        if (!isFinite(ground) || ground < feet - 3.7) continue;
        const next = Math.max(feet, ground);
        if (this.intersects(x, z, next + 0.063, next + EYE + 0.043)) continue;
        p[axis] += delta;
        p.y = next + EYE;
        moved = true;
      }
    return moved;
  }
  project(camera, ndc, maximum = 32) {
    const p = camera.position,
      ray = new T.Vector3(ndc.x, ndc.y, 0.25).unproject(camera).sub(p).normalize();
    // Project a click onto a reachable walking surface. A wall in front blocks the ray.
    let last = null;
    for (let d = 0.115; d < maximum; d += 0.087) {
      const x = p.x + ray.x * d,
        z = p.z + ray.z * d,
        y = p.y + ray.y * d;
      const ground = this.floor(x, z, y + 0.105, 0.038);
      if (Number.isFinite(ground) && ground >= y - 0.052) {
        const h = this.landing(x, z, y + 0.1);
        if (h != null) return { x, z, y: h };
      }
      if (this.intersects(x, z, y - 0.035, y + 0.035, 0.024)) return last;
      if (ground > y - 0.35) last = { x, z, y: ground };
      if (y < this.floorLimit) break;
    }
    return last;
  }
}
