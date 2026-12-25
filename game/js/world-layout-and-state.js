/* Aurelia Vale — world layout, biomes, scenery, NPC/enemy spawning, game state */
'use strict';
/* ============================================================
   AURELIA VALE — a single-file open-world adventure.
   No external assets: every sprite is drawn with Canvas paths.
   ============================================================ */
var canvas = document.getElementById('game');
var ctx = canvas.getContext('2d');
var W = 0, H = 0, DPR = 1;
function resize(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
window.addEventListener('resize', resize); resize();
if (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');

/* ---------- utils ---------- */
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function lerp(a,b,t){ return a+(b-a)*t; }
function dist(x1,y1,x2,y2){ var dx=x2-x1, dy=y2-y1; return Math.sqrt(dx*dx+dy*dy); }
function smooth(a,b,x){ var t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }
function mulberry(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; var t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
var rng = mulberry(20261224);
function hash2(x,y){ var h = Math.sin(x*127.1+y*311.7)*43758.5453; return h-Math.floor(h); }
function noise2(x,y){
  var xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
  var u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
  return lerp(lerp(hash2(xi,yi),hash2(xi+1,yi),u), lerp(hash2(xi,yi+1),hash2(xi+1,yi+1),u), v);
}
function hexRgb(h){ return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]; }
function mixc(c1,c2,t){ return [lerp(c1[0],c2[0],t)|0, lerp(c1[1],c2[1],t)|0, lerp(c1[2],c2[2],t)|0]; }
function css(c,a){ return 'rgba('+c[0]+','+c[1]+','+c[2]+','+(a===undefined?1:a)+')'; }

/* ---------- world layout ---------- */
var WORLD = 3600;
var LAKE = {x:2720, y:1520, rx:640, ry:440};
var VILLAGE = {x:1450, y:2150};
var RUINS = {x:3060, y:640};
var DESERT = {x:3020, y:3020};
var PATHS = [
  [[1450,2280],[1300,2050],[1120,1880],[980,1760]],              /* village -> pinewood camp */
  [[1450,2050],[1500,1600],[1620,1050],[1720,560]],              /* village -> frozen north */
  [[1560,2080],[1900,1900],[2140,1640],[2240,1540]],             /* village -> lake pier */
  [[1520,2300],[1900,2560],[2350,2820],[2720,2960]],             /* village -> desert oasis */
  [[1720,560],[2200,470],[2680,520],[3010,620]],                 /* north -> ember ruins */
  [[2240,1540],[2400,1100],[2750,800],[3010,660]]                /* lake -> ruins */
];
function distToPaths(x,y){
  var best=1e9;
  for(var p=0;p<PATHS.length;p++){ var pts=PATHS[p];
    for(var i=0;i<pts.length-1;i++){
      var ax=pts[i][0],ay=pts[i][1],bx=pts[i+1][0],by=pts[i+1][1];
      var dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy;
      var t=L2?clamp(((x-ax)*dx+(y-ay)*dy)/L2,0,1):0;
      var d=dist(x,y,ax+dx*t,ay+dy*t); if(d<best)best=d;
    }
  }
  return best;
}
function lakeDist(x,y){ var dx=(x-LAKE.x)/LAKE.rx, dy=(y-LAKE.y)/LAKE.ry; return Math.sqrt(dx*dx+dy*dy); }
function biomeAt(x,y){
  if (lakeDist(x,y)<0.98) return 'lake';
  if (y<720) return 'snow';
  if (dist(x,y,RUINS.x,RUINS.y)<540) return 'ruins';
  if (dist(x,y,DESERT.x,DESERT.y)<940 && x>2280 && y>2380) return 'desert';
  if (x<1180 && y>620 && y<2250) return 'forest';
  return 'meadow';
}
var PAL = {
  meadowA:hexRgb('#79b356'), meadowB:hexRgb('#639c4b'), meadowC:hexRgb('#8abd67'),
  forestA:hexRgb('#437c49'), forestB:hexRgb('#35663e'),
  snowA:hexRgb('#eef4fb'), snowB:hexRgb('#c9dcf2'),
  sandA:hexRgb('#eac384'), sandB:hexRgb('#dfb26c'),
  ashA:hexRgb('#5a4a52'), ashB:hexRgb('#3e323e'),
  beach:hexRgb('#eed9a4')
};
function groundColor(x,y){
  var n = noise2(x/260, y/260), n2 = noise2(x/70+9, y/70+9);
  var c = mixc(PAL.meadowB, PAL.meadowA, n);
  if (n>0.66) c = mixc(c, PAL.meadowC, (n-0.66)*1.5);
  var forestW = smooth(1250,950,x) * smooth(560,760,y) * smooth(2350,2150,y);
  c = mixc(c, mixc(PAL.forestB,PAL.forestA,n), clamp(forestW,0,1)*0.92);
  var desertW = smooth(980,700,dist(x,y,DESERT.x,DESERT.y)) * smooth(2180,2450,x) * smooth(2280,2550,y);
  c = mixc(c, mixc(PAL.sandB,PAL.sandA,n), clamp(desertW,0,1));
  var ashW = smooth(580,380,dist(x,y,RUINS.x,RUINS.y));
  c = mixc(c, mixc(PAL.ashB,PAL.ashA,n), clamp(ashW,0,1)*0.95);
  var snowW = smooth(800,520,y+ (n-0.5)*160);
  c = mixc(c, mixc(PAL.snowB,PAL.snowA,n2), clamp(snowW,0,1));
  var ld = lakeDist(x,y);
  if (ld<1.22) c = mixc(c, PAL.beach, smooth(1.22,1.02,ld));
  var shade = 0.972 + n*0.056;
  return [clamp(c[0]*shade,0,255)|0, clamp(c[1]*shade,0,255)|0, clamp(c[2]*shade,0,255)|0];
}

/* ---------- tiny synth audio (no assets) ---------- */
var AC=null, muted=false;
function audioInit(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC&&AC.state==='suspended')AC.resume(); }
function tone(freq,dur,type,vol,slide){
  if(!AC||muted)return;
  var o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime;
  o.type=type||'sine'; o.frequency.setValueAtTime(freq,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
  g.gain.setValueAtTime(vol||0.08,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+dur+0.02);
}
var sfx={
  swing:function(){ tone(620,0.14,'triangle',0.05,-420); },
  hit:function(){ tone(180,0.12,'square',0.06,-90); },
  hurt:function(){ tone(140,0.22,'sawtooth',0.07,-60); },
  pickup:function(){ tone(880,0.12,'sine',0.07); setTimeout(function(){tone(1320,0.18,'sine',0.07);},80); },
  coin:function(){ tone(1560,0.09,'square',0.035); setTimeout(function(){tone(2090,0.16,'square',0.035);},70); },
  level:function(){ [523,659,784,1046].forEach(function(f,i){ setTimeout(function(){tone(f,0.32,'triangle',0.09);},i*110); }); },
  quest:function(){ [392,523,659].forEach(function(f,i){ setTimeout(function(){tone(f,0.4,'triangle',0.09);},i*130); }); },
  talk:function(){ tone(520,0.07,'sine',0.04,120); },
  chest:function(){ tone(330,0.2,'triangle',0.08,220); setTimeout(function(){tone(990,0.3,'sine',0.07);},140); },
  boss:function(){ tone(98,0.9,'sawtooth',0.1,40); setTimeout(function(){tone(147,0.9,'sawtooth',0.08,-30);},200); }
};

/* ---------- game state ---------- */
var G=null;
var keys={}, joy={x:0,y:0,active:false};
var cam={x:VILLAGE.x,y:VILLAGE.y};
var mode='start'; /* start | play | dialogue | pause | dead | won */
var startPan=0;

function makeScenery(){
  var r=mulberry(777), trees=[], rocks=[], tufts=[], flowers=[], colliders=[];
  var i,x,y,b;
  for(i=0;i<2600 && trees.length<520;i++){
    x=90+r()*(WORLD-180); y=90+r()*(WORLD-180); b=biomeAt(x,y);
    if(b==='lake')continue;
    if(dist(x,y,VILLAGE.x,VILLAGE.y)<330)continue;
    if(dist(x,y,1720,560)<190||dist(x,y,980,1760)<170)continue;
    if(dist(x,y,RUINS.x,RUINS.y)<230)continue;
    if(distToPaths(x,y)<66)continue;
    var density={forest:0.96,meadow:0.30,snow:0.42,desert:0.10,ruins:0.06}[b];
    if(r()>density)continue;
    var kind = b==='desert' ? (r()<0.55?'cactus':'palm') : (b==='snow'||b==='forest') ? 'pine' : (r()<0.16?'autumn':'round');
    if(b==='ruins')kind='dead';
    var s=0.8+r()*0.65;
    trees.push({x:x,y:y,kind:kind,s:s,seed:r()*10,biome:b});
    colliders.push({x:x,y:y,r:kind==='cactus'?15:17*s});
  }
  for(i=0;i<170;i++){
    x=70+r()*(WORLD-140); y=70+r()*(WORLD-140); b=biomeAt(x,y);
    if(b==='lake'||dist(x,y,VILLAGE.x,VILLAGE.y)<240||distToPaths(x,y)<52)continue;
    var rs=0.6+r()*1.15;
    rocks.push({x:x,y:y,s:rs,seed:r()*10,biome:b});
    if(rs>0.85)colliders.push({x:x,y:y,r:20*rs});
  }
  for(i=0;i<900;i++){
    x=40+r()*(WORLD-80); y=40+r()*(WORLD-80); b=biomeAt(x,y);
    if(b==='lake')continue;
    tufts.push({x:x,y:y,seed:r()*10,biome:b});
    if((b==='meadow'||b==='forest')&&r()<0.42)flowers.push({x:x+20-r()*40,y:y+20-r()*40,seed:r()*10,hue:[ '#ffd97a','#ff9ec4','#ffffff','#b49ae8','#ff8a6b'][ (r()*5)|0 ]});
  }
  var mountains=[];
  var mx=[180,520,900,1280,2050,2440,2820,3220,3480];
  for(i=0;i<mx.length;i++){
    var my=210+((i*137)%150), ms=1.5+((i*53)%70)/55;
    mountains.push({x:mx[i],y:my,s:ms,seed:i*1.7});
    colliders.push({x:mx[i],y:my+40*ms,r:78*ms});
  }
  var houses=[
    {x:1280,y:2020,w:150,h:118,roof:'#a84a3a',wall:'#f2e2c4',label:''},
    {x:1640,y:2000,w:142,h:112,roof:'#7a4a8f',wall:'#efe6d8',label:''},
    {x:1240,y:2330,w:138,h:108,roof:'#3f7a8c',wall:'#f6ecd2',label:''},
    {x:1660,y:2340,w:156,h:120,roof:'#b4762e',wall:'#f2e2c4',label:'Pip’s Goods'},
    {x:1450,y:1870,w:170,h:128,roof:'#8c3b4e',wall:'#f8efdb',label:'Eldergrove Hall'},
    {x:1560,y:470,w:128,h:102,roof:'#4a6a9c',wall:'#e8eef4',label:''},
    {x:1900,y:500,w:118,h:96,roof:'#5a7a9c',wall:'#eef2f6',label:''},
    {x:900,y:1660,w:124,h:100,roof:'#6b4a2a',wall:'#e8d9ba',label:'Bram’s Lodge'}
  ];
  houses.forEach(function(hs){ colliders.push({x:hs.x,y:hs.y+18,r:hs.w*0.42}); });
  var pillars=[];
  for(i=0;i<8;i++){ var a=i/8*Math.PI*2; var px=RUINS.x+Math.cos(a)*300, py=RUINS.y+Math.sin(a)*240;
    pillars.push({x:px,y:py,broken:i%3===0,seed:i}); colliders.push({x:px,y:py,r:24}); }
  var lamps=[];
  [[1360,2140],[1540,2140],[1360,2260],[1540,2260],[1450,1990],[1720,610],[980,1830],[2230,1600]].forEach(function(p){ lamps.push({x:p[0],y:p[1]}); });
  return {trees:trees,rocks:rocks,tufts:tufts,flowers:flowers,mountains:mountains,houses:houses,pillars:pillars,lamps:lamps,colliders:colliders};
}
var SCENE=makeScenery();

var ENEMY_TYPES={
  slime:{hp:34,dmg:7,speed:78,xp:14,gold:6,r:22,name:'Thorn Slime'},
  wolf:{hp:52,dmg:11,speed:138,xp:22,gold:9,r:24,name:'Pine Wolf'},
  skeleton:{hp:64,dmg:13,speed:92,xp:28,gold:16,r:22,name:'Dune Skeleton'},
  imp:{hp:48,dmg:12,speed:118,xp:26,gold:13,r:20,name:'Frost Imp'},
  sprite:{hp:58,dmg:15,speed:126,xp:34,gold:20,r:21,name:'Ember Sprite'},
  boss:{hp:460,dmg:24,speed:74,xp:220,gold:220,r:58,name:'The Ember Warden'}
};
function spawnEnemies(){
  var defs=[
    ['slime',1120,1980],['slime',1040,1560],['slime',1180,1420],['slime',900,1980],['slime',760,1700],['slime',860,1320],
    ['slime',1900,2380],['slime',1080,2620],['slime',2050,1250],
    ['wolf',640,1050],['wolf',520,1500],['wolf',760,880],['wolf',1350,820],
    ['skeleton',2620,2720],['skeleton',2980,2620],['skeleton',3220,2980],['skeleton',2780,3220],['skeleton',3300,2680],
    ['imp',1250,520],['imp',2150,430],['imp',1050,380],['imp',2380,640],
    ['sprite',2820,470],['sprite',3300,820],['sprite',2880,860],
    ['boss',RUINS.x,RUINS.y+10]
  ];
  return defs.map(function(d,i){
    var t=ENEMY_TYPES[d[0]];
    return {id:i,type:d[0],x:d[1],y:d[2],hx:d[1],hy:d[2],hp:t.hp,maxhp:t.hp,dmg:t.dmg,speed:t.speed,xp:t.xp,gold:t.gold,r:t.r,
      vx:0,vy:0,face:1,state:'idle',wanderT:Math.random()*2,tx:d[1],ty:d[2],atkCd:0,flash:0,dead:false,respawn:0,seed:Math.random()*10,boss:d[0]==='boss'};
  });
}
function makeNPCs(){
  return [
    {id:'mara',name:'Elder Mara',x:1450,y:2075,homeX:1450,homeY:2075,robe:'#6b3f8f',trim:'#e8c578',skin:'#e8b98d',hair:'#e8e4da',hat:'hood',wander:0,seed:1},
    {id:'bram',name:'Bram the Woodcutter',x:990,y:1835,homeX:990,homeY:1835,robe:'#8a5a2e',trim:'#5a3a1a',skin:'#d99e6b',hair:'#7a3b1e',hat:'beard',wander:26,seed:2},
    {id:'lumi',name:'Sage Lumi',x:1730,y:615,homeX:1730,homeY:615,robe:'#dcecf8',trim:'#4a7ab5',skin:'#f2cfa8',hair:'#bcd8f2',hat:'hood',wander:20,seed:3},
    {id:'pip',name:'Pip the Merchant',x:1605,y:2275,homeX:1605,homeY:2275,robe:'#2e7a5a',trim:'#ffd97a',skin:'#e8b98d',hair:'#3a2a1a',hat:'cap',wander:70,seed:4},
    {id:'nia',name:'Nia the Fisher',x:2215,y:1585,homeX:2215,homeY:1585,robe:'#3f7a8c',trim:'#ffe9b8',skin:'#c98a5a',hair:'#241a12',hat:'straw',wander:16,seed:5},
    {id:'finn',name:'Finn',x:1380,y:2220,homeX:1410,homeY:2200,robe:'#c95a3a',trim:'#ffe9b8',skin:'#f2cfa8',hair:'#5a3a1a',hat:'none',wander:130,seed:6,small:true}
  ];
}
var CRYSTAL_SPOTS=[
  {x:1180,y:2260,dawn:true},{x:1760,y:2260,dawn:true},{x:1450,y:2560,dawn:true},
  {x:560,y:1180},{x:2260,y:1180},{x:3130,y:1520},{x:2520,y:3150},{x:3340,y:3300},
  {x:700,y:3000},{x:1180,y:640},{x:2620,y:300},{x:3060,y:980}
];
var CHEST_SPOTS=[
  {x:1330,y:2440,gold:35},{x:640,y:1960,gold:55},{x:2280,y:1020,gold:70},{x:2920,y:3180,gold:110},
  {x:920,y:3300,gold:65},{x:2050,y:360,gold:90},{x:3320,y:420,gold:130},{x:420,y:760,gold:80}
];
function initGame(){
  G={
    t:0, playTime:0, hour:9.4, weather:'clear', weatherT:55,
    player:{x:VILLAGE.x,y:2246,vx:0,vy:0,r:16,face:1,angle:Math.PI/2,moving:false,walk:0,
      hp:100,maxhp:100,level:1,xp:0,xpNext:60,gold:25,potions:2,dmg:19,
      atkCd:0,swing:0,swingDir:0,dashCd:0,dashT:0,hurtT:0,regenT:0},
    npcs:makeNPCs(), enemies:spawnEnemies(),
    crystals:CRYSTAL_SPOTS.map(function(c,i){ return {id:i,x:c.x,y:c.y,dawn:!!c.dawn,taken:false,seed:i*1.3}; }),
    chests:CHEST_SPOTS.map(function(c,i){ return {id:i,x:c.x,y:c.y,gold:c.gold,opened:false}; }),
    particles:[], floaters:[], weatherP:[], fireflies:[],
    stage:0, dawnCount:0, slimeKills:0, bossDown:false, kills:0, chestsOpened:0,
    dialogue:null, prompt:null, won:false, bossNear:false, shake:0
  };
  for(var i=0;i<70;i++)G.fireflies.push({x:Math.random()*WORLD,y:Math.random()*WORLD,seed:Math.random()*10});
  cam.x=G.player.x; cam.y=G.player.y;
  updateHUD(); updateQuestCard();
}

