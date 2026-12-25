/* Aurelia Vale — scene render, lighting, weather, objective arrow, HUD, minimap */
function render(){
  ctx.clearRect(0,0,W,H);
  var shX=G.shake?(Math.random()-0.5)*G.shake*2:0, shY=G.shake?(Math.random()-0.5)*G.shake*2:0;
  ctx.save();
  ctx.translate(W/2-cam.x+shX,H/2-cam.y+shY);
  var vb=viewBox();
  /* sea beyond the rim */
  ctx.fillStyle='#1a4a6e'; ctx.fillRect(vb.x-400,vb.y-400,vb.w+800,vb.h+800);
  drawGround(vb);
  drawTuftsFlowers(vb);
  /* y-sorted world objects */
  var drawList=[];
  SCENE.mountains.forEach(function(m){ if(inView(m.x,m.y,vb,340))drawList.push({y:m.y+44*m.s,f:function(){drawMountain(m);}}); });
  SCENE.houses.forEach(function(hs){ if(inView(hs.x,hs.y,vb,240))drawList.push({y:hs.y+hs.h/2,f:function(){drawHouse(hs);}}); });
  SCENE.trees.forEach(function(t){ if(inView(t.x,t.y,vb,150))drawList.push({y:t.y,f:function(){drawTree(t);}}); });
  SCENE.rocks.forEach(function(r){ if(inView(r.x,r.y,vb,90))drawList.push({y:r.y,f:function(){drawRock(r);}}); });
  SCENE.pillars.forEach(function(pl){ if(inView(pl.x,pl.y,vb,170))drawList.push({y:pl.y,f:function(){drawPillar(pl);}}); });
  SCENE.lamps.forEach(function(l){ if(inView(l.x,l.y,vb,110))drawList.push({y:l.y,f:function(){drawLamp(l);}}); });
  if(inView(VILLAGE.x,1985,vb,300))drawList.push({y:2010,f:drawBeacon});
  G.chests.forEach(function(c){ if(inView(c.x,c.y,vb,110))drawList.push({y:c.y+12,f:function(){drawChest(c);}}); });
  G.crystals.forEach(function(c){ if(!c.taken&&inView(c.x,c.y,vb,120))drawList.push({y:c.y,f:function(){drawCrystal(c);}}); });
  G.npcs.forEach(function(n){ drawList.push({y:n.y+16,f:function(){drawNPC(n);}}); });
  G.enemies.forEach(function(e){ if(!e.dead&&inView(e.x,e.y,vb,280))drawList.push({y:e.y+e.r*0.7,f:function(){drawEnemy(e);}}); });
  drawList.push({y:(HORSE.mounted?G.player.y:HORSE.y)+15,f:drawHorse});
  if(mode!=='start')drawList.push({y:G.player.y+17,f:drawPlayer});
  drawList.sort(function(a,b){return a.y-b.y;});
  drawList.forEach(function(d){ d.f(); });
  /* particles */
  G.particles.forEach(function(pt){
    var a=1-pt.t/pt.life;
    ctx.globalAlpha=a; ctx.fillStyle=pt.color;
    ellipse(pt.x,pt.y,pt.size*a+0.6,pt.size*a+0.6); ctx.fill();
  });
  ctx.globalAlpha=1;
  /* floating text */
  ctx.textAlign='center';
  G.floaters.forEach(function(f){
    var a=1-f.t/f.life;
    ctx.globalAlpha=a;
    ctx.font='bold '+f.size+'px Georgia,serif';
    ctx.strokeStyle='rgba(20,14,8,0.85)'; ctx.lineWidth=3.4;
    ctx.strokeText(f.text,f.x,f.y);
    ctx.fillStyle=f.color; ctx.fillText(f.text,f.x,f.y);
  });
  ctx.globalAlpha=1;
  /* quest objective beacon in world */
  if(mode==='play'||mode==='dialogue'){
    var tgt=STAGES[G.stage].target();
    if(tgt){
      var bobY=Math.sin(G.t*3)*6;
      var g=ctx.createLinearGradient(tgt.x,tgt.y-190,tgt.x,tgt.y-40);
      g.addColorStop(0,'rgba(255,217,122,0)'); g.addColorStop(1,'rgba(255,217,122,0.34)');
      ctx.fillStyle=g; ctx.beginPath();
      ctx.moveTo(tgt.x-13,tgt.y-36); ctx.lineTo(tgt.x+13,tgt.y-36);
      ctx.lineTo(tgt.x+5,tgt.y-195); ctx.lineTo(tgt.x-5,tgt.y-195); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(tgt.x,tgt.y-72+bobY); ctx.rotate(Math.PI/4);
      ctx.fillStyle='#ffd97a'; roundRect(-10,-10,20,20,4); ctx.fill();
      ctx.strokeStyle='#8a5a1e'; ctx.lineWidth=2.4; ctx.stroke();
      ctx.fillStyle='#fff6da'; roundRect(-4.6,-4.6,9.2,9.2,2); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
  drawLighting();
  drawWeather();
  drawObjectiveArrow();
  /* vignette */
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.78);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(6,10,18,0.42)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
  /* hurt flash */
  if(G.player.hurtT>0.32){
    ctx.fillStyle='rgba(200,40,30,'+((G.player.hurtT-0.32)*0.55)+')';
    ctx.fillRect(0,0,W,H);
  }
}
function drawLighting(){
  var dark=darkness();
  var sun=Math.sin((G.hour-6)/12*Math.PI);
  /* dawn / dusk warmth */
  var warm=clamp(1-Math.abs(sun)*2.6,0,1)*0.20;
  if(warm>0.01){ ctx.fillStyle='rgba(255,140,70,'+warm+')'; ctx.fillRect(0,0,W,H); }
  if(dark>0.01){
    ctx.fillStyle='rgba(10,16,44,'+dark+')'; ctx.fillRect(0,0,W,H);
    /* stars */
    ctx.fillStyle='#fff';
    for(var i=0;i<130;i++){
      var sx=hash2(i,7)*W, sy=hash2(i,13)*H*0.72;
      ctx.globalAlpha=dark*(0.35+0.65*Math.abs(Math.sin(G.t*1.6+i)));
      ellipse(sx,sy,1.4,1.4); ctx.fill();
    }
    ctx.globalAlpha=1;
    /* moon */
    var mx=W-130,my=96;
    ctx.fillStyle='rgba(240,246,255,'+(dark*1.5)+')'; ellipse(mx,my,25,25); ctx.fill();
    ctx.fillStyle='rgba(10,16,44,'+(dark*1.35)+')'; ellipse(mx+11,my-6,21,21); ctx.fill();
    /* warm glows */
    ctx.save(); ctx.globalCompositeOperation='lighter';
    function glow(wx,wy,r,col,a){
      var sx2=wx-cam.x+W/2, sy2=wy-cam.y+H/2;
      if(sx2<-r||sy2<-r||sx2>W+r||sy2>H+r)return;
      var g=ctx.createRadialGradient(sx2,sy2,2,sx2,sy2,r);
      g.addColorStop(0,col.replace('A',String(a))); g.addColorStop(1,col.replace('A','0'));
      ctx.fillStyle=g; ellipse(sx2,sy2,r,r); ctx.fill();
    }
    SCENE.lamps.forEach(function(l){ glow(l.x,l.y-64,120,'rgba(255,196,100,A)',0.34*dark/0.58); });
    SCENE.houses.forEach(function(hs){ glow(hs.x,hs.y,150,'rgba(255,190,110,A)',0.20*dark/0.58); });
    glow(VILLAGE.x,1900,G.won?340:150,'rgba(255,205,120,A)',(G.won?0.5:0.22)*dark/0.58);
    if(mode!=='start')glow(G.player.x,G.player.y-24,150,'rgba(255,214,140,A)',0.30*dark/0.58);
    G.crystals.forEach(function(c){ if(!c.taken)glow(c.x,c.y-30,86,c.dawn?'rgba(255,217,122,A)':'rgba(143,227,255,A)',0.34*dark/0.58); });
    var boss=G.enemies[G.enemies.length-1];
    if(!boss.dead)glow(boss.x,boss.y-80,230,'rgba(255,130,60,A)',0.36*dark/0.58);
    /* fireflies */
    G.fireflies.forEach(function(f){
      var fx=f.x+Math.sin(G.t*0.7+f.seed*4)*36, fy=f.y+Math.cos(G.t*0.55+f.seed*3)*26;
      var sx3=fx-cam.x+W/2, sy3=fy-cam.y+H/2;
      if(sx3<0||sy3<0||sx3>W||sy3>H)return;
      var tw=Math.max(0,Math.sin(G.t*2.2+f.seed*7));
      ctx.fillStyle='rgba(220,255,160,'+(tw*dark*1.3)+')';
      ellipse(sx3,sy3,2.4,2.4); ctx.fill();
    });
    ctx.restore();
  }
}
function drawWeather(){
  var w=G.effWeather; if(!w||w==='clear')return;
  if(w==='rain'){
    ctx.strokeStyle='rgba(190,220,245,0.55)'; ctx.lineWidth=1.7; ctx.lineCap='round';
    G.weatherP.forEach(function(wp){
      ctx.beginPath(); ctx.moveTo(wp.x,wp.y); ctx.lineTo(wp.x-4.5,wp.y+17*wp.s); ctx.stroke();
    });
    ctx.fillStyle='rgba(40,60,90,0.13)'; ctx.fillRect(0,0,W,H);
  }else if(w==='snow'){
    G.weatherP.forEach(function(wp){
      ctx.fillStyle='rgba(255,255,255,'+(0.55+0.4*wp.s-0.24)+')';
      ellipse(wp.x,wp.y,2.6*wp.s,2.6*wp.s); ctx.fill();
    });
  }else if(w==='dust'){
    G.weatherP.forEach(function(wp){
      ctx.fillStyle='rgba(238,205,150,0.5)';
      ellipse(wp.x,wp.y,4.4*wp.s,1.9*wp.s); ctx.fill();
    });
    ctx.fillStyle='rgba(220,175,105,0.10)'; ctx.fillRect(0,0,W,H);
  }
}
function drawObjectiveArrow(){
  if(mode!=='play')return;
  var tgt=STAGES[G.stage].target(); if(!tgt)return;
  var sx=tgt.x-cam.x+W/2, sy=tgt.y-cam.y+H/2;
  var margin=64;
  if(sx>margin&&sx<W-margin&&sy>margin&&sy<H-margin)return;
  var cx=clamp(sx,margin,W-margin), cy=clamp(sy,margin+40,H-margin);
  var ang=Math.atan2(sy-H/2,sx-W/2);
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(ang);
  ctx.fillStyle='rgba(10,18,28,0.66)'; ellipse(0,0,24,24); ctx.fill();
  ctx.strokeStyle='rgba(232,197,120,0.8)'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#ffd97a'; ctx.beginPath();
  ctx.moveTo(13,0); ctx.lineTo(-7,-9); ctx.lineTo(-3,0); ctx.lineTo(-7,9); ctx.closePath(); ctx.fill();
  ctx.restore();
  var d=Math.round(dist(G.player.x,G.player.y,tgt.x,tgt.y)/12);
  ctx.font='13px Georgia,serif'; ctx.textAlign='center';
  ctx.fillStyle='rgba(10,18,28,0.66)';
  var label=d+' m', tw=ctx.measureText(label).width+16;
  roundRect(cx-tw/2,cy+28,tw,19,9); ctx.fill();
  ctx.fillStyle='#ffe9b8'; ctx.fillText(label,cx,cy+42);
}

/* ---------- HUD & minimap ---------- */
var miniTerrain=document.createElement('canvas'); miniTerrain.width=720; miniTerrain.height=720;
(function paintMini(){
  var mctx=miniTerrain.getContext('2d');
  for(var y=0;y<360;y++)for(var x=0;x<360;x++){
    var wx=x/360*WORLD, wy=y/360*WORLD;
    if(lakeDist(wx,wy)<1)mctx.fillStyle='#2e8ab5';
    else mctx.fillStyle=css(groundColor(wx,wy));
    mctx.fillRect(x*2,y*2,2.8,2.8);
  }
})();
var mini=document.getElementById('minimap'), mctx2=mini.getContext('2d');
function drawMinimap(){
  var S=336, view=1750;
  var ox=clamp(G.player.x-view/2,0,WORLD-view), oy=clamp(G.player.y-view/2,0,WORLD-view);
  var sc=S/view;
  function MX(wx){ return (wx-ox)*sc; }
  function MY(wy){ return (wy-oy)*sc; }
  function onMap(wx,wy){ return wx>ox-60&&wx<ox+view+60&&wy>oy-60&&wy<oy+view+60; }
  mctx2.clearRect(0,0,S,S);
  mctx2.save();
  mctx2.beginPath(); mctx2.arc(S/2,S/2,S/2,0,Math.PI*2); mctx2.clip();
  mctx2.drawImage(miniTerrain,ox/WORLD*720,oy/WORLD*720,view/WORLD*720,view/WORLD*720,0,0,S,S);
  mctx2.strokeStyle='rgba(240,220,175,0.85)'; mctx2.lineWidth=4; mctx2.lineJoin='round';
  PATHS.forEach(function(pts){ mctx2.beginPath();
    pts.forEach(function(pt,i){ if(i===0)mctx2.moveTo(MX(pt[0]),MY(pt[1])); else mctx2.lineTo(MX(pt[0]),MY(pt[1])); });
    mctx2.stroke(); });
  G.crystals.forEach(function(c){ if(c.taken||!onMap(c.x,c.y))return;
    mctx2.fillStyle=c.dawn?'#ffd97a':'#8fe3ff';
    mctx2.beginPath(); mctx2.arc(MX(c.x),MY(c.y),5,0,Math.PI*2); mctx2.fill(); });
  G.npcs.forEach(function(n){ if(!onMap(n.x,n.y))return;
    mctx2.fillStyle='#fff3d6';
    mctx2.beginPath(); mctx2.arc(MX(n.x),MY(n.y),4.6,0,Math.PI*2); mctx2.fill();
    mctx2.strokeStyle='rgba(90,60,20,0.85)'; mctx2.lineWidth=1.8; mctx2.stroke(); });
  var boss=G.enemies[G.enemies.length-1];
  if(!boss.dead&&onMap(boss.x,boss.y)){ mctx2.fillStyle='#ff5a3a';
    mctx2.beginPath(); mctx2.arc(MX(boss.x),MY(boss.y),8+Math.sin(G.t*4)*2,0,Math.PI*2); mctx2.fill();
    mctx2.strokeStyle='#fff'; mctx2.lineWidth=2.2; mctx2.stroke(); }
  var tgt=STAGES[G.stage].target();
  if(tgt){
    var tx=MX(tgt.x), ty=MY(tgt.y);
    var dx=tx-S/2, dy=ty-S/2, dd=Math.sqrt(dx*dx+dy*dy), maxR=S/2-26;
    if(dd>maxR){ tx=S/2+dx/dd*maxR; ty=S/2+dy/dd*maxR; }
    mctx2.strokeStyle='#ffd97a'; mctx2.lineWidth=4;
    mctx2.beginPath(); mctx2.arc(tx,ty,13+Math.sin(G.t*4)*3.4,0,Math.PI*2); mctx2.stroke();
    mctx2.fillStyle='#ffd97a';
    mctx2.beginPath(); mctx2.arc(tx,ty,4.4,0,Math.PI*2); mctx2.fill();
  }
  mctx2.save(); mctx2.translate(MX(G.player.x),MY(G.player.y)); mctx2.rotate(G.player.angle);
  mctx2.fillStyle='#fff'; mctx2.strokeStyle='#8a5a1e'; mctx2.lineWidth=2.2;
  mctx2.beginPath(); mctx2.moveTo(15,0); mctx2.lineTo(-9,-9); mctx2.lineTo(-4.5,0); mctx2.lineTo(-9,9);
  mctx2.closePath(); mctx2.fill(); mctx2.stroke(); mctx2.restore();
  mctx2.fillStyle='rgba(10,18,28,0.55)';
  mctx2.beginPath(); mctx2.arc(S/2,26,17,0,Math.PI*2); mctx2.fill();
  mctx2.fillStyle='#ffe9b8'; mctx2.font='bold 19px Georgia,serif'; mctx2.textAlign='center';
  mctx2.fillText('N',S/2,33);
  mctx2.restore();
}
function updateHUD(){
  if(!G)return;
  var p=G.player;
  document.getElementById('hpFill').style.width=clamp(p.hp/p.maxhp*100,0,100)+'%';
  document.getElementById('hpText').textContent=Math.ceil(p.hp)+' / '+p.maxhp;
  document.getElementById('xpFill').style.width=clamp(p.xp/p.xpNext*100,0,100)+'%';
  document.getElementById('lvlBadge').textContent='Lv '+p.level;
  document.getElementById('goldVal').textContent=p.gold;
  document.getElementById('crystalVal').textContent=G.crystals.filter(function(c){return c.taken;}).length+'/12';
  document.getElementById('potionVal').textContent=p.potions;
}
function updateQuestCard(){
  if(!G)return;
  document.getElementById('questName').textContent=STAGES[G.stage].chapter;
  document.getElementById('questObj').textContent=stageObj();
  updateQuestDist();
}
function updateQuestDist(){
  var el=document.getElementById('questDist');
  var tgt=STAGES[G.stage].target();
  if(!tgt){ el.textContent=''; return; }
  var d=Math.round(dist(G.player.x,G.player.y,tgt.x,tgt.y)/12);
  var biome=biomeAt(G.player.x,G.player.y);
  var place={meadow:'Eldergrove Meadows',forest:'The Pinewood',lake:'Mirror Lake',snow:'The Frozen North',desert:'Sunspill Desert',ruins:'Ember Ruins'}[biome];
  el.textContent=place+'  ·  objective '+d+' m away';
}
var lastClock='';
function updateClock(){
  var hh=Math.floor(G.hour), mm=Math.floor((G.hour-hh)*60);
  var label=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
  if(label===lastClock)return; lastClock=label;
  document.getElementById('clockVal').textContent=label;
  var icons={clear:darkness()>0.3?'☾ Starlit night':'☀ Clear skies',rain:'☂ Rainfall',snow:'❄ Snowfall',dust:'≋ Desert wind'};
  document.getElementById('weatherVal').textContent=icons[G.effWeather||'clear']||'';
}

