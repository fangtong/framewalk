import { T, sin, cos, smooth } from './world.js';

// A shadow puppet, visible only to the orthographic light. There is no
// second character against the wall and no painted strip across the floor.
// A few joined pieces make the plaits, skirt and stride legible at a glance.
export function childShadow(w, wall, floor, weight) {
  const root = w.node(),
    black = 0x0;
  root.userData.moving = true;
  root.name = 'childShadow';
  const body = root.node(),
    head = body.node(0.039, 1.966, 0);
  body
    .box(0, 1.586, 0, 0.593, 0.876, 0.128, black)
    .box(0, 1.133, 0, 0.731, 0.307, 0.132, black)
    .box(0, 0.972, 0, 0.932, 0.213, 0.132, black)
    .box(0, 1.978, 0, 0.283, 0.36, 0.137, black);
  if (!weight) body.box(-0.368, 1.433, 0, 0.32, 0.653, 0.14, black, 0, 0, -0.086);
  head
    .box(0, 0.582, 0, 1.081, 0.879, 0.171, black)
    .box(0, 0.577, 0, 0.868, 1.064, 0.166, black)
    .box(0, 1.019, 0, 0.682, 0.146, 0.134, black);
  const joints = [-1, 1].map((d) => {
    head
      .box(0.433 * d, 1.091, 0, 0.158, 0.231, 0.136, black, 0, 0, -d * 0.283)
      .box(0.462 * d, 1.208, 0, 0.088, 0.102, 0.12, black);
    const ribbon = head.node(d * 0.489, 0.837, 0);
    ribbon.box(0, 0, 0, 0.269, 0.201, 0.135, black, 0, 0, d * 0.479);
    ribbon.box(0.134 * d, 0.104, 0, 0.207, 0.206, 0.131, black, 0, 0, 0.255 * d);
    const plait = ribbon.node(0.054 * d, -0.053, 0);
    plait.box(0, -0.487, 0, 0.205, 0.988, 0.119, black).box(0, -1.021, 0, 0.15, 0.185, 0.115, black);
    const arm = body.node(d * 0.219, 1.817, 0);
    arm.box(0, -0.343, 0, 0.196, 0.856, 0.113, black).box(0, -0.803, 0, 0.22, 0.224, 0.12, black);
    const leg = body.node(d * 0.174, 0.984, 0);
    leg.box(0, -0.417, 0, 0.209, 0.904, 0.122, black).box(0.056, -0.897, 0, 0.334, 0.183, 0.163, black);
    return { d, plait, arm, leg };
  });
  // Preserve the relief and the mortar in shade. Soften the edge on the
  // receiving material only, leaving the moving actor's lighting untouched.
  const base = w.optics.blocks;
  const brick = new T.ShaderMaterial({
    uniforms: { ...base.uniforms },
    vertexShader: base.vertexShader,
    fragmentShader: base.fragmentShader
      .replace('float shadow(vec3 n){', 'float sampleShade(vec3 n,vec2 off){')
      .replace('vec2 st=p.xy/texel-.5;', 'vec2 st=(p.xy+off)/texel-.5;')
      .replace(
        'void main(){',
        `
        float shadow(vec3 n) {
          vec2 k=vec2(.00067,0.);
          return .4*sampleShade(n,vec2(0.))+.15*(sampleShade(n,k)+
            sampleShade(n,-k)+sampleShade(n,k.yx)+sampleShade(n,-k.yx));
        }
        void main(){`
      )
      .replace(
        'vec3 vlight=',
        `
        c=mix(c,c*vec3(.45,.54,.68)+vec3(.055,.04,.081),blocked);
        vec3 vlight=`
      ),
  });
  w.trash.push(brick);
  let ready = false;
  return (x, phase, t, walking) => {
    if (!ready) {
      // The low setting sun sees past the street set. Otherwise a whole
      // row of off-camera houses eclipses the child at the start of the shot.
      w.traverse((n) => {
        if (n.isInstancedMesh) n.layers.disable(1);
      });
      root.traverse((n) => {
        if (n.isInstancedMesh) n.layers.set(1);
      });
      for (const receiver of [wall, floor])
        receiver.traverse((n) => {
          if (n.isInstancedMesh) {
            n.material = brick;
            n.layers.disable(1);
          }
        });
      ready = true;
    }
    const leap = weight ? 0 : walking * (0.5 - 0.5 * cos(phase * 2));
    const swing = sin(phase);
    const skip = !weight ? smooth(27.917, 28.547, t) * (1 - smooth(30.719, 31.563, t)) : 0;
    root.at(x, 0, 0.669);
    body.at(0.035, 0.108 * leap + 0.104 * skip * leap, 0).rot(0, 0, -0.041 + 0.042 * swing);
    head.rotation.z = 0.083 + 0.05 * sin(phase + 0.242);
    for (const { d, plait, arm, leg } of joints) {
      plait.rotation.z = d * (0.326 + 0.218 * leap) + 0.071 * cos(phase);
      arm.rotation.z = d * (0.335 + 0.281 * leap + 0.291 * skip + 0.164 * weight) - 0.105 * swing;
      leg.rotation.z =
        d * (0.111 + 0.041 * weight) + d * (weight ? 0.15 : 0.429) * (0.5 + 0.5 * swing) + 0.133 * swing;
    }
  };
}
