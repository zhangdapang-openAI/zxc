// Fixed-step, world-space simulation. One input vector, no targeting UI.
(() => {
  'use strict';
  const {sin,cos,atan2,hypot,floor,ceil,max,min,random,PI}=Math, TAU=2*PI;
  const sample=list=>list[floor(random()*list.length)];
  const rand=(a,b)=>a+(b-a)*random();
  const distance2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x);
  const arsenal={
    blade:['斩月大剑','向敌群挥出大范围剑气','#ffdf75'],
    bow:['翠羽长弓','快速连射穿透箭矢','#72f6a0'],
    fire:['焚星法杖','火球击中后爆燃','#ff8843'],
    bolt:['风暴符文','雷电在敌人之间跳跃','#d6a3ff'],
    halo:['晨曦圣环','持续灼烧身边的敌人','#fff49e'],
    star:['八方手里剑','向四面八方发射飞刃','#8cdaff'],
    bomb:['炼金炸弹','向远处的敌群投掷炸弹','#ffb958'],
    scythe:['收魂镰刀','巨镰飞出后回旋收割','#9aefdb'],
    ice:['霜陨','冻结并重创周围的敌群','#92edff'],
    book:['禁忌魔典','召唤绕身旋转的魔典','#d691ff'],
    sun:['日蚀','连续降下多道炽热光柱','#ffb238'],
    void:['虚空漩涡','召唤黑洞吸引并撕裂敌人','#ed8eff']
  };
  const heroes={
    rune:{title:'赤焰骑士',name:'莱恩',weapon:'blade',hp:130,speed:147,trait:'钢铁之躯',effect:'受到的伤害降低 25%'},
    ivy:{title:'森林游侠',name:'伊芙',weapon:'bow',hp:88,speed:179,trait:'轻盈步伐',effect:'每升 5 级，移速与射速各提升 6%'},
    ember:{title:'余烬术士',name:'芙蕾',weapon:'fire',hp:90,speed:151,trait:'余火蔓延',effect:'爆炸与范围攻击半径扩大 28%'},
    coil:{title:'雷鸣法师',name:'诺亚',weapon:'bolt',hp:85,speed:151,trait:'奥术天才',effect:'获得的经验提高 35%'},
    nun:{title:'曙光祭司',name:'希露',weapon:'halo',hp:115,speed:150,trait:'复苏祷言',effect:'每 3 秒恢复 4 点生命'},
    shade:{title:'夜刃忍者',name:'朔',weapon:'star',hp:85,speed:183,trait:'影分身',effect:'所有投射武器额外发射 2 枚弹体',unlock:'单局击败 350 只怪物'},
    alch:{title:'流金炼金师',name:'莫卡',weapon:'bomb',hp:108,speed:155,trait:'点石成金',effect:'金币翻倍，狂热持续 7 秒',unlock:'累计拾取 250 枚金币'},
    death:{title:'渡魂使者',name:'无名',weapon:'scythe',hp:100,speed:163,trait:'灵魂收割',effect:'每击败 100 只怪物，伤害提高 6%',unlock:'单局击败 3 位首领'}
  };
  const bestiary={
    slime:[11,40,10,11], bat:[8,66,8,9], bone:[19,48,13,12], eye:[12,80,11,10],
    mage:[23,54,13,12], boar:[58,40,20,17], pumpkin:[30,63,16,14], wisp:[7,79,8,9],
    king:[1460,64,22,36], witch:[4350,71,21,34], demon:[7800,79,26,40]
  };
  const relics=['ice','book','sun','void'];
  const normal=Object.keys(arsenal).slice(0,8);
  const names={king:'骸骨暴君',witch:'千眼女巫',demon:'熔岩魔主'};
  const unlocks={shade:['kills',350],alch:['gold',250],death:['bosses',3]};
  class Hunt {
    constructor(hero='rune',width=1024,height=576,event=()=>{}){
      this.width=width; this.height=height;
      this.hero=hero;
      const spec=heroes[hero];
      this.p={x:0,y:0,vx:0,vy:0,dir:1,walk:0,hp:spec.hp,hpMax:spec.hp,inv:1,hit:0};
      this.weapons={[spec.weapon]:1};
      this.ready={[spec.weapon]:0};
      this.event=event;
      this.enemies=[]; this.drops=[]; this.shots=[]; this.dangers=[]; this.fields=[];
      this.grid=new Map();
      this.time=0;this.kills=0;this.coins=0;this.bosses=0;this.xp=0;
      this.heat=0;this.frenzy=0;this.pull=0;this.rank=1;this.goal=5;
      this.combo=0;this.streak=0;this.chain=0;
      this.over=false;this.boss=null;this.nextBoss=40;
      this.spawnBank=0;this.nextWave=9;this.wave=0;this.spirit=0;
      this.rifts=[];this.nextRift=18;
      this.speedBonus=0;this.haste=0;this.strength=0;this.reach=0;this.lootRange=0;
      this.number=0;
      this.seed=rand(0,TAU);
      this.firstWeapon=sample(normal.filter(id=>id!==spec.weapon));
      for(let i=0;i<62;i++){
        const a=i*2.4+this.seed;
        const d=i<9?rand(68,134):rand(166,Math.max(width,height)*.52);
        this.spawn(i%7===0?'bat':i%5===0?'bone':'slime',a,d);
      }
    }
    get damage(){return (1+this.strength+(this.hero==='death' ? .06*floor(this.kills/100):0))*(this.frenzy>0?1.32:1);}
    get area(){return 1+this.reach+(this.hero==='ember' ? .28:0);}
    get agility(){return this.hero==='ivy'?floor(this.rank/5)*.06:0;}
    get speed(){return heroes[this.hero].speed*(1+min(.36,this.agility+this.speedBonus));}
    get rate(){return (1+this.haste+this.agility)*(this.frenzy>0?1.5:1);}
    get magnet(){return 89+this.lootRange;}
    get difficulty(){return this.time/60;}
    get score(){return this.kills*10+this.coins*5+this.bosses*1000;}
    spawn(type,a,dist){
      let [hp,speed,damage,r]=bestiary[type];
      const boss=!!names[type], n=this.difficulty, cycle=floor(this.bosses/3);
      hp*=boss?1+1.65*cycle:1+.69*n+.48*n*n;
      if(type==='wisp')hp*=.8;
      const e={type,boss,r,hp,maxHp:hp,damage,x:0,y:0,dir:1,phase:random()*TAU,id:this.number++,
        speed:speed*(boss?1:rand(.88,1.1))*(1+min(.84,n*.145)),
        hit:0,slow:0,warn:0,rush:0,cd:boss?1.45:rand(.4,2.6),cycle:0,pushX:0,pushY:0,bookHit:0};
      this.place(e,a,dist);
      this.enemies.push(e);
      return e;
    }
    place(e,a,dist){
      const p=this.p;
      if(a===undefined){
        a=random()*TAU;
        if(random()<.39 && (p.vx||p.vy))a=atan2(p.vy,p.vx)+rand(-1.26,1.26);
      }
      const d=dist??(min(this.width*.5/(Math.abs(cos(a))+.001),this.height*.5/(Math.abs(sin(a))+.001))+rand(24,65));
      e.x=p.x+d*cos(a);e.y=p.y+d*sin(a);e.dir=cos(a)>0?-1:1;
      e.rush=e.warn=0;
    }
    direct(dt){
      const t=this.time;
      const cap=min(1250,245+floor(t*4.8));
      if(this.siege){
        // The boss's last guard seals the edges. The dropped relic is a way out.
        this.siege=false;
        const count=min(1250-this.enemies.length,[270,605,1080][min(2,this.bosses-1)]);
        const narrow=min(this.width,this.height)<560;
        for(let i=0;i<count;i++){
          const a=TAU*(i/count)+this.seed;
          const factor=rand(narrow ? .68:.58,.985);
          const x=cos(a)*this.width*.5*factor,y=sin(a)*this.height*.5*factor;
          const e=this.spawn(i%4?'wisp':'bat',atan2(y,x),hypot(x,y));
          e.swarm=true;e.speed*=rand(.57,.91);e.hp=e.maxHp=10+this.bosses*2;
        }
      }
      this.spawnBank=min(16,this.spawnBank+dt*(9+min(52,t*.21))*(this.boss ? .63:1));
      while(this.spawnBank>=1 && this.enemies.length<cap){
        this.spawnBank--;
        const k=random();
        const type=k<.07&&t>32?'boar':k<.11&&t>25?'mage':k<.2&&t>13?'eye':k<.33&&t>47?'pumpkin':k<.52?'bone':k<.73?'bat':'slime';
        this.spawn(type);
      }
      if(t>=this.nextWave){
        const a=rand(0,TAU),wave=this.wave++%3;
        const count=min(cap-this.enemies.length,84+floor(t*1.6),410);
        const bearing=atan2(this.p.vy,this.p.vx);
        for(let i=0;i<count;i++){
          const dir=wave===0?a+i*TAU/count:a+rand(-.44,.44)+(i%2?0:PI);
          if(wave===2 && i%4===0){
            const wall=bearing+((i/count)-.5)*1.75;
            this.spawn(i%8===0?'boar':'eye',wall);
          }else this.spawn(wave===0?'wisp':wave===1?'bat':'slime',dir);
        }
        if(count>=12) this.event('wave',wave);
        this.nextWave+=min(t<60?14:11,this.boss?16:14);
      }
      if(!this.boss && t>=this.nextBoss){
        const type=['king','witch','demon'][this.bosses%3];
        this.boss=this.spawn(type,-.74,min(370,this.width*.44));
        this.event('boss',this.boss);
      }
      // Mark the path ahead. A turn, a sidestep, or slowing down avoids the strike.
      if(t>=this.nextRift){
        const p=this.p, a=atan2(p.vy,p.vx), delay=1.18;
        const n=this.boss?5:t>72?4:3;
        for(let i=0;i<n;i++){
          const k=i===0?0:i===1 ? .6:i===2?1:1.18;
          const side=i<3?0:(i===3?86:-86);
          this.rifts.push({x:p.x+p.vx*k*delay-sin(a)*side,
            y:p.y+p.vy*k*delay+cos(a)*side,r:42+min(17,t/8),age:0,delay});
        }
        this.nextRift+=this.boss?3.9:max(4.8,9-t*.032);
      }
    }
    move(dt,x,y){
      const p=this.p, speed=this.speed/max(1,hypot(x,y));
      p.vx=x*speed;p.vy=y*speed;
      p.x+=dt*p.vx;p.y+=dt*p.vy;
      if(x!==0)p.dir=x>0?1:-1;
      if(x||y)p.walk+=dt*11;else p.walk=0;
      p.inv=max(0,p.inv-dt);p.hit=max(0,p.hit-dt);
      this.frenzy=max(0,this.frenzy-dt);
      this.pull=max(0,this.pull-dt);
      this.chain=max(0,this.chain-dt);
      if(!this.chain)this.combo=0;
      if(this.hero==='nun' && (this.spirit-=dt)<=0){
        this.spirit=3;
        this.heal(4);
      }
    }
    heal(v){
      const n=min(v,this.p.hpMax-this.p.hp);
      if(n<=0)return;
      this.p.hp+=n;
      this.event('heal',this.p,n);
    }
    hurt(n){
      const p=this.p;
      if(p.inv>0 || p.hp<=0)return;
      const loss=ceil(n*(this.hero==='rune' ? .75:1));
      this.combo=0;this.chain=0;
      p.hp=max(0,p.hp-loss);p.inv=.69;p.hit=.25;
      this.event('hit',p,loss);
    }
    // Cells are 52 world pixels across. Collisions and splash damage only visit nearby cells.
    nearby(x,y,r,fn){
      const x1=floor((x-r)/52),x2=floor((x+r)/52),y2=floor((y+r)/52);
      for(let j=floor((y-r)/52);j<=y2;j++) for(let i=x1;i<=x2;i++){
        const list=this.grid.get(i+j*65536);
        if(list) for(let k=0;k<list.length;k++) if(list[k].hp>0 && fn(list[k]))return;
      }
    }
    index(){
      this.grid.clear();
      for(const e of this.enemies) {
        const key=floor(e.x/52)+floor(e.y/52)*65536;
        const list=this.grid.get(key);
        if(list) list.push(e);else this.grid.set(key,[e]);
      }
    }
    nearest(origin,range,skip){
      let best=range*range,goal;
      for(const e of this.enemies){
        if(e.hp<=0 || skip?.has(e.id))continue;
        const d=distance2(e,origin);
        if(d<best) {best=d; goal=e;}
      }
      return goal;
    }
    drop(type,x,y,value=1){
      this.drops.push({type,x,y,value,age:0,vx:rand(-62,62),vy:rand(-62,62),pull:false});
    }
    strike(e,n,push=0){
      if(e.hp<=0)return;
      const damage=Math.round(n*this.damage);
      e.hp-=damage;e.hit=.10;
      if(push && !e.boss) {
        const a=angle(this.p,e);
        e.pushX=push*cos(a);e.pushY=push*sin(a);
      }
      if(e.hp>0){this.event('damage',e,damage);return;}
      this.kills++;this.combo++;this.chain=1.9;this.streak=max(this.streak,this.combo);
      const x=e.x,y=e.y;
      this.event('kill',e,damage);
      if(e.boss){
        const pool=relics.filter(id=>!this.weapons[id]&&!this.drops.some(f=>f.type==='relic'&&f.value===id));
        const reward=sample(pool.length?pool:relics);
        this.drop('relic',x,y,reward);
        for(let i=0;i<20;i++)this.drop(i%2?'coin':'gem',x+rand(-48,48),y+rand(-48,48),2);
        this.bosses++;
        this.boss=null;this.siege=true;
        this.nextBoss=this.time+min(54,41+this.bosses*4);
        this.dangers.length=0;
        this.event('crown',e,reward);
        return;
      }
      const rare=e.type==='boar'||e.type==='pumpkin';
      this.drop('gem',x,y,rare?3:1);
      if(random()<.158)this.drop('coin',x+9,y-8);
      const chance=random();
      if(chance<.00155)this.drop('heal',x-8,y+9);
      else if(chance<.00345)this.drop('magnet',x,y);
      else if(chance<.005)this.drop('nova',x,y);
    }
    clearWave(){
      this.event('clear',this.p);
      this.dangers.length=0;
      this.rifts.length=0;
      for(const e of this.enemies){
        if(e.hp<=0)continue;
        if(Math.abs(e.x-this.p.x)<this.width*.55 && Math.abs(e.y-this.p.y)<this.height*.55)
          this.strike(e,e.boss?95:ceil(e.hp));
      }
    }
    level(){
      this.xp-=this.goal;
      this.rank++;
      const n=this.rank;
      this.goal=5+floor((n-1)*4.7+(n-1)**2*.14);
      const current=normal.filter(id=>this.weapons[id]),free=normal.filter(id=>!this.weapons[id]);
      let id='',desc='';
      if([2,5,10,17].includes(n)){
        id=n===2?this.firstWeapon:sample(free);
      } else if(n%3!==0){
        const pool=current.filter(key=>this.weapons[key]<7);
        if(pool.length){
          const starter=heroes[this.hero].weapon;
          id=pool.includes(starter)&&random()<.44?starter:sample(pool);
        }
      }
      if(id){
        this.weapons[id]=(this.weapons[id]||0)+1;
        this.ready[id]=0;
        desc=arsenal[id][0]+'  Lv.'+this.weapons[id];
      } else {
        const roll=random();
        if(roll<.22 && this.lootRange<85){this.lootRange+=22;desc='拾取范围 +22';}
        else if(roll<.4 && this.reach<.45){this.reach+=.1;desc='攻击范围 +10%';}
        else if(roll<.65 && this.haste<1){this.haste+=.12;desc='攻击速度 +12%';}
        else if(roll<.76){this.p.hpMax+=12;this.heal(18);desc='生命上限 +12';}
        else {this.strength+=.16;desc='全武器伤害 +16%';}
      }
      this.heal(1);
      this.event('level',id,desc);
    }
    loot(dt){
      const p=this.p, radius=this.magnet, drops=this.drops;
      const count=drops.length;
      let kept=0;
      for(let i=0;i<count;i++){
        const f=drops[i],key=f.type;
        f.age+=dt;
        const dx=p.x-f.x,dy=p.y-f.y,dd=dx*dx+dy*dy;
        const common=key==='coin'||key==='gem';
        if(dd<22*22 && f.age>.06) {
          if(key==='gem'){
            this.xp+=f.value*(this.hero==='coil'?1.35:1);
            this.event('gem',f);
          }else if(key==='coin'){
            const n=f.value*(this.hero==='alch'?2:1);
            this.coins+=n;this.heat+=n;
            if(this.heat>=30){
              this.heat-=30; this.frenzy=max(this.frenzy,this.hero==='alch'?7:4.5);
              this.pull=1.15;this.event('frenzy',p);
            }
            this.event('coin',f);
          } else if(key==='relic'){
            const id=f.value;
            this.weapons[id]=(this.weapons[id]||0)+1;
            this.ready[id]=0;
            p.inv=max(p.inv,1.8);
            this.heal(25);
            this.clearWave();
            this.event('relic',id);
          } else if(key==='nova')this.clearWave();
          else if(key==='heal')this.heal(16);
          else if(key==='magnet'){this.pull=1.5;this.event('magnet',p);}
          continue;
        }
        if(key!=='relic' && !f.pull && (dd>1450**2 || f.age>64 || (common && count-i>2100)))continue;
        if(f.pull || dd<(common?radius:60)**2 || (this.pull>0 && key==='gem')){
          f.pull=true;
          const ratio=min(1,dt*(4+290/Math.sqrt(dd+.01)));
          f.x+=dx*ratio;f.y+=dy*ratio;
        }else if(f.age<.38){
          f.x+=f.vx*dt;f.y+=f.vy*dt;
        }
        drops[kept++]=f;
      }
      // A relic may have cleared a crowd and appended new loot during this pass.
      for(let i=count;i<drops.length;i++)drops[kept++]=drops[i];
      drops.length=kept;
      while(this.xp>=this.goal)this.level();
    }

    burst(x,y,r,damage,kind){
      this.event('burst',{x,y,r,kind});
      this.nearby(x,y,r+42,e=>{
        if((e.x-x)**2+(e.y-y)**2<(r+e.r)**2){
          if(kind==='ice')e.slow=e.boss ? .65:2.4;
          this.strike(e,damage,kind==='ice'?0:74);
        }
      });
    }
    shoot(id,a,speed,damage,pierce,r=5){
      this.shots.push({id,x:this.p.x,y:this.p.y,vx:cos(a)*speed,vy:sin(a)*speed,
        r,damage,pierce,age:0,hit:new Set(),a});
    }
    cast(id,l){
      const p=this.p, m=this.area, z=this.hero==='shade'?2:0;
      const target=this.nearest(p,500);
      const a=target?angle(p,target):p.dir===1?0:PI;
      if(!target && id!=='book' && id!=='halo')return .08;
      switch(id){
        case 'blade':{
          const range=(124+l*6)*m;
          if(distance2(target,p)>(range+target.r+10)**2)return .04;
          const half=1.32+.12*l;
          this.nearby(p.x,p.y,range+42,e=>{
            const dx=e.x-p.x,dy=e.y-p.y,d=hypot(dx,dy);
            if(d<range+e.r && (d<43 || (dx*cos(a)+dy*sin(a))>d*cos(half)))this.strike(e,17+l*4,125);
          });
          this.event('slash',{x:p.x,y:p.y,a,half,r:range});
          return .66-l*.038;
        }
        case 'bow':{
          const n=2+floor(l/2)+z;
          for(let i=0;i<n;i++)this.shoot(id,a+(i-(n-1)/2)*.115,590,12+3*l,3+l,6);
          this.event('shot');return .39-l*.018;
        }
        case 'fire':{
          const n=1+floor(l/4)+z;
          for(let i=0;i<n;i++)this.shoot(id,a+(i-(n-1)/2)*.36,391,17+4*l,1,9);
          this.event('shot');return .77-.042*l;
        }
        case 'bolt':{
          const path=[{x:p.x,y:p.y}],seen=new Set();
          let cur=target;
          for(let i=0;i<4+l && cur;i++){
            seen.add(cur.id);
            path.push({x:cur.x,y:cur.y});
            this.strike(cur,13+3*l,32);
            cur=this.nearest(cur,146*m,seen);
          }
          this.event('bolt',path);
          return .81-l*.039;
        }
        case 'halo':
          this.burst(p.x,p.y,(80+7*l)*m,7+l*2,'halo');return .41-.021*l;
        case 'star':
          for(let i=0,n=6+l+z;i<n;i++)this.shoot(id,a+i*TAU/n,298,10+2*l,3+floor(l/2),8);
          this.event('shot'); return .81-.034*l;
        case 'bomb':{
          const n=2+floor(l/3)+z;
          for(let i=0;i<n;i++){
            const b=i===0?a:a+rand(.4,5.9);
            const d=i===0?min(255,hypot(p.x-target.x,p.y-target.y)):rand(83,193);
            this.fields.push({kind:'bomb',x:p.x+cos(b)*d,y:p.y+sin(b)*d,
              sx:p.x,sy:p.y,r:(82+l*4)*m,delay:.36+i*.08,age:0,damage:25+l*6});
          }
          return 1.03-.045*l;
        }
        case 'scythe':
          for(let i=0,n=2+floor(l/3)+z;i<n;i++)this.shoot(id,a+i*TAU/n,445,17+l*3,48,25*m);
          return .94-.045*l;
        case 'ice':
          this.burst(p.x,p.y,263*m,42+15*l,'ice');return 4.9;
        case 'book':
          for(let i=0;i<3+min(l,4);i++){
            const b=i*TAU/(3+min(l,4))+this.time*3.7;
            const x=p.x+cos(b)*87*m,y=p.y+sin(b)*87*m;
            this.nearby(x,y,64,e=>{
              if(!e.bookHit && distance2(e,{x,y})<(e.r+23)**2){
                this.strike(e,23+10*l,150);e.bookHit=.21;
              }
            });
          }
          return .04;
        case 'sun':
          for(let i=0;i<5;i++){
            const to=i===0?target:sample(this.enemies);
            this.fields.push({kind:'sun',x:to.x,y:to.y,r:84*m,delay:.16+.14*i,age:0,damage:45+15*l});
          }
          return 3.45;
        case 'void':
          this.fields.push({kind:'void',x:target.x,y:target.y,r:193*m,delay:2.2,age:0,tick:0,damage:12+6*l});
          return 3.9;
      }
    }
    offense(dt){
      for(const id in this.weapons){
        this.ready[id]-=dt;
        if(this.ready[id]<=0)this.ready[id]=this.cast(id,this.weapons[id])/this.rate;
      }
      for(const f of this.fields){
        f.age+=dt;
        if(f.kind==='void'){
          if((f.tick-=dt)<=0){
            f.tick=.2;
            this.nearby(f.x,f.y,f.r,e=>{
              if(distance2(f,e)<f.r*f.r){
                if(!e.boss){e.pushX=(f.x-e.x)*2.4;e.pushY=(f.y-e.y)*2.4;}
                this.strike(e,f.damage);
              }
            });
          }
        }else if(f.age>=f.delay)this.burst(f.x,f.y,f.r,f.damage,f.kind);
      }
      this.fields=this.fields.filter(f=>f.age<f.delay);
      for(const b of this.shots){
        b.age+=dt;
        if(b.id==='scythe' && b.age>.51){
          if(!b.back){b.back=true;b.hit.clear();}
          const a=angle(b,this.p);
          b.vx=cos(a)*470;b.vy=sin(a)*470;
          if(distance2(b,this.p)<20**2)b.pierce=0;
        }
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.pierce<=0)continue;
        this.nearby(b.x,b.y,b.r+41,e=>{
          if(b.hit.has(e.id) || distance2(b,e)>(b.r+e.r)**2)return;
          b.hit.add(e.id);
          if(b.id==='fire')this.burst(b.x,b.y,(77+this.weapons.fire*6)*this.area,b.damage,'fire');
          else this.strike(e,b.damage,30);
          return --b.pierce<=0;
        });
      }
      this.shots=this.shots.filter(b=>b.pierce>0 && b.age<1.72);
    }
    enemyBullet(e,a,speed,damage){
      this.dangers.push({x:e.x,y:e.y,vx:cos(a)*speed,vy:sin(a)*speed,r:e.boss?7:5,life:4.25,damage});
    }
    monsters(dt){
      const p=this.p;
      for(const f of this.rifts){
        f.age+=dt;
        if(f.age>=f.delay){
          if(distance2(f,p)<f.r*f.r)this.hurt(18);
          this.event('rupture',f);
        }
      }
      this.rifts=this.rifts.filter(f=>f.age<f.delay);
      for(const e of this.enemies){
        if(e.hp<=0)continue;
        e.hit=max(0,e.hit-dt);e.slow=max(0,e.slow-dt);e.bookHit=max(0,e.bookHit-dt);
        const dx=p.x-e.x,dy=p.y-e.y;
        const boss=e.boss;
        if(!boss && (Math.abs(dx)>this.width*.55+112 || Math.abs(dy)>this.height*.55+112)){
          this.place(e);continue;
        }
        const d=hypot(dx,dy)||1, a=atan2(dy,dx);
        let sx=dx/d,sy=dy/d, speed=e.speed;
        e.dir=dx>=0?1:-1;
        const range=e.type==='mage', rush=e.type==='eye';
        if(e.slow>0)speed*=.16;
        if(range && d<214)speed*=d<165?-.48:.08;
        if(boss && d>168)speed+=min(334,(d-168)*3.9);
        e.cd-=dt;
        if(e.rush>0){
          e.rush-=dt;speed=boss?460:349;
          sx=cos(e.aim);sy=sin(e.aim);
        }else if(e.warn>0){
          e.warn=max(0,e.warn-dt);speed=0;
          if(!e.warn){
            if(e.action==='rush')e.rush=boss ? .67:.47;
            else if(e.action==='shot')this.enemyBullet(e,e.aim,121,10);
            else {
              const n=e.type==='witch'?18:e.type==='demon'?22:12;
              for(let i=0;i<n;i++)this.enemyBullet(e,e.aim+i*TAU/n,129,13);
              if(e.type==='witch')for(let j=-2;j<=2;j++)this.enemyBullet(e,a+.14*j,174,12);
              this.event('volley',e);
            }
            e.cd=boss?(e.hp<e.maxHp*.5 ? .87:1.53):range?3.35:3;
          }
        }else if(e.cd<=0 && (boss||range||rush) && d<(boss?422:range?337:214)){
          e.warn=boss ? .68:.53;
          e.aim=a;
          e.action=boss?(e.cycle++%3===1?'rush':'volley'):range?'shot':'rush';
        }
        if(d<e.r+10){
          this.hurt(e.damage);
          if(!boss){e.pushX=-sx*105;e.pushY=-sy*105;}
        }
        let ox=0,oy=0;
        if(!boss && e.rush<=0 && d<(e.swarm?140:460)){
          let checked=0;
          this.nearby(e.x,e.y,e.r+15,o=>{
            if(o===e)return;
            const x=e.x-o.x,y=e.y-o.y,r=(o.r+e.r)*.92;
            if(x*x+y*y<r*r){
              const h=Math.sqrt(x*x+y*y)||1;
              ox+=x*(r-h)*5.8/h;oy+=y*(r-h)*5.8/h;
              return ++checked>=7;
            }
          });
        }
        e.x+=(sx*speed+e.pushX+ox)*dt;
        e.y+=(sy*speed+e.pushY+oy)*dt;
        e.pushX*=1-9*dt;e.pushY*=1-9*dt;
      }
      for(const b of this.dangers){
        b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
        if(distance2(p,b)<(b.r+10)**2){this.hurt(b.damage);b.life=0;}
      }
      this.dangers=this.dangers.filter(b=>b.life>0);
      this.enemies=this.enemies.filter(e=>e.hp>0);
    }
    step(dt,x=0,y=0){
      if(this.over)return;
      this.time+=dt;this.move(dt,x,y);this.direct(dt);this.index();
      this.loot(dt);this.offense(dt);this.monsters(dt);
      if(this.p.hp<=0){
        this.over=true;this.event('over');
      }
    }
  }
  const api={Hunt,heroes,arsenal,names,unlocks};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else window.Night=api;
})();
