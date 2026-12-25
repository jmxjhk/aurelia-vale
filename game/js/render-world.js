/* Aurelia Vale — terrain, lake, trees, houses, landmarks, character rendering */
/* ---------- rendering ---------- */
function viewBox(){ return {x:cam.x-W/2-140,y:cam.y-H/2-160,w:W+280,h:H+320}; }
function inView(x,y,vb,m){ return x>vb.x-(m||0)&&x<vb.x+vb.w+(m||0)&&y>vb.y-(m||0)&&y<vb.y+vb.h+(m||0); }
function ellipse(x,y,rx,ry){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); }
function shadow(x,y,rx,ry,a){ ctx.fillStyle='rgba(20,34,22,'+(a||0.28)+')'; ellipse(x,y,rx,ry); ctx.fill(); }
function roundRect(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

function drawGround(vb){
  var TS=36;
  var x0=Math.max(0,Math.floor(vb.x/TS)*TS), y0=Math.max(0,Math.floor(vb.y/TS)*TS);
  var x1=Math.min(WORLD,vb.x+vb.w), y1=Math.min(WORLD,vb.y+vb.h);
  for(var y=y0;y<y1;y+=TS)for(var x=x0;x<x1;x+=TS){
    var c=groundColor(x+TS/2,y+TS/2);
    ctx.fillStyle=css(c); ctx.fillRect(x,y,TS+1,TS+1);
    var h1=hash2(x/TS,y/TS), h2=hash2(y/TS+40,x/TS+7);
    var b=biomeAt(x+30,y+30);
    if(b==='meadow'||b==='forest'){
      ctx.strokeStyle=b==='forest'?'rgba(24,64,34,0.45)':'rgba(52,110,44,0.4)'; ctx.lineWidth=2;
      for(var i=0;i<2;i++){ if(hash2(x*3+i,y*7)>0.8)continue;
        var gx=x+10+hash2(x+i*13,y)*42, gy=y+16+hash2(x,y+i*17)*38;
        ctx.beginPath(); ctx.moveTo(gx,gy); ctx.quadraticCurveTo(gx+2,gy-8,gx+5,gy-11); ctx.stroke();
      }
      if(h1>0.86){ ctx.fillStyle='rgba(255,240,180,0.85)'; ellipse(x+14+h2*34,y+14+h1*30,2.4,2.4); ctx.fill(); }
    }else if(b==='desert'){
      ctx.strokeStyle='rgba(180,130,64,0.4)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(x+6,y+18+h1*26);
      ctx.quadraticCurveTo(x+30,y+10+h1*26,x+54,y+18+h2*22); ctx.stroke();
    }else if(b==='snow'){
      if(h1>0.55){ ctx.fillStyle='rgba(255,255,255,0.9)'; ellipse(x+10+h2*42,y+10+h1*42,2,2); ctx.fill(); }
      ctx.fillStyle='rgba(170,200,235,0.20)'; ellipse(x+30,y+38,24,8); ctx.fill();
    }else if(b==='ruins'){
      ctx.strokeStyle='rgba(255,110,50,'+(0.16+0.14*Math.sin(G.t*2+h1*9))+')'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(x+8+h1*20,y+50); ctx.lineTo(x+28,y+28+h2*14); ctx.lineTo(x+50,y+14+h1*18); ctx.stroke();
    }
  }
  /* world edge — the misty rim */
  ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=6; ctx.strokeRect(24,24,WORLD-48,WORLD-48);
  /* paths */
  ctx.lineCap='round'; ctx.lineJoin='round';
  PATHS.forEach(function(pts){
    [[46,'rgba(196,164,110,0.42)'],[33,'rgba(222,192,138,0.62)'],[19,'rgba(236,212,164,0.55)']].forEach(function(layer){
      ctx.strokeStyle=layer[1]; ctx.lineWidth=layer[0]; ctx.beginPath();
      ctx.moveTo(pts[0][0],pts[0][1]);
      for(var i=1;i<pts.length-1;i++){
        var mx=(pts[i][0]+pts[i+1][0])/2, my=(pts[i][1]+pts[i+1][1])/2;
        ctx.quadraticCurveTo(pts[i][0],pts[i][1],mx,my);
      }
      ctx.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]); ctx.stroke();
    });
  });
  /* village plaza */
  if(inView(VILLAGE.x,VILLAGE.y,vb,420)){
    var pg=ctx.createRadialGradient(VILLAGE.x,VILLAGE.y,20,VILLAGE.x,VILLAGE.y,250);
    pg.addColorStop(0,'rgba(232,214,178,0.82)'); pg.addColorStop(0.8,'rgba(214,192,150,0.62)'); pg.addColorStop(1,'rgba(214,192,150,0)');
    ctx.fillStyle=pg; ellipse(VILLAGE.x,VILLAGE.y,255,215); ctx.fill();
    ctx.strokeStyle='rgba(160,132,92,0.22)'; ctx.lineWidth=2;
    [70,125,180].forEach(function(r){ ellipse(VILLAGE.x,VILLAGE.y,r,r*0.84); ctx.stroke(); });
    for(var i=0;i<26;i++){ var a=i/26*Math.PI*2;
      ctx.beginPath(); ctx.moveTo(VILLAGE.x+Math.cos(a)*46,VILLAGE.y+Math.sin(a)*39);
      ctx.lineTo(VILLAGE.x+Math.cos(a)*205,VILLAGE.y+Math.sin(a)*172); ctx.stroke(); }
  }
  /* desert oasis */
  if(inView(2720,2960,vb,320)){
    var og=ctx.createRadialGradient(2700,2940,8,2720,2960,150);
    og.addColorStop(0,'#9fe8e0'); og.addColorStop(0.75,'#3fa7c9'); og.addColorStop(1,'rgba(63,167,201,0)');
    ctx.fillStyle=og; ellipse(2720,2960,155,104); ctx.fill();
  }
  drawLake(vb);
}
function drawLake(vb){
  if(!inView(LAKE.x,LAKE.y,vb,760))return;
  /* foam shore */
  ctx.strokeStyle='rgba(255,255,255,'+(0.5+0.2*Math.sin(G.t*1.7))+')'; ctx.lineWidth=7;
  ellipse(LAKE.x,LAKE.y,LAKE.rx+4,LAKE.ry+4); ctx.stroke();
  var g=ctx.createRadialGradient(LAKE.x-180,LAKE.y-140,60,LAKE.x,LAKE.y,LAKE.rx);
  g.addColorStop(0,'#a8e6e2'); g.addColorStop(0.35,'#4fb3c9'); g.addColorStop(0.78,'#2477a8'); g.addColorStop(1,'#1a5d8f');
  ctx.fillStyle=g; ellipse(LAKE.x,LAKE.y,LAKE.rx,LAKE.ry); ctx.fill();
  ctx.save();
  ellipse(LAKE.x,LAKE.y,LAKE.rx,LAKE.ry); ctx.clip();
  /* moving wavelets */
  ctx.lineWidth=2.4;
  for(var i=0;i<90;i++){
    var wx=LAKE.x-LAKE.rx+hash2(i,3)*LAKE.rx*2, wy=LAKE.y-LAKE.ry+hash2(i,8)*LAKE.ry*2;
    if(lakeDist(wx,wy)>0.94)continue;
    var ph=Math.sin(G.t*1.4+i*1.7);
    ctx.strokeStyle='rgba(255,255,255,'+(0.10+0.13*(ph*0.5+0.5))+')';
    ctx.beginPath(); ctx.arc(wx+ph*7,wy,13+hash2(i,5)*17,Math.PI*1.12,Math.PI*1.72); ctx.stroke();
  }
  /* sun glitter */
  for(var j=0;j<46;j++){
    var sx=LAKE.x-320+hash2(j,21)*640, sy=LAKE.y-260+hash2(j,33)*520;
    if(lakeDist(sx,sy)>0.92)continue;
    var tw=0.35+0.65*Math.abs(Math.sin(G.t*2.2+j*2.4));
    ctx.fillStyle='rgba(255,246,200,'+(0.5*tw)+')';
    ellipse(sx,sy,5*tw+1.5,1.8); ctx.fill();
  }
  ctx.restore();
  /* pier */
  ctx.save(); ctx.translate(2245,1562); ctx.rotate(-0.10);
  shadow(95,14,105,15,0.2);
  for(var k=0;k<9;k++){
    ctx.fillStyle=k%2?'#9a6b3d':'#a97a48';
    roundRect(k*24,-17,21,36,3); ctx.fill();
    ctx.strokeStyle='rgba(90,58,28,0.55)'; ctx.lineWidth=1.4; ctx.stroke();
  }
  ctx.fillStyle='#7a5230';
  [[8,22],[96,22],[184,22],[8,-26],[184,-26]].forEach(function(pp){ ellipse(pp[0],pp[1],6,6); ctx.fill(); });
  ctx.restore();
}
function drawTuftsFlowers(vb){
  SCENE.tufts.forEach(function(t){
    if(!inView(t.x,t.y,vb))return;
    if(t.biome==='desert'||t.biome==='ruins')return;
    var sway=Math.sin(G.t*1.8+t.seed)*2;
    ctx.strokeStyle=t.biome==='snow'?'rgba(150,190,225,0.8)':t.biome==='forest'?'rgba(30,84,42,0.85)':'rgba(64,130,52,0.8)';
    ctx.lineWidth=2.2;
    for(var i=-1;i<=1;i++){
      ctx.beginPath(); ctx.moveTo(t.x+i*4,t.y);
      ctx.quadraticCurveTo(t.x+i*5+sway,t.y-8,t.x+i*7+sway*1.6,t.y-14-Math.abs(i)*-3); ctx.stroke();
    }
  });
  SCENE.flowers.forEach(function(f){
    if(!inView(f.x,f.y,vb))return;
    var sway=Math.sin(G.t*2+f.seed)*1.6;
    ctx.strokeStyle='rgba(52,110,52,0.9)'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.quadraticCurveTo(f.x+sway,f.y-7,f.x+sway*1.6,f.y-12); ctx.stroke();
    ctx.fillStyle=f.hue;
    for(var i=0;i<5;i++){ var a=i/5*Math.PI*2+G.t*0.1;
      ellipse(f.x+sway*1.6+Math.cos(a)*3.6,f.y-12+Math.sin(a)*3.6,3.1,3.1); ctx.fill(); }
    ctx.fillStyle='#fff3b0'; ellipse(f.x+sway*1.6,f.y-12,2.2,2.2); ctx.fill();
  });
}
function drawTree(t){
  var s=t.s, sway=Math.sin(G.t*1.1+t.seed)*2.2;
  shadow(t.x+8*s,t.y+6,34*s,11*s,0.26);
  if(t.kind==='cactus'){
    ctx.fillStyle='#3f8f5a';
    roundRect(t.x-11*s,t.y-62*s,22*s,66*s,11*s); ctx.fill();
    roundRect(t.x-30*s,t.y-44*s,15*s,30*s,7*s); ctx.fill();
    roundRect(t.x+15*s,t.y-52*s,15*s,36*s,7*s); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.22)'; roundRect(t.x-7*s,t.y-58*s,6*s,56*s,3*s); ctx.fill();
    ctx.fillStyle='#ff9ec4'; ellipse(t.x,t.y-66*s,6*s,5*s); ctx.fill();
    return;
  }
  if(t.kind==='palm'){
    ctx.strokeStyle='#8a6238'; ctx.lineWidth=9*s; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(t.x,t.y); ctx.quadraticCurveTo(t.x+8*s,t.y-52*s,t.x+24*s+sway,t.y-92*s); ctx.stroke();
    ctx.strokeStyle='#3f9a52'; ctx.lineWidth=6*s;
    for(var i=0;i<7;i++){ var a=-Math.PI*0.92+i*0.42;
      ctx.beginPath(); ctx.moveTo(t.x+24*s+sway,t.y-92*s);
      ctx.quadraticCurveTo(t.x+24*s+Math.cos(a)*42*s,t.y-92*s+Math.sin(a)*30*s-16*s,
        t.x+24*s+Math.cos(a)*66*s,t.y-92*s+Math.sin(a)*44*s+14*s); ctx.stroke(); }
    ctx.fillStyle='#7a5230'; ellipse(t.x+18*s+sway,t.y-86*s,6*s,6*s); ctx.fill(); ellipse(t.x+30*s+sway,t.y-84*s,6*s,6*s); ctx.fill();
    return;
  }
  /* trunk */
  ctx.fillStyle=t.kind==='dead'?'#4a3a3a':'#6b4630';
  ctx.beginPath();
  ctx.moveTo(t.x-7*s,t.y+4); ctx.lineTo(t.x-4*s,t.y-38*s); ctx.lineTo(t.x+4*s,t.y-38*s); ctx.lineTo(t.x+8*s,t.y+4);
  ctx.closePath(); ctx.fill();
  if(t.kind==='dead'){
    ctx.strokeStyle='#4a3a3a'; ctx.lineWidth=5*s; ctx.lineCap='round';
    [[-34,-72],[-16,-88],[20,-84],[38,-64]].forEach(function(br){
      ctx.beginPath(); ctx.moveTo(t.x,t.y-34*s);
      ctx.quadraticCurveTo(t.x+br[0]*0.5*s,t.y+br[1]*0.7*s,t.x+br[0]*s,t.y+br[1]*s); ctx.stroke();
    });
    ctx.fillStyle='rgba(255,120,50,'+(0.5+0.4*Math.sin(G.t*3+t.seed))+')';
    ellipse(t.x,t.y-40*s,3.4*s,3.4*s); ctx.fill();
    return;
  }
  if(t.kind==='pine'){
    var tiers=[[52,-34],[42,-66],[30,-96]];
    tiers.forEach(function(tr,idx){
      var w=tr[0]*s, topY=t.y+tr[1]*s-44*s, baseY=t.y+tr[1]*s+16*s;
      var g=ctx.createLinearGradient(t.x-w,baseY,t.x+w,topY);
      g.addColorStop(0,'#1f5138'); g.addColorStop(0.55,'#2e7050'); g.addColorStop(1,'#3f9264');
      ctx.fillStyle=g; ctx.beginPath();
      ctx.moveTo(t.x-w,baseY);
      ctx.quadraticCurveTo(t.x-w*0.4,baseY-8*s,t.x+sway*(idx+1)*0.5,topY);
      ctx.quadraticCurveTo(t.x+w*0.4,baseY-8*s,t.x+w,baseY);
      ctx.quadraticCurveTo(t.x,baseY+9*s,t.x-w,baseY);
      ctx.fill();
      if(t.biome==='snow'){
        ctx.fillStyle='rgba(245,250,255,0.92)'; ctx.beginPath();
        ctx.moveTo(t.x-w*0.42,baseY-24*s);
        ctx.quadraticCurveTo(t.x+sway*(idx+1)*0.5,topY-2,t.x+w*0.42,baseY-24*s);
        ctx.quadraticCurveTo(t.x,baseY-14*s,t.x-w*0.42,baseY-24*s); ctx.fill();
      }
    });
    return;
  }
  /* round / autumn canopy */
  var cols=t.kind==='autumn'?['#c95a2e','#e07f35','#f2a84e']:['#2e6b3a','#3f8f4a','#5cb85e'];
  var blobs=[[0,-78,40],[-30,-58,30],[30,-58,31],[-14,-92,30],[16,-94,29],[0,-62,34]];
  blobs.forEach(function(bl,i){
    var bx=t.x+bl[0]*s+sway*(i%3)*0.5, by=t.y+bl[1]*s, br=bl[2]*s;
    var g=ctx.createRadialGradient(bx-br*0.35,by-br*0.4,br*0.15,bx,by,br);
    g.addColorStop(0,cols[2]); g.addColorStop(0.6,cols[1]); g.addColorStop(1,cols[0]);
    ctx.fillStyle=g; ellipse(bx,by,br,br*0.92); ctx.fill();
  });
  ctx.fillStyle=t.kind==='autumn'?'rgba(255,220,150,0.4)':'rgba(220,255,190,0.28)';
  for(var i=0;i<7;i++){
    ellipse(t.x+(hash2(t.seed,i)-0.5)*74*s+sway, t.y-88*s+hash2(i,t.seed)*52*s, 2.5*s,2.5*s); ctx.fill();
  }
  if(t.kind==='round'){
    ctx.fillStyle='#e84a4a';
    for(var j=0;j<3;j++){ ellipse(t.x+(hash2(t.seed+9,j)-0.5)*66*s, t.y-84*s+hash2(j,t.seed+4)*46*s, 3.6*s,3.6*s); ctx.fill(); }
  }
}
function drawRock(r){
  var s=r.s; shadow(r.x+6*s,r.y+5,30*s,9*s,0.24);
  var g=ctx.createLinearGradient(r.x-26*s,r.y-34*s,r.x+26*s,r.y+6*s);
  if(r.biome==='desert'){ g.addColorStop(0,'#d9b078'); g.addColorStop(1,'#a87c48'); }
  else if(r.biome==='ruins'){ g.addColorStop(0,'#7a6a72'); g.addColorStop(1,'#453a44'); }
  else { g.addColorStop(0,'#aebcc4'); g.addColorStop(1,'#66767f'); }
  ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(r.x-28*s,r.y+4); ctx.lineTo(r.x-18*s,r.y-22*s); ctx.lineTo(r.x+2*s,r.y-36*s);
  ctx.lineTo(r.x+22*s,r.y-20*s); ctx.lineTo(r.x+28*s,r.y+4); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.28)'; ctx.beginPath();
  ctx.moveTo(r.x-18*s,r.y-22*s); ctx.lineTo(r.x+2*s,r.y-36*s); ctx.lineTo(r.x+8*s,r.y-12*s); ctx.lineTo(r.x-8*s,r.y-8*s);
  ctx.closePath(); ctx.fill();
  if(r.biome==='snow'){ ctx.fillStyle='rgba(250,252,255,0.95)';
    ctx.beginPath(); ctx.moveTo(r.x-14*s,r.y-25*s); ctx.lineTo(r.x+2*s,r.y-37*s); ctx.lineTo(r.x+16*s,r.y-24*s);
    ctx.quadraticCurveTo(r.x,r.y-16*s,r.x-14*s,r.y-25*s); ctx.fill(); }
}
function drawMountain(m){
  var s=m.s, w=190*s, h=250*s;
  shadow(m.x+20*s,m.y+34*s,w*0.55,26*s,0.22);
  var g=ctx.createLinearGradient(m.x-w/2,m.y-h,m.x+w/2,m.y+40*s);
  g.addColorStop(0,'#8fa8c4'); g.addColorStop(0.55,'#5d7694'); g.addColorStop(1,'#3d546e');
  ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(m.x-w/2,m.y+44*s); ctx.lineTo(m.x-w*0.18,m.y-h*0.55); ctx.lineTo(m.x,m.y-h);
  ctx.lineTo(m.x+w*0.24,m.y-h*0.5); ctx.lineTo(m.x+w/2,m.y+44*s); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(30,48,68,0.35)'; ctx.beginPath();
  ctx.moveTo(m.x,m.y-h); ctx.lineTo(m.x+w*0.24,m.y-h*0.5); ctx.lineTo(m.x+w/2,m.y+44*s); ctx.lineTo(m.x+w*0.08,m.y+44*s);
  ctx.closePath(); ctx.fill();
  /* snow cap */
  ctx.fillStyle='#f6faff'; ctx.beginPath();
  ctx.moveTo(m.x-w*0.17,m.y-h*0.72);
  ctx.quadraticCurveTo(m.x-w*0.06,m.y-h*0.64,m.x,m.y-h*0.70);
  ctx.quadraticCurveTo(m.x+w*0.07,m.y-h*0.62,m.x+w*0.16,m.y-h*0.70);
  ctx.lineTo(m.x,m.y-h); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.5)';
  ellipse(m.x-w*0.1,m.y-h*0.82,16*s,5*s); ctx.fill();
}
function drawHouse(hs){
  var x=hs.x,y=hs.y,w=hs.w,hh=hs.h;
  shadow(x+10,y+hh/2+8,w*0.58,20,0.3);
  /* walls */
  var g=ctx.createLinearGradient(x-w/2,y-hh/2,x+w/2,y+hh/2);
  g.addColorStop(0,hs.wall); g.addColorStop(1,'#d8c4a0');
  ctx.fillStyle=g; roundRect(x-w/2,y-hh/2+16,w,hh-16,7); ctx.fill();
  ctx.strokeStyle='rgba(120,90,55,0.55)'; ctx.lineWidth=2; ctx.stroke();
  /* timber */
  ctx.strokeStyle='rgba(110,76,44,0.75)'; ctx.lineWidth=5;
  [-w/2+4,0,w/2-4].forEach(function(off){ ctx.beginPath(); ctx.moveTo(x+off,y-hh/2+20); ctx.lineTo(x+off,y+hh/2-3); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(x-w/2,y+6); ctx.lineTo(x+w/2,y+6); ctx.stroke();
  /* roof */
  var rg=ctx.createLinearGradient(x-w/2,y-hh/2-58,x+w/2,y-hh/2+26);
  rg.addColorStop(0,hs.roof); rg.addColorStop(1,hs.roof);
  ctx.fillStyle=rg; ctx.beginPath();
  ctx.moveTo(x-w/2-20,y-hh/2+26); ctx.lineTo(x,y-hh/2-60); ctx.lineTo(x+w/2+20,y-hh/2+26);
  ctx.quadraticCurveTo(x,y-hh/2+4,x-w/2-20,y-hh/2+26); ctx.fill();
  ctx.fillStyle='rgba(30,18,24,0.22)'; ctx.beginPath();
  ctx.moveTo(x,y-hh/2-60); ctx.lineTo(x+w/2+20,y-hh/2+26);
  ctx.quadraticCurveTo(x+w/4,y-hh/2+10,x,y-hh/2+8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(255,235,200,0.4)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(x-w/2-14,y-hh/2+22); ctx.lineTo(x,y-hh/2-56); ctx.stroke();
  /* chimney + smoke */
  ctx.fillStyle='#8a7a6e'; roundRect(x+w*0.26,y-hh/2-52,20,38,3); ctx.fill();
  for(var i=0;i<4;i++){
    var ph=((G.t*0.22+i*0.25+hs.x*0.001)%1);
    ctx.fillStyle='rgba(240,244,248,'+(0.34*(1-ph))+')';
    ellipse(x+w*0.26+10+ph*26+Math.sin(G.t+i)*4, y-hh/2-58-ph*58, 7+ph*15, 6+ph*11); ctx.fill();
  }
  /* door & windows */
  ctx.fillStyle='#6b4630'; roundRect(x-16,y+hh/2-56,32,56,13); ctx.fill();
  ctx.fillStyle='#ffd97a'; ellipse(x+9,y+hh/2-28,3.2,3.2); ctx.fill();
  var night=darkness();
  [-w*0.3,w*0.3].forEach(function(off){
    ctx.fillStyle=night>0.18?'#ffd97a':'#9fd4e8';
    roundRect(x+off-15,y-16,30,34,5); ctx.fill();
    ctx.strokeStyle='#6b4630'; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+off,y-16); ctx.lineTo(x+off,y+18);
    ctx.moveTo(x+off-15,y+1); ctx.lineTo(x+off+15,y+1); ctx.stroke();
    if(night>0.18){ ctx.fillStyle='rgba(255,205,110,'+(0.16*night)+')'; ellipse(x+off,y+1,34,30); ctx.fill(); }
  });
  /* flower box */
  ctx.fillStyle='#7a5230'; roundRect(x-w*0.3-18,y+20,36,9,3); ctx.fill();
  ['#ff9ec4','#ffd97a','#ff8a6b'].forEach(function(col,i){ ctx.fillStyle=col; ellipse(x-w*0.3-10+i*10,y+17,4.4,4.4); ctx.fill(); });
  if(hs.label){
    ctx.font='600 14px Georgia,serif'; ctx.textAlign='center';
    var tw=ctx.measureText(hs.label).width+22;
    ctx.fillStyle='rgba(42,28,14,0.88)'; roundRect(x-tw/2,y-hh/2+30,tw,22,7); ctx.fill();
    ctx.strokeStyle='rgba(232,197,120,0.7)'; ctx.lineWidth=1.4; ctx.stroke();
    ctx.fillStyle='#ffe9b8'; ctx.fillText(hs.label,x,y-hh/2+46);
  }
}
function drawPillar(pl){
  shadow(pl.x+8,pl.y+6,30,9,0.3);
  var hgt=pl.broken?62:118;
  var g=ctx.createLinearGradient(pl.x-17,pl.y-hgt,pl.x+17,pl.y);
  g.addColorStop(0,'#9a8a92'); g.addColorStop(1,'#554650');
  ctx.fillStyle=g; roundRect(pl.x-16,pl.y-hgt,32,hgt,5); ctx.fill();
  ctx.strokeStyle='rgba(30,20,28,0.5)'; ctx.lineWidth=2;
  [-8,0,8].forEach(function(off){ ctx.beginPath(); ctx.moveTo(pl.x+off,pl.y-hgt+8); ctx.lineTo(pl.x+off,pl.y-8); ctx.stroke(); });
  ctx.fillStyle='#6e5a66'; roundRect(pl.x-23,pl.y-14,46,15,4); ctx.fill();
  if(!pl.broken){ roundRect(pl.x-23,pl.y-hgt-13,46,15,4); ctx.fill();
    ctx.fillStyle='rgba(255,140,60,'+(0.55+0.35*Math.sin(G.t*3+pl.seed))+')';
    ellipse(pl.x,pl.y-hgt-20,7,9+Math.sin(G.t*6+pl.seed)*2); ctx.fill();
    ctx.fillStyle='rgba(255,220,150,0.9)'; ellipse(pl.x,pl.y-hgt-18,3.4,4.6); ctx.fill();
  }
}
function drawLamp(l){
  ctx.strokeStyle='#3a3f46'; ctx.lineWidth=5; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(l.x,l.y); ctx.lineTo(l.x,l.y-56); ctx.stroke();
  ctx.fillStyle='#2c3138'; roundRect(l.x-9,l.y-76,18,24,5); ctx.fill();
  ctx.fillStyle='#ffd97a';
  roundRect(l.x-5.5,l.y-72,11,16,3.5); ctx.fill();
  ctx.fillStyle='rgba(255,240,200,0.85)'; ellipse(l.x,l.y-64,2.6,3.6); ctx.fill();
}
function drawBeacon(){
  var x=VILLAGE.x,y=1985;
  shadow(x+8,y+16,64,16,0.3);
  ctx.fillStyle='#8a94a2'; ellipse(x,y+14,62,19); ctx.fill();
  ctx.fillStyle='#a8b2c0'; ellipse(x,y+6,48,15); ctx.fill();
  var g=ctx.createLinearGradient(x-20,y-128,x+20,y);
  g.addColorStop(0,'#c8d2de'); g.addColorStop(1,'#76828f');
  ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(x-21,y+6); ctx.lineTo(x-13,y-104); ctx.lineTo(x+13,y-104); ctx.lineTo(x+21,y+6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(70,84,100,0.6)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x,y-96); ctx.lineTo(x,y-6); ctx.stroke();
  /* gold rings */
  ctx.strokeStyle='#c98a2e'; ctx.lineWidth=5;
  [-84,-52,-20].forEach(function(off){ ctx.beginPath(); ctx.moveTo(x-16,y+off); ctx.lineTo(x+16,y+off); ctx.stroke(); });
  /* bowl */
  ctx.fillStyle='#5a4632'; ctx.beginPath();
  ctx.moveTo(x-34,y-122); ctx.quadraticCurveTo(x,y-96,x+34,y-122); ctx.quadraticCurveTo(x,y-112,x-34,y-122); ctx.fill();
  ctx.strokeStyle='#c98a2e'; ctx.lineWidth=3.4;
  ctx.beginPath(); ctx.moveTo(x-34,y-122); ctx.quadraticCurveTo(x,y-112,x+34,y-122); ctx.stroke();
  var lit=G.won, ember=G.stage>=7;
  if(lit||ember){
    var fh=lit?64:20, fl=Math.sin(G.t*7)*5;
    var fg=ctx.createRadialGradient(x,y-128-fh*0.4,4,x,y-128-fh*0.4,fh);
    fg.addColorStop(0,'rgba(255,246,200,0.98)'); fg.addColorStop(0.45,'rgba(255,180,80,0.9)'); fg.addColorStop(1,'rgba(255,110,40,0)');
    ctx.fillStyle=fg; ctx.beginPath();
    ctx.moveTo(x-17,y-122);
    ctx.quadraticCurveTo(x-15,y-128-fh*0.6,x+fl,y-128-fh);
    ctx.quadraticCurveTo(x+15,y-128-fh*0.6,x+17,y-122);
    ctx.quadraticCurveTo(x,y-114,x-17,y-122); ctx.fill();
    if(lit){
      var beam=ctx.createLinearGradient(x,y-190,x,y-720);
      beam.addColorStop(0,'rgba(255,220,140,0.4)'); beam.addColorStop(1,'rgba(255,220,140,0)');
      ctx.fillStyle=beam; ctx.beginPath();
      ctx.moveTo(x-15,y-180); ctx.lineTo(x+15,y-180); ctx.lineTo(x+58,y-720); ctx.lineTo(x-58,y-720); ctx.closePath(); ctx.fill();
    }
  }
}
function drawChest(c){
  shadow(c.x+5,c.y+8,32,9,0.3);
  if(!c.opened){
    var pulse=0.5+0.5*Math.sin(G.t*2.6+c.x*0.01);
    ctx.fillStyle='rgba(255,215,110,'+(0.13+0.1*pulse)+')'; ellipse(c.x,c.y-14,44,32); ctx.fill();
  }
  ctx.fillStyle='#7a4a26'; roundRect(c.x-27,c.y-16,54,30,5); ctx.fill();
  ctx.fillStyle='#8f5a30';
  if(c.opened){
    ctx.save(); ctx.translate(c.x-27,c.y-16); ctx.rotate(-0.85);
    roundRect(0,-17,54,18,8); ctx.fill(); ctx.restore();
    ctx.fillStyle='#ffd97a'; ellipse(c.x,c.y-14,22,7); ctx.fill();
  }else{
    ctx.beginPath(); ctx.moveTo(c.x-27,c.y-14);
    ctx.quadraticCurveTo(c.x,c.y-44,c.x+27,c.y-14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#c98a2e'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(c.x,c.y-38); ctx.lineTo(c.x,c.y+12); ctx.stroke();
    ctx.fillStyle='#ffd97a'; roundRect(c.x-8,c.y-18,16,18,4); ctx.fill();
    ctx.fillStyle='#7a521c'; ellipse(c.x,c.y-9,3.4,4.4); ctx.fill();
  }
  ctx.strokeStyle='rgba(60,36,16,0.7)'; ctx.lineWidth=2; roundRect(c.x-27,c.y-16,54,30,5); ctx.stroke();
}
function drawCrystal(c){
  var bobY=Math.sin(G.t*2.1+c.seed*3)*6, y=c.y-30+bobY;
  var col=c.dawn?'#ffd97a':'#8fe3ff', deep=c.dawn?'#c98a2e':'#2e7ab5';
  shadow(c.x,c.y+6,20,6,0.26);
  var pulse=0.5+0.5*Math.sin(G.t*3+c.seed);
  var g=ctx.createRadialGradient(c.x,y,2,c.x,y,52+pulse*14);
  g.addColorStop(0,c.dawn?'rgba(255,217,122,0.55)':'rgba(143,227,255,0.55)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g; ellipse(c.x,y,58+pulse*14,58+pulse*14); ctx.fill();
  ctx.save(); ctx.translate(c.x,y); ctx.rotate(Math.sin(G.t*1.4+c.seed)*0.14);
  var cg=ctx.createLinearGradient(-14,-30,14,30);
  cg.addColorStop(0,'#ffffff'); cg.addColorStop(0.4,col); cg.addColorStop(1,deep);
  ctx.fillStyle=cg; ctx.beginPath();
  ctx.moveTo(0,-32); ctx.lineTo(15,-6); ctx.lineTo(7,28); ctx.lineTo(-7,28); ctx.lineTo(-15,-6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-32); ctx.lineTo(0,28); ctx.moveTo(-15,-6); ctx.lineTo(15,-6);
  ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.stroke();
  ctx.restore();
  if(Math.random()<0.06)G.particles.push({x:c.x+(Math.random()-0.5)*36,y:y+16,vx:0,vy:-34,life:0.8,t:0,color:col,size:2.4,grav:-24});
}

function darkness(){
  var sun=Math.sin((G.hour-6)/12*Math.PI);
  return clamp(0.58*(1-smooth(-0.22,0.42,sun)),0,0.58);
}
function drawPerson(x,y,o){
  /* o: robe, trim, skin, hair, hat, face, moving, walk, scale, player, hurt */
  var s=o.scale||1, bob=o.moving?Math.abs(Math.sin(o.walk))*3.4:Math.sin(G.t*2.2+(o.seed||0))*1.1;
  shadow(x+4*s,y+17*s,19*s,6.5*s,0.3);
  ctx.save(); ctx.translate(x,y-bob); ctx.scale((o.face||1)*s,s);
  if(o.hurt&&Math.floor(G.t*16)%2===0)ctx.globalAlpha=0.45;
  /* legs / boots */
  var legSwing=o.moving?Math.sin(o.walk)*9:0;
  ctx.strokeStyle='#4a3a2c'; ctx.lineWidth=7; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-6,8); ctx.lineTo(-6+legSwing,19); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6,8); ctx.lineTo(6-legSwing,19); ctx.stroke();
  ctx.fillStyle='#33241a';
  ellipse(-6+legSwing+2,20,6,3.6); ctx.fill(); ellipse(6-legSwing+2,20,6,3.6); ctx.fill();
  /* robe / tunic */
  var g=ctx.createLinearGradient(-16,-34,16,14);
  g.addColorStop(0,o.robe); g.addColorStop(1,'rgba(20,16,28,0.55)');
  ctx.fillStyle=o.robe; ctx.beginPath();
  ctx.moveTo(-13,-30); ctx.quadraticCurveTo(0,-37,13,-30);
  ctx.lineTo(17,12); ctx.quadraticCurveTo(0,17,-17,12); ctx.closePath(); ctx.fill();
  ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(2,-35); ctx.quadraticCurveTo(13,-32,13,-30); ctx.lineTo(17,12);
  ctx.quadraticCurveTo(8,15,2,14); ctx.closePath(); ctx.fill();
  /* trim + belt */
  ctx.strokeStyle=o.trim; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-16,10); ctx.quadraticCurveTo(0,15,16,10); ctx.stroke();
  ctx.fillStyle='#4a3220'; roundRect(-13,-8,26,6,3); ctx.fill();
  ctx.fillStyle='#ffd97a'; roundRect(-4,-8,8,6,2); ctx.fill();
  /* arms */
  var armSwing=o.moving?Math.sin(o.walk)*7:Math.sin(G.t*2.2+(o.seed||0))*2;
  ctx.strokeStyle=o.robe; ctx.lineWidth=8;
  ctx.beginPath(); ctx.moveTo(-12,-26); ctx.lineTo(-17,-8-armSwing*0.5); ctx.stroke();
  if(!o.player){ ctx.beginPath(); ctx.moveTo(12,-26); ctx.lineTo(17,-8+armSwing*0.5); ctx.stroke(); }
  ctx.fillStyle=o.skin; ellipse(-17,-7-armSwing*0.5,4.4,4.4); ctx.fill();
  if(!o.player) { ellipse(17,-7+armSwing*0.5,4.4,4.4); ctx.fill(); }
  /* head */
  ctx.fillStyle=o.skin; ellipse(0,-44,13.5,14.5); ctx.fill();
  /* hair / hats */
  if(o.hat==='hood'){
    ctx.fillStyle=o.robe; ctx.beginPath();
    ctx.arc(0,-46,16.5,Math.PI*0.95,Math.PI*2.05);
    ctx.quadraticCurveTo(17,-30,11,-27); ctx.quadraticCurveTo(0,-34,-11,-27);
    ctx.quadraticCurveTo(-17,-30,-16.5,-46); ctx.fill();
    ctx.strokeStyle=o.trim; ctx.lineWidth=2.6;
    ctx.beginPath(); ctx.arc(0,-45,15,Math.PI*1.05,Math.PI*1.95); ctx.stroke();
    ctx.fillStyle=o.hair; ellipse(0,-55,9,5.5); ctx.fill();
  }else if(o.hat==='straw'){
    ctx.fillStyle='#e8cf8a'; ellipse(0,-54,21,6.5); ctx.fill();
    ctx.beginPath(); ctx.arc(0,-54,11,Math.PI,0); ctx.fill();
    ctx.strokeStyle='#b4762e'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(-11,-54); ctx.lineTo(11,-54); ctx.stroke();
    ctx.fillStyle=o.hair; ellipse(-11,-42,4.6,9); ctx.fill(); ellipse(11,-42,4.6,9); ctx.fill();
  }else if(o.hat==='cap'){
    ctx.fillStyle=o.hair; ctx.beginPath(); ctx.arc(0,-47,13.5,Math.PI,0); ctx.fill();
    ctx.fillStyle='#2e7a5a'; ctx.beginPath(); ctx.arc(0,-50,13,Math.PI,0); ctx.fill();
    ellipse(13,-50,10,3.6); ctx.fill();
    ctx.fillStyle='#ffd97a'; ellipse(0,-63,4,4); ctx.fill();
  }else{
    ctx.fillStyle=o.hair;
    ellipse(0,-53,13.6,9.5); ctx.fill();
    ctx.beginPath();
    ctx.arc(0,-47,14,Math.PI*0.95,Math.PI*2.05);
    ctx.quadraticCurveTo(7,-55,0,-54); ctx.quadraticCurveTo(-8,-56,-14,-46); ctx.fill();
    ellipse(-12.6,-44,3.6,7); ctx.fill();
    if(o.hat==='beard'){
      ctx.fillStyle=o.hair; ctx.beginPath();
      ctx.moveTo(-11,-40); ctx.quadraticCurveTo(0,-16,11,-40);
      ctx.quadraticCurveTo(6,-33,0,-34); ctx.quadraticCurveTo(-6,-33,-11,-40); ctx.fill();
    }
  }
  /* face */
  ctx.fillStyle='#2c2018';
  ellipse(4.6,-44,1.9,2.5); ctx.fill(); ellipse(-3.4,-44,1.7,2.3); ctx.fill();
  ctx.strokeStyle='rgba(120,70,50,0.8)'; ctx.lineWidth=1.7;
  ctx.beginPath(); ctx.arc(1.5,-38.5,3.6,Math.PI*0.15,Math.PI*0.8); ctx.stroke();
  ctx.fillStyle='rgba(244,150,130,0.4)'; ellipse(9,-39,3.4,2.2); ctx.fill();
  ctx.restore();
}
function drawPlayer(){
  var p=G.player;
  var riding=(typeof HORSE!=='undefined'&&HORSE.mounted);
  if(riding){ ctx.save(); ctx.translate(0,-24+Math.abs(Math.sin(HORSE.gallop))*3); }
  /* slash arc */
  if(p.swing>0){
    var prog=1-p.swing/0.2;
    ctx.save(); ctx.translate(p.x,p.y-16);
    var a0=p.swingDir-1.25+prog*2.1;
    var sg=ctx.createRadialGradient(0,0,18,0,0,92);
    sg.addColorStop(0,'rgba(255,255,255,0)'); sg.addColorStop(0.72,'rgba(190,235,255,'+(0.5*(1-prog))+')');
    sg.addColorStop(1,'rgba(255,225,150,0)');
    ctx.fillStyle=sg; ctx.beginPath();
    ctx.moveTo(0,0); ctx.arc(0,0,92,a0,a0+0.85); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  drawPerson(p.x,p.y,{robe:'#1f6a72',trim:'#ffd97a',skin:'#eec39a',hair:'#4a2e1a',hat:'none',
    face:p.face,moving:p.moving,walk:p.walk,player:true,hurt:p.hurtT>0,seed:0});
  /* scarf flowing behind */
  var sway=Math.sin(G.t*5)*3-(p.moving?7:0);
  ctx.fillStyle='#e8a33a'; ctx.beginPath();
  ctx.moveTo(p.x-p.face*7,p.y-39);
  ctx.quadraticCurveTo(p.x-p.face*20,p.y-30+sway,p.x-p.face*23,p.y-13+sway*1.4);
  ctx.quadraticCurveTo(p.x-p.face*13,p.y-20,p.x-p.face*6,p.y-29);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f5bc55'; ellipse(p.x,p.y-35,11,5.5); ctx.fill();
  /* sword arm */
  var handA, handD=19;
  if(p.swing>0){ var pr=1-p.swing/0.2; handA=p.swingDir-1.2+pr*2.3; }
  else handA=p.angle+0.55;
  var hx=p.x+Math.cos(handA)*handD, hy=p.y-20+Math.sin(handA)*handD*0.7;
  ctx.strokeStyle='#1f6a72'; ctx.lineWidth=8; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(p.x+p.face*11,p.y-28); ctx.lineTo(hx,hy); ctx.stroke();
  ctx.fillStyle='#eec39a'; ellipse(hx,hy,4.4,4.4); ctx.fill();
  var bladeA=p.swing>0?handA+0.5:p.angle+1.05;
  var bx=hx+Math.cos(bladeA)*44, by=hy+Math.sin(bladeA)*44;
  ctx.strokeStyle='#5a3a1a'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(hx-Math.cos(bladeA)*7,hy-Math.sin(bladeA)*7); ctx.lineTo(hx,hy); ctx.stroke();
  var bg=ctx.createLinearGradient(hx,hy,bx,by);
  bg.addColorStop(0,'#cfe4ee'); bg.addColorStop(1,'#ffffff');
  ctx.strokeStyle=bg; ctx.lineWidth=5.4;
  ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(bx,by); ctx.stroke();
  ctx.strokeStyle='#c98a2e'; ctx.lineWidth=4;
  ctx.beginPath();
  ctx.moveTo(hx+Math.cos(bladeA+Math.PI/2)*8,hy+Math.sin(bladeA+Math.PI/2)*8);
  ctx.lineTo(hx-Math.cos(bladeA+Math.PI/2)*8,hy-Math.sin(bladeA+Math.PI/2)*8); ctx.stroke();
  /* lantern glow at night handled in lighting pass */
  if(riding)ctx.restore();
}
function drawNPC(n){
  drawPerson(n.x,n.y,{robe:n.robe,trim:n.trim,skin:n.skin,hair:n.hair,hat:n.hat,
    face:n.face||1,moving:n.moving,walk:G.t*9+n.seed,scale:n.small?0.72:1,seed:n.seed});
  /* props */
  if(n.id==='mara'||n.id==='lumi'){
    var sx=n.x+17, topY=n.y-96;
    ctx.strokeStyle='#6b4630'; ctx.lineWidth=4.4; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(sx,n.y+14); ctx.lineTo(sx,topY+12); ctx.stroke();
    var col=n.id==='mara'?'#c9a0ff':'#8fe3ff';
    var g=ctx.createRadialGradient(sx,topY,2,sx,topY,26);
    g.addColorStop(0,col); g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g; ellipse(sx,topY,26,26); ctx.fill();
    ctx.fillStyle='#fff'; ellipse(sx,topY,5.5,7.5); ctx.fill();
  }
  if(n.id==='bram'){
    ctx.strokeStyle='#6b4630'; ctx.lineWidth=5; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(n.x-19,n.y+12); ctx.lineTo(n.x-13,n.y-34); ctx.stroke();
    ctx.fillStyle='#aebcc4'; ctx.beginPath();
    ctx.moveTo(n.x-13,n.y-40); ctx.quadraticCurveTo(n.x-32,n.y-34,n.x-30,n.y-16);
    ctx.quadraticCurveTo(n.x-20,n.y-22,n.x-13,n.y-24); ctx.closePath(); ctx.fill();
  }
  if(n.id==='nia'){
    ctx.strokeStyle='#6b4630'; ctx.lineWidth=3.4; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(n.x+14,n.y-24); ctx.quadraticCurveTo(n.x+62,n.y-64,n.x+104,n.y-58); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.75)'; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(n.x+104,n.y-58); ctx.lineTo(n.x+104,n.y-6+Math.sin(G.t*2)*3); ctx.stroke();
    ctx.fillStyle='#ff8a6b'; ellipse(n.x+104,n.y-4+Math.sin(G.t*2)*3,3.4,3.4); ctx.fill();
  }
  /* quest marker */
  var mark=null;
  var s=G.stage;
  if((n.id==='mara'&&(s===0||s===2))||(n.id==='bram'&&(s===3||s===5))||(n.id==='lumi'&&s===6))mark='!';
  else if((n.id==='mara'&&s===1)||(n.id==='bram'&&s===4)||(n.id==='lumi'&&s===7))mark='?';
  if(mark&&mode!=='start'){
    var my=n.y-96+Math.sin(G.t*3.2)*5;
    ctx.fillStyle='rgba(255,205,90,0.28)'; ellipse(n.x,my,21,21); ctx.fill();
    ctx.fillStyle='#f3c96b'; ellipse(n.x,my,14.5,14.5); ctx.fill();
    ctx.strokeStyle='#8a5a1e'; ctx.lineWidth=2.2; ctx.stroke();
    ctx.fillStyle='#4a2f0d'; ctx.font='bold 19px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(mark,n.x,my+6.5);
  }
  /* name label when close */
  if(mode!=='start'&&dist(G.player.x,G.player.y,n.x,n.y)<300){
    ctx.font='13.5px Georgia,serif'; ctx.textAlign='center';
    var tw=ctx.measureText(n.name).width+18;
    ctx.fillStyle='rgba(10,18,28,0.62)'; roundRect(n.x-tw/2,n.y-84,tw,20,10); ctx.fill();
    ctx.fillStyle='#ffe9b8'; ctx.fillText(n.name,n.x,n.y-70);
  }
}
function drawEnemy(e){
  var bob=e.moving?Math.abs(Math.sin(G.t*9+e.seed))*3:Math.sin(G.t*2.4+e.seed)*1.6;
  var lunge=e.lunge>0?7:0;
  ctx.save(); ctx.translate(e.x,e.y-bob); ctx.scale(e.face,1);
  shadow(3,e.r*0.72+bob,e.r*1.05,e.r*0.34,0.3);
  if(e.type==='slime'){
    var sq=1+Math.sin(G.t*7+e.seed)*(e.moving?0.13:0.06);
    var g=ctx.createRadialGradient(-9,-24,5,0,-8,36);
    g.addColorStop(0,'#b8f29a'); g.addColorStop(0.6,'#5cb85e'); g.addColorStop(1,'#2e7a3a');
    ctx.fillStyle=g; ctx.beginPath();
    ctx.ellipse(0,-10,27*sq,24/sq,0,Math.PI,0);
    ctx.quadraticCurveTo(24*sq,8,0,9); ctx.quadraticCurveTo(-24*sq,8,-27*sq,-10); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.4)'; ellipse(-11,-26,8,5); ctx.fill();
    ctx.strokeStyle='#2e5c2a'; ctx.lineWidth=3; ctx.lineCap='round';
    [[-16,-28],[-4,-36],[9,-33],[19,-24]].forEach(function(th){
      ctx.beginPath(); ctx.moveTo(th[0],th[1]+6); ctx.lineTo(th[0]+3,th[1]-6); ctx.stroke();
    });
    ctx.fillStyle='#1c3a1e'; ellipse(8,-15,3.4,4.6); ctx.fill(); ellipse(-4,-15,3,4.2); ctx.fill();
    ctx.fillStyle='#fff'; ellipse(9.2,-16.6,1.3,1.6); ctx.fill();
    ctx.strokeStyle='#1c3a1e'; ctx.lineWidth=2.2;
    ctx.beginPath(); ctx.arc(3,-8,4.4,Math.PI*0.1,Math.PI*0.85); ctx.stroke();
    ctx.fillStyle='rgba(255,158,196,0.55)'; ellipse(16,-9,4.6,3); ctx.fill();
  }
  else if(e.type==='wolf'){
    var trot=e.moving?Math.sin(G.t*13+e.seed)*8:0;
    ctx.strokeStyle='#5a4a3e'; ctx.lineWidth=7; ctx.lineCap='round';
    [[-16,trot],[14,-trot],[-8,-trot],[20,trot]].forEach(function(lg){
      ctx.beginPath(); ctx.moveTo(lg[0],-6); ctx.lineTo(lg[0]+lg[1]*0.6,15); ctx.stroke();
    });
    ctx.strokeStyle='#6e5a4a'; ctx.lineWidth=8;
    ctx.beginPath(); ctx.moveTo(-28,-24); ctx.quadraticCurveTo(-46,-30,-50,-14+Math.sin(G.t*6+e.seed)*5); ctx.stroke();
    var wg=ctx.createLinearGradient(0,-44,0,-4);
    wg.addColorStop(0,'#8a7460'); wg.addColorStop(1,'#5d4a3a');
    ctx.fillStyle=wg; ellipse(0,-24,33,19); ctx.fill();
    ctx.fillStyle='#7a6450'; ellipse(30,-36,16,13.5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20,-47); ctx.lineTo(25,-60); ctx.lineTo(31,-48); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(33,-48); ctx.lineTo(40,-59); ctx.lineTo(43,-46); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#c9b49a'; ellipse(44,-31,11,7.5); ctx.fill();
    ctx.fillStyle='#2c2018'; ellipse(53,-33,4,3.4); ctx.fill();
    ctx.fillStyle=e.state==='chase'?'#ff5a3a':'#2c2018'; ellipse(34,-39,2.8,3.2); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath();
    ctx.moveTo(45,-26); ctx.lineTo(48,-26); ctx.lineTo(46.5,-20); ctx.closePath(); ctx.fill();
  }
  else if(e.type==='skeleton'){
    ctx.strokeStyle='#e3dcc8'; ctx.lineWidth=5.4; ctx.lineCap='round';
    var st=e.moving?Math.sin(G.t*10+e.seed)*8:0;
    ctx.beginPath(); ctx.moveTo(-5,-14); ctx.lineTo(-6+st,17); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6,-14); ctx.lineTo(7-st,17); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11,-40); ctx.lineTo(-19,-16+st*0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11,-40); ctx.lineTo(20,-20-st*0.5); ctx.stroke();
    ctx.strokeStyle='#efe8d4'; ctx.lineWidth=4;
    [-44,-36,-28].forEach(function(ry){ ctx.beginPath(); ctx.arc(0,ry+8,13,Math.PI*0.08,Math.PI*0.92); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(0,-50); ctx.lineTo(0,-16); ctx.stroke();
    ctx.fillStyle='#f2ecd8'; ellipse(1,-62,14,15); ctx.fill();
    roundRect(-7,-52,17,10,3); ctx.fill();
    ctx.fillStyle='#241a12'; ellipse(6,-63,4,5); ctx.fill(); ellipse(-5,-63,3.6,4.6); ctx.fill();
    ctx.fillStyle='#ffcf5a'; ellipse(6,-63,1.8,2.2); ctx.fill(); ellipse(-5,-63,1.6,2); ctx.fill();
    ctx.strokeStyle='#8a7a5e'; ctx.lineWidth=1.8;
    [-3,1,5].forEach(function(off){ ctx.beginPath(); ctx.moveTo(off,-50); ctx.lineTo(off,-43); ctx.stroke(); });
    /* rusty sword */
    ctx.strokeStyle='#9a7a52'; ctx.lineWidth=4.4;
    ctx.beginPath(); ctx.moveTo(20,-20-st*0.5); ctx.lineTo(42,-44-st*0.5); ctx.stroke();
    ctx.fillStyle='#c95a3a'; ctx.beginPath();
    ctx.moveTo(-13,-70); ctx.quadraticCurveTo(0,-84,14,-70); ctx.lineTo(10,-64); ctx.lineTo(-10,-64); ctx.closePath(); ctx.fill();
  }
  else if(e.type==='imp'){
    var flap=Math.sin(G.t*16+e.seed)*0.5;
    ctx.fillStyle='rgba(170,220,255,0.75)';
    ctx.save(); ctx.translate(-8,-34); ctx.rotate(-0.6-flap);
    ctx.beginPath(); ctx.ellipse(-16,0,19,8,0.5,0,Math.PI*2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(6,-36); ctx.rotate(0.4+flap);
    ctx.beginPath(); ctx.ellipse(14,0,16,7,-0.5,0,Math.PI*2); ctx.fill(); ctx.restore();
    var ig=ctx.createRadialGradient(-6,-46,4,0,-24,34);
    ig.addColorStop(0,'#d8f2ff'); ig.addColorStop(0.6,'#6bb5e8'); ig.addColorStop(1,'#2e6ab5');
    ctx.fillStyle=ig; ellipse(0,-24,19,23); ctx.fill();
    ctx.fillStyle='#eaf7ff'; ellipse(1,-58,15,14.5); ctx.fill();
    ctx.fillStyle='#2e6ab5';
    ctx.beginPath(); ctx.moveTo(-12,-66); ctx.quadraticCurveTo(-22,-80,-14,-84); ctx.quadraticCurveTo(-8,-76,-6,-68); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13,-66); ctx.quadraticCurveTo(23,-80,15,-84); ctx.quadraticCurveTo(9,-76,7,-68); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#173a5e'; ellipse(6,-58,3,4); ctx.fill(); ellipse(-4,-58,2.7,3.7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(2,-50); ctx.lineTo(6,-50); ctx.lineTo(4,-44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#2e6ab5'; ctx.lineWidth=4; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(8,-4); ctx.quadraticCurveTo(22,4,18,13); ctx.stroke();
    ctx.fillStyle='#bfe6ff'; ctx.beginPath();
    ctx.moveTo(18,8); ctx.lineTo(24,16); ctx.lineTo(13,16); ctx.closePath(); ctx.fill();
  }
  else if(e.type==='sprite'){
    var fl=Math.sin(G.t*9+e.seed)*4;
    var sg=ctx.createRadialGradient(0,-26,3,0,-24,40);
    sg.addColorStop(0,'#fff3c4'); sg.addColorStop(0.45,'#ffb37a'); sg.addColorStop(0.8,'#f06a2e'); sg.addColorStop(1,'rgba(200,60,20,0)');
    ctx.fillStyle=sg; ctx.beginPath();
    ctx.moveTo(-19,-6);
    ctx.quadraticCurveTo(-22,-36,-6,-52);
    ctx.quadraticCurveTo(0,-70+fl,7,-54);
    ctx.quadraticCurveTo(22,-38,19,-6);
    ctx.quadraticCurveTo(0,4,-19,-6); ctx.fill();
    ctx.fillStyle='#7a2a10'; ellipse(6,-28,3.2,4.6); ctx.fill(); ellipse(-5,-28,2.9,4.2); ctx.fill();
    ctx.fillStyle='#fff'; ellipse(7.2,-30,1.3,1.7); ctx.fill();
    ctx.strokeStyle='#7a2a10'; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.arc(1,-19,4.6,Math.PI*0.1,Math.PI*0.9); ctx.stroke();
    if(Math.random()<0.24)G.particles.push({x:e.x+(Math.random()-0.5)*24,y:e.y-8,vx:0,vy:-46,life:0.6,t:0,color:'#ffb37a',size:2.6,grav:-30});
  }
  else if(e.type==='boss'){
    var pulse=0.6+0.4*Math.sin(G.t*3.4);
    /* lava ring */
    ctx.strokeStyle='rgba(255,110,50,'+(0.35+0.25*pulse)+')'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.ellipse(0,34+bob,86,24,0,0,Math.PI*2); ctx.stroke();
    /* legs */
    ctx.fillStyle='#4a3a42';
    roundRect(-44,-6,30,42,9); ctx.fill(); roundRect(15,-6,30,42,9); ctx.fill();
    /* arms + fists */
    var armRaise=e.lunge>0?-34:Math.sin(G.t*2.2)*5;
    ctx.strokeStyle='#554650'; ctx.lineWidth=27; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(-48,-86); ctx.lineTo(-76,-34+armRaise*0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48,-86); ctx.lineTo(76,-34+armRaise); ctx.stroke();
    ctx.fillStyle='#63525e';
    ellipse(-78,-26+armRaise*0.4,24,21); ctx.fill();
    ellipse(78,-26+armRaise,25,22); ctx.fill();
    ctx.strokeStyle='rgba(255,130,60,'+(0.5*pulse+0.3)+')'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(-88,-34+armRaise*0.4); ctx.lineTo(-70,-18+armRaise*0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(68,-36+armRaise); ctx.lineTo(88,-16+armRaise); ctx.stroke();
    /* torso */
    var tg=ctx.createLinearGradient(-56,-128,56,-6);
    tg.addColorStop(0,'#7a6672'); tg.addColorStop(0.6,'#554650'); tg.addColorStop(1,'#382c36');
    ctx.fillStyle=tg; ctx.beginPath();
    ctx.moveTo(-52,-116); ctx.quadraticCurveTo(0,-136,52,-116);
    ctx.lineTo(44,-14); ctx.quadraticCurveTo(0,-2,-44,-14); ctx.closePath(); ctx.fill();
    /* shoulder spikes */
    ctx.fillStyle='#63525e';
    [[-52,-112],[-34,-126],[34,-126],[52,-112]].forEach(function(sp){
      ctx.beginPath(); ctx.moveTo(sp[0]-11,sp[1]+8); ctx.lineTo(sp[0],sp[1]-26); ctx.lineTo(sp[0]+11,sp[1]+8); ctx.closePath(); ctx.fill();
    });
    /* burning core */
    var cg=ctx.createRadialGradient(0,-72,3,0,-72,42+pulse*9);
    cg.addColorStop(0,'rgba(255,246,200,0.98)'); cg.addColorStop(0.4,'rgba(255,160,70,0.95)'); cg.addColorStop(1,'rgba(220,70,25,0)');
    ctx.fillStyle=cg; ellipse(0,-72,44+pulse*9,44+pulse*9); ctx.fill();
    ctx.fillStyle='#fff3c4'; ellipse(0,-72,13+pulse*2.4,16+pulse*3); ctx.fill();
    ctx.strokeStyle='rgba(255,140,60,'+(0.55+0.35*pulse)+')'; ctx.lineWidth=3.4;
    [[-14,-84,-40,-104],[14,-84,42,-100],[-16,-60,-42,-38],[16,-60,40,-34],[0,-54,2,-24]].forEach(function(cr){
      ctx.beginPath(); ctx.moveTo(cr[0],cr[1]); ctx.lineTo(cr[2],cr[3]); ctx.stroke();
    });
    /* head */
    ctx.fillStyle='#63525e'; roundRect(-26,-162,52,44,13); ctx.fill();
    ctx.fillStyle='#554650';
    ctx.beginPath(); ctx.moveTo(-24,-156); ctx.quadraticCurveTo(-52,-182,-44,-198); ctx.quadraticCurveTo(-26,-184,-16,-166); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24,-156); ctx.quadraticCurveTo(52,-182,44,-198); ctx.quadraticCurveTo(26,-184,16,-166); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#ffcf5a';
    ellipse(-11,-142,5,6.4); ctx.fill(); ellipse(12,-142,5,6.4); ctx.fill();
    ctx.fillStyle='#7a2a10'; ellipse(-11,-142,2.2,3.2); ctx.fill(); ellipse(12,-142,2.2,3.2); ctx.fill();
    ctx.strokeStyle='#2c2028'; ctx.lineWidth=4.4;
    ctx.beginPath(); ctx.moveTo(-18,-152); ctx.lineTo(-5,-147); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19,-152); ctx.lineTo(6,-147); ctx.stroke();
    ctx.fillStyle='#efe8d4';
    [-12,-4,5,13].forEach(function(off){ ctx.beginPath();
      ctx.moveTo(off,-124); ctx.lineTo(off+6,-124); ctx.lineTo(off+3,-113); ctx.closePath(); ctx.fill(); });
    if(Math.random()<0.5)G.particles.push({x:e.x+(Math.random()-0.5)*90,y:e.y-30,vx:(Math.random()-0.5)*26,vy:-66-Math.random()*40,life:0.9,t:0,color:'#ffb37a',size:3,grav:-36});
  }
  if(e.flash>0){
    ctx.globalAlpha=clamp(e.flash*4.4,0,0.75); ctx.fillStyle='#fff';
    ellipse(0,-e.r*0.9,e.r*1.25,e.r*1.25); ctx.fill(); ctx.globalAlpha=1;
  }
  ctx.restore();
  /* hp bar */
  if(!e.boss&&e.hp<e.maxhp){
    var bw=52;
    ctx.fillStyle='rgba(8,14,22,0.68)'; roundRect(e.x-bw/2,e.y-e.r-34,bw,8,4); ctx.fill();
    ctx.fillStyle=e.hp/e.maxhp>0.35?'#7ed957':'#ef7d54';
    roundRect(e.x-bw/2+1.4,e.y-e.r-32.6,(bw-2.8)*clamp(e.hp/e.maxhp,0,1),5.2,2.6); ctx.fill();
  }
}

