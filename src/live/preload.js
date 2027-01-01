import { T } from '../world.js';

// Building the next scene does not upload its instance buffers. Issue
// tiny offscreen draws in idle slices, before the first frame on stage.
// Keep scene ownership, visibility, camera poses and playback untouched.
export function prepareStage(film, index, next) {
  const key = film.cacheKey(index);
  const { r, quad, ortho, depth } = film.engine;
  const meshes = [];
  next.scene.traverse((node) => {
    if (!node.isMesh) return;
    // Three caches the first instance bounds for depth sorting, even when
    // culling is off. Wait for the first real pose of animated instances.
    if (node.isInstancedMesh && node.instanceMatrix.usage !== T.StaticDrawUsage) return;
    meshes.push(node);
  });
  const staging = new T.Scene();
  staging.matrixWorldAutoUpdate = false;
  const camera = new T.OrthographicCamera(-200, 200, 200, -200, 0.1, 480);
  camera.position.z = 240;
  const target = new T.WebGLRenderTarget(2, 2);
  let post = next.optics?.post;
  let offset = 0;
  const idle = () => {
    if (window.requestIdleCallback) window.requestIdleCallback(upload, { timeout: 55 });
    else requestAnimationFrame(upload);
  };
  function upload(deadline) {
    if (film.world === next || film.cache.get(key) !== next || r.getContext().isContextLost()) {
      target.dispose();
      return;
    }
    if (deadline?.timeRemaining && !deadline.didTimeout && deadline.timeRemaining() < 2.5) {
      idle();
      return;
    }
    if (post) {
      // Retain the same compiled shader across two consecutive sets.
      const prev = quad.material;
      try {
        quad.material = post;
        r.compile(quad, ortho);
      } finally {
        quad.material = prev;
      }
      post = null;
      idle();
      return;
    }
    const prior = r.getRenderTarget();
    const stop = Math.min(offset + 24, meshes.length);
    // A non-owning list deliberately avoids add(), which would reparent
    // the performers. Every mesh keeps its place in the original rig.
    while (offset < stop) staging.children.push(meshes[offset++]);
    try {
      r.setRenderTarget(target);
      staging.overrideMaterial = depth;
      r.render(staging, camera);
      staging.overrideMaterial = null;
      r.render(staging, camera);
    } finally {
      staging.children.length = 0;
      r.setRenderTarget(prior);
    }
    if (offset < meshes.length) idle();
    else target.dispose();
  }
  idle();
}
