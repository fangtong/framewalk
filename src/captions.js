import { T, canvas, PI, smooth, clip, mix } from './world.js';
import { font } from './type.js';

// This is a small strip composited after the scene's bloom / motion blur.
// Glyphs are uploaded once per line. A uniform advances the gold highlight
// within each sung phrase, including when the viewer seeks backwards.
const width = 1920,
  height = 230,
  baseline = 132;
export class Captions {
  constructor() {
    const ctx = (this.ctx = canvas(width, height));
    const text = new T.CanvasTexture(ctx.canvas);
    text.generateMipmaps = false;
    text.minFilter = T.LinearFilter;
    this.uniforms = { text: { value: text }, front: { value: 0 }, alpha: { value: 1 }, shift: { value: 0 } };
    this.mesh = new T.Mesh(
      new T.PlaneGeometry(2, height / 540),
      new T.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: this.uniforms,
        vertexShader: `varying vec2 st;uniform float shift;
        void main(){st=uv;gl_Position=vec4(position.xy+vec2(0.,-1.+230./1080.+shift),0.,1.);}`,
        fragmentShader: `varying vec2 st;
        uniform sampler2D text;uniform float front,alpha;
        void main(){
          vec4 src=texture2D(text,st);
          float lit=(1.-smoothstep(front-.004,front+.004,st.x))*smoothstep(.74,.96,src.b);
          src.rgb*=mix(vec3(1.),vec3(1.,.805,.331),lit);
          gl_FragColor=vec4(src.rgb,src.a*alpha);
        }`,
      })
    );
    this.mesh.frustumCulled = false;
  }
  free() {
    this.uniforms.text.value.dispose();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
  write(line) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, width, height);
    const backdrop = ctx.createLinearGradient(0, 0, 0, height);
    backdrop.addColorStop(0, 'rgba(10,4,32,0)');
    backdrop.addColorStop(0.65, 'rgba(12,4,34,.43)');
    backdrop.addColorStop(1, 'rgba(9,1,23,.52)');
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, width, height);
    ctx.font = '800 54px ' + font;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const span = ctx.measureText(line.text).width;
    const origin = (width - span) / 2;
    this.positions = [origin / width];
    let prefix = '';
    for (const str of line.parts) {
      prefix += str;
      this.positions.push((origin + ctx.measureText(prefix).width) / width);
    }
    ctx.save();
    ctx.shadowBlur = 13;
    ctx.shadowOffsetY = 4;
    ctx.shadowColor = 'rgba(8,0,20,.96)';
    ctx.strokeStyle = 'rgba(28,5,43,.91)';
    ctx.lineWidth = 8;
    ctx.strokeText(line.text, width / 2, baseline);
    ctx.restore();
    ctx.fillStyle = '#fffaf7';
    ctx.fillText(line.text, width / 2, baseline);
    for (const dir of [-1, 1]) {
      const x = width / 2 + dir * (span / 2 + 37);
      ctx.save();
      ctx.translate(x, baseline + 2);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4,
          r = i % 2 ? 5 : 15;
        ctx.lineTo(Math.sin(a) * r, Math.cos(a) * r);
      }
      ctx.closePath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#391536';
      ctx.stroke();
      ctx.fillStyle = '#ffd780';
      ctx.fill();
      ctx.restore();
    }
    this.line = line;
    this.uniforms.text.value.needsUpdate = true;
  }
  draw(engine, line, time, shift = 0) {
    this.uniforms.shift.value = shift;
    if (line !== this.line) this.write(line);
    const k = Math.max(
      0,
      Math.min(
        line.parts.length - 1,
        line.times.findLastIndex((t) => time >= t)
      )
    );
    const t = clip((time - line.times[k]) / (line.times[k + 1] - line.times[k]));
    this.uniforms.front.value = mix(this.positions[k], this.positions[k + 1], t);
    const { r, ortho } = engine;
    this.uniforms.alpha.value = 0.961 + 0.039 * smooth(0, 0.11, time - line.at);
    const was = r.autoClear;
    r.autoClear = false;
    r.render(this.mesh, ortho);
    r.autoClear = was;
  }
}
