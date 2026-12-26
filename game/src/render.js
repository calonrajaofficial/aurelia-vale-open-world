// Aurelia Vale renderer — "dusk lantern vale" art direction.
// Teal-and-gold dusk, lantern glow, fireflies, distinct landmark silhouettes.
import { WORLD, LANDMARKS, ROADS, NPCS, biomeAt } from './world.js';

const BIOME = {
  vale:['#5d8f4a','#48763c'], grove:['#35684a','#274f3a'], coast:['#c2b183','#5f96a8'],
  frost:['#c8d8de','#93aebc'], ember:['#a87a4a','#7d5636'],
};
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function panel(c,x,y,w,h,a=.82){rr(c,x,y,w,h,12);c.fillStyle=`rgba(10,26,22,${a})`;c.fill();c.strokeStyle='rgba(232,201,122,.55)';c.lineWidth=1.5;c.stroke();}
function text(c,s,x,y,size,color='#fff',align='left',bold=false){c.fillStyle=color;c.font=`${bold?'700 ':''}${size}px Georgia,serif`;c.textAlign=align;c.fillText(s,x,y);}
function hash(x,y){let h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h);}
function glow(c,x,y,r,col='255,196,86',a=.5){const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}

export function drawWorld(c, cam, scatter, t, player=null) {
  const W=1280,H=720;
  // smooth biome field: overlapping soft blobs on a jittered lattice, no grid seams
  c.fillStyle='#48763c';c.fillRect(0,0,W,H);
  for(let gy=-1;gy<6;gy++)for(let gx=-1;gx<9;gx++){
    const wx=cam.x+gx*170+(hash(gx+Math.floor(cam.x/170),gy+Math.floor(cam.y/170))-.5)*90;
    const wy=cam.y+gy*170+(hash(gy+Math.floor(cam.y/170),gx+Math.floor(cam.x/170))-.5)*90;
    const b=BIOME[biomeAt(wx,wy)];
    const sx=wx-cam.x, sy=wy-cam.y;
    const g=c.createRadialGradient(sx,sy,10,sx,sy,240);
    g.addColorStop(0,b[0]);g.addColorStop(1,b[0]+'00');
    c.globalAlpha=.85;c.fillStyle=g;c.beginPath();c.arc(sx,sy,240,0,7);c.fill();c.globalAlpha=1;
  }
  // grass speckle, deterministic in world space
  for(let i=0;i<260;i++){
    const wx=cam.x+hash(i,Math.floor(cam.x/90))*1400-60, wy=cam.y+hash(Math.floor(cam.y/90),i)*820-50;
    const x=wx-cam.x,y=wy-cam.y;
    c.strokeStyle=hash(i,7)>.5?'rgba(255,240,190,.16)':'rgba(20,50,30,.22)';c.lineWidth=2;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y-7);c.moveTo(x+5,y);c.lineTo(x+9,y-6);c.stroke();
  }
  // river with banks + foam
  const river=[[4200,900],[4050,1900],[4200,2400],[3900,3300],[2750,3650],[1500,4200]];
  for(const [w,col] of [[66,'rgba(70,130,140,.55)'],[52,'rgba(64,150,190,.92)'],[30,'rgba(110,190,225,.85)']]){
    c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();
    river.forEach((p,i)=>{const x=p[0]-cam.x,y=p[1]-cam.y;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();
  }
  c.strokeStyle='rgba(230,250,255,.5)';c.lineWidth=3;c.setLineDash([10,26]);c.lineDashOffset=-t/60;
  c.beginPath();river.forEach((p,i)=>{const x=p[0]-cam.x+14,y=p[1]-cam.y;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();c.setLineDash([]);
  // roads: worn earth, edge stones, lantern posts with glow
  for(const road of ROADS){
    for(const [w,col] of [[38,'rgba(120,90,55,.5)'],[30,'#c9ab74'],[22,'#d8bd8a']]){
      c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();
      road.forEach((p,i)=>{const x=p[0]-cam.x,y=p[1]-cam.y;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();
    }
    c.strokeStyle='rgba(255,244,205,.5)';c.lineWidth=3;c.setLineDash([14,16]);c.beginPath();
    road.forEach((p,i)=>{const x=p[0]-cam.x,y=p[1]-cam.y;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();c.setLineDash([]);
    for(let s=0;s<road.length-1;s++){
      const [ax,ay]=road[s],[bx,by]=road[s+1],len=Math.hypot(bx-ax,by-ay);
      for(let d=140;d<len;d+=300){
        const x=ax+(bx-ax)*d/len-cam.x+34, y=ay+(by-ay)*d/len-cam.y-10;
        if(x<-60||x>W+60||y<-60||y>H+60)continue;
        glow(c,x,y-34,54,'255,196,86',.42+Math.sin(t/300+d)*.07);
        c.fillStyle='#4a3520';c.fillRect(x-2,y-30,4,32);
        c.fillStyle='#ffd98a';rr(c,x-7,y-46,14,18,4);c.fill();
        c.fillStyle='#7d2e2e';c.beginPath();c.moveTo(x-10,y-46);c.lineTo(x,y-56);c.lineTo(x+10,y-46);c.fill();
      }
    }
  }
  const vis=(x,y,m=120)=>x-cam.x>-m&&x-cam.x<W+m&&y-cam.y>-m&&y-cam.y<H+m;
  for(const f of scatter.flowers)if(vis(f.x,f.y,10)){c.fillStyle=['#ff9ebb','#ffd166','#fff6e0','#c9a7ff'][Math.floor(f.c*4)];
    c.beginPath();c.arc(f.x-cam.x,f.y-cam.y,3,0,7);c.fill();
    c.fillStyle='rgba(255,230,160,.8)';c.beginPath();c.arc(f.x-cam.x,f.y-cam.y,1.2,0,7);c.fill();}
  for(const r of scatter.rocks)if(vis(r.x,r.y)){const x=r.x-cam.x,y=r.y-cam.y;
    c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x+6,y+12*r.s,24*r.s,8*r.s,0,0,7);c.fill();
    c.fillStyle='#77828e';c.beginPath();c.moveTo(x-20*r.s,y+12*r.s);c.lineTo(x-6*r.s,y-16*r.s);c.lineTo(x+8*r.s,y-24*r.s);c.lineTo(x+22*r.s,y+12*r.s);c.closePath();c.fill();
    c.fillStyle='#9aa7b4';c.beginPath();c.moveTo(x+8*r.s,y-24*r.s);c.lineTo(x+22*r.s,y+12*r.s);c.lineTo(x+2*r.s,y+12*r.s);c.fill();
    c.fillStyle='rgba(90,140,80,.7)';c.beginPath();c.ellipse(x-4*r.s,y-14*r.s,9*r.s,4*r.s,-.4,0,7);c.fill();}
  const sorted=[...scatter.houses.map(h=>({...h,k:'house'})),...scatter.trees.map(h=>({...h,k:'tree'}))].sort((a,b)=>a.y-b.y);
  for(const o of sorted){if(!vis(o.x,o.y,180))continue;const x=o.x-cam.x,y=o.y-cam.y;
    if(o.k==='tree')drawTree(c,x,y,o,t,biomeAt(o.x,o.y));else drawHouse(c,x,y,o,t);}
  for(const l of LANDMARKS)if(vis(l.x,l.y,360))drawLandmark(c,l.x-cam.x,l.y-cam.y,l,t);
  // NPC nameplate only for nearest NPC (or Mira in village shot area)
  let nearest=null,nd=1e9;
  for(const n of NPCS){if(player){const d=Math.hypot(n.x-player.x,n.y-player.y);if(d<nd){nd=d;nearest=n;}}}
  for(const n of NPCS)if(vis(n.x,n.y,220))drawPerson(c,n.x-cam.x,n.y-cam.y,n.color,n===nearest&&nd<420?n.name:'',t);
  // fireflies / drifting petals, deterministic
  for(let i=0;i<46;i++){
    const x=(hash(i,31)*1500 + t/38*(0.4+hash(i,3)))%1400-60;
    const y=(hash(i,47)*760 + Math.sin(t/700+i*1.7)*22+760)%760-20;
    glow(c,x,y,13,'255,220,130',.34+Math.sin(t/260+i*2.1)*.18);
    c.fillStyle='rgba(255,238,180,.95)';c.beginPath();c.arc(x,y,1.8,0,7);c.fill();
  }
  // dusk grade + vignette
  const dg=c.createLinearGradient(0,0,0,H);
  dg.addColorStop(0,'rgba(38,64,92,.20)');dg.addColorStop(.55,'rgba(120,70,60,.05)');dg.addColorStop(1,'rgba(16,34,40,.24)');
  c.fillStyle=dg;c.fillRect(0,0,W,H);
  const vg=c.createRadialGradient(640,360,300,640,360,820);
  vg.addColorStop(0,'rgba(6,18,20,0)');vg.addColorStop(1,'rgba(6,18,20,.42)');
  c.fillStyle=vg;c.fillRect(0,0,W,H);
}
function drawTree(c,x,y,o,t,biome='vale'){const s=o.s;
  c.fillStyle='rgba(8,26,20,.30)';c.beginPath();c.ellipse(x+16*s,y+20*s,36*s,10*s,0,0,7);c.fill();
  const sway=Math.sin(t/900+x*.01)*1.6*s;
  if(biome==='frost'){
    c.strokeStyle='#4b3828';c.lineWidth=7*s;c.lineCap='round';
    c.beginPath();c.moveTo(x,y+24*s);c.lineTo(x+sway,y-58*s);c.stroke();
    for(let i=0;i<4;i++){const w=(52-i*9)*s,yy=y+(8-i*22)*s;
      c.fillStyle=i%2?'#527f8d':'#6999a8';c.beginPath();
      c.moveTo(x-w+sway,yy);c.lineTo(x+sway,yy-38*s);c.lineTo(x+w+sway,yy);c.quadraticCurveTo(x+sway,yy+12*s,x-w+sway,yy);c.fill();
      c.fillStyle='rgba(245,252,255,.92)';c.beginPath();
      c.moveTo(x-w*.72+sway,yy-7*s);c.lineTo(x+sway,yy-38*s);c.lineTo(x+w*.72+sway,yy-7*s);
      c.quadraticCurveTo(x+sway,yy+2*s,x-w*.72+sway,yy-7*s);c.fill();}
    return;
  }
  if(biome==='ember'){
    c.strokeStyle='#2d1b16';c.lineWidth=8*s;c.lineCap='round';
    c.beginPath();c.moveTo(x,y+24*s);c.quadraticCurveTo(x+4*s,y-18*s,x-3*s+sway,y-48*s);c.stroke();
    c.lineWidth=4.5*s;
    for(const [dx,dy] of [[-34,-42],[-18,-62],[24,-58],[38,-34]]){
      c.beginPath();c.moveTo(x,y-24*s);c.quadraticCurveTo(x+dx*.55*s,y+(dy*.65)*s,x+dx*s+sway,y+dy*s);c.stroke();}
    for(let i=0;i<9;i++){const px=x+(hash(x,i)-.5)*72*s+sway,py=y-(34+hash(y,i)*42)*s;
      glow(c,px,py,13*s,'255,105,35',.5);c.fillStyle=i%3?'#ff8a3d':'#ffd166';
      c.beginPath();c.arc(px,py,2.5*s,0,7);c.fill();}
    c.fillStyle='rgba(90,36,24,.72)';
    for(const [dx,dy,r] of [[-24,-48,17],[18,-58,20],[2,-34,15]]){
      c.beginPath();c.arc(x+dx*s+sway,y+dy*s,r*s,0,7);c.fill();}
    return;
  }
  c.strokeStyle='#54381f';c.lineWidth=7*s;c.lineCap='round';
  c.beginPath();c.moveTo(x,y+22*s);c.quadraticCurveTo(x+3*s,y-6*s,x-2*s,y-26*s);c.stroke();
  c.lineWidth=4*s;c.beginPath();c.moveTo(x,y-8*s);c.lineTo(x-18*s,y-26*s);c.moveTo(x,y-14*s);c.lineTo(x+18*s,y-32*s);c.stroke();
  const cols=biome==='coast'?['#7fbf7a','#4f9668','#2f6b4a']:o.hue>.82?['#e09a44','#b96a28','#8f4f1e']:o.hue>.6?['#4c8a52','#356b42','#274f33']:['#5da356','#407a44','#2f5f38'];
  for(const [dx,dy,r,col] of [[-24,-24,27,cols[2]],[24,-24,27,cols[2]],[0,-52,36,cols[1]],[-14,-38,25,cols[0]],[15,-42,23,cols[0]]]){
    c.fillStyle=col;c.beginPath();c.arc(x+dx*s+sway,y+dy*s,r*s,0,7);c.fill();}
  c.fillStyle='rgba(255,214,140,.15)';c.beginPath();c.arc(x-12*s+sway,y-58*s,11*s,0,7);c.fill();
  if(o.hue>.82){c.fillStyle='#ffd166';for(let i=0;i<5;i++){c.beginPath();c.arc(x+(hash(x,i)-.5)*56*s,y-(30+hash(y,i)*36)*s,2.4*s,0,7);c.fill();}}
}
function drawHouse(c,x,y,o,t){const s=o.s;
  c.fillStyle='rgba(8,26,20,.30)';c.beginPath();c.ellipse(x+10*s,y+40*s,58*s,13*s,0,0,7);c.fill();
  const wall=['#f0dfba','#e8d3ac','#f4e6c8'][Math.floor(o.roof*3)];
  c.fillStyle=wall;c.fillRect(x-44*s,y-12*s,88*s,50*s);
  c.fillStyle='rgba(120,84,48,.35)';for(let i=0;i<4;i++)c.fillRect(x-44*s,y+(2+i*11)*s,88*s,2*s);
  c.fillStyle='#8a6a4a';c.fillRect(x+24*s,y-58*s,12*s,26*s);
  c.fillStyle='rgba(240,240,240,.55)';for(let i=0;i<3;i++){c.beginPath();c.arc(x+(30+i*5)*s,y-(64+i*11)*s,(5+i*3)*s,0,7);c.fill();}
  const roof=['#a84a34','#33566e','#b97f2c','#6e4462'][Math.floor(o.roof*4)];
  c.fillStyle=roof;c.beginPath();c.moveTo(x-56*s,y-10*s);c.lineTo(x,y-58*s);c.lineTo(x+56*s,y-10*s);c.closePath();c.fill();
  c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=2*s;
  for(let i=1;i<4;i++){c.beginPath();c.moveTo(x-56*s+14*i*s,y-10*s-12*i*s);c.lineTo(x+56*s-14*i*s,y-10*s-12*i*s);c.stroke();}
  glow(c,x-25*s,y+12*s,30*s,'255,205,110',.5);glow(c,x+25*s,y+12*s,30*s,'255,205,110',.5);
  c.fillStyle='#ffe2a0';c.fillRect(x-33*s,y+3*s,16*s,18*s);c.fillRect(x+17*s,y+3*s,16*s,18*s);
  c.strokeStyle='#6b4a2b';c.lineWidth=2*s;c.strokeRect(x-33*s,y+3*s,16*s,18*s);c.strokeRect(x+17*s,y+3*s,16*s,18*s);
  c.beginPath();c.moveTo(x-25*s,y+3*s);c.lineTo(x-25*s,y+21*s);c.moveTo(x+25*s,y+3*s);c.lineTo(x+25*s,y+21*s);c.stroke();
  c.fillStyle='#5b3a24';rr(c,x-10*s,y+6*s,20*s,32*s,8*s);c.fill();
  c.fillStyle='#ffd166';c.beginPath();c.arc(x+5*s,y+23*s,2.4*s,0,7);c.fill();
  // porch lantern
  glow(c,x+16*s,y+2*s,26*s,'255,196,86',.55);
  c.fillStyle='#ffd98a';rr(c,x+12*s,y-5*s,8*s,11*s,2*s);c.fill();
}
function label(c,x,y,l){const s=l.icon+' '+l.name;c.font='700 15px Georgia,serif';const w=c.measureText(s).width+34;
  panel(c,x-w/2,y,w,30,.78);text(c,s,x,y+20,15,'#ffe9a8','center',true);}
function drawLandmark(c,x,y,l,t){
  c.fillStyle='rgba(8,26,20,.32)';c.beginPath();c.ellipse(x+12,y+48,86,16,0,0,7);c.fill();
  if(l.kind==='castle'){c.save();c.translate(x,y+48);c.scale(.8,.8);c.translate(-x,-(y+48));
    c.fillStyle='#8d99a6';c.fillRect(x-78,y-70,156,118);
    c.fillStyle='#7c8896';for(let i=0;i<7;i++)c.fillRect(x-78+i*24,y-86,15,18);
    for(const dx of [-92,92]){c.fillStyle='#98a5b2';c.fillRect(x+dx-24,y-150,48,198);
      c.fillStyle='#33566e';c.beginPath();c.moveTo(x+dx-34,y-148);c.lineTo(x+dx,y-208);c.lineTo(x+dx+34,y-148);c.fill();
      glow(c,x+dx,y-112,34,'255,205,110',.55);c.fillStyle='#ffe2a0';rr(c,x+dx-7,y-124,14,24,7);c.fill();}
    c.fillStyle='#a7b3bf';c.fillRect(x-30,y-196,60,244);
    c.fillStyle='#7d2e2e';c.beginPath();c.moveTo(x-42,y-194);c.lineTo(x,y-262);c.lineTo(x+42,y-194);c.fill();
    const wv=Math.sin(t/280)*5;
    c.fillStyle='#c0392b';c.beginPath();c.moveTo(x,y-262);c.lineTo(x+52,y-248+wv);c.lineTo(x,y-232);c.fill();
    glow(c,x,y-150,52,'255,214,130',.6);
    c.fillStyle='#ffe9a8';c.beginPath();c.arc(x,y-150,17,0,7);c.fill();
    c.strokeStyle='#8a6a2e';c.lineWidth=3;c.beginPath();c.arc(x,y-150,17,0,7);c.stroke();
    c.fillStyle='#4a3520';rr(c,x-22,y-6,44,54,20);c.fill();
    c.strokeStyle='#c9ab74';c.lineWidth=3;c.beginPath();c.moveTo(x,y-6);c.lineTo(x,y+48);c.stroke();
    for(const dx of [-58,58]){glow(c,x+dx,y-28,36,'255,205,110',.5);c.fillStyle='#ffe2a0';rr(c,x+dx-7,y-40,14,24,7);c.fill();}c.restore();
  }else if(l.kind==='shrine'){
    c.fillStyle='#cfd8d2';c.fillRect(x-72,y+30,144,18);
    for(const dx of [-56,56]){c.fillStyle='#e6ece6';c.fillRect(x+dx-11,y-104,22,138);
      c.fillStyle='#9fb4ac';c.fillRect(x+dx-16,y-114,32,12);}
    c.strokeStyle='#eef3ec';c.lineWidth=17;c.beginPath();c.arc(x,y-104,62,Math.PI,0);c.stroke();
    // crescent moon
    glow(c,x,y-196,74,'210,230,255',.55);
    c.fillStyle='#f4ecd2';c.beginPath();c.arc(x,y-196,34,0,7);c.fill();
    c.fillStyle='rgba(70,110,110,.0)';c.globalCompositeOperation='destination-out';
    c.beginPath();c.arc(x+17,y-206,30,0,7);c.fill();c.globalCompositeOperation='source-over';
    // reflecting pool
    c.fillStyle='rgba(110,190,225,.8)';c.beginPath();c.ellipse(x,y+66,86,20,0,0,7);c.fill();
    c.fillStyle='rgba(244,236,210,.75)';c.beginPath();c.ellipse(x+8,y+62,26,6,0,0,7);c.fill();
    for(const dx of [-84,84]){glow(c,x+dx,y-16,40,'190,220,255',.5);c.fillStyle='#dceeff';rr(c,x+dx-8,y-30,16,22,4);c.fill();}
  }else if(l.kind==='lighthouse'){
    const ang=Math.sin(t/1600)*.5;
    c.save();c.translate(x,y-168);c.rotate(ang);
    const bg=c.createLinearGradient(0,0,330,0);bg.addColorStop(0,'rgba(255,236,170,.55)');bg.addColorStop(1,'rgba(255,236,170,0)');
    c.fillStyle=bg;c.beginPath();c.moveTo(0,0);c.lineTo(330,-42);c.lineTo(330,42);c.fill();c.restore();
    for(let i=0;i<5;i++){c.fillStyle=i%2?'#c0392b':'#f2ead8';
      const w0=44-i*4,w1=44-(i+1)*4;c.beginPath();
      c.moveTo(x-w0,y+46-i*40);c.lineTo(x-w1,y+6-i*40);c.lineTo(x+w1,y+6-i*40);c.lineTo(x+w0,y+46-i*40);c.fill();}
    glow(c,x,y-168,58,'255,230,160',.7);c.fillStyle='#ffeeb8';c.beginPath();c.arc(x,y-168,16,0,7);c.fill();
    c.fillStyle='#33566e';c.beginPath();c.moveTo(x-26,y-180);c.lineTo(x,y-214);c.lineTo(x+26,y-180);c.fill();
  }else if(l.kind==='windmill'){
    // wheat field
    c.strokeStyle='rgba(232,196,110,.85)';c.lineWidth=3;
    for(let i=0;i<26;i++){const fx=x-130+hash(i,x)*260,fy=y+34+hash(y,i)*44;
      c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(fx+4,fy-20,fx+9,fy-32);c.stroke();
      c.fillStyle='#e8c46e';c.beginPath();c.ellipse(fx+10,fy-34,4,8,.6,0,7);c.fill();}
    c.fillStyle='#e8dcc0';c.beginPath();c.moveTo(x-36,y+48);c.lineTo(x-17,y-104);c.lineTo(x+17,y-104);c.lineTo(x+36,y+48);c.fill();
    c.fillStyle='rgba(140,105,65,.4)';c.beginPath();c.moveTo(x,y-104);c.lineTo(x+17,y-104);c.lineTo(x+36,y+48);c.lineTo(x,y+48);c.fill();
    c.fillStyle='#8a4b2e';c.beginPath();c.moveTo(x-26,y-102);c.lineTo(x,y-138);c.lineTo(x+26,y-102);c.fill();
    glow(c,x,y-56,36,'255,205,110',.55);c.fillStyle='#ffe2a0';rr(c,x-8,y-68,16,24,8);c.fill();
    c.fillStyle='#5b3a24';rr(c,x-11,y+12,22,36,10);c.fill();
    c.save();c.translate(x,y-112);c.rotate(t/1500);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);
      c.fillStyle='#fff3d6';c.beginPath();c.moveTo(0,0);c.lineTo(96,-13);c.lineTo(96,13);c.closePath();c.fill();
      c.strokeStyle='#c9ab74';c.lineWidth=2;c.stroke();}
    c.restore();c.fillStyle='#7d2e2e';c.beginPath();c.arc(x,y-112,10,0,7);c.fill();
  }else if(l.kind==='peak'){
    for(const [dx,s,col] of [[-120,.62,'#6d7f8f'],[120,.72,'#76899a'],[0,1,'#8496a6']]){
      c.fillStyle=col;c.beginPath();c.moveTo(x+dx-130*s,y+56);c.lineTo(x+dx,y-196*s);c.lineTo(x+dx+130*s,y+56);c.fill();
      c.fillStyle='rgba(255,255,255,.92)';c.beginPath();
      c.moveTo(x+dx-40*s,y-128*s);c.lineTo(x+dx,y-196*s);c.lineTo(x+dx+40*s,y-128*s);
      c.lineTo(x+dx+16*s,y-108*s);c.lineTo(x+dx,y-124*s);c.lineTo(x+dx-18*s,y-106*s);c.fill();}
    glow(c,x,y-206,44,'255,220,160',.5);
    c.fillStyle='#c0392b';c.beginPath();c.moveTo(x,y-196);c.lineTo(x+38,y-186+Math.sin(t/300)*3);c.lineTo(x,y-174);c.fill();
  }else if(l.kind==='falls'){
    // layered cliffs
    for(const [dx,w,h,col] of [[-96,84,210,'#5d6b74'],[96,84,196,'#66757f'],[0,150,238,'#74828c']]){
      c.fillStyle=col;c.beginPath();c.moveTo(x+dx-w/2,y+58);c.lineTo(x+dx-w/2+12,y+58-h);c.lineTo(x+dx+w/2-12,y+58-h);c.lineTo(x+dx+w/2,y+58);c.fill();}
    c.fillStyle='rgba(90,140,80,.8)';c.beginPath();c.ellipse(x,y-176,86,18,0,0,7);c.fill();
    const g=c.createLinearGradient(x,y-178,x,y+62);
    g.addColorStop(0,'#dff4ff');g.addColorStop(.5,'#8fd0f2');g.addColorStop(1,'#4aa3d8');
    c.fillStyle=g;c.beginPath();c.moveTo(x-30,y-176);c.lineTo(x+30,y-176);c.lineTo(x+42,y+58);c.lineTo(x-42,y+58);c.fill();
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=4;
    for(let i=-2;i<3;i++){c.setLineDash([26,20]);c.lineDashOffset=-t/14-i*9;
      c.beginPath();c.moveTo(x+i*13,y-172);c.lineTo(x+i*17,y+54);c.stroke();}
    c.setLineDash([]);
    // mist + pool + faint rainbow
    c.fillStyle='rgba(150,210,240,.85)';c.beginPath();c.ellipse(x,y+70,108,24,0,0,7);c.fill();
    for(let i=0;i<7;i++){c.fillStyle=`rgba(255,255,255,${.34-i*.035})`;
      c.beginPath();c.ellipse(x+(hash(i,t|0)-.5)*90,y+52-i*7,44-i*3,13,0,0,7);c.fill();}
    for(const [r,col] of [[118,'rgba(255,120,120,.30)'],[106,'rgba(255,205,110,.30)'],[94,'rgba(140,220,160,.30)']]){
      c.strokeStyle=col;c.lineWidth=9;c.beginPath();c.arc(x,y+66,r,Math.PI*1.08,Math.PI*1.72);c.stroke();}
  }else if(l.kind==='harbor'){
    c.fillStyle='#7a5a36';for(let i=0;i<6;i++)c.fillRect(x-108+i*38,y+22,32,14);
    c.fillStyle='#5b3a24';for(const dx of [-96,-34,34,96])c.fillRect(x+dx,y+34,10,30);
    c.fillStyle='#8a4b2e';c.beginPath();c.moveTo(x-72,y+16);c.lineTo(x+72,y+16);c.lineTo(x+42,y+52);c.lineTo(x-42,y+52);c.fill();
    c.strokeStyle='#5b3a24';c.lineWidth=6;c.beginPath();c.moveTo(x,y+14);c.lineTo(x,y-118);c.stroke();
    c.fillStyle='#fff3d6';c.beginPath();c.moveTo(x+4,y-114);c.quadraticCurveTo(x+66,y-60,x+4,y-2);c.fill();
    c.fillStyle='#c9d8e2';c.beginPath();c.moveTo(x-4,y-100);c.quadraticCurveTo(x-48,y-56,x-4,y-8);c.fill();
    glow(c,x+58,y-6,34,'255,205,110',.6);c.fillStyle='#ffd98a';rr(c,x+51,y-16,14,18,4);c.fill();
    c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2.5;
    for(let i=0;i<3;i++){c.beginPath();c.arc(x-70+i*56,y-128+Math.sin(t/420+i)*5,11,Math.PI*1.15,Math.PI*1.85);c.stroke();}
  }else if(l.kind==='market'){
    for(const [dx,col] of [[-86,'#c0392b'],[0,'#2e7d6b'],[86,'#b97f2c']]){
      c.fillStyle='#7a5a36';c.fillRect(x+dx-46,y+2,92,44);
      c.fillStyle=col;for(let i=0;i<5;i++){c.beginPath();
        c.moveTo(x+dx-54+i*22,y+4);c.lineTo(x+dx-43+i*22,y-34);c.lineTo(x+dx-32+i*22,y+4);c.fill();}
      glow(c,x+dx,y+20,42,'255,205,110',.45);
      c.fillStyle='#ffd166';for(let i=0;i<4;i++){c.beginPath();c.arc(x+dx-30+i*20,y+22,7,0,7);c.fill();}}
    c.strokeStyle='rgba(255,220,150,.8)';c.lineWidth=2;
    c.beginPath();c.moveTo(x-140,y-52);c.quadraticCurveTo(x,y-18,x+140,y-52);c.stroke();
    for(let i=0;i<9;i++){const px=x-128+i*32,py=y-46+Math.sin(i/8*Math.PI)*20;
      glow(c,px,py+8,20,'255,205,110',.55);c.fillStyle=['#ff9ebb','#ffd166','#9be2c9'][i%3];
      c.beginPath();c.ellipse(px,py+8,6,8,0,0,7);c.fill();}
  }else if(l.kind==='ruins'){
    for(const [dx,h] of [[-92,120],[-46,168],[0,92],[46,150],[92,110]]){
      c.fillStyle='#b9b2a0';c.fillRect(x+dx-14,y+48-h,28,h);
      c.fillStyle='rgba(90,140,80,.75)';c.beginPath();c.ellipse(x+dx,y+48-h,17,8,0,0,7);c.fill();
      c.strokeStyle='rgba(90,80,60,.5)';c.lineWidth=2;
      for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+dx-14,y+48-h*i/4);c.lineTo(x+dx+14,y+48-h*i/4);c.stroke();}}
    c.fillStyle='#a39a86';c.fillRect(x-120,y+44,240,16);
    glow(c,x,y-6,56,'170,230,200',.4);
    c.fillStyle='#c9f2dc';c.beginPath();c.arc(x,y-16+Math.sin(t/500)*5,9,0,7);c.fill();
  }else if(l.kind==='grove'){
    for(const dx of [-78,78])drawTree(c,x+dx,y+26,{s:1.55,hue:.5},t);
    c.strokeStyle='#54381f';c.lineWidth=13;c.lineCap='round';
    c.beginPath();c.moveTo(x-78,y-52);c.quadraticCurveTo(x,y-128,x+78,y-52);c.stroke();
    for(let i=0;i<11;i++){const px=x-72+i*14.4,py=y-66-Math.sin(i/10*Math.PI)*44;
      glow(c,px,py+16,22,'255,205,110',.5);c.fillStyle='#ffd98a';rr(c,px-5,py+8,10,14,3);c.fill();}
    glow(c,x,y+6,66,'255,220,150',.4);
  }else if(l.kind==='bridge'){
    c.strokeStyle='#8a6a44';c.lineWidth=17;c.lineCap='round';
    c.beginPath();c.moveTo(x-150,y+40);c.quadraticCurveTo(x,y-34,x+150,y+40);c.stroke();
    c.strokeStyle='#c9ab74';c.lineWidth=5;
    c.beginPath();c.moveTo(x-150,y+16);c.quadraticCurveTo(x,y-56,x+150,y+16);c.stroke();
    for(let i=0;i<9;i++){const px=x-132+i*33,py=y+26-Math.sin(i/8*Math.PI)*52;
      c.strokeStyle='#6b4a2b';c.lineWidth=5;c.beginPath();c.moveTo(px,py+22);c.lineTo(px,py-14);c.stroke();}
    for(const dx of [-132,132]){glow(c,x+dx,y-6,38,'255,205,110',.55);
      c.fillStyle='#ffd98a';rr(c,x+dx-8,y-20,16,22,4);c.fill();}
    // willow curtain
    c.strokeStyle='rgba(90,160,90,.75)';c.lineWidth=3.5;
    for(let i=0;i<14;i++){const px=x-120+i*18;
      c.beginPath();c.moveTo(px,y-44);c.quadraticCurveTo(px+8,y+6,px+2,y+44+hash(i,x)*22);c.stroke();}
  }else{ // village well + lantern ring
    c.fillStyle='#9aa7b4';c.beginPath();c.ellipse(x,y+26,44,17,0,0,7);c.fill();
    c.fillStyle='#4a7d9e';c.beginPath();c.ellipse(x,y+22,34,12,0,0,7);c.fill();
    c.fillStyle='#6b4a2b';c.fillRect(x-40,y-52,8,74);c.fillRect(x+32,y-52,8,74);
    c.fillStyle='#a84a34';c.beginPath();c.moveTo(x-54,y-50);c.lineTo(x,y-86);c.lineTo(x+54,y-50);c.fill();
    glow(c,x,y-30,54,'255,205,110',.6);c.fillStyle='#ffd98a';rr(c,x-9,y-44,18,24,5);c.fill();
  }
  label(c,x,y+62,l);
}
export function drawPerson(c,x,y,color,name,t,hero=false){
  const bob=Math.sin(t/240+x)*2;
  c.fillStyle='rgba(8,26,20,.32)';c.beginPath();c.ellipse(x+5,y+34,23,8,0,0,7);c.fill();
  if(hero)glow(c,x+27,y+10+bob,58,'255,205,110',.55);
  // cloak with flowing hem + scarf
  c.fillStyle=color;c.beginPath();
  c.moveTo(x-15,y-8+bob);c.quadraticCurveTo(x-20,y+22+bob,x-17,y+34);
  c.quadraticCurveTo(x-6,y+28,x,y+35);c.quadraticCurveTo(x+7,y+28,x+17,y+34);
  c.quadraticCurveTo(x+20,y+20+bob,x+15,y-8+bob);c.closePath();c.fill();
  c.fillStyle='rgba(0,0,0,.20)';c.beginPath();c.moveTo(x,y-8+bob);c.lineTo(x+15,y-8+bob);
  c.quadraticCurveTo(x+20,y+20+bob,x+17,y+34);c.quadraticCurveTo(x+7,y+28,x,y+35);c.fill();
  c.strokeStyle=hero?'#e8b64c':'rgba(255,255,255,.35)';c.lineWidth=3;
  c.beginPath();c.moveTo(x-11,y+2+bob);c.quadraticCurveTo(x,y+9+bob,x+11,y+2+bob);c.stroke();
  const sway=Math.sin(t/300+x)*5;
  c.fillStyle=hero?'#c0392b':'rgba(240,230,210,.8)';
  c.beginPath();c.moveTo(x-8,y-14+bob);c.quadraticCurveTo(x-26+sway,y-2+bob,x-30+sway,y+14+bob);
  c.quadraticCurveTo(x-16,y+10+bob,x-6,y+2+bob);c.fill();
  // hood + face
  c.fillStyle=hero?'#24425e':color;c.beginPath();c.arc(x,y-22+bob,16,0,7);c.fill();
  c.fillStyle='#f0c8a0';c.beginPath();c.arc(x,y-19+bob,11.5,0,7);c.fill();
  c.fillStyle=hero?'#24425e':'#3a2c22';c.beginPath();c.arc(x,y-25+bob,12,Math.PI*.95,Math.PI*2.05);c.fill();
  c.fillStyle='#3a2c22';c.beginPath();c.arc(x-4,y-19+bob,1.7,0,7);c.arc(x+4,y-19+bob,1.7,0,7);c.fill();
  c.strokeStyle='rgba(120,70,50,.8)';c.lineWidth=1.6;
  c.beginPath();c.arc(x,y-14+bob,4,.2,Math.PI-.2);c.stroke();
  if(hero){
    // lantern on a short staff
    c.strokeStyle='#6b4a2b';c.lineWidth=3.5;c.beginPath();c.moveTo(x+15,y+2+bob);c.lineTo(x+27,y-8+bob);c.stroke();
    c.fillStyle='#ffd98a';rr(c,x+19,y-6+bob,16,21,5);c.fill();
    c.strokeStyle='#8a6a2e';c.lineWidth=2;c.strokeRect(x+19,y-6+bob,16,21);
    c.fillStyle='#fff3c8';c.beginPath();c.arc(x+27,y+4+bob,5,0,7);c.fill();
    c.strokeStyle='rgba(255,209,102,.85)';c.lineWidth=2.5;
    c.beginPath();c.ellipse(x,y+36,30+Math.sin(t/280)*3,10,0,0,7);c.stroke();
  }
  if(name){c.font='700 14px Georgia,serif';const w=c.measureText(name).width+30;
    panel(c,x-w/2,y-78,w,28,.8);text(c,name,x,y-59,14,'#fff','center',true);}
}
export function drawHorse(c,x,y,t,label=true){
  const bob=Math.sin(t/170)*3, gait=Math.sin(t/170);
  c.fillStyle='rgba(8,26,20,.32)';c.beginPath();c.ellipse(x+8,y+46,60,12,0,0,7);c.fill();
  // tail
  c.strokeStyle='#4a2f1a';c.lineWidth=9;c.lineCap='round';
  c.beginPath();c.moveTo(x-52,y-8+bob);c.quadraticCurveTo(x-74,y+16+bob,x-66+Math.sin(t/300)*6,y+42);c.stroke();
  // legs, 4-phase gait
  c.strokeStyle='#6e4526';c.lineWidth=8;
  [[-36,0],[-20,Math.PI],[26,Math.PI],[42,0]].forEach(([dx,ph])=>{
    const sw=Math.sin(t/170+ph)*11;
    c.beginPath();c.moveTo(x+dx,y+16+bob);c.quadraticCurveTo(x+dx+sw*.4,y+34,x+dx+sw,y+50);c.stroke();
    c.fillStyle='#3a2818';c.beginPath();c.ellipse(x+dx+sw,y+51,6,3.4,0,0,7);c.fill();});
  // body with shading
  const bg=c.createLinearGradient(x,y-30,x,y+30);
  bg.addColorStop(0,'#a06a3c');bg.addColorStop(.55,'#8a5a34');bg.addColorStop(1,'#6e4526');
  c.fillStyle=bg;c.beginPath();c.ellipse(x,y+bob,56,26,0,0,7);c.fill();
  c.fillStyle='rgba(255,220,170,.25)';c.beginPath();c.ellipse(x-8,y-13+bob,38,11,-.12,0,7);c.fill();
  // neck + head + ears + mane
  c.fillStyle='#8a5a34';c.beginPath();
  c.moveTo(x+34,y-16+bob);c.quadraticCurveTo(x+56,y-44+bob,x+72,y-42+bob);
  c.lineTo(x+88,y-24+bob);c.quadraticCurveTo(x+76,y-10+bob,x+58,y-8+bob);
  c.quadraticCurveTo(x+46,y+2+bob,x+38,y+8+bob);c.closePath();c.fill();
  c.fillStyle='#a97a4c';c.beginPath();c.ellipse(x+84,y-20+bob,13,8,-.5,0,7);c.fill();
  c.fillStyle='#3a2818';c.beginPath();c.arc(x+90,y-18+bob,2.4,0,7);c.fill();
  c.beginPath();c.arc(x+66,y-34+bob,3.2,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(x+67,y-35+bob,1.2,0,7);c.fill();
  for(const dx of [52,62]){c.fillStyle='#7a4e2c';c.beginPath();
    c.moveTo(x+dx,y-42+bob);c.lineTo(x+dx+4,y-58+bob);c.lineTo(x+dx+10,y-42+bob);c.fill();}
  c.fillStyle='#4a2f1a';c.beginPath();
  c.moveTo(x+56,y-52+bob);c.quadraticCurveTo(x+34,y-34+bob,x+30,y-2+bob);
  c.quadraticCurveTo(x+42,y-16+bob,x+48,y-30+bob);c.quadraticCurveTo(x+52,y-42+bob,x+56,y-52+bob);c.fill();
  // patterned saddle blanket + saddle
  c.fillStyle='#7d2e4e';rr(c,x-24,y-22+bob,48,30,7);c.fill();
  c.fillStyle='#e8b64c';for(let i=0;i<4;i++){c.save();c.translate(x-15+i*11,y-6+bob);c.rotate(Math.PI/4);c.fillRect(-3.4,-3.4,6.8,6.8);c.restore();}
  c.fillStyle='#5b3a24';rr(c,x-17,y-30+bob,36,15,7);c.fill();
  c.strokeStyle='#c9ab74';c.lineWidth=2.5;c.beginPath();c.moveTo(x+66,y-28+bob);c.quadraticCurveTo(x+30,y-16+bob,x+6,y-24+bob);c.stroke();
  if(label){c.font='700 14px Georgia,serif';const s='Briar · E to ride',w=c.measureText(s).width+30;
    panel(c,x-w/2,y-104,w,28,.8);text(c,s,x,y-85,14,'#ffe9a8','center',true);}
}
export function drawRoute(c,cam,route,t){
  glow(c,route[route.length-1].x-cam.x,route[route.length-1].y-cam.y-64,52,'255,205,110',.5);
  c.strokeStyle='rgba(255,209,102,.95)';c.lineWidth=5;c.setLineDash([2,17]);c.lineDashOffset=-t/30;c.lineCap='round';
  c.beginPath();route.forEach((p,i)=>{const x=p.x-cam.x,y=p.y-cam.y;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();c.setLineDash([]);
  const end=route[route.length-1],x=end.x-cam.x,y=end.y-cam.y-64+Math.sin(t/260)*6;
  c.fillStyle='#ffd166';c.beginPath();c.arc(x,y,15,0,7);c.fill();
  c.strokeStyle='#8a6a2e';c.lineWidth=2.5;c.stroke();
  text(c,'!',x,y+7,20,'#5b3a00','center',true);
}
export function drawHud(c,state,quest,dist){
  // slim translucent HUD
  panel(c,14,12,218,68,.72);
  c.fillStyle='#2e6e8e';c.beginPath();c.arc(46,46,21,0,7);c.fill();
  c.fillStyle='#f0c8a0';c.beginPath();c.arc(46,41,11,0,7);c.fill();
  c.fillStyle='#24425e';c.beginPath();c.arc(46,34,11,Math.PI,0);c.fill();
  glow(c,62,58,16,'255,205,110',.6);c.fillStyle='#ffd98a';rr(c,58,52,8,12,3);c.fill();
  text(c,'Wren, Lantern-Bearer',76,36,16,'#fff','left',true);
  text(c,state.riding?'Riding Briar':'On Foot',76,54,12,'#cfe3c8');
  rr(c,76,61,140,8,4);c.fillStyle='#5a2e2e';c.fill();rr(c,76,61,140*state.hp/120,8,4);c.fillStyle='#e05252';c.fill();
  text(c,`HP ${state.hp} / 120`,146,69,10,'#fff','center',true);
  panel(c,14,86,218,72,.72);
  text(c,'★ QUEST '+(state.quest+1)+' / 6',26,106,12,'#ffd166','left',true);
  text(c,quest.title,26,128,18,'#fff','left',true);
  text(c,'◆ '+quest.text,26,146,10.5,'#e8f0e0');
  
  panel(c,14,164,104,27,.72);text(c,'◉ '+state.coins+' coins',66,182,13,'#ffe9a8','center',true);
  panel(c,124,164,108,27,.72);text(c,'✦ '+state.lit+' / 12',178,182,13,'#ffe9a8','center',true);
  panel(c,540,10,200,27,.62);text(c,'NW    N    NE',640,29,13,'#fff','center',true);
  c.fillStyle='#ffd166';c.beginPath();c.moveTo(640,35);c.lineTo(634,45);c.lineTo(646,45);c.fill();
  const mx=1196,my=76,mr=54;
  c.save();c.beginPath();c.arc(mx,my,mr,0,7);c.clip();
  const mg=c.createRadialGradient(mx,my,8,mx,my,mr);
  mg.addColorStop(0,'#6f9e58');mg.addColorStop(1,'#3f6b4a');c.fillStyle=mg;c.fillRect(mx-mr,my-mr,mr*2,mr*2);
  c.strokeStyle='rgba(110,190,225,.9)';c.lineWidth=6;c.beginPath();
  [[4200,900],[4200,2400],[2750,3650],[1500,4200]].forEach((p,i)=>{
    const x=mx-mr+p[0]/WORLD.w*mr*2,y=my-mr+p[1]/WORLD.h*mr*2;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();
  c.strokeStyle='#d8bd8a';c.lineWidth=4;
  for(const road of ROADS){c.beginPath();road.forEach((p,i)=>{const x=mx-mr+p[0]/WORLD.w*mr*2,y=my-mr+p[1]/WORLD.h*mr*2;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();}
  for(const l of LANDMARKS){c.fillStyle='#fff3d6';c.beginPath();c.arc(mx-mr+l.x/WORLD.w*mr*2,my-mr+l.y/WORLD.h*mr*2,3.6,0,7);c.fill();}
  glow(c,mx-mr+state.x/WORLD.w*mr*2,my-mr+state.y/WORLD.h*mr*2,20,'255,209,102',.7);
  c.fillStyle='#ffd166';c.beginPath();c.arc(mx-mr+state.x/WORLD.w*mr*2,my-mr+state.y/WORLD.h*mr*2,6,0,7);c.fill();
  c.restore();c.strokeStyle='#e8c97a';c.lineWidth=3.5;c.beginPath();c.arc(mx,my,mr,0,7);c.stroke();
  text(c,'N',mx,my-mr-7,16,'#fff','center',true);
  panel(c,1138,136,116,25,.72);text(c,'M · Map',1196,153,12,'#ffe9a8','center',true);
  const items=[['1','Tonic'],['2','Swift'],['3','Bomb'],['4','Bread'],['F','Attack'],['E','Interact']];
  items.forEach((it,i)=>{const x=506+i*46;panel(c,x,672,40,40,.72);
    text(c,it[0],x+20,690,14,'#ffd166','center',true);text(c,it[1],x+20,706,9.5,'#fff','center');});
  panel(c,1018,680,248,30,.62);text(c,'WASD · F attack · E ride · M map',1142,700,12,'#fff','center');
}
export function drawTitle(c){
  const g=c.createLinearGradient(0,58,0,168);
  g.addColorStop(0,'rgba(10,24,22,0)');g.addColorStop(.5,'rgba(10,24,22,.66)');g.addColorStop(1,'rgba(10,24,22,0)');
  c.fillStyle=g;c.fillRect(0,58,1280,112);
  text(c,'A U R E L I A   V A L E',640,116,42,'#fff7e0','center',true);
  text(c,'✦  dusk lantern vale  ·  5 biomes  ·  12 landmarks  ·  ride anywhere  ✦',640,146,16.5,'#ffd166','center');
}
export function drawMap(c,state,quest){
  c.fillStyle='rgba(8,18,20,.74)';c.fillRect(0,0,1280,720);
  rr(c,190,56,900,608,22);c.fillStyle='#e9d9ae';c.fill();c.strokeStyle='#8a6a3e';c.lineWidth=5;c.stroke();
  rr(c,206,72,868,576,16);c.strokeStyle='rgba(138,106,62,.5)';c.lineWidth=2;c.stroke();
  text(c,'AURELIA VALE — PARCHMENT MAP',640,106,29,'#5b3a1e','center',true);
  text(c,'✦ dusk lantern vale ✦',640,130,15,'#8a6a3e','center');
  const X=x=>240+x/WORLD.w*800, Y=y=>148+y/WORLD.h*448;
  // biome washes
  for(const [bx,by,r,col] of [[1500,3300,150,'rgba(120,170,90,.35)'],[2000,1300,150,'rgba(60,130,90,.35)'],
    [900,4300,140,'rgba(110,180,205,.4)'],[5600,700,150,'rgba(210,228,238,.55)'],[5400,3000,160,'rgba(205,150,90,.4)']]){
    c.fillStyle=col;c.beginPath();c.ellipse(X(bx),Y(by),r*.62,r*.44,0,0,7);c.fill();}
  c.strokeStyle='#6db3d8';c.lineWidth=15;c.lineCap='round';c.beginPath();
  [[4200,900],[4200,2400],[2750,3650],[1500,4200]].forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke();
  c.strokeStyle='#b98d54';c.lineWidth=6;
  for(const road of ROADS){c.beginPath();road.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke();}
  for(const l of LANDMARKS){glow(c,X(l.x),Y(l.y),22,'255,205,110',.5);
    c.fillStyle='#7d2e2e';c.beginPath();c.arc(X(l.x),Y(l.y),7,0,7);c.fill();
    text(c,l.icon+' '+l.name,X(l.x),Y(l.y)-13,14.5,'#4a2f18','center',true);}
  c.fillStyle='#ffd166';c.strokeStyle='#5b3a00';c.lineWidth=3;
  c.beginPath();c.arc(X(state.x),Y(state.y),11,0,7);c.fill();c.stroke();
  text(c,'YOU',X(state.x),Y(state.y)+32,14,'#5b3a00','center',true);
  text(c,'Quest: '+quest.title+' — '+quest.text,640,640,18,'#5b3a1e','center',true);
}
export function drawBanner(c,msg){
  c.font='700 16.5px Georgia,serif';const w=Math.min(860,c.measureText(msg).width+52);
  panel(c,640-w/2,622,w,34,.78);text(c,msg,640,645,15,'#fff7e0','center',true);
}


export function drawEnemy(c,x,y,e,t){
  const bob=Math.sin(t/190+x*.02)*3, hurt=e.flash>0;
  c.fillStyle='rgba(0,0,0,.34)';c.beginPath();c.ellipse(x+5,y+34,34,10,0,0,7);c.fill();
  if(e.kind==='wolf'){
    c.strokeStyle=hurt?'#fff':'#d9e8ee';c.lineWidth=8;c.lineCap='round';
    for(const dx of [-24,-10,18,30]){c.beginPath();c.moveTo(x+dx,y+12+bob);c.lineTo(x+dx+Math.sin(t/130+dx)*7,y+38);c.stroke();}
    const g=c.createLinearGradient(x,y-28,x,y+24);g.addColorStop(0,hurt?'#fff':'#eef7fa');g.addColorStop(1,'#7fa3b5');
    c.fillStyle=g;c.beginPath();c.ellipse(x,y+bob,43,23,0,0,7);c.fill();
    c.beginPath();c.moveTo(x+28,y-12+bob);c.lineTo(x+58,y-24+bob);c.lineTo(x+72,y-6+bob);c.lineTo(x+48,y+8+bob);c.closePath();c.fill();
    c.fillStyle='#5d7f92';for(const dx of [42,54]){c.beginPath();c.moveTo(x+dx,y-24+bob);c.lineTo(x+dx+5,y-42+bob);c.lineTo(x+dx+12,y-23+bob);c.fill();}
    c.strokeStyle='#a9c6d4';c.lineWidth=9;c.beginPath();c.moveTo(x-40,y-6+bob);c.quadraticCurveTo(x-68,y+8+bob,x-60,y+30);c.stroke();
    c.fillStyle='#12384a';c.beginPath();c.arc(x+57,y-15+bob,3.4,0,7);c.fill();
    c.fillStyle='#fff';for(let i=0;i<3;i++){c.beginPath();c.moveTo(x+60+i*6,y+1+bob);c.lineTo(x+63+i*6,y+11+bob);c.lineTo(x+66+i*6,y+1+bob);c.fill();}
  }else if(e.kind==='imp'||e.kind==='brute'){
    const k=e.kind==='brute'?1.35:1;
    glow(c,x,y,58*k,'255,105,35',.48);
    c.fillStyle=hurt?'#c65a35':'#5a241c';c.beginPath();c.ellipse(x,y+8+bob,27*k,34*k,0,0,7);c.fill();
    c.fillStyle=hurt?'#e88a55':'#a83a20';c.beginPath();c.arc(x,y-28*k+bob,22*k,0,7);c.fill();
    c.fillStyle='#2b1712';for(const dx of [-18,18]){c.beginPath();c.moveTo(x+dx*k,y-42*k+bob);c.quadraticCurveTo(x+(dx*1.8)*k,y-72*k+bob,x+(dx*.7)*k,y-50*k+bob);c.fill();}
    c.fillStyle='#ffd166';c.beginPath();c.arc(x-8*k,y-30*k+bob,3.4*k,0,7);c.arc(x+8*k,y-30*k+bob,3.4*k,0,7);c.fill();
    c.strokeStyle=hurt?'#e88a55':'#7d2e1d';c.lineWidth=9*k;c.lineCap='round';
    c.beginPath();c.moveTo(x-24*k,y+bob);c.lineTo(x-46*k,y+24*k+Math.sin(t/150)*5);c.moveTo(x+24*k,y+bob);c.lineTo(x+48*k,y-16*k+Math.cos(t/150)*5);c.stroke();
    c.fillStyle='#ff8a3d';for(let i=0;i<7;i++){c.beginPath();c.arc(x+(hash(i,x)-.5)*66*k,y+24*k-hash(y,i)*70*k,2.6,0,7);c.fill();}
  }else{
    glow(c,x,y-8,62,'150,220,255',.42);
    c.fillStyle=hurt?'rgba(255,255,255,.95)':'rgba(190,230,245,.82)';
    c.beginPath();c.moveTo(x-25,y+38);c.quadraticCurveTo(x-34,y-28+bob,x,y-52+bob);c.quadraticCurveTo(x+34,y-28+bob,x+25,y+38);
    c.quadraticCurveTo(x+12,y+24,x,y+40);c.quadraticCurveTo(x-12,y+24,x-25,y+38);c.fill();
    c.fillStyle='#12384a';c.beginPath();c.ellipse(x-9,y-28+bob,4,7,0,0,7);c.ellipse(x+9,y-28+bob,4,7,0,0,7);c.fill();
    c.strokeStyle='rgba(220,248,255,.9)';c.lineWidth=7;c.lineCap='round';
    c.beginPath();c.moveTo(x-22,y-8+bob);c.lineTo(x-48,y+12+Math.sin(t/170)*6);c.moveTo(x+22,y-8+bob);c.lineTo(x+48,y-24+Math.cos(t/170)*6);c.stroke();
  }
  // name + HP, readable but compact
  c.font='700 13px Georgia,serif';const w=Math.max(92,c.measureText(e.name).width+24);
  panel(c,x-w/2,y-92,w,34,.78);text(c,e.name,x,y-74,13,'#fff','center',true);
  rr(c,x-w/2+8,y-68,w-16,6,3);c.fillStyle='#421d1d';c.fill();
  rr(c,x-w/2+8,y-68,(w-16)*Math.max(0,e.hp/e.maxHp),6,3);c.fillStyle='#ffcf5c';c.fill();
}
export function drawCombatFx(c,x,y,t,fx){
  if(!fx)return;
  const p=Math.min(1,Math.max(0,fx.progress??0.45));
  c.save();c.translate(x,y);c.rotate(-.65+p*1.25);
  const g=c.createLinearGradient(24,0,118,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,244,190,.95)');g.addColorStop(1,'rgba(255,170,60,0)');
  c.strokeStyle=g;c.lineWidth=13;c.lineCap='round';c.beginPath();c.arc(0,0,86,-.72,.72);c.stroke();
  c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=4;c.beginPath();c.arc(0,0,92,-.62,.62);c.stroke();c.restore();
  for(let i=0;i<16;i++){const a=hash(i,fx.seed||7)*6.28,d=48+hash(fx.seed||7,i)*76;
    glow(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.62,12,'255,190,80',.55);
    c.fillStyle='#fff0b8';c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.62,2.2,0,7);c.fill();}
  if(fx.damage){c.font='800 30px Georgia,serif';c.textAlign='center';
    c.lineWidth=6;c.strokeStyle='rgba(70,20,0,.85)';c.strokeText('-'+fx.damage,x+92,y-72);
    c.fillStyle='#ffd166';c.fillText('-'+fx.damage,x+92,y-72);}
}
