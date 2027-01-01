import { T } from '../world.js';
import { screenVertex } from '../shaders.js';

// Sample the animated scene, including the camera, at five points inside
// a short exposure. Work only on the offline capture path. No optical flow,
// temporal history or mixing across cuts, including the musical splice.
export function shutter(film) {
  const { engine: e, movie } = film;
  const { quad, ortho, r } = e;
  const offsets = [-1, -0.5, 0.5, 1, 0];
  const images = offsets.map(() => new T.WebGLRenderTarget(e.width, e.height, { depthBuffer: false }));
  const blend = new T.ShaderMaterial({
    uniforms: Object.fromEntries(images.map(({ texture }, i) => ['s' + i, { value: texture }])),
    depthTest: false,
    depthWrite: false,
    vertexShader: screenVertex,
    fragmentShader: `
      varying vec2 tc;
      uniform sampler2D s0,s1,s2,s3,s4;
      void main() {
        vec3 a=texture2D(s0,tc).rgb, b=texture2D(s1,tc).rgb;
        vec3 c=texture2D(s2,tc).rgb, d=texture2D(s3,tc).rgb;
        vec3 mid=texture2D(s4,tc).rgb;
        vec3 value=.12*(a+d)+.22*(b+c)+.32*mid;
        vec3 exposure=.12*(a*a+d*d)+.22*(b*b+c*c)+.32*mid*mid;
        gl_FragColor=vec4(mix(value,sqrt(exposure),.63),1.);
      }`,
  });
  return (time, fps) => {
    const i = movie.chapters.findLastIndex(([start]) => start <= time);
    const end = movie.chapters[i + 1]?.[0] ?? movie.duration;
    const radius = Math.min(0.238 / fps, time - movie.chapters[i][0], end - time - 1e-7);
    if (radius < 1e-6) return film.render(time);
    // Draw the centre last, so the rig remains on the exact sample time.
    for (let j = 0; j < images.length; j++) {
      images[j].setSize(e.width, e.height);
      film.render(time + offsets[j] * radius, images[j]);
    }
    quad.material = blend;
    r.setRenderTarget(null);
    r.render(quad, ortho);
  };
}
