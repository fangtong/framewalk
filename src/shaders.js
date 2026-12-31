// Colors are authored and shaded in the display palette; no implicit sRGB conversion.
export const blockVertex = `
attribute float glow;
varying vec3 col, norm, ws, edgePos, extent;
varying float light;
void main(){
  mat4 m=modelMatrix*instanceMatrix;
  vec4 w=m*vec4(position,1.);
  ws=w.xyz; norm=normalize(mat3(m)*normal);
  extent=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));
  edgePos=position; col=instanceColor; light=glow;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

const common = `
uniform float time, night, hazeStart, hazeEnd, dream;
uniform vec3 footlights;
uniform vec3 fogColor, sunTint, sunDir, shadowTint;
uniform float mirrorY;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 x){
 vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 fog(vec3 c,vec3 w){
 float d=distance(cameraPosition,w);
 float f=clamp((d-hazeStart)/(hazeEnd-hazeStart),0.,1.);
 return mix(c,fogColor,f*(1.3-.3*f));
}`;
export const blockFragment =
  common +
  `
uniform mat4 lightVP;
uniform sampler2D sunDepth;
uniform float texel, shadowStrength;
varying vec3 col,norm,ws,edgePos,extent;
varying float light;
float shadow(vec3 n){
 vec3 p=(lightVP*vec4(ws+n*.016,1.)).xyz*.5+.5;
 float edge=max(abs(p.x-.5),abs(p.y-.5));
 if(edge>=.5 || p.z<=0. || p.z>=1.)return 0.;
 float bias=.00017+texel*(.09+.42*(1.-max(dot(n,sunDir),0.)));
 vec2 st=p.xy/texel-.5;
 vec2 v=(floor(st)+.5)*texel;
 vec2 f=fract(st);
 vec2 k=vec2(texel,0.);
 vec4 depths=vec4(texture2D(sunDepth,v).x, texture2D(sunDepth,v+k).x,texture2D(sunDepth,v+k.yx).x,texture2D(sunDepth,v+k.xx).x);
 vec4 sf=step(depths,vec4(p.z-bias));
 return mix(mix(sf.x,sf.y,f.x),mix(sf.z,sf.w,f.x),f.y)*(1.-smoothstep(.44,.5,edge))*shadowStrength;
}
void main(){
 if(ws.y<mirrorY)discard;
 vec3 n=normalize(norm);
 float sun=max(dot(n,sunDir),0.);
 float blocked=sun>0.?shadow(n):0.;
 float sky=.5+.5*n.y;
 vec3 sh=shadowTint*(.80+.20*sky);
 vec3 diff=sh + sunTint*(.12*sky+.51*sun*(1.-blocked));
 float em=clamp(light,0.,1.);
 vec3 c=col*mix(diff,vec3(1.),em);
 c+=max(light-1.,0.)*col;
 // Inset bevel and warm polished edges. Suppress subpixel seams.
 vec3 e=(.5-abs(edgePos))*extent+step(vec3(.49999),abs(edgePos))*20.;
 float d=min(min(e.x,e.y),e.z);
 float bevel=clamp(min(min(extent.x,extent.y),extent.z)*.067,.002,.022);
 float rim=1.-smoothstep(.0,bevel,d);
 vec2 site=floor(vec2(ws.x+ws.z,ws.y+ws.z)*9.);
 float speck=hash(site)-.5;
 c*=1.+speck*.045*(1.-em);
 c+=rim*(.026+.055*sky)*(.4+.6*col)*(1.-blocked*.8);
 c+=.022*sunTint*pow(1.-abs(dot(n,normalize(cameraPosition-ws))),3.);
 if(dream>.01){
   vec3 delta = ws-footlights;
   vec3 warm = vec3(-4.5,4.7,5.1)-delta;
   vec3 cool = vec3(6.4,3.9,-1.6)-delta;
   vec3 face = normalize(cameraPosition-ws);
   float fres = pow(1.-abs(dot(n,face)),3.);
   float f1 = max(0.,dot(n,normalize(warm)))/(1.+dot(warm,warm)*.028);
   float f2 = max(0.,dot(n,normalize(cool)))/(1.+dot(cool,cool)*.021);
   vec3 lit = col*(vec3(.94,.48,.26)*f1+vec3(.22,.62,1.17)*f2);
   c+=dream*(1.-em)*(lit+fres*vec3(.057,.033,.118));
   c*=1.-dream*.07*(1.-em);
 }
 gl_FragColor=vec4(fog(c,ws),1.);
}`;
export const skyVertex = `
varying vec3 viewDir;
void main(){
 vec3 d=position-cameraPosition;
 viewDir=d;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 gl_Position.z=gl_Position.w*.999999;
}`;
export const skyFragment =
  common +
  `
uniform vec3 zenith,horizon;
uniform float stars, clouds;
varying vec3 viewDir;
void main(){
 vec3 rd=normalize(viewDir);
 float v=max(rd.y+.055,0.);
 vec3 c=mix(horizon,zenith,1.-exp(-v*4.14));
 float sun=max(dot(rd,normalize(vec3(-.63,.31,-.94))),0.);
 c+=(1.-dream)*sunTint*(.22*pow(sun,10.)+.29*pow(sun,90.)+.88*smoothstep(.998,.9983,sun));
 if(rd.y>0. && clouds>0.){
   vec2 sky=rd.xz/(rd.y+.04)*1.3; sky.x-=time*.056;
   sky=floor(sky*60.)/60.;
   float n=noise(sky)*.7+noise(sky*2.5)*.2+noise(sky*6.)*.1;
   vec3 cc=mix(horizon,vec3(1.,.997,.976),.45+floor(n*7.)*.08);
   cc=mix(cc,zenith*.93+.15,night*.8);
   c=mix(c,cc,clouds*smoothstep(.0,.15,rd.y)*smoothstep(.57,.59,n)*.82);
 }
 if(stars>0.){
   vec2 uv=vec2(atan(rd.x,-rd.z),asin(rd.y));
   float cloud=noise(uv*5.)*.46+noise(uv*15.)*.29+noise(uv*49.)*.16+noise(uv*128.)*.09;
   float gal=abs(rd.y-rd.x*.48-.23)+.12*(cloud-.5);
   c+=vec3(.45,.32,.6)*max(0.,cloud-.25)*exp(-gal*12.)*stars;
   vec2 cells=uv*134.;
   float s=hash(floor(cells));
   float star=1.-smoothstep(.015,.23,length(fract(cells)-.5));
   c+=stars*step(.914,s)*star*(.8+.29*sin(time*3.+s*800.))*vec3(.95,.95,1.);
   if(dream>.01){
     float nebula=noise(uv*3.7+time*.013)+.58*noise(uv*11.-time*.013);
     float haze=exp(-8.*abs(rd.y+.16*rd.x-.18-.32*nebula));
     c+=vec3(.25,.053,.26)*nebula*haze*dream;
     vec2 q=uv*28.;
     vec2 xy=abs(fract(q)-.5);
     float crossbeam=(1.-smoothstep(.0,.012,xy.x*xy.y))*(1.-smoothstep(.0,.37,length(xy)));
     c+=dream*vec3(.95,.76,.92)*step(.973,hash(floor(q)))*crossbeam*(.69+.31*cos(time*2.+uv.x*45.));
   }
 }
 gl_FragColor=vec4(c,1.);
}`;
export const waterVertex = `
 varying vec3 ws;varying vec4 clip;
 void main(){vec4 w=modelMatrix*vec4(position,1.); ws=w.xyz;clip=projectionMatrix*viewMatrix*w; gl_Position=clip;}`;
export const waterFragment =
  common +
  `
 varying vec3 ws;varying vec4 clip;
 uniform sampler2D reflection;
 uniform vec3 water;
 void main(){
   vec2 uv=clip.xy/clip.w*.5+.5;
   vec2 g=floor(ws.xz*vec2(8.,18.))/vec2(8.,18.);
   float n=noise(g*vec2(1.3,6.)+vec2(time*.67,time*.27))-.5;
   float m=noise(g*vec2(.4,3.)-time*.75)-.5;
   float ripple=n+.55*m;
   vec2 duv=vec2(1.-uv.x,uv.y)+vec2(.008,.04)*ripple;
   vec3 refl=texture2D(reflection,clamp(duv,.002,.998)).rgb;
   float fres=pow(1.-abs(normalize(cameraPosition-ws).y),3.);
   vec3 c=mix(water,refl,.36+.39*fres+night*.08);
   c+=vec3(.10,.17,.17)*(ripple+.14);
   c+=vec3(.8,.93,1.)*smoothstep(.42,.49,ripple)*(.82-.52*night);
   gl_FragColor=vec4(fog(c,ws),1.);
 }`;
export const screenVertex = `
 varying vec2 tc;
 void main(){gl_Position=vec4(position.xy,0.,1.);tc=uv;}`;
export const blurFragment = `
 varying vec2 tc;
 uniform sampler2D src;
 uniform vec2 delta;
 uniform bool extract;
 vec3 tap(vec2 p){
   vec3 c=texture2D(src,p).rgb;
   if(!extract)return c;
   return c*smoothstep(.73,1.,dot(c,vec3(.28,.59,.13)));
 }
 void main(){
   vec3 s=tap(tc)*.227027;
   s+=(tap(tc+delta*1.384615)+tap(tc-delta*1.384615))*.316216;
   s+=(tap(tc+delta*3.230769)+tap(tc-delta*3.230769))*.070270;
   gl_FragColor=vec4(s,1.);
 }`;
export const postFragment = `
 varying vec2 tc;
 uniform sampler2D src,dep,glare;
 uniform vec2 pixel, frustum;
 uniform float near, far, streak, flash, vignette, bloom, ao,focus;
 uniform bool foreground;
 float Z(vec2 uv){return (near*far)/(far+(near-far)*texture2D(dep,uv).r);}
 vec3 pos(vec2 uv){return vec3((uv*2.-1.)*frustum,-1.)*Z(uv);}
 float occlude(vec2 uv){
    vec3 p=pos(uv);
    if(p.z< -115.)return 0.;
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    vec2 vec=vec2(1.,0.);
    float occ=0.;
    float rad=clamp(-.23/p.z,.0025,.026);
    for(int i=0;i<10;i++){
      vec=mat2(-.73737,.67549,-.67549,-.73737)*vec;
      vec2 off=vec*(.12+.088*float(i))*rad/frustum;
      vec3 v=pos(uv+off)-p;
      float ll=length(v)+.0001;
      occ+=max(dot(v,n)/ll-.1,0.)*(1.-smoothstep(.13,.73,ll));
    }
    return occ*.077;
 }
 void main(){
    vec2 cc=tc-.5;
    float r=dot(cc,cc);
    vec3 c=texture2D(src,tc).rgb;
    bool lettering = foreground && texture2D(dep,tc).r<.353;
    if(ao>0. && !lettering)c*=1.-ao*occlude(tc);
    if(abs(streak)>.001 && !lettering){
      vec2 d=cc*streak*.008;
      vec3 s=c;
      for(int i=1;i<=9;i++)s+=texture2D(src,tc+d*float(i)).rgb;
      c=mix(c,s*.1,clamp(r*5.+.05,0.,1.));
    }
    if(focus>0. && !lettering){
      float blur=clamp(abs(Z(tc)-focus)*.10-.35,0.,1.)*smoothstep(.04,.29,r);
      vec2 of=pixel*blur*1.75;
      c=mix(c,(texture2D(src,tc+of).rgb+texture2D(src,tc-of).rgb+texture2D(src,tc+vec2(of.x,-of.y)).rgb+texture2D(src,tc-vec2(of.x,-of.y)).rgb)*.25,blur*.55);
    }
    vec3 b=texture2D(glare,tc).rgb;
    c+=b*bloom*(1.-.48*c)*(lettering?.52:1.);
    c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.065);
    c=(c-.465)*1.055+.465;
    c*=1.-r*vignette*(lettering?.25:1.);
    c=mix(c,vec3(1.,.984,.913),flash);
    gl_FragColor=vec4(c,1.);
 }`;
