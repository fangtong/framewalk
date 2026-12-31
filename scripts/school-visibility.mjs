// Measure *visible* pixels through the film camera. Solid-body collision
// tests alone cannot tell whether a screen or the edge of the picture has
// hidden all of a person's shoulders. Preserve the scene depth and opaque
// props, substituting a flat identification colour only in this test.
import { openCapture } from './browser.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { sun } from '../src/school.js';
import { fps } from '../src/sky/score.js';
import assert from 'node:assert/strict';

const width = 320,
  height = 180;
const { browser, page, errors } = await openCapture('sun', width, 0);
const path = '.renders/sun/framing.json';
mkdirSync('.renders/sun', { recursive: true });
const stride = Number(process.env.STRIDE || 1);
assert(Number.isInteger(stride) && stride >= 1);
const results = [];
try {
  await page.evaluate(() => {
    const { film } = window,
      { engine } = film;
    film.showLyrics = false;
    engine.draw = () => {};
    const { width, height, r, main } = engine;
    const pixels = new Uint8Array(width * height * 4);
    const masks = [];
    for (let id = 0; id <= 9; id++) {
      const shader = engine.material.clone();
      shader.vertexShader = `
       void main(){
         vec4 v=vec4(position,1.);
         #ifdef USE_INSTANCING
           v=instanceMatrix*v;
         #endif
         gl_Position=projectionMatrix*modelViewMatrix*v;
       }`;
      shader.uniforms = {};
      shader.fragmentShader = 'void main(){ gl_FragColor=vec4(' + id + '.0/255.,1.,1.,1.); }';
      masks.push(shader);
    }
    function mask(n) {
      let part = 0;
      for (let p = n; p; p = p.parent) {
        if (/^braid/.test(p.name)) return 0;
        if (p.name === 'face') part = 1;
        if (/^(hand|elbow|sleeve)/.test(p.name)) part = 3;
        if (/^(rucksack|satchel|plane|pencil|phone)$/.test(p.name)) return 7;
        if (p.name === 'suit' || p.name === 'student') return (part || 2) + (p.name === 'suit' ? 0 : 3);
      }
      return 0;
    }
    window.inspectShot = (shot, stride) => {
      film.render(shot.start);
      const w = film.world,
        log = [];
      w.traverse((n) => {
        if (n.isSprite || n.isPoints) n.visible = false;
        if (!n.isMesh) return;
        n.material = masks[mask(n)];
      });
      const count = Math.ceil(shot.frames / stride);
      const frames = [
        ...new Set([
          0,
          ...Array.from({ length: count }, (_, i) => i * stride),
          Math.round((shot.hit - shot.start) * 60),
          shot.frames - 1,
        ]),
      ].sort((a, b) => a - b);
      r.setRenderTarget(main);
      for (const f of frames) {
        const t = (shot.frame + f) / 60;
        film.render(t);
        r.render(w.scene, w.camera);
        r.readRenderTargetPixels(main, 0, 0, width, height, pixels);
        const areas = new Uint32Array(8);
        for (let i = 0; i < pixels.length; i += 4)
          if (pixels[i + 1] === 255 && pixels[i + 2] === 255 && pixels[i] < 8) areas[pixels[i]]++;
        log.push([shot.frame + f, ...areas.slice(1)]);
      }
      return log;
    };
  });
  for (const shot of sun.shots) {
    const log = await page.evaluate(({ shot, stride }) => window.inspectShot(shot, stride), { shot, stride });
    results.push({ shot: shot.number, id: shot.id, log });
  }
  assert.deepEqual(errors, []);
  writeFileSync(path, JSON.stringify(results));
  const total = results.reduce((n, s) => n + s.log.length, 0);
  if (stride === 1) assert.equal(total, Math.round(sun.duration * fps));
  // Tiny slivers during a pan or insert are not portraits. Once the head
  // occupies 1% of the picture, require part of the torso or arms as well.
  // A seated child has a larger head and a shorter visible torso.
  const failures = [];
  for (const { shot, id, log } of results) {
    for (const [channel, role, min] of [
      [1, 'adult', 0.16],
      [4, 'child', 0.12],
    ]) {
      const lost = log.find(
        (row) => row[channel] >= width * height * 0.01 && row[channel + 1] + row[channel + 2] < row[channel] * min
      );
      if (lost) failures.push({ shot, id, role, t: lost[0] / fps, pixels: lost.slice(channel, channel + 3) });
    }
  }
  assert.deepEqual(
    failures,
    [],
    'Head visible without enough body or arms. See ' + path + '\n' + JSON.stringify(failures)
  );
  console.log(results.length + ' 镜，' + total + ' 帧，画面可见面积记录在 ' + path);
} finally {
  await browser.close();
}
