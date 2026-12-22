(() => {
  'use strict';
  const {PI,sin,cos,atan2,min,max,random,round,floor}=Math, TAU=PI*2;
  const {arsenal}=Night;
  const colors={slime:'#92eb6b',bone:'#ffe2b4',bat:'#c07aff',eye:'#ff435f',mage:'#66b3ff',wisp:'#44ffea',pumpkin:'#ff9039',boar:'#eba969'};
  const tiles={
    gem:['..a..','.aba.','abcba','accca','.ada.','..a..'],
    coin:['.aaaa.','abccda','abcdda','abcdda','accdda','.aaaa.'],
    heal:['.aa.aa.','abcacca','accccca','accccca','.accca.','..ada..','...a...'],
    magnet:['ab..ab','cc..cc','cc..cc','cd..dc','acddca','.aaaa.'],
    nova:['...b...','..bcb..','..aca..','bbcccbb','..aca..','..bcb..','...b...']
  };
  const inks={
    gem:['#12409d','#ffffff','#51e4ff','#3279e4'],rare:['#8708bd','#fff','#ff86ff','#c03fea'],
    coin:['#a04418','#fffac0','#ffce36','#f89026'],heal:['#8b193a','#fff','#ff4e6a','#e62351'],
    magnet:['#d0e7ff','#79e1ff','#ff3756','#cb183b'],nova:['#ff7c14','#ffdd32','#fff','#fff']
  };
  const box=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(round(x),round(y),w,h);};
  const circle=(c,x,y,r,color,edge,width=1)=>{
    c.beginPath();c.arc(round(x),round(y),r,0,TAU);
    if(color){c.fillStyle=color;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  };
  const text=(c,s,x,y,color,size=14)=>{
    c.fillStyle=color;c.font='900 '+size+'px Consolas, "Microsoft YaHei", monospace';c.textAlign='center';
    c.lineWidth=3;c.strokeStyle='#100e20';c.strokeText(s,round(x),round(y));c.fillText(s,round(x),round(y));
  };
  const pics={};
  function pickup(kind){
    if(pics[kind])return pics[kind];
    const grid=tiles[kind==='rare'?'gem':kind],pal=inks[kind];
    const img=document.createElement('canvas');img.width=img.height=13;
    const c=img.getContext('2d');
    grid.forEach((row,y)=>[...row].forEach((p,x)=>{
      if(p!=='.')box(c,x+floor((13-row.length)/2),y+3,1,1,pal['abcd'.indexOf(p)]);
    }));
    return pics[kind]=img;
  }
  function glow(c,x,y,r,col){
    if(!pics[col]){
      const layer=document.createElement('canvas');layer.width=layer.height=80;
      const a=layer.getContext('2d'),g=a.createRadialGradient(40,40,0,40,40,40);
      g.addColorStop(0,col+'ad');g.addColorStop(.49,col+'51');g.addColorStop(1,col+'00');
      a.fillStyle=g;a.fillRect(0,0,80,80);pics[col]=layer;
    }
    c.drawImage(pics[col],x-r,y-r,r*2,r*2);
  }
  function sprite(c,img,x,y,size,mirror=false){
    if(mirror){c.save();c.translate(round(x),round(y));c.scale(-1,1);c.drawImage(img,-size/2,-size/2,size,size);c.restore();}
    else c.drawImage(img,round(x-size/2),round(y-size/2),size,size);
  }
  function shade(c,x,y,r){
    box(c,x-r,y-3,2*r,6,'#080d229c');
    box(c,x-r+4,y-5,2*r-8,2,'#080d2266');
  }
  class Painter {
    constructor(canvas){
      this.canvas=canvas;
      this.c=canvas.getContext('2d');
      this.reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
      this.reset();this.resize();
    }
    reset(){this.fx=[];this.shake=this.hit=this.flash=0;}
    resize(){
      const zoom=min(innerWidth/526,innerHeight/518,max(innerWidth,innerHeight)/1060);
      this.width=this.canvas.width=round(innerWidth/zoom);
      this.height=this.canvas.height=round(innerHeight/zoom);
      this.c.imageSmoothingEnabled=false;
    }
    add(type,o,max,props={}){
      this.fx.push({type,x:o.x,y:o.y,age:0,max,...props});
    }
    bits(o,color,n){
      if(this.fx.length>430)return;
      for(let i=0;i<n;i++){
        const a=random()*TAU,v=40+random()*127;
        this.add('bit',o,.16+random()*.22,{vx:cos(a)*v,vy:sin(a)*v,color,size:2+floor(random()*4)});
      }
    }
    effect(id,obj,value){
      switch(id){
        case 'kill':case 'damage':
          if(id==='kill')this.bits(obj,colors[obj.type]||'#ffc241',obj.boss?36:5);
          if(this.fx.length<130||obj.boss)this.add('text',{x:obj.x+random()*13,y:obj.y-obj.r},.43,{value,color:obj.boss?'#ffc557':'#fff6d6'});
          break;
        case 'level':this.bits(value.p,'#ffdc66',28);this.add('up',value.p,.65);break;
        case 'slash':this.add('slash',obj,.235,obj);break;
        case 'bolt':this.add('light',obj[0],.19,{path:obj});break;
        case 'burst':
          this.add('blast',obj,obj.kind==='halo' ? .23:.36,obj);
          if(obj.kind!=='halo')this.bits(obj,arsenal[obj.kind][2],11);
          break;
        case 'heal':case 'hit':
          this.add('text',{x:obj.x,y:obj.y-28},.58,{value:(id==='heal'?'+':'-')+value,color:id==='heal'?'#84ff94':'#ff5769'});
          if(id==='hit'){this.shake=6;this.hit=.28;}
          break;
        case 'clear':this.shake=8;this.flash=.27;this.add('nova',obj,.62);break;
        case 'rupture':this.add('blast',obj,.3,{kind:'rift',r:obj.r});this.bits(obj,'#ff465c',12);break;
        case 'coin':if(this.fx.length<100)this.bits(obj,'#ffcc51',2);break;
      }
    }
    advance(dt){
      for(const f of this.fx)f.age+=dt;
      this.fx=this.fx.filter(f=>f.age<f.max);
      this.shake=max(0,this.shake-dt*34);this.hit=max(0,this.hit-dt);this.flash=max(0,this.flash-dt);
    }
    drawLoot(g,visible){
      const c=this.c, t=g.time;
      for(const f of g.drops){
        const {x,y,type}=f;
        if(type==='relic'||!visible(f,20))continue;
        const coin=type==='coin',rare=type==='gem'&&f.value>1,common=type==='gem'||coin;
        if(!common)glow(c,x,y,30,type==='heal'?'#ff3351':type==='nova'?'#ffb324':'#86cdff');
        const size=common&&!rare?22:32;
        const w=coin?max(9,floor(25*Math.abs(sin(t*5+x)))):size;
        c.drawImage(pickup(rare?'rare':type),round(x-w/2),round(y-size/2+sin(t*4+y)),w,size);
      }
    }
    warning(o){
      const c=this.c;
      c.save();c.translate(o.x,o.y);
      if(o.action==='volley'){
        circle(c,0,0,o.r+5+o.warn*45,null,'#ff5176',3);
      }else{
        c.rotate(o.aim);
        const span=o.action==='shot'?298:o.boss?311:166;
        const w=o.action==='shot'?5:o.r;
        box(c,0,-w,span,w*2,'#ff214444');
        for(let j=0;j<span;j+=13)box(c,j,-1,7,2,'#ff8c97');
      }
      c.restore();
    }
    mob(e,t){
      const c=this.c,b=e.boss,r=e.r,size=b?108:r>13?42:r>10?32:28;
      const frame=floor(t*(b?4:6.3)+e.phase)%2;
      const img=fiend(e.type,frame);
      const y=round(e.y+sin(e.phase+t*7)*1.6);
      shade(c,e.x,e.y+size*.35,r);
      if(b)glow(c,e.x,e.y,90,'#a01742');
      if(e.hit>.03)c.globalAlpha=.66;
      sprite(c,img,e.x,y-2,size,e.dir>0);
      if(e.hit>.03){
        c.globalAlpha=1;
        box(c,e.x-6,e.y-1,12,3,'#fff7df');box(c,e.x-1,e.y-7,3,14,'#fff7df');
      }
      if(e.slow>0)circle(c,e.x,e.y,r+1,'#68e5ff55','#a4f3ff');
    }
    actor(g){
      const {p,time:t,weapons}=g,c=this.c;
      const x=round(p.x), y=round(p.y);
      if(weapons.halo){
        const r=(80+7*weapons.halo)*g.area;
        circle(c,x,y,r,'#ffe88c12','#ffda788c',2);
        for(let i=0;i<12;i++){
          const a=i*TAU/12+t*.6;
          box(c,x+cos(a)*r-2,y+sin(a)*r-2,4,4,'#fff2a7');
        }
      }
      if(weapons.book){
        const n=3+min(4,weapons.book);
        for(let i=0;i<n;i++){
          const b=i*TAU/n+t*3.7;
          sprite(c,HeroArt.weapon('book'),x+cos(b)*87*g.area,y+sin(b)*87*g.area,32);
        }
      }
      shade(c,x,y+14,20);
      glow(c,x,y-5,g.frenzy>0?86:45,g.frenzy>0?'#ff9111':'#ffd363');
      if(g.frenzy>0){
        for(let j=0;j<12;j++){
          const u=j/12*TAU+t*3;
          box(c,x+sin(u)*26,y+cos(u)*19,3,8,'#ffe649');
        }
      }
      if(p.inv>.02 && floor(t*12)%2)c.globalAlpha=.7;
      sprite(c,HeroArt.hero(g.hero,p.walk?1+floor(p.walk)%2:0),x,y-10,54,p.dir===-1);
      c.globalAlpha=1;
      box(c,x-20,y+22,40,6,'#0e0a1b');box(c,x-19,y+23,38,4,'#4e2431');
      box(c,x-19,y+23,round(38*p.hp/p.hpMax),4,p.hp>p.hpMax*.29?'#6cf087':'#ff4851');
    }
    weapons(g){
      const c=this.c;
      for(const b of g.shots){
        if(b.id==='fire'){
          glow(c,b.x,b.y,24,'#ff5736');circle(c,b.x,b.y,8,'#ff801e');circle(c,b.x,b.y,5,'#fff196');
        } else {
          c.save();c.translate(round(b.x),round(b.y));c.rotate(b.id==='bow'?b.a:b.age*14);
          if(b.id==='bow'){
            box(c,-34,-1,38,3,'#a8ff995e');box(c,-16,-1,22,2,'#eaffb5');
            box(c,-1,-3,5,6,'#6eff9d');box(c,4,-1,4,2,'#eaffed');
          }else sprite(c,HeroArt.weapon(b.id),0,0,b.id==='star'?22:52);
          c.restore();
        }
      }
      for(const f of g.fields){
        const u=f.age/f.delay;
        if(f.kind==='void'){
          circle(c,f.x,f.y,f.r*.42,'#140627cc','#be6aff',3);
          for(let j=0;j<38;j++){
            const a=j*2.4+f.age*4,r=f.r*(1-((j*.05+f.age)%1));
            box(c,f.x+cos(a)*r,f.y+sin(a)*r,4,4,'#d695fb');
          }
        }else if(f.kind==='bomb'){
          sprite(c,HeroArt.weapon('bomb'),f.sx+(f.x-f.sx)*u,f.sy+(f.y-f.sy)*u-sin(u*PI)*61,25);
        }else{
          circle(c,f.x,f.y,f.r*u,'#fff27929','#ffeb97',2);
        }
      }
    }

    effects(){
      const c=this.c;
      for(const f of this.fx){
        const {x,y,age,type}=f,u=age/f.max,q=1-u;
        c.globalAlpha=min(1,q*1.9);
        if(type==='bit')box(c,x+f.vx*age,y+f.vy*age+110*age*age,f.size,f.size,f.color);
        else if(type==='text')text(c,f.value,x,y-u*35,f.color);
        else if(type==='up'){
          for(let j=0;j<8;j++)box(c,x+cos(j*2.1)*37,y+28-u*(92+j*7),3,24,'#ffe377');
        } else if(type==='slash'){
          const r=f.r*(.72+.28*u);
          c.save();c.translate(x,y);c.rotate(f.a);
          c.beginPath();c.arc(0,0,r,-f.half,f.half);
          c.quadraticCurveTo(r*1.43,0,r*cos(f.half),-r*sin(f.half));
          c.fillStyle='#ff993980';c.fill();
          c.beginPath();c.arc(0,0,r,-f.half,f.half);c.lineWidth=5*q+1;c.strokeStyle='#fff4ae';c.stroke();
          c.beginPath();c.arc(0,0,r-10,-f.half*.87,f.half*.87);c.lineWidth=2;c.strokeStyle='#ffaa4c';c.stroke();
          c.restore();
        } else if(type==='nova'){
          circle(c,x,y,u*760,'#ffe57826','#fff5af',14);
          circle(c,x,y,u*618,null,'#ffa341',4);
        } else if(type==='blast'){
          const r=f.r*(1-q*q),col=f.kind==='rift'?'#ff3d56':arsenal[f.kind][2];
          circle(c,x,y,r,col+(f.kind==='halo'?'0c':'2e'),col+'d3',q*4);
          if(f.kind==='sun'||f.kind==='rift')box(c,x-21*q,y-760,42*q,761,col+'9a');
          if(f.kind!=='halo')for(let j=0;j<10;j++){
            box(c,x+cos(j*2.5)*r-3,y+sin(j*2.5)*r-3,6,6,col);
          }
        } else if(type==='light'){
          c.beginPath();c.moveTo(x,y);
          for(let j=1;j<f.path.length;j++){
            const a=f.path[j-1],b=f.path[j];
            for(let i=1;i<6;i++)c.lineTo(a.x+(b.x-a.x)*i/6+random()*14-7,a.y+(b.y-a.y)*i/6+random()*14-7);
            c.lineTo(b.x,b.y);
          }
          c.strokeStyle='#b76fff9c';c.lineWidth=7;c.stroke();
          c.strokeStyle='#f8efff';c.lineWidth=2;c.stroke();
        }
      }
      c.globalAlpha=1;
    }
    draw(g){
      const c=this.c,w=this.width,h=this.height,p=g.p,t=g.time;
      const left=round(p.x-w/2+(this.reduce?0:this.shake*(random()-.5)));
      const top=round(p.y-h/2+(this.reduce?0:this.shake*(random()-.5)));
      const visible=(e,m=30)=>e.x>left-m&&e.x<left+w+m&&e.y>top-m&&e.y<top+h+m;
      drawTerrain(c,left,top,w,h,t);
      c.save();c.translate(-left,-top);
      this.drawLoot(g,visible);
      const mobs=g.enemies.filter(e=>visible(e,53));
      for(const e of mobs)if(e.warn>0)this.warning(e);
      for(const e of mobs)if(!e.boss)this.mob(e,t);
      if(g.boss)this.mob(g.boss,t);
      for(const f of g.rifts){
        circle(c,f.x,f.y,f.r,'#e30a2946','#ff4158',2);
        circle(c,f.x,f.y,f.r*f.age/f.delay,null,'#ff9480',3);
        text(c,'!',f.x,f.y+6,'#ffd6ba',23);
      }
      this.weapons(g);
      this.effects();
      this.actor(g);
      for(const b of g.dangers)if(visible(b)){
        glow(c,b.x,b.y,b.r*3,'#f7193e');
        circle(c,b.x,b.y,b.r,'#ff2143','#ffced2',1.8);box(c,b.x-2,b.y-2,4,4,'#fff7df');
      }
      const pointer=(target,kind)=>{
        const dx=target.x-p.x,dy=target.y-p.y;
        const ratio=max(Math.abs(dx)/(w*.5-45),Math.abs(dy)/(h*.5-95));
        if(ratio<=1)return;
        c.save();c.translate(p.x+dx/ratio,p.y+dy/ratio);
        c.rotate(atan2(dy,dx));
        const col=kind?'#ffda56':'#ff5f67';
        c.fillStyle=col;c.beginPath();c.moveTo(16,0);c.lineTo(1,-9);c.lineTo(1,9);c.fill();
        c.rotate(-atan2(dy,dx));
        if(kind)sprite(c,HeroArt.weapon(kind),0,0,24);
        c.restore();
      };
      if(g.boss)pointer(g.boss);
      for(const f of g.drops)if(f.type==='relic'){
        pointer(f,f.value);
        if(!visible(f,50))continue;
        const y=f.y+sin(t*5)*4;
        glow(c,f.x,y,59,'#ffb436');
        box(c,f.x-12,y-124,24,124,'#ffb83d44');
        box(c,f.x-2,y-124,4,124,'#fff891aa');
        sprite(c,HeroArt.weapon(f.value),f.x,y,42);
        text(c,arsenal[f.value][0],f.x,y-31,'#ffdf69',17);
      }
      c.restore();
      if(this.flash>0&&!this.reduce){c.globalAlpha=this.flash;box(c,0,0,w,h,'#ffe485');c.globalAlpha=1;}
      if(this.hit>0){
        const grd=c.createRadialGradient(w/2,h/2,0,w/2,h/2,max(w,h)*.57);
        grd.addColorStop(.2,'#ff000000');grd.addColorStop(1,'#ff1c3c');
        c.fillStyle=grd;c.globalAlpha=this.hit*2;c.fillRect(0,0,w,h);c.globalAlpha=1;
      }
    }
  }
  window.Painter=Painter;
})();
