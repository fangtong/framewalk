import { T, clip } from './world.js';

// Cross-fade two depth-tested views of the same stage. The entire character,
// including hair, shoes and the shadow, is present or absent in each view.
// A wipe or per-box opacity would expose the inside of the voxel rig.
export function memory(w, actor) {
  let layer, wash, amount;
  function blend({ r, main, width, height, ortho }, lights) {
    if (!layer) {
      layer = new T.WebGLRenderTarget(width, height, { samples: main.samples });
      wash = new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.MeshBasicMaterial({
          transparent: true,
          depthTest: false,
          depthWrite: false,
          toneMapped: false,
          map: layer.texture,
        })
      );
      wash.frustumCulled = false;
      w.trash.push(layer, wash.material, wash.geometry);
    }
    layer.setSize(width, height);
    const save = actor.visible,
      clear = r.autoClear;
    try {
      actor.visible = !save;
      lights();
      r.setRenderTarget(layer);
      r.render(w.scene, w.camera);
      r.setRenderTarget(main);
      wash.material.opacity = save ? amount : 1 - amount;
      r.autoClear = false;
      r.render(wash, ortho);
    } finally {
      actor.visible = save;
      r.autoClear = clear;
      r.setRenderTarget(main);
    }
  }
  return (fraction) => {
    amount = clip(fraction);
    // Retain the depth of the dominant pose for the lens, skip the extra
    // pass throughout the fully opaque and fully empty holds.
    actor.visible = amount < 0.5;
    w.composite = amount > 0 && amount < 1 ? blend : null;
  };
}
