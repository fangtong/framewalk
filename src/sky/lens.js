// Film-only optical treatment. The neutral foreground remains in focus as the
// camera moves, with a wider aperture for the quiet performance and final hold.
export function lens(material) {
  material.uniforms.iris = { value: 0 };
  material.uniforms.muted = { value: 0 };
  const frag = material.fragmentShader;
  const from = frag.indexOf('if(focus>0. && !lettering)');
  const to = frag.indexOf('vec3 b=texture2D(glare', from);
  if (from < 0 || to < 0) throw Error('FrameWalk post shader changed');
  material.fragmentShader =
    'uniform float iris, muted;\n' +
    frag.slice(0, from) +
    `
    if(focus>.01 && iris>.02 && !lettering){
      float z=Z(tc);
      float back=smoothstep(.84+focus*.20,3.4+focus*1.64, z-focus);
      float front=smoothstep(.56,.93, (focus-z)/focus);
      float amount=max(back,front*.72);
      if(amount>.018){
        float radius=amount*iris*(6.7/1920.);
        vec2 dir=vec2(1.,0.);
        vec3 blurred=c;
        float count=1.;
        for(int i=1;i<=16;i++){
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
          vec2 p=tc+dir*sqrt(float(i)/16.)*radius*vec2(1.,pixel.y/pixel.x);
          vec3 sampleColor=texture2D(src,p).rgb;
          float w=1.+.46*smoothstep(.73,.97,dot(sampleColor,vec3(.23,.56,.21)));
          blurred+=sampleColor*w;
          count+=w;
        }
        c=mix(c,blurred/count,min(1.,amount*1.74));
      }
    }
    ` +
    frag.slice(to).replace(
      'gl_FragColor=vec4(c,1.);',
      `
        float gray=dot(c,vec3(.299,.587,.114));
        float keep=smoothstep(.66,1.1,c.r)*smoothstep(.31,.62,c.r-c.b);
        c=mix(c,vec3(gray)*vec3(.935,.991,1.077),muted*(1.-keep*.94));
        gl_FragColor=vec4(c,1.);`
    );
  material.needsUpdate = true;
}
