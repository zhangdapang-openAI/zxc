// Moonlit churchyard. Coordinates in the atlas are half-sized, all stamps wrap.
(() => {
  'use strict';
  const N=768, span=N*2;
  let atlas;
  const moths=[];
  const mod=(v,m)=>((v%m)+m)%m;
  function paint(){
    const tile=document.createElement('canvas');
    tile.width=tile.height=N;
    const c=tile.getContext('2d');
    const image=c.createImageData(N,N);
    const pixels=new Uint32Array(image.data.buffer);
    // Private PRNG keeps scenery stable without changing combat randomness.
    let state=378531;
    const rnd=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
    const dice=n=>Math.floor(rnd()*n);
    const pick=a=>a[dice(a.length)];
    const inks={
      k:'0d1527',d:'151c30',l:'20243b',b:'282d48',m:'353a56',s:'444965',h:'626283',
      a:'131f32',g:'152838',q:'182e3c',j:'1a333f',v:'1b3944',t:'20434a',r:'285454',f:'347163',
      y:'312541',p:'4d3567',u:'71499a',w:'aa74cf',x:'58485c',e:'497079',
    };
    const pal={};
    for(const [key,hex] of Object.entries(inks)){
      const rgb=parseInt(hex,16);
      pal[key]=0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16);
    }
    function dot(x,y,k){
      const u=x<0?x+N:x>=N?x-N:x, v=y<0?y+N:y>=N?y-N:y;
      pixels[u+v*N]=pal[k];
    }
    function print(x,y,art,flip=false){
      const lines=art.trim().split(/\s+/);
      const w=Math.max(...lines.map(row=>row.length));
      lines.forEach((row,j)=>{
        for(let i=0;i<row.length;i++) if(row[i]!=='.') dot(x+(flip?w-1-i:i),y+j,row[i]);
      });
    }
    function oval(x,y,w,h,k,ragged=0){
      for(let j=-h;j<=h;j++){
        const reach=Math.ceil(Math.sqrt(1-j*j/(h*h))*w);
        const last=reach+dice(ragged);
        for(let i=-reach-dice(ragged);i<=last;i++) dot(x+i,y+j,k);
      }
    }
    // Large patches of damp earth followed by increasingly fine tufts.
    pixels.fill(pal.q);
    for(let i=0;i<1000;i++){
      const x=dice(N),y=dice(N);
      const tone=pick('gqqqjjjjv');
      for(let j=0;j<9;j++) oval(x+dice(46)-23,y+dice(33)-16,8+dice(20),3+dice(8),tone,4);
    }
    for(let i=0;i<9800;i++){
      const x=dice(N),y=dice(N), tone=pick('ggqjjv');
      oval(x,y,2+dice(6),1+dice(3),tone,3);
    }
    function slab(x,y,w,h){
      const k=pick('lbblbbbmb');
      for(let j=0;j<h;j++){
        const bevel=(j===0||j===h-1)?1:0;
        for(let i=bevel;i<w-bevel;i++)
          dot(x+i,y+j,(j===0||i===0) && rnd()<.8?(k==='b'?'m':'b'):j>=h-2?'d':k);
      }
      if(rnd()<.32) {
        let a=x+2+dice(w-4);
        for(let i=0;i<3+dice(h-3);i++){
          dot(a,y+i,'d'); if(rnd()<.6)a--;
        }
      }
      for(let i=0;i<w*h/18;i++)dot(x+dice(w),y+dice(h),pick('lbbmg'));
    }
    // Scattered paving is densest by the central runestone.
    for(let j=0;j<N;j+=12){
      const bend=Math.round(Math.sin(j*Math.PI*4/N)*25);
      for(let i=-4;i<=4;i++){
        const off=16*i+(j%24?8:0);
        const x=bend+off-8;
        if(rnd()<.91-Math.abs(off)/82)slab(x+dice(3),j+dice(3),13+dice(4),9+dice(4));
      }
    }
    for(let x=0;x<N;x+=16){
      const v=245+Math.round(Math.sin(x*Math.PI*2/N)*32);
      for(let n=-3;n<=3;n++){
        if(rnd()<.82-Math.abs(n)*.21) slab(x+dice(3),v+12*n+dice(3),13+dice(4),9+dice(3));
      }
    }
    for(let i=0;i<230;i++){
      const x=dice(N),y=dice(N);
      slab(x,y,7+dice(8),5+dice(6));
      if(rnd()<.45) slab(x+dice(7)-3,y+11,9+dice(6),6+dice(4));
    }
    // Cracked basalt roundel inlaid with a faint compass rose.
    for(let y=-55;y<=55;y++) for(let x=-64;x<=64;x++){
      const yy=y*1.2, r=Math.sqrt(x*x+yy*yy);
      if(r>62) continue;
      const a=Math.atan2(yy,x), ring=Math.floor(r/14);
      let k=pick('lbbbbbb');
      if(r>58 || (r>46&&r<48)) k='d';
      if(r>59&&y<0) k='m';
      if(r>49&&r<57) k='m';
      if(r>51&&r<55) k='b';
      if(r<46 && (r%14<1 || Math.sin(4*a+ring)<-.988))k='d';
      if(r>45 && Math.abs(Math.sin(a*12))<.12)k='d';
      if(r>49&&r<56 && Math.abs(Math.cos(a*4))>.995)k='e';
      const dx=Math.abs(x),dy=Math.abs(yy);
      if(r<45&&Math.abs(Math.min(dx,dy)*4+Math.max(dx,dy)-42)<2.5)k='m';
      if(r>31&&r<32)k='s';
      if(r>50 && r<55 && Math.abs(Math.cos(8*a))>.993 && rnd()<.8)k='e';
      dot(x,y,k);
    }
    const tuft=`
      .....r..t
      .v...t.r
      .rt.vtt..r
      ..ttjggvt
      .vggaagt.t
      ..agaag`;
    const weed=`
      ......t
      ...t..j....v
      ...rt.j...tv
      .v.vr.gt.rv
      .tr.vtgvtv..t
      ..tr.vggv.rt
      t..vtjvatjv
      .vtgavvaag..
      ...gagaaag`;
    const flower=`
      ...u
      ..uwp...u
      .t.p...pup
      .rvvg.tjt
      ..t.gt.t
      ..jgagj`;
    const stone=`
      ..msm
      .mbbbb
      bbblll
      .dddd`;
    for(let i=0;i<7200;i++){
      const x=dice(N),y=dice(N);
      print(x,y,pick(['gt','gvv .g','v.r .t','jtg','g.j .g','..g ggt.','g.g tt','g.. vjv','a..g .gg']),rnd()<.5);
    }
    for(let i=0;i<920;i++){
      const x=dice(N),y=dice(N);
      print(x,y,pick([tuft,tuft,weed,stone]),rnd()<.5);
      if(rnd()<.5)print(x+7,y+5,tuft,true);
      if(rnd()<.12)print(x-3,y+2,flower);
    }
    const cross=`
      .....hhh
      ....hssmk
      ....hmmmk
      .hhhsmmmshh
      hsssmsmmmmmk
      smmmmmmmmbbk
      sbbbbbbblldk
      .dddhbbbkdd
      ....smllk
      ....smblk
      ....sbbbk
      ....mbblk
      ....mbldk
      ....bbblk
      ...smbbbbk
      ..ssbbbbllk
      ..mmllllldk
      ..ddddddddk`;
    const grave=`
      .....hhhh
      ...hhsssshh
      ..hssmmmmmsk
      .hsmmbbbbmmmk
      .smbbddddbbbk
      .smblbmmblllk
      .smbbmmmmblbk
      .smbbbbmbblbk
      .smbbbbbblbbk
      .mmbllllllblk
      .mbbbbbbblblk
      .mblllblllblk
      .mbbbbblbbblk
      .bblbllbblllk
      .bblllllllldk
      smmbbblllllllk
      mblllllllllddk
      dddddddddddddd`;
    const skull=`
      ..shhhs
      .sshsssm
      .sksmsks
      skdkmkdkb
      mdkmmskms
      .msskmms
      ...smsmk
      ...lkl`;
    const stump=`
      ...m.......b
      ...b........l
      ....b....m..b
      ..b.l....bl.b
      ...bbm...lbbm
      ....lbb...mb
      .....mbb..mb
      .m...mbk..mb
      ..mb.mbk.mbb
      ....bmbdlbbl
      .....bbdbbl
      ......bdblk
      .....mbblk
      .....mbblk
      .....mblkk
      ....mbblddk
      ...blbllkdlk
      ..b.blklk.lldk
      .b..dd.kk...dk`;
    function patch(x,y,type){
      oval(x,y,13,4,'a',2);
      oval(x+1,y,9,2,'d',2);
      if(type===0) print(x-6,y-17,cross);
      if(type===1) print(x-7,y-17,grave);
      if(type===2) print(x-8,y-18,stump,rnd()<.5);
      if(type===3) print(x-4,y-8,skull,rnd()<.5);
      if(type!==3){
        print(x-12,y-6,weed,rnd()<.5);
        if(rnd()<.55)print(x+4,y-3,tuft);
        if(rnd()<.4) print(x-6,y-3,flower);
      }
    }
    for(let j=0;j<N;j+=96){
      for(let i=0;i<N;i+=96){
        const x=i+12+dice(70),y=j+15+dice(68);
        if(Math.hypot(Math.min(x,N-x),Math.min(y,N-y))<84)continue;
        patch(x,y,dice(4));
        if(rnd()<.36)patch(x-25,y+5,dice(2));
        if(rnd()<.22)patch(x+18,y+1,3);
      }
    }
    for(let i=0;i<64;i++) moths.push({x:dice(span),y:dice(span),phase:rnd()*Math.PI*2});
    // Broad pools of moonlight vary the terrain without adding busy pixels.
    const axis=Float32Array.from({length:N},(_,i)=>Math.sin(i*(Math.PI*2/N)));
    const data=image.data;
    for(let y=0;y<N;y++){
      const a=axis[y*2%N], b=axis[(3*y+56)%N];
      for(let x=0;x<N;x++){
        const i=(y*N+x)*4, d=a*axis[2*x%N]+b*axis[(3*x+80)%N];
        data[i]+=d*2;
        data[i+1]+=d*4;
        data[i+2]+=d*5;
      }
    }
    c.putImageData(image,0,0);
    return tile;
  }
  window.drawTerrain=function(ctx,left,top,w,h,time=0){
    if(!atlas) atlas=paint();
    ctx.save();
    const x0=-mod(Math.round(left),span), y0=-mod(Math.round(top),span);
    for(let y=y0;y<h;y+=span)for(let x=x0;x<w;x+=span){
      ctx.drawImage(atlas,x,y,span,span);
    }
    for(let y=y0-span;y<h+12;y+=span)for(let x=x0-span;x<w+12;x+=span){
      for(const m of moths){
        const px=x+m.x,py=y+m.y;
        if(px<-14||py<-14||px>w+14||py>h+14)continue;
        const a=time*1.65+m.phase;
        const u=px+Math.round(8*Math.cos(a*.9)),v=py+Math.round(6*Math.sin(a*1.12));
        ctx.globalAlpha=.35+.22*Math.sin(a);
        ctx.fillStyle='#61d6bf';
        ctx.fillRect(u,v,2,2);
        ctx.globalAlpha*=.23;
        ctx.fillRect(u-2,v-2,6,6);
        ctx.globalAlpha=1;
      }
    }
    ctx.restore();
  };
})();
