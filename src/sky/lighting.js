import { T, rgb } from '../world.js';
import { lens } from './lens.js';

// Share the engine's render targets and uniform cells without modifying
// materials that are still in use by the other films or their cached sets.
const profiles = new WeakMap();
function variant(source, extra = {}) {
  return new T.ShaderMaterial({
    uniforms: { ...source.uniforms, ...extra },
    vertexShader: source.vertexShader,
    fragmentShader: source.fragmentShader,
    side: source.side,
    depthWrite: source.depthWrite,
  });
}
export function configureLighting(world) {
  const engine = world.engine;
  if (!profiles.has(engine)) {
    const blocks = variant(engine.material, {
      emberPos: { value: new T.Vector3() },
      emberCol: { value: new T.Vector3() },
      emberPower: { value: 0 },
    });
    const sky = variant(engine.baseSky);
    const post = variant(engine.post);
    lens(post);
    blocks.fragmentShader =
      'uniform vec3 emberPos,emberCol;\nuniform float emberPower;\n' +
      blocks.fragmentShader.replace(
        'gl_FragColor=vec4(fog(c,ws),1.);',
        'vec3 vlight=emberPos-ws;float ds=dot(vlight,vlight);float strength=emberPower*(.088+.77*max(0.,dot(n,normalize(vlight))))/(.66+ds*1.34);c+=emberCol*strength*(.42+.54*col)*(1.-.69*em);gl_FragColor=vec4(fog(c,ws),1.);'
      );
    blocks.needsUpdate = true;
    // Suppress the engine's distant sun. The sun in this story has a physical back.
    sky.fragmentShader = sky.fragmentShader.replace('c+=(1.-dream)*sunTint', 'c+=0.*sunTint');

    const U = blocks.uniforms,
      P = post.uniforms;
    profiles.set(engine, {
      blocks,
      sky,
      post,
      update(w) {
        U.emberPos.value.copy(w.glowAt);
        U.emberPower.value = w.glowPower ?? 0;
        rgb(w.glowTint || 0xff9b43, U.emberCol.value);
        P.iris.value = engine.quality === 0 || w.exploring || w.freeLook ? 0 : w.iris;
        P.muted.value = w.muted;
      },
    });
  }
  world.optics = profiles.get(engine);
}
