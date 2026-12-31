import { T, World, PI, TAU, sin, cos, clip, out, smooth, pop, range } from './world.js';
import { mask } from './type.js';
import { northStar } from './lantern.js';

// The travelling miniature stage sits in front of the main set. Positions
// are film-gate coordinates, with the origin at the top left. The letters
// are three-dimensional, and survive a background cut within a phrase.
// [first character, last (exclusive), x, y, em in px, style, tilt, curve, motif]
const layout = [
  [
    [0,4,.187,.339,98,'gold',.145,13,'dream'],
    [4,8,.211,.498,92,'ivory',.103,7,'dream'],
  ],
  [
    [0,4,.50,.832,110,'ivory',.024,16,'step'],
    [4,8,.523,.812,142,'card',-.037,14,'magic'],
    [8,11,.490,.813,136,'gold',.045,20,'taDa'],
  ],
  [
    [0,2,.301,.793,126,'ice',-.062,6,'train'],
    [2,7,.568,.789,111,'gold',.072,12,'train'],
    [7,10,.691,.743,102,'ivory',.097,0,'flight'],
    [10,12,.777,.633,132,'ice',.092,7,'wing'],
  ],
  [
    [0,4,.489,.809,116,'gold',-.067,16,'step'],
    [4,8,.372,.841,139,'tile',.019,10,'horse'],
    [8,10,.652,.853,117,'ivory',.08,0,'peek'],
  ],
  [
    [0,4,.49,.827,105,'ivory',-.035,15,'step'],
    [4,8,.496,.813,116,'ice',.042,7,'trick'],
    [8,11,.54,.801,145,'card',-.026,16,'magic'],
  ],
  [
    [0,4,.516,.821,113,'gold',.031,15,'step'],
    [4,9,.497,.802,111,'ivory',-.021,25,'frown'],
    [9,11,.741,.685,100,'ivory',.045,0,'change'],
    [11,13,.794,.799,144,'gold',-.02,8,'smile'],
  ],
  [
    [0,4,.50,.828,137,'tile',-.024,0,'chorus'],
    [4,8,.378,.843,103,'ivory',.017,12,'oath'],
    [8,11,.625,.839,119,'gold',.026,13,'ban'],
  ],
  [
    [0,3,.353,.829,103,'ivory',-.005,8,'world'],
    [3,7,.601,.813,120,'ice',.053,16,'orbit'],
    [7,10,.50,.844,144,'tile',.002,16,'finale'],
  ],
];
const nights = [
  [0,1.849, 0,2],
  [3.328,4.193,0,1], [4.193,5.11,1,2], [5.11,6.46,2,3],
  [6.494,7.96,0,2], [7.96,9.78,2,4],
  [9.821,10.648,0,1],[10.648,13.18,1,3],
  [13.216,14.07,0,1],[14.07,15.112,1,2],[15.112,16.414,2,3],
  [16.443,17.247,0,1],[17.247,18.129,1,2],[18.129,19.851,2,4],
  [19.893,21.351,0,1],[21.351,23.049,1,3],
  [23.092,24.58,0,2],[24.58,26.23,2,3],
];
const color={
  ivory:[0xfffcef,0xffebc3,0x642346],
  gold:[0xffffca,0xffbe39,0x972f46],
  ice:[0xe2ffff,0x58f5ef,0x44318a],
  tile:[0xffffe8,0xffefb6,0x33123e],
  card:[0xfffffa,0xffeeb8,0x311734],
};
const jewel=[0xb4275e,0x177388,0x7041a1,0xb54040];
const dark=0x260e2d;
// Rasterize the same pixel alphabet used on the daytime signboards.
// The counters are cut through to the background. Independent horizontal
// runs keep the amount of geometry modest even on a phone.
function letter(g, ch, style, strike){
  const framed=style==='tile'||style==='card', resolution=29;
  const a=mask(ch,resolution),[top,bottom,side]=color[style], mid=(resolution-1)/2;
  const on=(i,j)=>!!a[j]?.[i];
  const near=(i,j)=>on(i,j)||on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1);
  const edge=(i,j)=>near(i,j)||near(i+1,j)||near(i-1,j)||near(i,j-1)||near(i,j+1);
  const unit=(framed?.68:.94)/resolution;
  const layer=(fn,r,z,depth,dy,col,e)=>{
    for(let j=-r;j<resolution+r;j++){
      for(let x=-r;x<resolution+r;){
        if(!fn(x,j)){x++;continue;}
        const left=x++;
        while(x<resolution+r && fn(x,j))x++;
        g.box(((x+left-1)*.5-mid)*unit, (mid-j+dy)*unit,z,(x-left+.025)*unit,1.022*unit,depth,
          typeof col==='number'? col:col(j),0,0,0,e);
      }
    }
  };
  if(!framed){
    layer(edge,2,-.092,.166,-1.01,dark,.25);
    layer(near,1,-.038,.111,-.33,side,.53);
  }
  layer(on,0,framed?.112:.034,.055,0,j=>{
    const f=smooth(.067,.977,j/resolution);
    return [16,8,0].reduce((c,s)=>c+ (Math.round(((top>>s)&255)*(1-f)+((bottom>>s)&255)*f)<<s),0);
  },3+strike);
}
function placard(g,style,index){
  const card=style==='card', red=jewel[index%4];
  g.box(0,-.045,-.091,1.076,1.107,.176,dark)
   .box(0,0,-.028,1.039,1.047,.118,0xb96843,0,0,0,.38)
   .box(0,0,.018,1.026,1.026,.066,0xffd477,0,0,0,.69)
   .box(0,0,.058,.956,.95,.041,red,0,0,0,.48);
  for(const d of [-1,1]){
    if(!card){
      for(let i=-3;i<=3;i++)g.box(i*.139,.427*d,.091,.04,.035,.034,0xfff8c9,0,0,0,1.55);
    }else{
      for(const s of [-1,1]){
        g.box(d*.391,s*.391,.09,.074,.074,.042,index%2?0xb5fffe:0xffdf86,0,0,PI/4,1.2);
        g.box(d*.392,s*.318,.085,.019,.091,.028,0xffe6b7,0,0,0,.827);
        g.box(d*.318,s*.392,.085,.091,.019,.028,0xffe6b7,0,0,0,.827);
      }
    }
  }
}
function shape(w,l,spec) {
  const [a,b,x,y,h,style,tilt,arc,mode]=spec;
  const group=w.node();
  const width=h*(style==='tile'||style==='card'?1.135:1.138);
  const glyphs=Array.from(l.text.slice(a,b)).map((ch,i)=>{
    const tile=group.node();
    if(style==='tile'||style==='card')placard(tile,style,mode==='finale'? [1,0,2][i]:i);
    letter(tile,ch,style,l.strikes[a+i]);
    return {tile,time:l.strikes[a+i],dx:i-(b-a-1)/2};
  });
  const trimmed=['wing','taDa','smile','finale','chorus','ban','magic'].includes(mode);
  const accents=trimmed?range(6,i=>northStar(group,0,0,0,1,i%3===1?0x8efff6:0xffcf57)):[];
  const smile=mode==='smile'?group.node():null;
  if(smile){
    for(let i=-8;i<=8;i++){
      const ang=i*.092;
      smile.box(sin(ang)*.976,.93-.90*cos(ang),0,.115,.088,.06,dark,0,0,ang,.19)
        .box(sin(ang)*.976,.933-.90*cos(ang),.047,.094,.044,.041,0xffbd49,0,0,ang,1);
    }
  }
  return function pose(t,start,end,inset){
    const n=b-a,age=t-l.strikes[a],entry=out((age+.079)/.194);
    const exit=smooth(end-.072,end+.034,t);
    const bar=clip((t-start)/(end-start));
    const left=x*19.2-9.6, top=5.4-y*10.8;
    const sway=(mode==='dream'?-1:1)*.055*sin(PI*bar);
    const glide=smooth(8.03,9.214,t-l.at+6.494);
    const travel=mode==='flight'?.982*(glide-.5):mode==='wing'?.33*(glide-.5):mode==='train'? .27*(bar-.5):0;
    const rise=mode==='flight'?-1.174+2.247*glide:mode==='wing'?-.279+.72*glide:0;
    group.at(left+travel,top+sway+rise+(y>.7?inset:0),.092*sin(PI*bar))
      .rot(-.074+.038*cos(4*bar),-.036+(bar-.5)*.118,tilt+.018*sin(4.82*bar));
    const instant=mode==='chorus'||mode==='finale';
    glyphs.forEach(({tile,time,dx},j)=>{
      const launched=instant?time-.062:l.strikes[a]-.071+j*.029;
      const motion=clip((t-launched)/(instant?.19:.168));
      tile.visible=t>=launched;
      const hop=sin(PI*clip((t-time+.065)/.259));
      const forward=(1-out(motion)),scale=pop(motion)*(1-exit*.373);
      const phase=dx/Math.max(.5,(n-1)/2);
      let height=arc*(.5-phase**2), drift=0;
      let az=mode==='magic'? (j%2?-.126:.088) : -phase*arc*.0042;
      let turn=mode==='magic'||mode==='horse'?1.28*forward:0;
      let pitch=mode==='finale'?-1.23*forward:0;
      if(mode==='chorus')height+=sin(j*1.72+bar*7)*21;
      if(mode==='train')height+=sin(j*.93+bar*4.04)*12;
      if(mode==='frown')height+=8*phase**2-6*hop;
      if(mode==='smile')height+=17*hop;
      if(mode==='dream')az+=.037*cos(t*4.3+j*1.96);
      if(mode==='horse')height+=sin(j*1.349+bar*TAU)*11;
      if(mode==='peek')drift=-29*forward;
      const s=h*.01*Math.max(.001,scale)*(1+hop*(instant?.132:.108));
      tile.at((dx*width+drift)*.01,(height+hop*(instant?25:11)+forward*(mode==='magic'?32:-41)-12*exit)*.01,
        hop*.22+sin(.4*j)*.041).size(s).rot(pitch+.035*hop,turn+.061*phase,az+forward*.291*(j%2?1:-1));
    });
    if(smile)smile.at(0,-1.152,-.087).size(1.22*pop((age-.093)/.349));
    accents.forEach((star,i)=>{
      const d=i%2===0?-1:1, row=Math.floor(i/2);
      const u=clip((t-l.strikes[d===1?n-1+a:a]+.056)/.347);
      const shine=sin(PI*u);
      const s=(row===0?.304:.163)+shine*.152;
      const k=out((t-l.strikes[d===1?n-1+a:a]+.069)/.146);
      star.at(d*(width*n*.005+.172+.092*row+.081*shine),[.144,.524,-.214][row]+.076*sin(i+t*4),.1)
        .size(Math.max(.001,s*(.8+.28*sin(12*t+i))*k*(1-exit))).rot(0,0,shine*.7);
      star.visible=k>0&&entry>0;
    });
    group.visible = age >= -.087 && t<end;
  };
}
const verseVertex = `
  attribute float glow;
  varying vec3 col, norm, pos;
  varying float lamp;
  void main(){
    mat4 m = modelMatrix * instanceMatrix;
    vec4 p = m*vec4(position,1.);
    pos = p.xyz;
    lamp = glow;
    col = instanceColor;
    norm = normalize(mat3(m)*normal);
    gl_Position=projectionMatrix*viewMatrix*p;
    // Reserve the very front of the depth range without a second MSAA buffer.
    gl_Position.z = (-.42 - .04*p.z) * gl_Position.w;
  }`;
const verseFragment = `
  varying vec3 col,norm,pos;
  varying float lamp;
  uniform float clock;
  void main(){
    vec3 n = normalize(norm);
    float light = .73+.27*dot(n,normalize(vec3(-.23,.40,.89)));
    float shine = 0.;
    vec3 base = col;
    if (lamp > 2.){
      float age = clock - (lamp-3.);
      float lit = smoothstep(-.046,.016,age);
      float flash = 1. - smoothstep(.03,.185,abs(age-.045));
      vec3 pearl = vec3(1.,.969,.914);
      base = mix(pearl,base,lit);
      base = mix(base,vec3(1.,.822,.30),flash*.42);
      shine=.095*flash;
    } else {
      light += max(0.,lamp-.85)*.59;
      float edge = 1.-abs(n.z);
      base += edge*vec3(.095,.025,.045);
    }
    gl_FragColor = vec4(base*(light+shine),1.);
  }`;
export class Marquee {
  constructor(engine,movie) {
    this.movie=movie;
    this.all = new Map();
    this.engine=engine;
    // Depth is bounded to a narrow strip of the existing multisample
    // buffer, keeping the characters sharp under the stage's warm light.
    this.cam = new T.PerspectiveCamera(32,16/9,.1,70);
    this.cam.position.z=5.4/Math.tan(16*PI/180);
    this.cues=nights.map(([a,b,i,j])=>{
      const line=movie.lyrics.findLastIndex(l=>l.at<=movie.pickup+a+.0001);
      return {start:a+movie.pickup,end:b+movie.pickup,line,specs:layout[line].slice(i,j)};
    });
    this.material = new T.ShaderMaterial({vertexShader:verseVertex,fragmentShader:verseFragment,uniforms:{clock:{value:0}}});
  }
  load(i){
    if(this.all.has(i))return this.all.get(i);
    const cue=this.cues[i];
    const set=new World({material:this.material},888);
    const entries=cue.specs.map(spec=>shape(set,this.movie.lyrics[cue.line],spec));
    set.finish();
    const group={set,entries};
    this.all.set(i,group);
    return group;
  }
  prepare(t,inset=0){
    const i=this.cues.findIndex(c=>t>=c.start&&t<c.end);
    this.active=null;
    if(i<0)return;
    const {start,end}=this.cues[i];
    const {set,entries}=this.load(i);
    for (const beat of entries) beat(t,start,end,inset*5.4);
    this.active=set;
    this.material.uniforms.clock.value=t;
    for (const [j,g] of this.all) if(j!==i&&j!==i+1){
      g.set.free();
      this.all.delete(j);
    }
  }
  draw(r){
    if(!this.active)return;
    const last=r.autoClear;
    r.autoClear=false;
    r.render(this.active.scene,this.cam);
    r.autoClear=last;
  }
  free(){
    this.material.dispose();
    for(const {set} of this.all.values())set.free();
    this.all.clear();
  }
}
