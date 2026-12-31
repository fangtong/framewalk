import { TAU, PI, sin, cos, smooth, clip, out, rng, range, canvas } from './world.js';
import { chosenModel, initialModel, modelNames } from './models.js';
import { font, mono } from './type.js';
import { ticket, northStar, halo, aqua, honey, lilac } from './lantern.js';

function rect(c, x, y, w, h, ink, rad = 0) {
  c.fillStyle = ink;
  if (rad) {
    c.beginPath();
    c.roundRect(x, y, w, h, rad);
    c.fill();
  } else c.fillRect(Math.round(x), Math.round(y), w, h);
}
function ink(c, text, x, y, size, col, family = mono, weight = 600) {
  c.font = weight+' '+size+'px '+family;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillStyle = col;
  c.fillText(text, x, y);
}
function cursor(c,x,y,pressure) {
  c.save();
  c.translate(x,y);
  c.scale(1-pressure*.16,1-pressure*.16);
  c.shadowColor = '#0e001e80';
  c.shadowOffsetY = 3;
  ['10','110','1210','12210','122210','1222210','12222210','122222210','1222111110','121210','1101210','1001210','0000110'].forEach((row,j)=>
    Array.from(row).forEach((k,i)=>{ if(k!=='0')rect(c,3.25*i,3.25*j,3.35,3.35,k==='1'?'#170e32':'#fffbea') }));
  c.restore();
}
function desktop(){
  const b = canvas(1920,1080), rand=rng(7149);
  b.scale(2,2);
  const sky=b.createLinearGradient(0,0,0,540);
  sky.addColorStop(0,'#140e35');
  sky.addColorStop(.49,'#3a195d');
  sky.addColorStop(.84,'#88487f');
  sky.addColorStop(1,'#321f60');
  rect(b,0,0,960,540,sky);
  for(let i=0;i<620;i++){
    const x=rand(0,960),y=rand(0,463),v=i%19?1:2;
    rect(b,x,y,v,v,'#dabfff99');
    if(i%14===2){
      rect(b,x-2*v,y,v*5,v,'#ffe9bb');
      rect(b,x,y-2*v,v,v*5,'#ffe9bb');
    }
  }
  // A little crescent, and the same tents that will grow above the dreamer.
  for(let i=-16;i<=16;i++){
    const dx=Math.sqrt(17**2-i*i), shadow=14.7**2-(i+4)**2;
    rect(b,831-3*dx,72+3*i,3*(shadow>0?Math.min(dx+5-Math.sqrt(shadow),dx*2):dx*2),3.2,'#ffe29c');
  }
  for(let row=0;row<2;row++){
    for(let x=-2;x<960;){
      const w=Math.floor(rand(22,47)), y=Math.floor(rand(350,443)+row*54),shade=row?'#110f2c':'#372156';
      rect(b,x,y,w,560-y,shade);
      for(let j=0;j<9;j++) rect(b,x+j*w/18,y-j*3,w-j*w/9,4,shade);
      if(rand(0,1)<.32) rect(b,x+w*.26,y-42,6,36,shade);
      for(let i=7;i<w-6;i+=9) for(let k=y+7;k<540;k+=13)
        if(rand(0,1)<.4)rect(b,x+i,k,4,7,rand(0,1)<.6?'#ed9575':'#8464bc');
      x+=w-1;
    }
  }
  for(const [x,y,w] of [[755,434,125],[889,459,103],[97,444,136]]){
    rect(b,x,y-w*1.5,3,w*1.5,'#351738');
    rect(b,x+3,y-w*1.5,w*.31,14,'#ec466c');
    for(let j=0;j<25;j++){
      const r=w*(.06+.97*(j/25)**1.6), a=y-w*1.25+j*w/20;
      for(let k=-4;k<=4;k++)rect(b,x+(k-.5)*r*.22,a,r*.22+1,w/20+2,k%2?'#c94162':'#fcb18e');
    }
    rect(b,x-w*.98,y,w*1.96,170,'#481944');
    for(let i=-7;i<8;i++)rect(b,x+w*i*.127,y,6,6,'#ffe798');
  }
  return b.canvas;
}
const typed=[.027,.101,.183,.267,.367,.431,.51,.582,.675,.746];
const presses=[.855,1.263,1.669,2.075];
const question='我脑袋里的乐园，能进去吗？';
function screen(c, bg, t){
  c.save();
  c.scale(2,2);
  c.drawImage(bg,0,0,960,540);
  // Slow Ferris wheel turns behind the editor window.
  c.save();
  c.translate(164,350);
  c.rotate(.307*t);
  for(let j=0;j<104;j++){
    const a=TAU*j/104;
    rect(c,139*cos(a),139*sin(a),5,5,j%2?'#ffb779':'#db6c97');
    if(!(j%8)){
      for(let i=0;i<35;i++)rect(c,i*4*cos(a),i*4*sin(a),4,4,'#ba6792');
      rect(c,139*cos(a)-9,139*sin(a)-6,23,16,'#f8ad7b');
    }
  }
  c.restore();
  const scroll=smooth(.7,.919,t)-smooth(1.36,1.655,t), hit=smooth(2.047,2.161,t);
  c.translate(0,52-61*scroll+8*hit);
  const active=t>=1.669, picked=t>=1.263;
  const shade=c.createLinearGradient(0,100,0,317);
  shade.addColorStop(0,'#221c40');
  shade.addColorStop(1,'#15162f');
  c.shadowColor='#060315a0'; c.shadowBlur=58;c.shadowOffsetY=13;
  rect(c,102,90,756,218,active?'#87ffe0':'#ceaff8',21);
  c.shadowBlur=0;c.shadowOffsetY=0;
  rect(c,104,92,752,214,shade,19);
  const n=question.length-typed.length+typed.filter(a=>t>=a).length;
  const msg=question.slice(0,n);
  ink(c,msg,143,180,45,'#fff6e7',font,650);
  if(t<.93 || (t<2.06 && Math.floor(4*t)%2))rect(c,146+c.measureText(msg).width,139,6,49,'#fac476');
  rect(c,140,212,674,1,'#908dc352');
  ink(c,'+',132,277,42,'#d5c5fe');
  rect(c,178,230,300,58,picked?'#25555f':'#383254',11);
  ink(c,picked?chosenModel:initialModel,194,269,30,picked?'#bcffe7':'#f4eaff');
  for(let i=0;i<4;i++)rect(c,441+i*3,253+3*i,23-i*6,3.5,'#e3dfff');
  const k=out((t-presses[2])/.108);
  rect(c,510,239,74,40,active?'#47e5be':'#52526f',20);
  rect(c,515+34*k,244,30,30,active?'#112b42':'#e0d9fa',15);
  ink(c,'Codex',598,271,36,active?'#75ffdd':'#f8f4ff',mono,750);
  rect(c,745,226,76,65,hit?'#ff8e70':'#ffda8a',14);
  rect(c,796,242,6,21,'#331735');
  rect(c,767,259,35,6,'#331735');
  for(let j=0;j<4;j++){
    rect(c,765+3*j,259-3*j,7,7,'#331735');
    rect(c,765+3*j,259+3*j,7,7,'#331735');
  }
  if(t>=.855&&t<1.419){
    c.save();
    c.translate(0,-8*(1-out((t-.855)/.097)));
    rect(c,177,293,338,218,'#b4a6db',11);
    rect(c,179,295,334,214,'#191836',10);
    modelNames.forEach((s,i)=>{
      if(i===0&&t>.946)rect(c,182,298,328,42,picked?'#287f75':'#483e72',7);
      ink(c,s,195,328+i*42,28,i||t<.946?'#dad9f8':'#fff4d8');
    });
    ink(c,'✓',466,picked?328:370,34,'#8cffe5',font);
    c.restore();
  }
  const drift=out((t-.328)/.523), toFirst=smooth(.887,1.19,t),
    toggle=smooth(1.302,1.635,t), send=smooth(1.77,2.06,t);
  const x=660-211*drift-36*toFirst+129*toggle+241*send,
    y=562-297*drift+55*toFirst-57*toggle-4*send;
  let pressure=0;
  for(const [j,at] of presses.entries()){
    const d=clip((t-at)/.207);
    if(!d||d>=1)continue;
    pressure = Math.max(pressure,sin(PI*d));
    c.globalAlpha=1-d*d;
    for(let i=0;i<14;i++){
      const a=TAU*i/14,r=out(d)*(j>=2?86:61);
      rect(c,x+r*cos(a),y+r*sin(a),5,5,i%2?'#ffde79':'#92fae9');
    }
    c.globalAlpha=1;
  }
  if(t>.335&&t<2.205) cursor(c,x,y,pressure);
  c.restore();
}

export function invitation(w,{pair,ctx,tex}){
  const bg=desktop();
  pair.group.rotation.y=PI;
  pair.g.nod=-.289;
  const paper=ticket(w);
  const shine=halo(w,1.68,4.8,-.61,9.18,0xc672ff,.36);
  const sparks=range(52,i=>[northStar(w,0,0,0,.1,[honey,aqua,lilac][i%3]),i*2.4,w.rand(2.98,6.02),w.rand(.11,.34)]);
  w.fx.vignette=.414;
  w.fx.bloom=.174;
  w.tick((t)=>{
    screen(ctx,bg,t);
    tex.refresh();
    const zoom=out(t/.942), menu=smooth(.663,.94,t)-smooth(1.366,1.62,t),
      click=smooth(1.312,1.737,t), enter=smooth(1.785,2.092,t),
      right=sin(PI*smooth(1.436,2.218,t)), pop=out((t-2.104)/.386),
      rush=smooth(2.107,2.483,t), origin=1.688;
    const x=origin-1.737*(1-zoom)+.371*right+.202*(enter-rush),
      y=4.781+.493*(1-zoom)-.282*menu-.361*right;
    const z=3.51+3.583*zoom+1.074*menu-.606*click-.224*enter+1.577*rush;
    w.cam(x-.512*(1-zoom), y+.2*(1-zoom),z,x,y,-.971,34.55,-.044*(1-zoom)+.023*right-.048*rush);
    const flare=sin(PI*rush);
    shine.position.x=origin+1.891*(1-pop);
    shine.material.opacity=.058*click+.711*flare;
    paper.visible=t>2.106;
    paper.at(origin+2.616*(1-pop),4.789-.724*(1-pop)+.561*flare,-.78+4.067*pop)
      .rot(.318*(1-pop),-3.804*(1-pop)+.084,-.088+.647*(1-pop)-.09*rush).size(.01+.495*pop+.246*rush);
    sparks.forEach(([node,a,d,s])=>{
      node.visible=t>2.096;
      node.at(shine.position.x+cos(a)*d*pop,4.781+.712*sin(a)*d*pop,-.49+pop*(2.169+sin(a*5)))
        .size(.001+s*flare).rot(0,0,a+rush*3);
    });
    w.fx.streak=.331*flare;
    w.fx.flash=.213*flare;
  });
}

export function portal(w,paper,rows,but){
  w.tick((t)=>{
    const q=clip(t/(49/60)), hold=smooth(0,.67,q), fly=smooth(.454,1.066,q),
      distance=4*hold+29.62*fly, warp=smooth(.801,1,q);
    paper.at(-.16*hold+fly*6.196,.067+.12*sin(q*TAU)+4.16*fly,-distance+2.116*fly)
      .rot(-.177*hold,.084-.269*hold+4.493*fly,-.088+.202*hold+1.673*fly).size(1.051+.127*hold+.52*fly);
    rows.forEach(({g,clock},i)=>{
      g.rotation.z=clock ? -.056 : (i%2?-1:1)*(.063*i+q*.383+fly*.742);
      if(clock){
        clock.minute.rotation.z=TAU*(1-smooth(.52,.983,q));
        clock.hour.rotation.z=.64*(1-smooth(.52,.977,q));
      }
    });
    but.at(4.35-2.94*hold+.943*fly,1.729-.72*hold+.41*sin(7*q),1.172-distance);
    const dz=6.345+.778*hold;
    w.cam(.239*hold,.153-.481*fly,dz-distance,0,.034,-.74-distance,34+25*fly,.044-.109*fly+.29*sin(PI*fly));
    w.fx.streak=.104+.69*fly;
    w.fx.flash=.331*warp;
  });
}
