(() => {
  'use strict';
  const {Hunt,heroes,arsenal,names,unlocks}=Night;
  const ids=Object.keys(heroes), audio=NightAudio;
  const $=id=>document.getElementById(id), paint=new Painter($('arena'));
  const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
  const val=n=>n.toLocaleString('zh-CN');
  const write=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s;};
  const touch=matchMedia('(pointer:coarse)').matches;
  let g=null,panel='',selected='rune',last=0,bank=0,bannerUntil=0,boostUntil=0,drag=null;
  const held=new Set();
  const data={kills:0,bosses:0,gold:0,score:0,muted:false};
  const saveKey='nightfall-v1';
  try{Object.assign(data,JSON.parse(localStorage.getItem(saveKey)));}catch{}
  const unlocked=id=>!unlocks[id]||data[unlocks[id][0]]>=unlocks[id][1];
  const fresh=new Set(),thisRun=[];
  function save(){try{localStorage.setItem(saveKey,JSON.stringify(data));}catch{}}
  function record(){
    if(!g)return;
    data.kills=Math.max(data.kills,g.kills);data.bosses=Math.max(data.bosses,g.bosses);
    data.score=Math.max(data.score,g.score);
    for(const id of Object.keys(unlocks))if(!fresh.has(id)&&unlocked(id)){
      fresh.add(id);
      thisRun.push(heroes[id].title);
      notify('猎人解锁 · '+heroes[id].title,2.3);
      audio.play('unlock');save();
    }
  }
  function copyArt(img){
    const canvas=document.createElement('canvas');
    canvas.width=img.width;canvas.height=img.height;
    canvas.getContext('2d').drawImage(img,0,0);
    return canvas;
  }
  function menu(){
    record();save();g=null;hide();
    $('arena').hidden=$('hud').hidden=$('pause').hidden=true;
    $('lobby').hidden=false;$('root').classList.remove('playing');
    audio.scene('menu');
    $('record').innerHTML='<span>最高分</span><b>'+val(data.score)+'</b><i></i><b>'+val(data.gold)+'</b>';
    $('record').prepend(icon('trophy'));$('record').lastChild.before(icon('coin'));
    $('choices').replaceChildren();
    for(const id of ids){
      const b=document.createElement('button');
      b.className='hunter'+(unlocked(id)?'':' locked');b.dataset.hero=id;
      b.setAttribute('aria-label',heroes[id].title+(unlocked(id)?'':'，查看解锁条件'));
      b.title=heroes[id].title;
      b.append(copyArt(HeroArt.hero(id)));if(!unlocked(id))b.append(icon('lock'));
      b.onclick=()=>{audio.play('select');choose(id);};$('choices').append(b);
    }
    choose(selected);
  }
  function choose(id){
    selected=id;
    const spec=heroes[id],arm=arsenal[spec.weapon],ok=unlocked(id);
    for(const b of $('choices').children)b.setAttribute('aria-pressed',String(b.dataset.hero===id));
    const ctx=$('bigHero').getContext('2d');
    ctx.clearRect(0,0,32,32);ctx.drawImage(HeroArt.hero(id),0,0);
    $('bigHero').style.filter=ok?'':'brightness(.39) grayscale(.75)';
    $('bio').innerHTML='<div class="name"><strong>'+spec.title+'</strong><span>'+spec.name+'</span><b>'+spec.hp+'</b></div>'+
      '<div class="fact weapon"><strong>'+arm[0]+'</strong><small>'+arm[1]+'</small></div>'+
      '<div class="fact passive"><strong>'+spec.trait+'</strong><small>'+spec.effect+'</small></div>';
    document.querySelector('.name b').prepend(icon('heart'));
    document.querySelector('.weapon').prepend(copyArt(HeroArt.weapon(spec.weapon)));
    document.querySelector('.passive').prepend(icon('gem'));
    if(!ok){
      const [k,goal]=unlocks[id];
      const lock=document.createElement('p');lock.className='condition';
      lock.innerHTML=spec.unlock+'<small>'+data[k]+' / '+goal+'</small>';
      $('bio').append(lock);
    }
    $('start').disabled=!ok;$('start').textContent=ok?'开始狩猎':'尚未解锁';
    $('start').prepend(icon(ok?'go':'lock','#462017'));
  }
  function resetHands(){held.clear();drag=null;$('pad').hidden=true;}
  function start(){
    if(!unlocked(selected))return;
    record();save();resetHands();hide();paint.reset();
    $('root').classList.add('playing');$('lobby').hidden=true;
    $('hud').hidden=$('arena').hidden=$('pause').hidden=false;
    const ctx=$('arena').getContext('2d');drawTerrain(ctx,0,0,1,1,0);
    g=new Hunt(selected,paint.width,paint.height,onEvent);
    fresh.clear();thisRun.length=0;for(const id of Object.keys(unlocks))if(unlocked(id))fresh.add(id);
    bank=0;last=performance.now();bannerUntil=boostUntil=0;
    audio.scene('play');audio.play('start');
    notify(touch?'拖动屏幕走位 · 自动攻击':'WASD / 方向键 / 按住鼠标走位 · 自动攻击',3.8);
    gear();hud();paint.draw(g);
  }
  function notify(msg,duration=1.9){
    write('banner',msg);bannerUntil=g.time+duration;
  }
  function gear(){
    $('gear').replaceChildren();
    for(const [id,n] of Object.entries(g.weapons)){
      const div=document.createElement('div');div.className='slot';div.title=arsenal[id][0];
      if(['ice','sun','void','book'].includes(id))div.style.borderColor='#ffc54d';
      div.innerHTML='<b>'+n+'</b>';div.prepend(copyArt(HeroArt.weapon(id)));$('gear').append(div);
    }
  }
  function onEvent(id,obj,value){
    paint.effect(id,obj,id==='level'?g:value);
    switch(id){
      case 'wave':
        if(g.time>=bannerUntil)notify(['鬼火合围','蝠群夹击','兽群拦截'][obj],1.45);
        return;
      case 'boss':notify(names[obj.type]+' 降临');audio.scene('boss');break;
      case 'crown':notify('围攻！捡起「'+arsenal[value][0]+'」清屏',3.5);audio.scene('play');audio.play('win');return;
      case 'relic':notify('遗物觉醒 · '+arsenal[obj][0],2.5);gear();break;
      case 'clear':audio.play('blast');return;
      case 'magnet':audio.play('heal');return;
      case 'frenzy':
        if(g.time>=bannerUntil)notify('金币狂热 · 攻速 +50%',1.45);
        audio.play('level');return;
      case 'level':
        write('upgrade','Lv.'+g.rank+'  ✦  '+value);
        boostUntil=g.time+1.9;gear();save();break;
      case 'coin':data.gold+=obj.value*(selected==='alch'?2:1);break;
      case 'burst':if(obj.kind==='fire'||obj.kind==='bomb')audio.play('blast');return;
      case 'over':record();save();results();audio.play('lose');return;
      case 'damage':case 'volley':case 'rupture':return;
    }
    audio.play(id);
  }
  function hud(){
    const p=g.p;
    write('lv','Lv.'+g.rank);
    write('points',p.hp+' / '+p.hpMax);
    $('life').style.width=p.hp/p.hpMax*100+'%';
    $('progress').style.width=g.xp/g.goal*100+'%';
    write('time',clock(g.time));write('kills',val(g.kills));write('money',val(g.coins));
    $('bossbar').hidden=!g.boss;
    if(g.boss){
      write('next',names[g.boss.type]);
      $('bossbar').firstElementChild.style.width=g.boss.hp/g.boss.maxHp*100+'%';
    }else write('next','首领 '+Math.ceil(Math.max(0,g.nextBoss-g.time))+'s');
    $('streak').hidden=g.combo<10;
    if(g.combo>=10)write('combo',String(g.combo));
    $('banner').style.opacity=g.time<bannerUntil?1:0;
    $('upgrade').style.opacity=g.time<boostUntil?1:0;
    $('rush').classList.toggle('on',g.frenzy>0);
    $('rush').firstElementChild.style.width=(g.frenzy>0?g.frenzy/(selected==='alch'?7:4.5):g.heat/30)*100+'%';
  }
  function dialog(id,title,html){
    panel=id;resetHands();
    $('nav').inert=$('lobby').inert=true;
    $('shade').hidden=false;$('close').hidden=id==='over';
    $('headline').textContent=title;$('body').innerHTML=html;
    $('panel').scrollTop=0;$('panel').focus({preventScroll:true});
  }
  function hide(){
    $('nav').inert=$('lobby').inert=false;$('shade').hidden=true;panel='';
    last=performance.now();bank=0;
    if(g)audio.scene(g.boss?'boss':'play');
  }
  function help(){
    dialog('help','猎人手记','<article><strong>只管走位</strong><p>'+
      (touch?'单指按住并拖动，松手停下。':'WASD、方向键或按住鼠标移动。')+
      '武器自动攻击。地面出现红圈时，变向离开。</p></article>'+
      '<article><strong>追着战利品走</strong><p>蓝色和紫色晶石提供经验。升级会自动强化能力，或随机获得新武器。<b>每 30 枚金币</b>触发狂热，加快攻击并吸入经验。</p></article>'+
      '<article><strong>猎杀首领</strong><p>第 40 秒迎战第一位首领。击败它会引来围攻。捡起金色光柱里的遗物就能清屏，获得本局持续生效的技能。重复拾取可以强化它。</p></article>'+
      '<button class="gold" data-action="close">知道了</button>');
  }
  function stats(){
    return '<div class="summary"><span>存活时间<b>'+clock(g.time)+'</b></span><span>击败怪物<b>'+val(g.kills)+'</b></span><span>击败首领<b>'+g.bosses+'</b></span></div>';
  }
  function pause(){
    if(!g||g.over||panel)return;
    record();save();audio.scene('pause');
    dialog('pause','狩猎暂停',stats()+'<div id="list"></div>'+
      '<button class="gold" data-action="close">继续狩猎</button><button class="link" data-action="exit">返回选人</button>');
    for(const [id,n] of Object.entries(g.weapons)){
      const div=document.createElement('div');div.className='line';
      div.innerHTML='<em>'+arsenal[id][0]+' '+n+'</em>'+arsenal[id][1];
      div.prepend(copyArt(HeroArt.weapon(id)));$('list').append(div);
    }
  }
  function results(){
    audio.scene('over');
    dialog('over','本次狩猎结束',stats()+'<p>等级 <b>'+g.rank+'</b>　最高连击 <b>'+g.streak+'</b>　金币 <b>'+g.coins+'</b></p>'+
      '<p>本局得分 <b>'+val(g.score)+'</b>　纪录 <b>'+val(data.score)+'</b></p>'+
      (thisRun.length?'<p>新猎人　<b>'+thisRun.join('、')+'</b></p>':'')+
      '<button class="gold" data-action="start">再来一局</button><button class="link" data-action="menu">更换猎人</button>');
  }
  function back(){
    if(panel==='exit'){panel='';pause();}
    else if(panel!=='over')hide();
  }
  function vector(){
    const x=Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft'));
    const y=Number(held.has('KeyS')||held.has('ArrowDown'))-Number(held.has('KeyW')||held.has('ArrowUp'));
    if(x||y||!drag)return [x,y];
    const dx=drag.x-drag.sx,dy=drag.y-drag.sy,len=Math.hypot(dx,dy);
    if(len<7)return [0,0];
    const speed=Math.max(len,drag.mouse?58:36);
    return [dx/speed,dy/speed];
  }
  $('arena').onpointerdown=e=>{
    if(drag||panel||!g||e.button!==0)return;
    const mouse=e.pointerType==='mouse';
    drag={id:e.pointerId,mouse,sx:mouse?innerWidth/2:e.clientX,sy:mouse?innerHeight/2:e.clientY,x:e.clientX,y:e.clientY};
    $('arena').setPointerCapture(e.pointerId);
    if(!mouse){
      const pad=$('pad');pad.hidden=false;pad.style.left=drag.sx+'px';pad.style.top=drag.sy+'px';
      pad.firstElementChild.style.transform='';
    }
  };
  $('arena').onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    drag.x=e.clientX;drag.y=e.clientY;
    if(!drag.mouse){
      const [x,y]=vector();
      $('pad').firstElementChild.style.transform='translate('+x*35+'px,'+y*35+'px)';
    }
  };
  $('arena').onpointerup=$('arena').onlostpointercapture=$('arena').onpointercancel=e=>{
    if(e.pointerId===drag?.id){drag=null;$('pad').hidden=true;}
  };
  $('arena').oncontextmenu=e=>e.preventDefault();

  function sound(){
    audio.mute(data.muted);
    $('sound').replaceChildren(icon(data.muted?'mute':'sound'));
    $('sound').title=data.muted?'开启声音':'关闭声音';
    $('sound').setAttribute('aria-label',$('sound').title);
  }
  $('start').onclick=start;
  $('pause').onclick=pause;
  $('help').onclick=help;
  $('sound').onclick=()=>{data.muted=!data.muted;sound();save();audio.play('click');};
  if(!document.fullscreenEnabled)$('full').hidden=true;
  $('full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{$('full').hidden=true;}
  };
  $('close').onclick=back;
  $('shade').onclick=e=>{
    if(e.target===$('shade')){back();return;}
    const b=e.target.closest('button');
    if(!b)return;
    switch(b.dataset.action){
      case 'close':back();break;
      case 'start':start();break;
      case 'menu':menu();break;
      case 'exit':
        dialog('exit','结束本局？','<p>已获得的金币和解锁记录会保留。</p><button class="gold" data-action="close">取消</button><button class="link" data-action="menu">结束并返回选人</button>');
        break;
    }
  };
  document.addEventListener('pointerdown',e=>{
    audio.unlock();
    if(e.target.closest('button')&&!e.target.closest('.hunter,#start,#sound'))audio.play('click');
  },true);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(!e.repeat)audio.unlock();
    if(panel){
      if(!e.repeat && (e.code==='Escape'||(panel==='pause'&&e.code==='KeyP')))back();
      return;
    }
    if(!g){
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.code];
      if(delta){e.preventDefault();choose(ids[(ids.indexOf(selected)+delta+ids.length)%ids.length]);$('choices').querySelector('[aria-pressed=true]').focus();audio.play('select');}
      if(!e.repeat && e.code==='Enter' && (e.target.tagName!=='BUTTON'||e.target.matches('.hunter'))){e.preventDefault();start();}
      return;
    }
    if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
      e.preventDefault();held.add(e.code);
    }else if(!e.repeat && ['Escape','KeyP'].includes(e.code))pause();
  });
  document.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',()=>{record();save();});
  window.addEventListener('resize',()=>{
    paint.resize();
    if(g){g.width=paint.width;g.height=paint.height;paint.draw(g);}
  });
  function frame(now){
    const dt=Math.min(.115,Math.max(0,(now-last)/1000));last=now;
    if(g&&!panel){
      const [x,y]=vector(),step=1/60;
      bank+=dt;
      while(bank>=step&&!panel){
        bank-=step;g.step(step,x,y);paint.advance(step);
      }
      record();hud();paint.draw(g);
    }
    requestAnimationFrame(frame);
  }
  for(const name of ['full','help','pause','close'])$(name).append(icon(name));
  $('stats').innerHTML='<b id="kills"></b><b id="money"></b>';
  $('kills').before(icon('skull'));$('money').before(icon('coin'));
  $('streak').innerHTML='<strong id="combo"></strong>连击';
  for(let i=0;i<42;i++){
    const b=document.createElement('i');
    b.style.cssText='left:'+Math.random()*55+'%;top:'+(53+Math.random()*45)+'%;animation-delay:-'+Math.random()*7+'s;animation-duration:'+(3+Math.random()*6)+'s';
    $('sparks').append(b);
  }
  sound();menu();requestAnimationFrame(frame);
})();
