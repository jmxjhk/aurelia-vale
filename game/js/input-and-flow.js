/* Aurelia Vale — keyboard/touch input, journal, game flow, main loop */
/* ---------- input ---------- */
function doDash(){
  var p=G.player;
  if(mode!=='play'||p.dashCd>0)return;
  p.dashT=0.22; p.dashCd=1.05;
  p.vx+=Math.cos(p.angle)*430; p.vy+=Math.sin(p.angle)*430;
  tone(340,0.16,'triangle',0.045,260);
}
function doPotion(){
  var p=G.player;
  if(mode!=='play')return;
  if(p.potions<=0){ toast('No potions left — open chests or visit Pip'); return; }
  if(p.hp>=p.maxhp){ toast('Health is already full'); return; }
  p.potions--;
  var heal=Math.round(p.maxhp*0.45);
  p.hp=Math.min(p.maxhp,p.hp+heal);
  floater(p.x,p.y-48,'+'+heal+' HP','#9fe8a8',17);
  burst(p.x,p.y,'#9fe8a8',26,130); sfx.pickup(); updateHUD();
}
function togglePause(force){
  if(mode==='play'||force===true&&mode!=='start'){
    if(mode!=='play'&&mode!=='pause')return;
  }
  if(mode==='play'){
    mode='pause';
    var s=G.stage;
    function row(label,state){
      var cls=state==='done'?'done':state==='now'?'now':'';
      var mark=state==='done'?'✓':state==='now'?'➤':'·';
      return '<div class="'+cls+'">'+mark+'&ensp;'+label+'</div>';
    }
    document.getElementById('questList').innerHTML=
      row('Chapter I — The Elder’s Request',s>=3?'done':'now')+
      row('Chapter II — Trouble in the Pines',s>=6?'done':s>=3?'now':'todo')+
      row('Chapter III — The Frozen Sigil',s>=8?'done':s>=6?'now':'todo')+
      row('Finale — Light the Dawn Beacon',s>=9?'done':s===8?'now':'todo')+
      '<div style="margin-top:10px;font-size:14.5px;color:#a9c2d8">Realm crystals '+G.crystals.filter(function(c){return c.taken;}).length+'/12 · Chests '+G.chestsOpened+'/8 · Foes defeated '+G.kills+'</div>';
    document.getElementById('pauseScreen').classList.remove('hidden');
  }else if(mode==='pause'){
    mode='play';
    document.getElementById('pauseScreen').classList.add('hidden');
  }
}
window.addEventListener('keydown',function(ev){
  var k=ev.key.toLowerCase();
  if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].indexOf(k)>=0)ev.preventDefault();
  keys[k]=true;
  if(ev.repeat)return;
  audioInit();
  if(mode==='start'&&(k==='enter'||k===' ')){ startGame(); return; }
  if(k===' '||k==='j')playerAttack();
  else if(k==='e'||k==='enter')interact();
  else if(k==='shift')doDash();
  else if(k==='q')doPotion();
  else if(k==='m'){ muted=!muted; toast(muted?'Sound off':'Sound on'); }
  else if(k==='f')toggleMount();
  else if(k==='tab'||k==='n')toggleWorldMap();
  else if(k==='escape'||k==='p')togglePause();
});
window.addEventListener('keyup',function(ev){ keys[ev.key.toLowerCase()]=false; });
window.addEventListener('blur',function(){ keys={}; });
canvas.addEventListener('pointerdown',function(){ audioInit(); if(mode==='dialogue')advanceDialogue(); });
document.getElementById('dialogue').addEventListener('click',function(){ advanceDialogue(); });

/* touch controls */
var joyBase=document.getElementById('joyBase'), joyKnob=document.getElementById('joyKnob');
var joyId=null;
function joyMove(ev){
  var rect=joyBase.getBoundingClientRect();
  var dx=ev.clientX-(rect.left+rect.width/2), dy=ev.clientY-(rect.top+rect.height/2);
  var d=Math.sqrt(dx*dx+dy*dy), max=44;
  if(d>max){ dx*=max/d; dy*=max/d; }
  joy.x=dx/max; joy.y=dy/max;
  joyKnob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
}
joyBase.addEventListener('pointerdown',function(ev){ joyId=ev.pointerId; joy.active=true; joyBase.setPointerCapture(ev.pointerId); joyMove(ev); ev.preventDefault(); });
joyBase.addEventListener('pointermove',function(ev){ if(ev.pointerId===joyId)joyMove(ev); });
function joyEnd(ev){
  if(ev.pointerId!==joyId)return;
  joyId=null; joy.active=false; joy.x=0; joy.y=0;
  joyKnob.style.transform='translate(-50%,-50%)';
}
joyBase.addEventListener('pointerup',joyEnd);
joyBase.addEventListener('pointercancel',joyEnd);
function bindTouch(id,fn){
  var el=document.getElementById(id);
  el.addEventListener('pointerdown',function(ev){ ev.preventDefault(); audioInit(); fn(); });
}
bindTouch('btnAtk',playerAttack);
bindTouch('btnTalk',interact);
bindTouch('btnDash',doDash);

/* ---------- flow ---------- */
function startGame(){
  audioInit();
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('touchUI').classList.add('playing');
  mode='play';
  cam.x=G.player.x; cam.y=G.player.y;
  banner('ELDERGROVE VILLAGE','Speak with Elder Mara — follow the golden marker');
  toast('<b>WASD</b> move · <b>E</b> talk · <b>Space</b> fight · <b>F</b> ride Bramble · <b>Tab</b> world map');
  sfx.quest();
}
function restartGame(){
  initGame();
  ['pauseScreen','endScreen','deathScreen','startScreen'].forEach(function(id){
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('touchUI').classList.add('playing');
  mode='play';
  banner('ELDERGROVE VILLAGE','A new dawn, a new journey');
}
document.getElementById('playBtn').addEventListener('click',startGame);
document.getElementById('resumeBtn').addEventListener('click',function(){ togglePause(); });
document.getElementById('restartBtn').addEventListener('click',restartGame);
document.getElementById('againBtn').addEventListener('click',restartGame);
document.getElementById('roamBtn').addEventListener('click',function(){
  document.getElementById('endScreen').classList.add('hidden'); mode='play';
});
document.getElementById('respawnBtn').addEventListener('click',function(){
  var p=G.player;
  p.x=VILLAGE.x; p.y=2246; p.vx=0; p.vy=0;
  p.hp=Math.round(p.maxhp*0.65);
  p.gold=Math.max(0,p.gold-15);
  cam.x=p.x; cam.y=p.y;
  document.getElementById('deathScreen').classList.add('hidden');
  mode='play'; updateHUD();
  toast('You wake in Eldergrove. <b>-15 gold</b>');
});

/* ---------- main loop ---------- */
initGame();
mode='start';
var lastT=performance.now(), miniT=0;
function loop(now){
  requestAnimationFrame(loop);
  var dt=Math.min(0.033,(now-lastT)/1000); lastT=now;
  update(dt);
  render();
  miniT-=dt;
  if(mode!=='start'&&miniT<=0){ drawMinimap(); miniT=0.08; }
}
requestAnimationFrame(loop);
