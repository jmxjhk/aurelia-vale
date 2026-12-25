/* Aurelia Vale — horse mount (ride across the vale) and full world map with route & landmarks */
var HORSE={x:1560,y:2380,face:1,mounted:false,gallop:0,name:'Bramble'};
var LANDMARKS=[
  {x:VILLAGE.x,y:2150,name:'Eldergrove Village',icon:'⌂'},
  {x:1450,y:1985,name:'Dawn Beacon',icon:'✦'},
  {x:900,y:1100,name:'Pinewood',icon:'♣'},
  {x:LAKE.x,y:LAKE.y,name:'Mirror Lake',icon:'≈'},
  {x:1800,y:520,name:'Frozen North',icon:'❄'},
  {x:DESERT.x,y:DESERT.y,name:'Sunbaked Desert',icon:'☀'},
  {x:RUINS.x,y:RUINS.y,name:'Ember Ruins',icon:'♜'}
];
function toggleMount(){
  if(mode!=='play'&&mode!=='won')return;
  var p=G.player;
  if(HORSE.mounted){
    HORSE.mounted=false; HORSE.x=p.x-p.face*46; HORSE.y=p.y+10;
    toast('You dismount. <b>Bramble</b> waits here — press <b>F</b> to ride again');
    sfx.pickup(); return;
  }
  if(dist(p.x,p.y,HORSE.x,HORSE.y)<110){
    HORSE.mounted=true;
    toast('Riding <b>Bramble</b> — nearly twice as fast. <b>F</b> to dismount, <b>Tab</b> for the world map');
    sfx.quest();
  }else{
    toast('<b>Bramble</b> your horse waits ' + Math.round(dist(p.x,p.y,HORSE.x,HORSE.y)/10) + ' m away — follow the hoofprint on the map');
  }
}
function updateHorse(dt){
  var p=G.player;
  if(HORSE.mounted){
    HORSE.x=p.x; HORSE.y=p.y+16; HORSE.face=p.face;
    if(p.moving){ HORSE.gallop+=dt*11;
      if(Math.random()<dt*16)G.particles.push({x:p.x-p.face*30,y:p.y+22,vx:-p.face*60,vy:-16,life:0.55,t:0,color:'rgba(232,207,150,0.85)',size:3.4,grav:-20});
    }
  }else{
    HORSE.gallop+=dt*1.4; /* idle tail-swish rhythm */
  }
}
function drawHorse(){
  var hx=HORSE.mounted?G.player.x:HORSE.x, hy=HORSE.mounted?G.player.y+16:HORSE.y;
  var f=HORSE.face, run=HORSE.mounted&&G.player.moving;
  var bob=run?Math.abs(Math.sin(HORSE.gallop))*5:Math.sin(HORSE.gallop)*1.2;
  ctx.save(); ctx.translate(hx,hy-bob); ctx.scale(f,1);
  shadow(0,16+bob,44,11,0.3);
  /* legs */
  ctx.strokeStyle='#6e4525'; ctx.lineWidth=7; ctx.lineCap='round';
  var lp=run?Math.sin(HORSE.gallop)*16:0, lp2=run?Math.sin(HORSE.gallop+Math.PI)*16:0;
  [[-26,lp],[-16,lp2],[22,lp2],[32,lp]].forEach(function(L){
    ctx.beginPath(); ctx.moveTo(L[0],2); ctx.lineTo(L[0]+L[1]*0.7,18); ctx.stroke();
  });
  /* body */
  var bg=ctx.createLinearGradient(0,-26,0,10);
  bg.addColorStop(0,'#a06a38'); bg.addColorStop(1,'#7c4f26');
  ctx.fillStyle=bg; ellipse(0,-8,42,19); ctx.fill();
  /* saddle blanket + saddle */
  ctx.fillStyle='#a83a3a'; roundRect(-17,-27,34,17,5); ctx.fill();
  ctx.fillStyle='#e8c578'; ctx.fillRect(-17,-14,34,3);
  ctx.fillStyle='#5a3a1a'; roundRect(-12,-31,24,9,4); ctx.fill();
  /* neck + head */
  ctx.strokeStyle='#8a5a2e'; ctx.lineWidth=17;
  ctx.beginPath(); ctx.moveTo(30,-16); ctx.quadraticCurveTo(46,-34,54,-40); ctx.stroke();
  ctx.fillStyle='#96622f'; ellipse(60,-38,15,9); ctx.fill();
  ctx.fillStyle='#7c4f26'; ellipse(71,-34,7,6); ctx.fill(); /* muzzle */
  ctx.fillStyle='#3a2410'; ellipse(56,-42,2.6,2.6); ctx.fill(); /* eye */
  ctx.fillStyle='#8a5a2e';
  ctx.beginPath(); ctx.moveTo(46,-48); ctx.lineTo(50,-60); ctx.lineTo(54,-47); ctx.closePath(); ctx.fill(); /* ear */
  /* mane + tail */
  ctx.strokeStyle='#4a2e14'; ctx.lineWidth=7;
  ctx.beginPath(); ctx.moveTo(48,-52); ctx.quadraticCurveTo(34,-38,30,-20); ctx.stroke();
  var sw=Math.sin(HORSE.gallop*0.9)*7;
  ctx.beginPath(); ctx.moveTo(-40,-16); ctx.quadraticCurveTo(-52,-2+sw,-48,16+sw); ctx.stroke();
  ctx.restore();
  if(!HORSE.mounted){
    ctx.textAlign='center'; ctx.font='13px Georgia,serif';
    var label='Bramble · F to ride';
    ctx.fillStyle='rgba(10,18,28,0.72)';
    var w=ctx.measureText(label).width+18;
    roundRect(hx-w/2,hy-86,w,22,11); ctx.fill();
    ctx.fillStyle='#ffe9b8'; ctx.fillText(label,hx,hy-71);
  }
}
/* ---------- full world map (Tab) ---------- */
var worldMapOpen=false;
function drawWorldMap(){
  var c=document.getElementById('worldMapCanvas'); if(!c)return;
  var g=c.getContext('2d'), S=c.width, k=S/WORLD;
  g.clearRect(0,0,S,S);
  g.drawImage(miniTerrain,0,0,S,S);
  /* roads / route */
  g.strokeStyle='rgba(245,236,215,0.9)'; g.lineWidth=3; g.lineCap='round';
  PATHS.forEach(function(path){
    g.beginPath();
    path.forEach(function(pt,i){ if(i===0)g.moveTo(pt[0]*k,pt[1]*k); else g.lineTo(pt[0]*k,pt[1]*k); });
    g.stroke();
  });
  /* quest route: dashed golden line player -> objective */
  var o=STAGES[G.stage].target?STAGES[G.stage].target():null, p=G.player;
  if(o&&G.stage<9){
    g.strokeStyle='#ffd97a'; g.lineWidth=3.4; g.setLineDash([9,7]);
    g.beginPath(); g.moveTo(p.x*k,p.y*k); g.lineTo(o.x*k,o.y*k); g.stroke(); g.setLineDash([]);
    g.fillStyle='#ffd97a'; g.beginPath(); g.arc(o.x*k,o.y*k,8,0,Math.PI*2); g.fill();
    g.fillStyle='#7d521c'; g.font='bold 12px Georgia,serif'; g.textAlign='center';
    g.fillText('!',o.x*k,o.y*k+4);
  }
  /* landmarks */
  g.textAlign='center';
  LANDMARKS.forEach(function(L){
    g.fillStyle='rgba(10,18,28,0.78)';
    g.beginPath(); g.arc(L.x*k,L.y*k,11,0,Math.PI*2); g.fill();
    g.strokeStyle='#e8c578'; g.lineWidth=1.6; g.stroke();
    g.fillStyle='#ffe9b8'; g.font='13px Georgia,serif';
    g.fillText(L.icon,L.x*k,L.y*k+4.5);
    g.font='bold 13.5px Georgia,serif';
    g.shadowColor='rgba(0,0,0,0.85)'; g.shadowBlur=5;
    g.fillStyle='#fff8e6'; g.fillText(L.name,L.x*k,L.y*k-17);
    g.shadowBlur=0;
  });
  /* crystals + horse */
  G.crystals.forEach(function(cr){ if(!cr.taken){ g.fillStyle='#8fe3ff'; g.beginPath(); g.arc(cr.x*k,cr.y*k,3.4,0,Math.PI*2); g.fill(); } });
  g.font='15px Georgia,serif'; g.fillText('🐴',HORSE.x*k,HORSE.y*k+5);
  /* player arrow */
  g.save(); g.translate(p.x*k,p.y*k); g.rotate(p.angle);
  g.fillStyle='#ffffff'; g.strokeStyle='#0e1a26'; g.lineWidth=2;
  g.beginPath(); g.moveTo(11,0); g.lineTo(-7,-7); g.lineTo(-3,0); g.lineTo(-7,7); g.closePath();
  g.fill(); g.stroke(); g.restore();
  /* compass */
  g.fillStyle='#ffe9b8'; g.font='bold 16px Georgia,serif'; g.fillText('N',S-26,30);
  g.beginPath(); g.moveTo(S-26,36); g.lineTo(S-32,50); g.lineTo(S-20,50); g.closePath(); g.fill();
}
function toggleWorldMap(force){
  worldMapOpen = force!==undefined?force:!worldMapOpen;
  var el=document.getElementById('worldMapScreen');
  if(worldMapOpen){ drawWorldMap(); el.classList.remove('hidden'); }
  else el.classList.add('hidden');
}
