/* Aurelia Vale — quest chain, dialogue, combat, enemy AI, movement updates */
/* ---------- quests & dialogue ---------- */
var STAGES=[
  {chapter:'Chapter I · The Elder’s Request', obj:'Speak with Elder Mara in Eldergrove village', target:function(){return npcById('mara');}},
  {chapter:'Chapter I · The Elder’s Request', obj:function(){return 'Gather Dawn Crystals near the village  ('+G.dawnCount+' / 3)';},
    target:function(){ var c=G.crystals.filter(function(k){return k.dawn&&!k.taken;})[0]; return c||npcById('mara'); }},
  {chapter:'Chapter I · The Elder’s Request', obj:'Return the Dawn Crystals to Elder Mara', target:function(){return npcById('mara');}},
  {chapter:'Chapter II · Trouble in the Pines', obj:'Find Bram the Woodcutter at the pinewood camp (west)', target:function(){return npcById('bram');}},
  {chapter:'Chapter II · Trouble in the Pines', obj:function(){return 'Defeat Thorn Slimes in the pinewood  ('+G.slimeKills+' / 4)';},
    target:function(){ var e=G.enemies.filter(function(k){return k.type==='slime'&&!k.dead;})[0]; return e||npcById('bram'); }},
  {chapter:'Chapter II · Trouble in the Pines', obj:'Report back to Bram', target:function(){return npcById('bram');}},
  {chapter:'Chapter III · The Frozen Sigil', obj:'Seek Sage Lumi in the frozen north', target:function(){return npcById('lumi');}},
  {chapter:'Chapter III · The Frozen Sigil', obj:'Defeat the Ember Warden in the eastern ruins', target:function(){return {x:RUINS.x,y:RUINS.y};}},
  {chapter:'Finale · Dawn Returns', obj:'Light the Dawn Beacon in Eldergrove village', target:function(){return {x:VILLAGE.x,y:1985};}},
  {chapter:'Aurelia Vale', obj:'The vale is at peace — roam freely, hero', target:function(){return null;}}
];
function npcById(id){ for(var i=0;i<G.npcs.length;i++)if(G.npcs[i].id===id)return G.npcs[i]; return null; }
function stageObj(){ var o=STAGES[G.stage].obj; return typeof o==='function'?o():o; }
function setStage(n){
  G.stage=n; updateQuestCard();
  if(n>0 && n<9) toast('<b>New objective</b> — '+stageObj());
}
function gainXP(amount){
  var p=G.player; p.xp+=amount;
  floater(p.x,p.y-46,'+'+amount+' XP','#8fe3ff',15);
  while(p.xp>=p.xpNext){
    p.xp-=p.xpNext; p.level++; p.xpNext=Math.round(60*Math.pow(1.45,p.level-1));
    p.maxhp+=18; p.hp=p.maxhp; p.dmg+=4;
    banner('LEVEL '+p.level,'Your blade feels lighter. Max health increased.');
    sfx.level(); burst(p.x,p.y,'#ffd97a',42,190); burst(p.x,p.y,'#8fe3ff',26,130);
  }
  updateHUD();
}
function gainGold(amount){ G.player.gold+=amount; sfx.coin(); updateHUD(); }
function toast(html){
  var box=document.getElementById('toasts');
  var el=document.createElement('div'); el.className='toast panel'; el.innerHTML=html;
  box.appendChild(el);
  while(box.children.length>4)box.removeChild(box.firstChild);
  setTimeout(function(){ el.classList.add('out'); setTimeout(function(){ if(el.parentNode)el.parentNode.removeChild(el); },550); },4200);
}
var bannerTimer=null;
function banner(title,sub){
  var b=document.getElementById('banner');
  document.getElementById('bannerTitle').textContent=title;
  document.getElementById('bannerSub').textContent=sub||'';
  b.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer=setTimeout(function(){ b.classList.remove('show'); },2600);
}
function startDialogue(name,lines,onDone){
  G.dialogue={name:name,lines:lines,i:0,chars:0,onDone:onDone||null};
  mode='dialogue';
  document.getElementById('dlgName').textContent=name;
  document.getElementById('dialogue').classList.remove('hidden');
  sfx.talk();
}
function advanceDialogue(){
  var d=G.dialogue; if(!d)return;
  var full=d.lines[d.i];
  if(d.chars<full.length){ d.chars=full.length; return; }
  d.i++; d.chars=0; sfx.talk();
  if(d.i>=d.lines.length){
    document.getElementById('dialogue').classList.add('hidden');
    var cb=d.onDone; G.dialogue=null; mode='play';
    if(cb)cb();
  }
}
function talkTo(npc){
  var s=G.stage;
  if(npc.id==='mara'){
    if(s===0) startDialogue(npc.name,[
      'Rowan, thank the dawn you came. Last night the Beacon above our hall went dark — and something ancient stirred in the eastern ruins.',
      'First, gather three Dawn Crystals. They grow around the village meadows, glowing gold. Bring them to me, and I will tell you what must be done.'],
      function(){ setStage(1); });
    else if(s===1) startDialogue(npc.name,['The crystals hum when you draw near, child. You have '+G.dawnCount+' of 3 — the meadows around Eldergrove hold the rest.']);
    else if(s===2) startDialogue(npc.name,[
      'Yes… feel that warmth? The vale remembers the light. Take this, and my blessing.',
      'Now ride west — Bram the Woodcutter sent word that thorn slimes overrun the pinewood. Help him, then seek Sage Lumi in the frozen north. She knows the Warden’s name.'],
      function(){ gainXP(45); gainGold(40); banner('CHAPTER I COMPLETE','The Elder’s Request'); sfx.quest(); setStage(3); });
    else if(s<8) startDialogue(npc.name,['The Beacon still sleeps, Rowan. Follow your journal — the vale is counting on you.']);
    else startDialogue(npc.name,['You did it, child. Look — dawn, real dawn, over Eldergrove. Aurelia will sing of this.']);
  }
  else if(npc.id==='bram'){
    if(s<3) startDialogue(npc.name,['Mind the pines, traveler. Slimes have been chewing my fences all week — Elder Mara would want to see you first, though.']);
    else if(s===3) startDialogue(npc.name,[
      'Rowan! Mara’s crystal-bearer. Aye, the thorn slimes came down from the deep pines — bold as brass since the Beacon died.',
      'Thin them out for me — four of the green devils — and the west road is yours. Space to swing that sword of yours, mind the bounce.'],
      function(){ setStage(4); });
    else if(s===4) startDialogue(npc.name,['That’s '+G.slimeKills+' slimes squashed. '+(4-G.slimeKills)+' more and I’ll owe you a feast.']);
    else if(s===5) startDialogue(npc.name,[
      'Ha! The pines breathe again. Here — timber money, and a tonic for the road north.',
      'Sage Lumi waits in the snow country. Dress warm, and don’t let the frost imps nip your ears.'],
      function(){ gainXP(70); gainGold(60); G.player.potions+=1; banner('CHAPTER II COMPLETE','Trouble in the Pines'); sfx.quest(); setStage(6); updateHUD(); });
    else startDialogue(npc.name,['Road’s clear thanks to you. If the Warden gives you trouble, hit it where it glows.']);
  }
  else if(npc.id==='lumi'){
    if(s<6) startDialogue(npc.name,['The snow keeps many secrets, traveler. Finish what the vale has asked of you, then return to me.']);
    else if(s===6) startDialogue(npc.name,[
      'I felt the crystals wake, Rowan. And Bram’s pines quieted. You are ready to hear the truth.',
      'The Ember Warden — a golem of the old war — has seized the ruins east of here and drinks the Beacon’s light. Break its burning core, then light the Beacon in Eldergrove.',
      'Take my sigil. Your blade will bite deeper now. Go — and come back to tell the tale.'],
      function(){ G.player.dmg+=8; gainXP(50); toast('<b>Frozen Sigil</b> — sword damage +8'); sfx.quest();
        if(G.bossDown){ setStage(8); } else setStage(7); });
    else if(s===7) startDialogue(npc.name,['East, Rowan — past the mirror lake, where the sky glows ember-red. The Warden waits among the pillars.']);
    else startDialogue(npc.name,['The light returns, and the snow sparkles the brighter for it. Well done, hero of the vale.']);
  }
  else if(npc.id==='pip'){
    var p=G.player;
    if(p.hp<p.maxhp && p.gold>=15){
      startDialogue(npc.name,['Wounds, eh? Sit, sit. Hot broth, clean bandages — 15 gold and you’ll feel brand new. There… good as dawn.'],
        function(){ p.gold-=15; p.hp=p.maxhp; burst(p.x,p.y,'#9fe8a8',24,110); updateHUD(); toast('Fully healed by Pip'); });
    } else if(p.hp<p.maxhp){
      startDialogue(npc.name,['You look rough, friend, but my broth costs 15 gold. Chests and critters out there are full of coin — go shake some loose.']);
    } else {
      startDialogue(npc.name,['Fine wares, fair prices! Well — mostly broth and bandages these days. Come back hurt and I’ll patch you for 15 gold. Potions? Press Q when things get spicy.']);
    }
  }
  else if(npc.id==='nia'){
    startDialogue(npc.name,['Shh — the mirror carp are biting. See how the lake holds the whole sky? On a clear night the stars swim in it.','If you’re heading east to the ruins… take a potion. And maybe two.']);
  }
  else if(npc.id==='finn'){
    var lines=['I’m gonna be a ranger like you! I already defeated three whole chickens.','Did you see the crystals? They sing if you put your ear close. Mum says not to lick them.','When the Beacon lights up again, I’m staying up ALL night to watch.'];
    startDialogue(npc.name,[lines[(Math.random()*lines.length)|0]]);
  }
}
function interact(){
  if(mode==='dialogue'){ advanceDialogue(); return; }
  if(mode!=='play')return;
  var pr=G.prompt; if(!pr)return;
  var p=G.player;
  if(pr.kind==='npc') talkTo(pr.ref);
  else if(pr.kind==='chest'){
    var c=pr.ref; c.opened=true; G.chestsOpened++;
    var potion = Math.random()<0.6;
    if(potion)p.potions+=1;
    gainGold(c.gold); gainXP(18); sfx.chest();
    burst(c.x,c.y-10,'#ffd97a',34,160);
    toast('<b>Treasure chest!</b> +'+c.gold+' gold'+(potion?' and a potion':''));
    updateHUD();
  }
  else if(pr.kind==='beacon'){
    if(G.stage===8) winGame();
    else startDialogue('The Dawn Beacon',['Cold stone and older silence. The flame will only wake once the Ember Warden falls.']);
  }
}
function winGame(){
  G.won=true; mode='won'; setStage(9);
  sfx.level(); setTimeout(function(){sfx.quest();},350);
  for(var i=0;i<6;i++)(function(k){ setTimeout(function(){
    burst(VILLAGE.x+(Math.random()-0.5)*420, 1920+(Math.random()-0.5)*220, ['#ffd97a','#ff9ec4','#8fe3ff','#9fe8a8'][k%4], 46, 240);
  },k*260); })(i);
  var mins=Math.floor(G.playTime/60), secs=Math.floor(G.playTime%60);
  var found=G.crystals.filter(function(c){return c.taken;}).length;
  document.getElementById('endText').textContent='Flame leaps from the Beacon and rolls across meadow, pinewood, lake, desert and snow. The Ember Warden is rubble, the roads are safe, and Eldergrove rings its bells for Rowan, hero of Aurelia Vale.';
  document.getElementById('endStats').innerHTML=
    '<div><div class="v">'+mins+':'+(secs<10?'0':'')+secs+'</div><div class="k">Journey time</div></div>'+
    '<div><div class="v">'+G.player.level+'</div><div class="k">Level reached</div></div>'+
    '<div><div class="v">'+found+'/12</div><div class="k">Realm crystals</div></div>'+
    '<div><div class="v">'+G.chestsOpened+'/8</div><div class="k">Chests opened</div></div>'+
    '<div><div class="v">'+G.kills+'</div><div class="k">Foes defeated</div></div>'+
    '<div><div class="v">'+G.player.gold+'</div><div class="k">Gold in purse</div></div>';
  setTimeout(function(){ document.getElementById('endScreen').classList.remove('hidden'); },1400);
}

/* ---------- effects ---------- */
function burst(x,y,color,n,speed){
  for(var i=0;i<n;i++){
    var a=Math.random()*Math.PI*2, sp=(0.25+Math.random()*0.75)*(speed||150);
    G.particles.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,life:0.55+Math.random()*0.6,t:0,color:color,size:2+Math.random()*3.4,grav:190});
  }
}
function floater(x,y,text,color,size){
  G.floaters.push({x:x,y:y,text:text,color:color||'#fff',size:size||15,t:0,life:1.15});
}

/* ---------- combat & damage ---------- */
function playerAttack(){
  var p=G.player;
  if(p.atkCd>0||mode!=='play')return;
  p.atkCd=0.38; p.swing=0.2; p.swingDir=p.angle; sfx.swing();
  var hitAny=false;
  G.enemies.forEach(function(e){
    if(e.dead)return;
    var d=dist(p.x,p.y,e.x,e.y);
    if(d>86+e.r)return;
    var ang=Math.atan2(e.y-p.y,e.x-p.x);
    var diff=Math.abs(((ang-p.angle+Math.PI*3)%(Math.PI*2))-Math.PI);
    if(diff>1.25 && d>34)return;
    hitAny=true;
    var dmg=Math.round(p.dmg*(0.85+Math.random()*0.4));
    e.hp-=dmg; e.flash=0.14; e.state='chase';
    var kb=e.boss?26:210;
    e.vx+=Math.cos(ang)*kb; e.vy+=Math.sin(ang)*kb;
    floater(e.x,e.y-e.r-8,''+dmg,'#ffe9b8',e.boss?19:16);
    burst(e.x,e.y,e.type==='slime'?'#8fe36b':e.type==='imp'?'#bfe6ff':e.type==='sprite'||e.type==='boss'?'#ffb37a':'#e8e0cc',10,150);
    if(e.hp<=0)killEnemy(e);
  });
  if(hitAny){ sfx.hit(); G.shake=Math.max(G.shake,2.2); }
}
function killEnemy(e){
  e.dead=true; e.respawn=e.boss?1e9:26; G.kills++;
  burst(e.x,e.y,'#ffd97a',e.boss?90:26,e.boss?300:190);
  floater(e.x,e.y-30,'+'+e.gold+' gold','#ffd97a',15);
  gainGold(e.gold); gainXP(e.xp);
  if(e.type==='slime'&&G.stage===4){
    G.slimeKills++; updateQuestCard();
    toast('<b>Thorn Slimes defeated:</b> '+G.slimeKills+' / 4');
    if(G.slimeKills>=4){ setStage(5); banner('PINEWOOD CLEARED','Report back to Bram'); sfx.quest(); }
  }
  if(e.boss){
    G.bossDown=true; G.shake=9;
    banner('THE WARDEN FALLS','The Beacon can burn again — return to Eldergrove');
    sfx.quest();
    if(G.stage===7)setStage(8);
  }
}
function hurtPlayer(dmg,fromX,fromY){
  var p=G.player;
  if(p.hurtT>0||p.dashT>0||mode!=='play')return;
  p.hp-=dmg; p.hurtT=0.55; G.shake=Math.max(G.shake,3.4); sfx.hurt();
  floater(p.x,p.y-44,'-'+dmg,'#ff9d7a',16);
  burst(p.x,p.y,'#ff8a6b',10,140);
  var a=Math.atan2(p.y-fromY,p.x-fromX);
  p.vx+=Math.cos(a)*190; p.vy+=Math.sin(a)*190;
  updateHUD();
  if(p.hp<=0){
    p.hp=0; mode='dead';
    document.getElementById('deathScreen').classList.remove('hidden');
  }
}
function collide(x,y,r){
  if(x<46+r||y<46+r||x>WORLD-46-r||y>WORLD-46-r)return true;
  if(lakeDist(x,y)<0.94)return true;
  var cols=SCENE.colliders;
  for(var i=0;i<cols.length;i++){
    var c=cols[i], dx=x-c.x, dy=y-c.y, rr=r+c.r;
    if(dx*dx+dy*dy<rr*rr)return true;
  }
  return false;
}
function moveEntity(e,dx,dy){
  if(!collide(e.x+dx,e.y,e.r))e.x+=dx;
  if(!collide(e.x,e.y+dy,e.r))e.y+=dy;
}

/* ---------- update ---------- */
function update(dt){
  G.t+=dt;
  /* clock & weather */
  G.hour=(G.hour+dt*24/300)%24;
  G.weatherT-=dt;
  if(G.weatherT<=0){
    G.weatherT=48+Math.random()*36;
    var roll=Math.random();
    G.weather = roll<0.34 ? 'rain' : 'clear';
    if(mode==='play')toast(G.weather==='rain'?'Rain sweeps across the vale…':'The skies clear over Aurelia');
  }
  var p=G.player;
  var pb=biomeAt(p.x,p.y);
  var effWeather = pb==='snow' ? 'snow' : (pb==='desert'&&G.weather==='rain' ? 'dust' : G.weather);
  G.effWeather=effWeather;
  /* weather particles (screen space) */
  var target = effWeather==='rain'?150:effWeather==='snow'?130:effWeather==='dust'?70:0;
  while(G.weatherP.length<target)G.weatherP.push({x:Math.random()*W,y:Math.random()*H,s:0.6+Math.random()*0.9,seed:Math.random()*10});
  if(G.weatherP.length>target)G.weatherP.length=Math.max(target,G.weatherP.length-3);
  G.weatherP.forEach(function(wp){
    if(effWeather==='rain'){ wp.y+=620*wp.s*dt; wp.x+=130*dt; }
    else if(effWeather==='snow'){ wp.y+=64*wp.s*dt; wp.x+=Math.sin(G.t*1.6+wp.seed)*34*dt; }
    else if(effWeather==='dust'){ wp.x+=230*wp.s*dt; wp.y+=Math.sin(G.t*2+wp.seed)*22*dt; }
    if(wp.y>H+14){wp.y=-14;wp.x=Math.random()*W;}
    if(wp.x>W+14){wp.x=-14;wp.y=Math.random()*H;}
    if(wp.x<-20)wp.x=W+10;
  });

  if(mode==='start'){
    startPan+=dt;
    var a=startPan*0.05;
    cam.x=1860+Math.cos(a)*210;
    cam.y=1990+Math.sin(a)*130;
    updateNPCs(dt); updateEnemies(dt,true); updateFx(dt);
    return;
  }
  if(mode==='pause'||mode==='dead')return;
  G.playTime+=dt;

  /* dialogue typing */
  if(mode==='dialogue'&&G.dialogue){
    var d=G.dialogue, full=d.lines[d.i];
    if(d.chars<full.length)d.chars=Math.min(full.length,d.chars+dt*46);
    document.getElementById('dlgText').textContent=full.slice(0,Math.floor(d.chars));
  }

  /* player movement */
  p.atkCd=Math.max(0,p.atkCd-dt); p.swing=Math.max(0,p.swing-dt);
  p.dashCd=Math.max(0,p.dashCd-dt); p.dashT=Math.max(0,p.dashT-dt); p.hurtT=Math.max(0,p.hurtT-dt);
  var mx=0,my=0;
  if(mode==='play'||mode==='won'){
    if(keys['arrowleft']||keys['a'])mx-=1;
    if(keys['arrowright']||keys['d'])mx+=1;
    if(keys['arrowup']||keys['w'])my-=1;
    if(keys['arrowdown']||keys['s'])my+=1;
    if(joy.active&&(Math.abs(joy.x)>0.14||Math.abs(joy.y)>0.14)){mx=joy.x;my=joy.y;}
  }
  var ml=Math.sqrt(mx*mx+my*my);
  p.moving=ml>0.1;
  if(p.moving){
    mx/=Math.max(1,ml); my/=Math.max(1,ml);
    p.angle=Math.atan2(my,mx);
    if(Math.abs(mx)>0.2)p.face=mx>0?1:-1;
    p.walk+=dt*(p.dashT>0?15:10.5)*((typeof HORSE!=='undefined'&&HORSE.mounted)?0.35:1);
    var speed=(p.dashT>0?560:262)*(pb==='snow'?0.92:1)*((typeof HORSE!=='undefined'&&HORSE.mounted)?1.85:1);
    moveEntity(p,mx*speed*dt,my*speed*dt);
    if(p.dashT>0)G.particles.push({x:p.x,y:p.y+8,vx:-mx*40,vy:14,life:0.34,t:0,color:'#bfe6ff',size:5,grav:-30});
    else if(Math.random()<dt*7)G.particles.push({x:p.x+(Math.random()-0.5)*16,y:p.y+16,vx:0,vy:-12,life:0.5,t:0,color:pb==='snow'?'#ffffff':pb==='desert'?'#e8cf96':'rgba(210,230,190,0.8)',size:2.6,grav:-14});
  }
  if(Math.abs(p.vx)>4||Math.abs(p.vy)>4){ moveEntity(p,p.vx*dt,p.vy*dt); p.vx*=Math.pow(0.0018,dt); p.vy*=Math.pow(0.0018,dt); }
  /* gentle regen out of danger */
  p.regenT+=dt;
  if(p.regenT>2.4&&p.hp>0&&p.hp<p.maxhp){ p.hp=Math.min(p.maxhp,p.hp+dt*1.6); updateHUD(); }
  if(p.hurtT>0.4)p.regenT=0;

  /* camera */
  var lookX=p.x+Math.cos(p.angle)*36, lookY=p.y+Math.sin(p.angle)*26;
  cam.x=lerp(cam.x,lookX,1-Math.pow(0.0016,dt));
  cam.y=lerp(cam.y,lookY,1-Math.pow(0.0016,dt));
  cam.x=clamp(cam.x,Math.min(W/2,WORLD/2),Math.max(WORLD-W/2,WORLD/2));
  cam.y=clamp(cam.y,Math.min(H/2,WORLD/2),Math.max(WORLD-H/2,WORLD/2));
  G.shake=Math.max(0,G.shake-dt*16);
  if(typeof updateHorse==='function')updateHorse(dt);

  updateNPCs(dt);
  updateEnemies(dt,false);
  updateFx(dt);

  /* pickups */
  G.crystals.forEach(function(c){
    if(c.taken)return;
    if(dist(p.x,p.y,c.x,c.y)<40){
      c.taken=true; sfx.pickup();
      burst(c.x,c.y-16,c.dawn?'#ffd97a':'#8fe3ff',30,170);
      if(c.dawn){
        G.dawnCount++;
        toast('<b>Dawn Crystal</b> gathered ('+G.dawnCount+' / 3)');
        gainXP(16);
        if(G.dawnCount>=3&&G.stage===1){ setStage(2); banner('CRYSTALS GATHERED','Return to Elder Mara'); sfx.quest(); }
        else updateQuestCard();
      }else{
        var found=G.crystals.filter(function(k){return k.taken;}).length;
        toast('<b>Realm Crystal</b> found ('+found+' / 12)');
        gainXP(30); gainGold(25);
      }
      updateHUD();
    }
  });

  /* interaction prompt */
  G.prompt=null;
  if(mode==='play'){
    var bestD=86;
    G.npcs.forEach(function(n){ var d=dist(p.x,p.y,n.x,n.y); if(d<bestD){bestD=d;G.prompt={kind:'npc',ref:n,label:'Talk to '+n.name};} });
    G.chests.forEach(function(c){ if(c.opened)return; var d=dist(p.x,p.y,c.x,c.y); if(d<bestD){bestD=d;G.prompt={kind:'chest',ref:c,label:'Open treasure chest'};} });
    var bd=dist(p.x,p.y,VILLAGE.x,2010);
    if(bd<96&&bd<bestD+30)G.prompt={kind:'beacon',ref:null,label:G.stage===8?'Light the Dawn Beacon':'Examine the Dawn Beacon'};
  }
  var promptEl=document.getElementById('prompt');
  if(G.prompt){ promptEl.innerHTML='<b>E</b>'+G.prompt.label; promptEl.classList.remove('hidden'); }
  else promptEl.classList.add('hidden');

  /* boss proximity */
  var boss=G.enemies[G.enemies.length-1];
  G.bossNear=!boss.dead&&dist(p.x,p.y,boss.x,boss.y)<620;
  var bossCard=document.getElementById('bossCard');
  if(G.bossNear){
    bossCard.classList.remove('hidden');
    document.getElementById('bossFill').style.width=clamp(boss.hp/boss.maxhp*100,0,100)+'%';
    if(!G.bossAnnounced){ G.bossAnnounced=true; banner('THE EMBER WARDEN','Break its burning core'); sfx.boss(); }
  } else bossCard.classList.add('hidden');

  updateClock();
  updateQuestDist();
}
function updateNPCs(dt){
  G.npcs.forEach(function(n){
    n.bob=(n.bob||0)+dt*2.2;
    if(!n.wander)return;
    n.wt=(n.wt||0)-dt;
    if(n.wt<=0){ n.wt=2+Math.random()*3.4; n.tx=n.homeX+(Math.random()-0.5)*2*n.wander; n.ty=n.homeY+(Math.random()-0.5)*2*n.wander; }
    var d=dist(n.x,n.y,n.tx||n.x,n.ty||n.y);
    if(d>6){
      var sp=n.small?86:44, a=Math.atan2(n.ty-n.y,n.tx-n.x);
      n.x+=Math.cos(a)*sp*dt; n.y+=Math.sin(a)*sp*dt;
      n.face=Math.cos(a)>=0?1:-1; n.moving=true;
    } else n.moving=false;
  });
}
function updateEnemies(dt,peaceful){
  var p=G.player;
  G.enemies.forEach(function(e){
    if(e.dead){
      if(e.respawn<1e8){ e.respawn-=dt;
        if(e.respawn<=0){ e.dead=false; e.hp=e.maxhp; e.x=e.hx; e.y=e.hy; e.state='idle'; burst(e.x,e.y,'#c9b8e8',14,110); } }
      return;
    }
    e.flash=Math.max(0,e.flash-dt); e.atkCd=Math.max(0,e.atkCd-dt);
    var d=dist(e.x,e.y,p.x,p.y);
    var aggro=e.boss?560:330;
    if(!peaceful&&mode==='play'&&d<aggro)e.state='chase';
    if(d>720&&!e.boss)e.state='return';
    var tx=null,ty=null,sp=e.speed;
    if(e.state==='chase'&&!peaceful){
      tx=p.x; ty=p.y;
      if(e.type==='sprite'||e.type==='imp'){ /* strafing casters keep a little distance */
        if(d<120){ tx=e.x+(e.x-p.x); ty=e.y+(e.y-p.y); }
      }
      var reach=e.r+p.r+14;
      if(d<reach&&e.atkCd<=0){
        e.atkCd=e.boss?1.25:1.05;
        e.lunge=0.22;
        setTimeout(function(){ if(!e.dead&&dist(e.x,e.y,p.x,p.y)<reach+36)hurtPlayer(e.dmg,e.x,e.y); },e.boss?260:170);
        if(e.boss){ G.shake=Math.max(G.shake,4); burst(e.x,e.y+30,'#ffb37a',18,200); }
      }
    }else if(e.state==='return'){
      tx=e.hx; ty=e.hy; if(dist(e.x,e.y,e.hx,e.hy)<24){e.state='idle';e.hp=Math.min(e.maxhp,e.hp+dt*8);}
    }else{
      e.wanderT-=dt;
      if(e.wanderT<=0){ e.wanderT=2.4+Math.random()*3; e.tx=e.hx+(Math.random()-0.5)*260; e.ty=e.hy+(Math.random()-0.5)*260; }
      tx=e.tx; ty=e.ty; sp=e.speed*0.32;
    }
    e.lunge=Math.max(0,(e.lunge||0)-dt);
    if(tx!==null){
      var dd=dist(e.x,e.y,tx,ty);
      if(dd>10){
        var a=Math.atan2(ty-e.y,tx-e.x);
        var boost=e.lunge>0?2.1:1;
        moveEntity(e,Math.cos(a)*sp*boost*dt,Math.sin(a)*sp*boost*dt);
        e.face=Math.cos(a)>=0?1:-1; e.moving=true;
      } else e.moving=false;
    }
    if(Math.abs(e.vx)>4||Math.abs(e.vy)>4){ moveEntity(e,e.vx*dt,e.vy*dt); e.vx*=Math.pow(0.0009,dt); e.vy*=Math.pow(0.0009,dt); }
    /* separation */
    G.enemies.forEach(function(o){
      if(o===e||o.dead)return;
      var sd=dist(e.x,e.y,o.x,o.y), min=e.r+o.r;
      if(sd>0.01&&sd<min){ e.x+=(e.x-o.x)/sd*(min-sd)*0.4; e.y+=(e.y-o.y)/sd*(min-sd)*0.4; }
    });
  });
}
function updateFx(dt){
  for(var i=G.particles.length-1;i>=0;i--){
    var pt=G.particles[i]; pt.t+=dt;
    if(pt.t>=pt.life){ G.particles.splice(i,1); continue; }
    pt.x+=pt.vx*dt; pt.y+=pt.vy*dt; pt.vy+=(pt.grav||0)*dt; pt.vx*=Math.pow(0.12,dt);
  }
  for(var j=G.floaters.length-1;j>=0;j--){
    var f=G.floaters[j]; f.t+=dt; f.y-=42*dt;
    if(f.t>=f.life)G.floaters.splice(j,1);
  }
}

