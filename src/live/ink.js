import { T, TAU, sin, cos, clip, smooth, rgb, rng, mod, instance, paint, xform } from '../world.js';
import { colors, dyes } from './splashes.js';
import { intro } from './story.js';
import { hits, nearest, unit } from './pulse.js';

// Screen depth maps each fragment back to its surface. A stain therefore
// wraps around steps and across the floor when the viewer moves. The rays
// at its edge are longer in the direction away from the point of impact.
const pigment = `
uniform mat4 toWorld;
uniform vec3 sourcePoint, singer, sideman, vermilion, indigo, glint;
uniform vec4 stain;
uniform vec3 hotspot;
uniform vec2 medium;
uniform float nextPaper;
float grain(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float fibre(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.)),f.x),f.y);
}
vec3 develop(vec3 c,vec2 uv,vec3 v) {
  vec3 w=(toWorld*vec4(v,1.)).xyz;
  vec3 hero=w-singer;
  // The last colour left on the drawing is the singer. Avoid the mouth,
  // the eye glints, the earpieces, and the front layer reserved for text.
  float face=length(hero*vec3(.98,1.17,1.15));
  float dress=length((hero+vec3(0.,1.28,-.08))*vec3(1.22,.692,1.26));
  float band=length((w-sideman)*vec3(.89,1.17,1.08));
  float mask=smoothstep(.952,1.245,min(face,dress)) * (.043+.957*smoothstep(1.01,1.293,band));
  if(mask<.001) return c;
  vec2 q=(uv-hotspot.xy)*vec2(medium.x,1.);
  float radius=length(q);
  vec2 dir=q/max(.0001,radius);
  vec3 offset=(w-sourcePoint)/stain.w;
  float length3=length(offset*vec3(1.,medium.y,1.));
  // Far sky and haze are painted as a cyclorama. Include scenery on
  // either side of the camera but keep the point of contact stationary.
  float dist=mix(min(length3,1.12+radius*.35),radius*1.31,.48);
  float wash=fibre(offset.xz*11.+offset.yy*6.3 + q*2.64);
  float pool=fibre(vec2(offset.x*5.+offset.y*2.1,offset.z*4.9-offset.y*1.8)+wash*.35);
  float uneven=dot(dir,vec2(.028,.031))+.167*fibre(dir*5.81+.17*wash)+.095*fibre(dir*17.4+radius*3.);
  dist+=.113*(wash-.5)+.174*(pool-.55);
  float fleck=fibre(dir*49.7+radius*13.5+wash*.54);
  float brush=fibre(dir*112.2+radius*22.6+wash*.99);
  float drag=uneven+.086*fleck+.042*brush;
  float front=stain.x*(.749+drag);
  float edge=dist-front;
  float inside=1.-smoothstep(-.039,.012,edge);
  float wet=(1.-smoothstep(.006,.103,abs(edge+.031)))*smoothstep(0.,.12,stain.x);
  float speckle=grain(floor(uv/pixel*.66));
  float value=dot(c,vec3(.272,.621,.107));
  float ddx=abs(texture2D(dep,uv+vec2(1.47*pixel.x,0.)).r-texture2D(dep,uv-vec2(1.47*pixel.x,0.)).r);
  float ddy=abs(texture2D(dep,uv+vec2(0.,1.47*pixel.y)).r-texture2D(dep,uv-vec2(0.,1.47*pixel.y)).r);
  float contour=smoothstep(.0008,.0063,ddx+ddy);
  float hatching=.023*sin(dot(uv/pixel,vec2(1.47,1.859))+.961*speckle);
  vec3 paper=vec3(.976,.952,.921)*(.174+value*.815)-vec3(.171,.152,.123)*contour;
  paper+=.046*(speckle-.5)+hatching*(1.-value);
  vec3 base=mix(c,paper,stain.z*(1.-inside));
  float paintMix=smoothstep(.03,.903, .48+.233*sin(dir.x*7.+dir.y*3.+dist*10.5)+.28*(fleck-.55)+.175*(brush-.5));
  vec3 dye=mix(indigo,vermilion,paintMix);
  float oil=smoothstep(.493,.921,brush+.144*fleck-.06);
  dye=mix(dye,glint,clamp(.73*oil+.43*wet,0.,1.));
  float radial=pow(max(0.,1.-abs(edge+.141)*2.91),1.34);
  float trail=smoothstep(.578,.834,.66*fleck+.34*brush)*smoothstep(0.,.24,stain.x)
      *(1.-smoothstep(.002,.367,max(edge,0.)))*(1.-smoothstep(0.,.533,max(-edge,0.)));
  float load=clamp(inside*(.126+.249*radial+.314*oil+.174*pool)+.49*wet+.55*trail,0.,1.);
  // Retain the stage lighting and the seams of the scenery beneath the dye.
  vec3 enamel=dye*(.41+.94*value)+(.112*wet+.102*oil)*glint;
  vec3 finish=mix(base,enamel,stain.y*load);
  finish+=stain.y*(.086*wet+.09*trail)*glint;
  return mix(c,mix(finish,paper,nextPaper),mask);
}`;
function grade(w) {
  const base = w.optics,
    post = base.post;
  const uniforms = { ...post.uniforms };
  const cells = {
    toWorld: new T.Matrix4(),
    stain: new T.Vector4(),
    hotspot: new T.Vector3(),
    sourcePoint: new T.Vector3(),
    singer: new T.Vector3(),
    sideman: new T.Vector3(),
    vermilion: new T.Vector3(),
    indigo: new T.Vector3(),
    glint: new T.Vector3(),
    medium: new T.Vector2(),
  };
  for (const [key, value] of Object.entries(cells)) uniforms[key] = { value };
  const paper = (uniforms.nextPaper = { value: 0 });
  cells.paper = paper;
  const fragmentShader = post.fragmentShader
    .replace('void main(){', pigment + '\nvoid main(){')
    .replace(
      'gl_FragColor=vec4(c,1.);',
      'if(!lettering && (stain.z+stain.y+nextPaper)>.0001) c=develop(c,tc,pos(tc));gl_FragColor=vec4(c,1.);'
    );
  const custom = new T.ShaderMaterial({ uniforms, vertexShader: post.vertexShader, fragmentShader });
  w.trash.push(custom);
  w.optics = {
    ...base,
    post: custom,
    update(world) {
      base.update(world);
      const cam = world.camera;
      cam.updateMatrixWorld();
      cells.toWorld.copy(cam.matrixWorld);
      cells.medium.x = cam.aspect;
      const p = cells.hotspot.copy(cells.sourcePoint).project(cam);
      if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 2.35 || Math.abs(p.y) > 2.35) cells.stain.set(0, 0, 0, 1);
      p.x = 0.5 + 0.5 * p.x;
      p.y = 0.5 + 0.5 * p.y;
    },
  };
  return cells;
}
const point = (n, x = 0, y = 0, z = 0) => n.localToWorld(new T.Vector3(x, y, z));
function anchor(o, e) {
  const { w, deck } = o;
  switch (e.anchor) {
    case 'drum': {
      const { toms, cymbals } = w.kit;
      const j = e.hand;
      const { kind } = hits[j].find((q) => Math.abs(q.at - e.at) < 1e-5);
      return kind === 'cymbal'
        ? point(cymbals[j], (j ? -1 : 1) * 0.203, -0.256, 0.032)
        : point(toms[j][kind], (j ? 1 : -1) * 0.024, 0.015, 0.269);
    }
    case 'pin':
      return point(w.lead.hand, 0.032, -0.041, 0.138);
    case 'pick':
      return point(w.guitar.g, -0.109, 0, 0.213);
    case 'keys':
      return point(w.keyboard.root, 0, 1.148, 0.844);
    case 'pedal':
      return point(w.guitar.root, -0.559, 0.211, 0.556);
    case 'flower':
      return point(deck, 0, 3.297, -4.201);
    case 'heart':
      return point(deck, 0, 2.466, -3.582);
    case 'runway':
      return point(deck, 0, 0.21, 5.61);
    case 'pit':
      return point(deck, 0, 1.53, 10.19);
    case 'back':
      return point(deck, 0, 2.393, -2.17);
    default:
      return point(deck, o.star?.x || 0, 0.166, o.star?.z ?? 0.64);
  }
}

// Broad streaks break into chips as they lose velocity. Each chip has a
// repeatable 3-D path and goes through the same depth test as the band.
function flow(f) {
  // Accelerate over the first few frames instead of throwing particles
  // straight to full velocity at the onset. The end time stays fixed.
  const knee = 0.124;
  return (f < knee ? (0.5 * f * f) / knee : f - knee * 0.5) / (1 - knee * 0.5);
}
function daubs(o) {
  const rand = rng(5359 + o.scene.num);
  const small = ['under', 'flag', 'keys', 'sugar', 'gold', 'run'].includes(o.id);
  const total = small ? 194 : 299;
  const mesh = instance(o.w, total, true);
  mesh.layers.disable(1);
  const list = Array.from({ length: total }, (_, j) => {
    const a = rand(0, TAU);
    return {
      a,
      sp: rand(0.38, 1.174),
      start: rand(0, 0.067),
      size: rand(0.0024, 0.0131),
      up: rand(0.107, 0.592),
      bend: rand(-0.338, 0.338),
      col: j % 4,
      mark: j % 3 === 0,
      tilt: rand(0.02, 0.27),
    };
  });
  let previous;
  return (e, origin, age) => {
    mesh.visible = !!e && age >= 0 && age < Math.min(0.72, e.life);
    if (!mesh.visible) return;
    const surface = ['floor', 'runway', 'drum', 'keys', 'pit', 'pedal'].includes(e.anchor);
    const distance = e.radius * (small ? 0.77 : 0.795);
    const scale = e.strength;
    if (previous !== e.ink) {
      list.forEach((q, i) => paint(mesh, i, dyes[e.ink][q.col], q.col === 3 ? 0.868 : 0.624));
      mesh.instanceColor.needsUpdate = true;
      mesh.geometry.attributes.glow.needsUpdate = true;
      previous = e.ink;
    }
    for (const [i, m] of list.entries()) {
      const f = clip((age - m.start) / Math.min(0.673, e.life));
      const push = 1 - (1 - flow(f)) ** 2.53;
      const rad = distance * push * m.sp;
      const a = m.a + m.bend * f;
      const u = cos(a),
        v = sin(a);
      const x = origin.x + u * rad;
      const y = origin.y + (surface ? m.up : v) * rad - distance * (surface ? 0.33 : 0.24) * f * f;
      const lower = e.anchor === 'pick' || e.anchor === 'pin';
      const z = origin.z + (surface ? v : -m.up) * rad - (lower ? Math.max(0, v) * Math.min(1.72, rad * 1.572) : 0);
      const d = m.size * distance * scale * (lower ? 0.69 : 0.967) * (1 - f * f) * smooth(0, 0.055, f);
      if (f === 0 || f === 1 || y < origin.y - distance * 0.547) {
        xform(mesh, i, 0, -90, 0, 0.0001);
        continue;
      }
      const size = d * (m.mark ? 10 : 3.1) * (1.25 - f);
      xform(mesh, i, x, y, z, size, d, d * 0.688, m.tilt, surface ? -a : 0, surface ? m.up - 0.716 * f : a);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}
export function pigmentWaves(o) {
  const localCues = colors[o.id];
  if (!localCues) return;
  const { w } = o,
    c = grade(w),
    splash = daubs(o);
  const report = (w.paintCue = {});
  const translated = new Map([[0, localCues]]);
  w.rigs.push(() => {
    const visiting = w.exploring && !w.performing && !w.followingSong;
    const offset = w.beatOffset || 0;
    // In the one-minute edit a few verses share choreography. Resample
    // pigment on the attacks in this take rather than the previous refrain.
    if (!translated.has(offset))
      translated.set(
        offset,
        localCues.map((e) => ({ ...e, at: nearest(e.at + offset * unit).at }))
      );
    const events = translated.get(offset);
    const r = visiting
      ? o.scene.start - intro + mod((w.venueTime ?? o.live) - o.scene.start, o.scene.end - o.scene.start)
      : o.music;
    const i = events.findLastIndex((e) => e.at <= r);
    const current = events[i],
      next = events[i + 1];
    const e = current && (r - current.at < current.life || !next) ? current : next;
    const age = r - e.at;
    const origin = anchor(o, e);
    const u = clip(age / e.life);
    const hold = ['drum', 'pin', 'pedal'].includes(e.anchor) || o.id === 'under';
    const power = hold ? 1 - smooth(0.576, 0.997, u) : 1 - smooth(0.338, 0.986, u);
    const spread =
      (1 - (1 - flow(clip(age / Math.min(0.398, e.life * 0.486)))) ** 2.42) *
      (hold ? 1.081 * (1 - 0.827 * smooth(0.631, 0.986, u)) : 1.276 + 0.238 * u);
    // Restore the paper across the whole set before a second hit. If
    // mixed underneath the old stain it stays hidden until the old
    // radius resets, producing a one-frame flash on short drum fills.
    const incoming = next && next !== e;
    const prepare = (dt) => smooth(-0.305, -0.006, dt);
    c.paper.value = incoming ? next.gray * prepare(r - next.at) : 0;
    const release = incoming ? 1 - smooth(-0.089, -0.006, r - next.at) : 1;
    const color = e.strength * power * smooth(-0.005, 0.048, age) * release;
    const pencil = e.gray * prepare(age) * (hold ? 1 - smooth(0.812, 1, u) : 1 - smooth(0.265, 0.753, u));
    c.stain.set(spread, color, pencil, e.radius);
    c.sourcePoint.copy(origin);
    c.medium.y = ['floor', 'pit', 'runway'].includes(e.anchor) ? 2.21 : 0.74;
    if (w.lead) c.singer.copy(point(w.lead.head, 0, 0.486, 0.051));
    else c.singer.set(0, -93, 0);
    const other = e.anchor === 'drum' ? w.kit : e.anchor === 'keys' ? w.keyboard : w.guitar;
    if (other) c.sideman.copy(point(other.head, 0, 0, 0.124));
    else c.sideman.set(0, -88, 0);
    const palette = dyes[e.ink];
    rgb(palette[0], c.vermilion);
    rgb(palette[1], c.indigo);
    rgb(palette[2], c.glint);
    splash(e, origin, age);
    Object.assign(report, {
      at: e.at,
      origin,
      age,
      spread,
      color,
      pencil,
      hand: e.hand,
      anchor: e.anchor,
      ink: e.ink,
    });
  });
}
