// Hand plotted 64 px hunters. Anchors at (30,23) and (32,36) stay fixed
// while the legs, cloak folds and trailing plumes follow the stride.
(() => {
  'use strict';
  const library = Object.create(null);
  const metals = {
    K:'080916', D:'12162a', N:'212539', B:'384363', L:'68779a', S:'a4b7d5',
    V:'d2e1eb', W:'fffbee', x:'341825', b:'6e3429', g:'b66b28', Y:'ffb736', F:'ffeb8a',
    q:'74394c', r:'ce7c6a', p:'ffc99d', e:'ffe6c3', j:'258569',J:'74fb68',l:'e1ff95'
  };
  const dyes = {
    nun:   {a:'231a33', t:'49334b', m:'86647b', c:'cca88c', h:'ffe3a9', u:'ffffe7'},
    shade: {a:'141437', t:'172969', m:'1c4ab1', c:'357fff', h:'51d5ff', u:'b5fffa'},
    alch:  {a:'35182b', t:'702831', m:'bd4e22', c:'fc9228', h:'ffcf59', u:'fffdbe'},
    death: {a:'0d1c2d', t:'103f41', m:'12705f', c:'17bf84', h:'75ff9a', u:'daffb0'}
  };
  function sprite(id,frame) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=64;
    const ctx=canvas.getContext('2d'), pixels=Array(4096);
    const palette={...metals,...dyes[id]};
    function p(k,x,y) {
      x=Math.round(x);y=Math.round(y);
      if(x>=0 && y>=0 && x<64 && y<64) pixels[y*64+x]=k;
    }
    function line(k,...xy) {
      for(let i=2;i<xy.length;i+=2) {
        const x=xy[i-2],y=xy[i-1], dx=xy[i]-x,dy=xy[i+1]-y;
        const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
        for(let j=0;j<=n;j++) p(k,x+dx*j/n,y+dy*j/n);
      }
    }
    function shape(k,...xy) {
      const points=xy.length, ys=xy.filter((_,i)=>i%2);
      for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++) {
        const crosses=[];
        for(let i=0;i<points;i+=2) {
          const j=(i+2)%points;
          const ya=xy[i+1],yb=xy[j+1];
          if ((ya>y)!==(yb>y)) crosses.push(xy[i]+(y-ya)*(xy[j]-xy[i])/(yb-ya));
        }
        crosses.sort((a,b)=>a-b);
        for(let i=0;i<crosses.length;i+=2)
          for(let x=Math.ceil(crosses[i]);x<=crosses[i+1];x++) p(k,x,y);
      }
      line(k,...xy,xy[0],xy[1]);
    }
    function tile(x,y,art) {
      art.trim().split(/\s+/).forEach((r,j)=>{
        for(let i=0;i<r.length;i++) if(r[i]!=='.') p(r[i],x+i,y+j);
      });
    }
    const pose = [
      // far and near knee then ankle; the heel remains above the ground.
      [[41,44,43,57],[25,45,18,57]],
      [[42,43,44,56],[24,45,13,52]],
      [[36,46,33,58],[32,45,22,50]],
      [[25,45,13,53],[43,43,45,56]],
      [[32,45,22,51],[36,46,33,58]]
    ][frame];
    const wave=[0,-3,-1,1,2][frame];
    const pull=frame===0?0:3;
    const metal=id==='nun'||id==='alch';
    // A local limb basis keeps knee guards and shin plates on the bones.
    function leg(near) {
      const [kx,ky,ax,ay]=pose[+near], hip=near?30:35;
      const a=near?'N':'D', b=near?'B':'N', c=near?'L':'B';
      const gleam=near?(metal?'Y':'h'):(metal?'g':'m');
      function band(x,y,X,Y) {
        const dx=X-x,dy=Y-y, len=Math.hypot(dx,dy);
        const rot=uv=>uv.map((v,i)=>i%2 ? y+v*dy-uv[i-1]*dx/len : x+v*dy/len+uv[i+1]*dx);
        return [(k,...uv)=>shape(k,...rot(uv)), (k,...uv)=>line(k,...rot(uv))];
      }
      const [thigh,tLine]=band(hip,36,kx,ky);
      thigh('K',-4,0,4,0,4,.5,2,1,-2,1,-4,.6);
      thigh(a,-3,0,3,0,3,.42,2,.9,-2,1);
      thigh(b,-3,.18,2,.19,1,.49,-2,.76);
      tLine(c,-2,.86,2,.47);
      tLine(gleam,-3,.4,-2,.65);
      const [shin,sLine]=band(kx,ky,ax,ay);
      shin('K',-3,0,3,0,3,.36,2,.87,2,1,-2,1,-3,.6);
      shin(a,-3,.06,2,.01,2,.36,1,.85,-2,1);
      shin(b,-2,.18,1,.1,1,.4,-1,.88,-2,.43);
      sLine(c,-2,.3,-1,.72);
      sLine(gleam,2,.24,1,.64);
      sLine(metal?'g':'m',-2,.68,1,.79);
      sLine('K',-2,.77,1,.88);
      shape('K',kx-4,ky-1,kx+1,ky-3,kx+4,ky-2,kx+2,ky+3,kx-2,ky+2);
      shape(b,kx-3,ky-1,kx+2,ky-2,kx+2,ky,kx,ky+2);
      line(c,kx-2,ky-1,kx+2,ky-2);
      line(gleam,kx+2,ky-2,kx+1,ky);
      if(near) p('W',kx+2,ky-2);
      const up=ay<55?2:0;
      shape('K',ax-2,ay-1,ax+2,ay-1,ax+4,ay+1+up,ax+7,ay+2+up,ax+7,ay+4+up,ax-2,ay+4);
      shape(a,ax-1,ay,ax+1,ay,ax+4,ay+2+up,ax+6,ay+3+up,ax-1,ay+3);
      line(b,ax-1,ay+1,ax+2,ay+1,ax+4,ay+2+up);
      line(c,ax+3,ay+2+up,ax+5,ay+2+up);
      p(gleam,ax+6,ay+2+up);
      p('B',ax-2,ay+2);
    }
    // The far sleeve stays folded behind the breastplate.
    function sleeve() {
      shape('K',34,21,39,21,43,30,42,33,37,36,35,28);
      shape('a',36,22,39,22,42,30,41,33,39,32);
      line('B',38,24,41,28,40,30);
      line('t',38,32,41,30);
      line('c',40,25,42,30);
      line('m',39,34,42,31);
      shape('t',35,20,38,20,41,23,37,25);
      line('h',36,19,39,20,41,23);
      p('W',38,20);
    }
    function nun() {
      // Wind-torn, gold embroidered train and streaming pale hair.
      shape('a',29,15,36,21,34,43,20,54,7,57+wave,11,52+wave,3,52+wave,12,43,19,30);
      shape('t',27,20,27,36,17,51,6,54+wave,13,47,5,52+wave,18,37);
      shape('m',26,24,19,43,6,51+wave,13,44,17,37);
      shape('c',22,31,16,45,10,48+wave,16,41);
      line('h',25,22,16,39,6,49+wave);
      line('Y',27,29,20,44,12,51+wave);
      line('g',27,38,20,50,9,56+wave);
      line('c',25,18,18,31,6,36+wave,2,39+wave);
      line('h',27,16,21,26,14,30+wave,7,30+wave,2,28+wave);
      shape('c',30,12,27,23,19,28,8,27+wave,17,26+wave,23,23);
      shape('h',29,10,26,20,21,25,13,26+wave,20,23,25,17);
      line('u',32,9,27,15,24,21,17,24+wave);
      line('m',29,15,23,20,16,21+wave,10,19+wave);
      line('h',29,13,23,18,15,19+wave,11,17+wave);
      leg(false);
      leg(true);
      sleeve();
      // Split ceremonial skirt, fluted white front over a dark habit.
      shape('D',28,33,38,34,42,44,43,56,38,54,35,60,28,56,21,58,15,53,24,42);
      shape('a',30,36,36,38,39,53,34,57,31,52,25,55,20,53);
      shape('t',29,39,27,50,20,54,28,42);
      shape('B',33,36,33,50,29,56,29,44);
      line('m',34,39,34,49,36,56);
      line('g',20,54,26,56,32,54,35,58,39,53);
      shape('m',28,35,32,36,26,48,18-pull,54+wave,12-pull,53+wave,21,47);
      shape('h',30,35,25,46,18-pull,51+wave,10-pull,52+wave,18,48,24,42);
      line('u',27,37,23,44,12-pull,51+wave);
      line('Y',29,39,23,48,18,51);
      shape('t',34,34,38,34,47,53-wave,41,57-wave,39,51);
      shape('c',35,35,38,35,45,52-wave,43,55-wave,40,50);
      shape('u',36,36,38,37,45,51-wave,41,48);
      line('g',37,39,40,49,43,54-wave);
      line('F',39,40,44,51-wave);
      // High-waisted cuirass and double chains.
      shape('K',31,17,35,17,38,21,40,26,37,29,38,35,33,38,27,35,28,27,25,23);
      tile(27,18,[
        '..agqqrrbg','..YghpepgY','..bYghbgYg','..cgYYFYahh',
        '.cggaaYuacuh','mcaDDabgchuhu','gmaDNaFghuuuh','maNDatbgchhuc',
        'aBDgtmmYgxxc','DNgahccxxgx','DgDtahgxgY','DabtccaYga',
        'Dtagmxgaag','NatmxbgaYg','KDNbbbtbgY','gggxYgggggg',
        'bbYhFYYbbYY','ahgYgYgaaxg','mgbgFgYbbbx'
      ].join(' '));
      p('F',33,26);p('Y',36,31);p('W',33,34);
      line('g',26,36,28,39,31,41,35,38);
      line('Y',25,39,27,41,30,43,33,42);
      p('F',30,44);p('Y',30,45);
      // Blindfold, white veil, spear-point diadem and cheek chain.
      tile(26,5,[
        '......gggg','....gYhhuuY','...gYhuuuuhY','..ghhuhccccYg',
        '..mhucmmthhFg','..chuugbgggYY','..mhhYaxKKKKK',
        '.tmhcYxKKKKKK','.mchggbqrrpprp','.chgagxqrrper',
        'chugaFxqrqbpp','huaabgaaqrrp','hma..gaxqqr',
        'ta...Yxxbq','a....F'
      ].join(' '));
      shape('g',26,2,31,8,29,11);
      line('F',26,2,29,8,31,9);
      shape('Y',31,6,32,1,35,7,34,10);
      line('F',32,1,33,6,35,7);
      shape('g',35,8,38,2,38,7,36,10);
      line('Y',38,2,37,7,35,9);
      line('Y',30,9,34,10,39,8);
      p('W',34,10);p('W',38,3);
      line('g',37,6,40,4,39,10);
      line('F',40,4,40,6);
      // Layered near pauldron, its dark joint left open for the weapon arm.
      tile(21,17,[
        'Y','FY....gg','gYY.ggYYg','bggYFhuuhYg',
        '.gghuhccchYg','..Yhuuccmchg','..gYucmttcmYg',
        '.bYgYgggggYg','.YxaaYhhYga','gax..bgga','Y....a'
      ].join(' '));
    }
    function shade() {
      // A raked ponytail and two blue streamers; narrow windward edges.
      const d=wave*2;
      shape('a',30,9,25,5,18,4+wave,9,8+wave,4,6+wave,9,10+wave,21,8+wave,26,12);
      line('m',29,9,24,5,17,4+wave,10,8+wave,5,7+wave);
      line('c',25,6,20,5+wave,14,6+wave);
      line('m',26,7,22,4,20,1);
      line('c',26,10,22,7,15,10+wave,12,10+wave);
      shape('m',31,15,22,16,10,14+wave,1,17+d,7,17+d,14,20+wave,23,21,30,20);
      shape('c',31,16,21,17,12,14+wave,5,16+d,14,16+wave,20,18,25,19);
      line('h',25,16,19,16,14,14+wave,9,14+wave);
      line('t',19,20,11,18+wave,6,18+d);
      shape('t',29,18,21,22,14,27+d,3,26+wave,1,29+d,8,28+wave,15,31+d,24,26,27,25);
      shape('m',28,20,22,23,14,28+d,5,27+wave,14,30+d,21,26);
      line('c',22,23,15,28+d,9,27+wave);
      line('h',20,24,15,27+d,11,27+wave);
      line('c',13,31+d,6,30+wave,1,32+wave);
      leg(false);
      leg(true);
      sleeve();
      // Split tabard with a long sash at the hip.
      shape('D',27,32,36,33,42,39,39,44,32,41,25,47,16,49+wave,20,43);
      shape('N',28,34,31,39,26,44,19,47+wave,24,42);
      shape('t',27,35,14,39+wave,8,39+wave,4,42+wave,12,41+wave,21,43,29,39);
      shape('m',27,36,21,39,11,39+wave,20,41,25,39);
      line('h',26,36,19,39,12,39+wave);
      line('c',17,40+wave,10,42+wave,8,44+wave);
      shape('B',36,35,40,39,39,43,36,42);
      line('m',37,36,41,39,40,43);
      line('h',38,37,41,40);
      line('t',29,42,24,47,17,50+wave);
      line('c',29,41,25,46,21,48+wave);
      tile(25,18,[
        '......aaDDaat','....KBNttmmhta','...KBNBchhhca','..KNBNtccmcNNB',
        '..aBaatmmNNBBLB','..aNaaatBBNSBBL','..tBaaKBNSBBDDc','..NaNDBNSBBDNmm',
        '..KNNBNLBBctta','..DBNSBBDtmcca','..DNLBNNmcmmB',
        '..NSBBtcctaNN','..BBtccmaBNBc','..ttcmtKNSNBa',
        '..cmmtaNBNDta','..tmtaBNNattm','..bbbgYYbbggYg',
        '..xbgYLYgxxbbg','.tcmxgSgbxabb','.mcttmbacmtDa'
      ].join(' '));
      line('S',26,31,35,22);
      line('L',26,33,34,25);
      line('h',34,28,38,26);
      p('u',35,27);p('u',32,35);
      line('B',32,37,35,40,39,41);
      line('L',33,38,35,40);
      // Dark steel face guard, narrow line of visible skin and glare.
      tile(26,4,[
        '.......c','.....mccmb','....ctBBLtmc','...ctBNNBNttc',
        '..mtKDDDDNNBtL','..cBDNKKNBDNaS','..tBKKKKaBNLSh',
        '.cBKKKttmchhhB','.mBNDKrbbrqreB','.tNBNbqprquhh',
        'atDNDaBrehhttc','NBDtNKtNNtBBmm','KtNDDatNBNmtt',
        '.aNtmtNtmcmt','.tmchcmmmtca','mcchmmmmcch',
        '.tmtacchhta','..ttmctt'
      ].join(' '));
      line('m',30,7,27,10,26,15);
      line('h',38,6,40,8);
      line('c',29,17,25,18);
      line('u',36,13,37,13);
      line('c',38,13,41,12);
      line('h',32,16,35,18,38,17);
      line('L',27,11,29,12);
      line('S',26,10,28,11);
      tile(21,17,[
        '...c','...Bc....m','...LBc..ctmc','....BLBcmmchh',
        '...ctBLSLBBmt','..ctNBBLBNBLBc','..tNNKBtNNBBBc',
        '.cBttKBtcttmm','cmmctttBBmm','..BBNNNmtt',
        '....ttcm'
      ].join(' '));
    }
    function alch() {
      // Curved boilers, luminescent reagents and smoke curls on the pack.
      shape('K',18,18,27,15,32,19,32,38,23,41,15,35);
      tile(12,9,[
        '..Bb.......B','..Bc......Lc','..Bhc.....Bt',
        '..cBm.....mc','..Bmc.....mh','..Bmt.....Bc',
        '.BmccB...mtmm','cchhYYc.mchhtm','ammcbtcbmrmggb'
      ].join(' '));
      tile(11,17,[
        '..cchhhcc...cgYYg','..Lgtgtgt..bgtgaaa','..cBgggmc.bgmcaaNa','..cpBtmcg.mLBBBagb',
        '.cYYhYYgcabBhhNmLB','bmmcctbtmgtthmlggb','tggpmmbtmgttmmLgbg',
        'gtttNNttcgbbmmbLbg','mtjJljjKgchhcccbag',
        'ctjJljjKgbaggabKcg','mtjljjjtchggbtbtag',
        'ctjljjjtgaccmgmtag','mttKNKttNmttgbmtbb',
        'gYhYgtcgcmcchgtbbb','..bBmagbbmmmaabgag','..mcBgggcbgccbKbbb',
        '..ggggmmtabttg'
      ].join(' '));
      line('g',12,27,10,29,11,35,16,37,19,35);
      line('h',12,29,12,33,15,35,17,35);
      line('h',12,24,15,22,19,22);
      line('c',22,16,26,14,28,14,32,17);
      line('g',11,20,13,18);
      line('m',22,27,22,33,27,37);
      line('h',15,16,19,16);
      line('B',14,9,17,7+wave,13,5+wave,15,3+wave);
      line('L',14,9,16,7+wave,12,5+wave);
      line('S',23,8,20,6-wave,21,4-wave);
      leg(false);
      leg(true);
      sleeve();
      // Leather duster pinned open over iron greaves and ammunition belt.
      shape('a',26,30,36,31,40,43,48,52,39,50,33,44,28,47,21,53+wave,14-pull,53+wave,20,45);
      shape('t',27,33,34,34,32,43,25,47,20,50+wave,16-pull,51+wave,23,42);
      shape('m',28,35,30,37,26,45,20,48+wave,23,43);
      line('c',26,39,22,45,17-pull,50+wave);
      line('h',26,40,24,43);
      line('g',31,39,28,45,22,49+wave,18,51+wave);
      shape('t',36,35,38,35,46,50,41,48);
      line('c',37,36,39,42,45,49);
      line('g',36,39,40,47);
      tile(25,17,[
        '....tBaaBBga','..mgtBBaagcmg','..tggtBCBBgbg','..mYYgBbgggBc',
        '.mtttacgbmgBtg','..bbBggcaaBggbc','..tBaabgcmcgggg',
        '..tggaaaBhcgNNc','..mxggaaBchggt','..tmxxgagBgLcg',
        '..mcggaagbmgga','..tbgYYgttLmgg','..tbgabbYgYggg',
        '..bgaNNBaagLt','..aaaBBNgggmg','..mtaLBahgcca',
        '..bgggbbgtgLLg','.bgcYbgghYaggg',
        '.gmctgbgYaxxtb','bgBaaBcbbgmbab','bgjaaagbbgggg',
        '.BJjlja'
      ].join(' '));
      line('g',37,21,36,25,32,29,28,31);
      line('h',37,21,36,24);
      line('g',29,32,31,36,36,39);
      line('h',30,34,31,36);
      tile(23,34,[
        '..Y...g','..g...h','.bgB.bgB','bjJjBgLmc',
        'jJlljgctc','jjljtgamg','.KKg..bg'
      ].join(' '));
      // Cracked stovepipe and the articulated brass beak.
      tile(26,2,[
        '...ghhhcccgg','...ccmmttmmg','...cbBDDbtgc',
        '...mtDDtNmtt','...mtDNtNBtc','...ghhhYYggc',
        '...gmbtbgghcg','..cgccYhghcgYgg',
        '.ccgccgtmmcghhcc','gttaggggaYgggggm',
        '..bggtbbgBBhgc','..gmmmggcjJmYg',
        '..abmgmgbJljcgb','..aggLgBgJjggcm',
        '..tmgggbaaccghYcm','..bmBNgaBtgchhhYmg',
        '..abbgtNgggcmmcYhcBg','...tbggaabggbbbmcYhc',
        '....ggbbaattt....tmgm','...................mt'
      ].join(' '));
      line('c',30,14,30,17,33,19,34,22);
      line('h',31,15,31,17,34,19);
      p('W',37,14);p('l',36,15);p('l',37,15);
      tile(21,18,[
        '.....ctgY','....ctccBg','..ggcgBBBgbg',
        '.ccJgBLNBBmcY','gcmcmBBtNNgch','cgtBbggghgmgc',
        'ggBLgtBBtgggc','..BtgNNgtmmg','..BgYggBhcg',
        '...gttttgb'
      ].join(' '));
    }
    function death() {
      // Torn ribbons and crooked ribs below the cowl.
      shape('a',33,13,35,33,38,49,31,56,29,52,25,58,24,52,17,56,20,50,10,53+wave,16,45,4,46+wave,12,39,18,32,14,34,18,25,23,20);
      shape('t',29,18,24,35,20,43,6,46+wave,16,37,12,38,19,30,18,28,24,21);
      shape('m',25,21,21,33,15,38,18,32,15,34);
      shape('t',25,24,27,42,17,50+wave,14,50+wave,21,42);
      shape('B',27,32,28,45,22,50,25,40);
      line('c',27,19,20,25,17,33,10,37+wave);
      line('m',19,33,10,38+wave,6,36+wave,2,39+wave);
      line('h',18,33,15,35,12,36+wave);
      line('m',24,28,19,39,14,42+wave,9,43+wave);
      line('c',23,26,20,36,17,39);
      line('m',28,26,23,42,17,48+wave);
      line('c',19,38,16,43,13,44+wave);
      line('h',28,15,22,21,15,23+wave,11,22+wave,6,24+wave);
      line('m',27,17,20,23,17,25+wave,12,25+wave);
      line('c',18,41,14,48+wave,6,50+wave,2,55+wave);
      line('m',22,44,20,52+wave,14,54+wave,12,59+wave);
      leg(false);
      leg(true);
      sleeve();
      shape('D',28,34,36,33,44,47,47,54,39,49,40,58,34,51,31,61,30,54,25,58,27,50,20,56,23,49);
      shape('t',27,37,33,38,31,49,26,55,28,46,17-pull,54+wave,22,47);
      shape('m',27,40,24,47,20,51+wave,23,45);
      shape('t',36,39,39,43,42,49,40,47,40,53,36,49);
      shape('B',28,41,31,39,30,44,27,50);
      line('c',30,39,27,48,23,52+wave);
      line('h',27,44,26,46);
      line('m',32,42,32,52,30,55);
      line('c',37,42,40,49,39,54,41,57);
      line('m',38,38,44,47,46,53);
      line('c',20,51,13,55+wave,12,58+wave);
      // Exposed bone over a black void.
      tile(26,18,[
        '....aSaaBSBB','...tBbLLLBLVg','...mBbbbBSBLSt',
        '..mBtNSVVSVgaam','..tBgSSggBgLSc','..CaBSBbxLYYSLc',
        '..taBBSBKgBgSL','..tNVaLKKBSLgj','..tKSBLLgKSLB',
        '..tKLSKKBLgBL','..tKLBLSKBBLL','..NKSSKBLgLS',
        '..tKBLSKSgLLB','..tKKBLggVKgB','..aBKKBNSgKB',
        '..aBKKNKLgKB','..gaKNBBNgKS','..BBagggBBLLg','..LgBBBLBmBgg',
        '.agBtBSBBLBxt','..gKBBNNBBt'
      ].join(' '));
      line('g',25,33,26,37,32,41,37,40);
      line('Y',27,37,29,38);
      line('L',27,35,30,40,36,43);
      p('h',36,39);p('S',32,41);
      // Hollow hood, uneven cheekbones, bright green eye.
      tile(23,2,[
        '..m','...ccm','....tcchcmcc',
        '.....aamchhhmmc','....Kaatmccchhhc',
        '...Kaatmcmtttmchm','..KaatmmttaaBtmmch',
        '.aKtmcmaKaBLLSNmcc','aattcmaaKBLSVShhKh',
        '.tmcmaaKKBLSVShSBB','atchtmaKKLSSBNNBSS',
        'tcmmtaKKKKBLKhuhKS','cmtmaaKNKBVLKccKSS',
        'mttaaKKKKBLSBBVLKaS','tataaKKKKBKLSSBBVL',
        'aattaKKKKKBSBLBLB','tmttKNKBKBBBLSSSB',
        'tctaKNKKNBBLBBLL','tcmaBBLNKNBCmtca',
        'cttmmBBNNmhtccm','aactmmccmhtcm'
      ].join(' '));
      line('h',37,13,44,11);
      p('u',37,13);
      line('c',29,12,26,16,24,21);
      line('h',27,13,26,15);
      tile(18,14,[
        '......S','......LB','......SLB',
        '..L...BLBB...S','..BS...LSBL..LSB','..LSV..BBLBL.BSL',
        '...LBLLggBLBLSBLL','...gBBgLLLBggBNNB','...BYBNNSLBYSLBaa',
        '..BLBKKBBBSBBmmt','..LBKKNBLSBtmcc',
        '.BBNLBBLmmctcc','BLLLSmcchhBB',
        '.acccttBBaa','cmmaKttB'
      ].join(' '));
      line('c',28,18,33,21,37,22);
      p('u',25,15);p('h',21,19);
    }
    ({nun,shade,alch,death})[id]();
    for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
      const i=x+y*64;
      if (pixels[i]) ctx.fillStyle='#'+palette[pixels[i]];
      else if (pixels[i-64]||pixels[i+64]||(x&&pixels[i-1])||(x<63&&pixels[i+1])) ctx.fillStyle='#'+palette.K;
      else continue;
      ctx.fillRect(x,y,1,1);
    }
    return canvas;
  }
  window.veil=(id,frame=0)=>{
    const n=frame>=1 ? ((frame-1)&3)+1 : 0;
    return library[id+n] ||= sprite(id,n);
  };
})();

