import { T } from '../world.js';
// Small view-space depth buffer for the coverage pass. Sample the image, not just
// the camera centre. Moving across a post can obscure an entire quadrant.
export function makeProbe(engine) {
  const width = 40,
    height = 24,
    count = width * height;
  const rt = new T.WebGLRenderTarget(width, height, { depthBuffer: false });
  const pixels = new Uint8Array(count * 4);
  const shader = new T.ShaderMaterial({
    vertexShader: 'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 p;uniform sampler2D mapZ;uniform float near,far,focus;
      void main(){
        float d=texture2D(mapZ,p).x;
        float z=near*far/(far-(far-near)*d);
        gl_FragColor=vec4(z/5.,z/max(.02,focus),z/45.,1.);
      }`,
    uniforms: {
      mapZ: { value: engine.main.depthTexture },
      near: engine.P.near,
      far: engine.P.far,
      focus: { value: 1 },
    },
  });
  const rect = new T.Mesh(new T.PlaneGeometry(2, 2), shader);
  rect.frustumCulled = false;
  return (focus) => {
    const r = engine.r;
    shader.uniforms.focus.value = focus;
    r.setRenderTarget(rt);
    r.render(rect, engine.ortho);
    r.readRenderTargetPixels(rt, 0, 0, width, height, pixels);
    r.setRenderTarget(null);
    let near = 0,
      ratio = 0,
      mid = 0,
      whole = 0,
      important = 0;
    for (let i = 0; i < count; i++) {
      const x = i % width,
        y = Math.floor(i / width);
      const a = pixels[i * 4],
        b = pixels[i * 4 + 1];
      if (a < 38) near++;
      if (b < 99) ratio++;
      if (x >= width * 0.25 && x < width * 0.75 && y >= height * 0.25 && y < height * 0.75) {
        if (a < 50 || b < 130) mid++;
        important++;
      }
      whole += pixels[i * 4 + 2];
    }
    return [near / count, ratio / count, mid / important, whole / count];
  };
}
