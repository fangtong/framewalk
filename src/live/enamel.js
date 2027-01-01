import { T, instance, xform, paint } from '../world.js';

// A radius for each axis keeps a thin lock of hair long and a mitten plump.
// Only this puppet uses these dies. The set and the other players retain
// the original sharp voxel silhouettes. One instance batch per moving part.
const shapes = {
  face: [0.245, 0.322, 0.157, 6],
  cap: [0.138, 0.181, 0.124, 3],
  fringe: [0.213, 0.124, 0.194, 2],
  trim: [0.13, 0.126, 0.147, 1],
  cheek: [0.46, 0.46, 0.3, 3],
  eye: [0.22, 0.209, 0.159, 3],
  mouth: [0.37, 0.403, 0.233, 4],
  sleeve: [0.273, 0.119, 0.273, 2],
  mitten: [0.374, 0.369, 0.401, 3],
  boot: [0.278, 0.135, 0.226, 2],
  grille: [0.322, 0.245, 0.322, 3],
};
const templates = new Map();
function die(name) {
  if (templates.has(name)) return templates.get(name);
  const [rx, ry, rz, samples] = shapes[name];
  const s = 2 * samples + 1;
  const g = new T.BoxGeometry(1, 1, 1, s, s, s);
  const p = g.attributes.position,
    n = g.attributes.normal;
  const t = new T.Vector3(),
    len = 0.5 / s;
  for (let i = 0; i < p.count; i++) {
    t.fromBufferAttribute(p, i);
    const x = Math.sign(t.x),
      y = Math.sign(t.y),
      z = Math.sign(t.z);
    t.set(t.x - x * len, t.y - y * len, t.z - z * len).normalize();
    // Nearly flat front, continuous arc under the chin. No extra stacked
    // plates behind the smile, so the light can turn around the jaw.
    const a = name === 'face' && y > 0 ? rx * 0.68 : rx;
    p.setXYZ(i, x * (0.5 - a) + t.x * a, y * (0.5 - ry) + t.y * ry, z * (0.5 - rz) + t.z * rz);
    n.setXYZ(i, t.x / a, t.y / ry, t.z / rz);
  }
  g.deleteAttribute('uv');
  templates.set(name, g);
  return g;
}
function lacquer(w, skin) {
  const name = skin ? 'portraitMaterial' : 'enamelMaterial';
  if (w[name]) return w[name];
  const source = w.optics?.blocks ?? w.engine.material;
  // The flat boxes only ever see axial normals. Use inverse transpose
  // for curved corners, including the changing length of the two forearms.
  const vertexShader = source.vertexShader.replace(
    'norm=normalize(mat3(m)*normal);',
    'norm=normalize(transpose(inverse(mat3(m)))*normal);'
  );
  const fragmentShader = source.fragmentShader
    .replace('float rim=1.-smoothstep(.0,bevel,d);', 'float rim=0.;')
    .replace('speck*.045', 'speck*.007')
    .replace(
      'if(dream>.01){',
      `
      float rimAngle=clamp(1.-abs(dot(n,normalize(cameraPosition-ws))),0.,1.);
      c+=vec3(.056,.034,.062)*pow(rimAngle,2.1);
      ${
        skin
          ? `
      vec2 cheek=(vec2(abs(edgePos.x),edgePos.y)-vec2(.308,-.218))*vec2(7.35,10.);
      float rouge=exp(-dot(cheek,cheek))*smoothstep(.39,.49,edgePos.z);
      c=mix(c,c*vec3(1.054,.669,.714)+vec3(.046,.01,.014),rouge);
      c+=vec3(.018,.005,.004)*smoothstep(.12,.5,-edgePos.y);
      `
          : ''
      }
      if(dream>.01){`
    );
  const material = new T.ShaderMaterial({ uniforms: source.uniforms, vertexShader, fragmentShader });
  w.trash.push(material);
  w[name] = material;
  return material;
}

const surfaces = new WeakMap();
export function style(node, name) {
  surfaces.set(node, name);
  return node;
}
export function finishIdol(root) {
  root.traverse((n) => {
    if (!n.items?.length) return;
    const shape = surfaces.get(n) || 'trim';
    if (shape === 'square') return;
    const a = n.items;
    const mesh = instance(n, a.length / 11);
    const g = die(shape);
    mesh.geometry.setAttribute('position', g.attributes.position.clone());
    mesh.geometry.setAttribute('normal', g.attributes.normal.clone());
    mesh.geometry.setIndex(g.index.clone());
    mesh.geometry.deleteAttribute('uv');
    mesh.material = lacquer(n.world, shape === 'face');
    for (let i = 0, j = 0; j < a.length; i++, j += 11) {
      xform(mesh, i, a[j], a[j + 1], a[j + 2], a[j + 3], a[j + 4], a[j + 5], a[j + 7], a[j + 8], a[j + 9]);
      paint(mesh, i, a[j + 6], a[j + 10]);
    }
    a.length = 0;
  });
}
