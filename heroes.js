// Hand-pixelled character layers. The only canvases we allocate are cached frames.
(() => {
  'use strict';
  const cache = new Map();
  const colors = {
    K:'100f23', D:'25213b', B:'424061', C:'6b739c', S:'9fb8d9', L:'d0e9ff', W:'fffefa',
    A:'973e20', G:'df7c26', Y:'ffcb49', H:'fff499',
    r:'6a1738', R:'bb1b43', O:'ff453a', P:'ff9070', F:'ffbd88', E:'ffe2aa',
    e:'154251', g:'137e68', j:'33cc80', h:'b6ff9b',
    n:'132c60', b:'255cb4', u:'3eafff', c:'85ffff',
    a:'412161', p:'733cb1', v:'c171ff', l:'ffbfff',
    x:'542337', t:'89432d', w:'c3713f'
  };
  // Each stamp can have its own one-pixel ink outline, even where layers overlap.
  function pixelSheet(key, size, draw, tint = {}) {
    if (cache.has(key)) return cache.get(key);
    const img = document.createElement('canvas');
    img.width = img.height = size;
    const ctx = img.getContext('2d');
    const palette = {...colors, ...tint};
    const grid = Array(size * size);
    const put = (x,y,c) => {
      if (x>=0 && y>=0 && x<size && y<size) grid[y*size+x]=c;
    };
    function stamp(x,y,art,edge=true) {
      const rows = art.trim().split(/\s+/);
      function each(fn) {
        rows.forEach((row,j) => {
          for (let i=0;i<row.length;i++) if (row[i]!=='.') fn(x+i,y+j,row[i]);
        });
      }
      if (edge) each((i,j) => {
        put(i-1,j,'K');put(i+1,j,'K');put(i,j-1,'K');put(i,j+1,'K');
      });
      each(put);
    }
    draw(stamp);
    grid.forEach((k,i) => {
      ctx.fillStyle='#'+palette[k];
      ctx.fillRect(i%size,Math.floor(i/size),1,1);
    });
    cache.set(key,img);
    return img;
  }

  // Body and cloak swatches are independent of the faces and weapons.
  const suit = {
    rune:  {q:'7c1834', d:'c6203a', m:'fe4732', f:'ff9562'},
    ivy:   {q:'13453e', d:'118453', m:'46cf6f', f:'c2ff7f'},
    ember: {q:'611637', d:'a9203a', m:'f14329', f:'ffa13b'},
    coil:  {q:'361e5a', d:'6637a5', m:'a056f7', f:'f0aeff'},
    nun:   {q:'4b4878', d:'7f9fce', m:'c9ebff', f:'fffdf2'},
    shade: {q:'152c60', d:'2459ba', m:'4099fd', f:'89fdff'},
    alch:  {q:'612438', d:'af442b', m:'f28b29', f:'ffe78a'},
    death: {q:'15172e', d:'38325c', m:'66518e', f:'a489d2'}
  };
  const cloak = `
    ........ddqq
    .....dmmdqqq
    ....dmddqdqq
    ...dmddqqdqq
    .ddmdqdqddqq
    .dmdqqddqdqq
    dmddqddqqdqd
    .qqqddqqdqq
    ..ddqqddqq
    .dq..qq`;
  const plate = `
    ...CBBKLLLSSCB
    .CSLLCKWLLSSCB
    .SWLSCKSLSSCBK
    SLCSSBKBCCBBKS
    .CBBDKGKYGGKBB
    .DD.KtKHHHYKDC
    CDSKBSKKYGKCS
    SLLKCSSLKCSLC
    CSCBBCCBKBCB
    .DB.KDDK.KDD`;
  const coat = `
    ...qmdKmmmdd
    .mmdmdKYYmmdd
    dmfdmdKmHYddK
    dmdqddKddYqKKC
    .qDBKKKKKKKCCB
    .DKKttKYGKtKDB
    .BqdddKYYKddd
    .BddmdKKKdmmdd
    .qdmmdKDKdmmdq
    qddqqK...Kqqdq`;
  const robe = `
    ..qdmddYHdmd
    .dmffmKGYdmmd
    dmmfmdKHHKdfmd
    dmmddqdYYddmmd
    .dqqqKYGGYqqqd
    .qddmYGYHYdqq
    .ddmmYdGYGmdd
    .dmmYGddYGmfd
    dmmfYddmYYdfmd
    qGYdddmmmYGmddq`;
  const scarf = `
    ..mmffffmmd
    .dmmdmmfmmdqq
    dddqqddmdqdmd
    qq.....dqdqq
    ........qq`;
  const collar = `
    fmmdddmfmmd
    .dmfffmmdd
    ..dddmdqq`;
  const glove = `
    .LLC
    CWSB
    .CBD`;
  const leather = `
    .twG
    twwt
    .xtx`;
  function legs(s, frame, armored) {
    const boot = armored ? `.LCB SSSD.B CCBBCC DBBBBD` : `.wtD tttD.tt tDxttw xxxxDD`;
    if(frame===1) {
      s(5,24,armored ? `LCB..DBD SCCCBBBC SCCBBBBB .DBBD` : `wtD..BBB ttwttttD ttxxxxtD .xxD`);
      s(19,25,boot);
    } else if(frame===2) {
      s(8,26,boot);
      s(15,26,armored?`SBB CSC .BB .DD`:`Dtt GDtt .wtt .xxx`);
    } else {
      s(10,26,boot);
      s(17,26,boot);
    }
  }
  function hero(id, frame=0) {
    if(!Object.hasOwn(suit,id)) id='rune';
    frame=frame===1||frame===2 ? frame : 0;
    return pixelSheet(id+frame,32,stamp=>{
      const lift=frame===1?-1:0;
      const s=(x,y,art,edge)=>stamp(x,y+lift,art,edge);
      if(id!=='shade') s(frame===1?3:4,frame===2?19:18,cloak);
      legs(stamp,frame,id==='rune'||id==='shade'||id==='death');
      const trailing=frame===0?0:frame===1?1:-1;
      const hand=frame===2?1:0;
      if(id==='rune') {
        s(2,15+trailing,scarf);
        s(9,18,plate);
        s(8+hand,23,glove);
        s(8,6,`
          ......CSSSSS
          ....CSLLLLLLSC
          ...CSLWWWWWWLSC
          ..CSLWWWLLYCLLSC
          .CSLWWLLSYHYCSLS
          .CSLLLSSCYOYCSSSC
          BCSLLCSCCYGYCBBB
          BCSCSCBKKYGKKKKK
          .BCSCBKWYYKKKYYK
          .BBCCBKGGHKKKHGK
          ..BCCBBDKKKKKKKB
          ...BBCBSLSLCSCSB
          .....BBSCCSBCB
          .......BBBBDD`);
        s(2,2,`
          .....ROOPPPOR
          ...ROOOPPOOOOR
          ..ROORRRROPOOR
          .RORr...rROOOO
          .Rr....rrROOYGY
          rr.......rRGYYG`);
        s(8,18,collar);
        // A moon-silver blade and a ruby crossguard.
        s(18,12+hand,`
          ...........WW
          ..........WLL
          .........WLLS
          ........WLLSC
          .......WLLSSC
          ......WWLSCC
          .....WWLSCC
          .Y..WWLSCC
          .HYWWLSCC
          .GYHLSCC
          ..GYHCC
          ...GORHY
          ..GYGGYHY
          .YC..GYYG
          YS.....G
          G`);
        s(18,23+hand,glove);
      }
      if(id==='ivy') {
        s(3,8,`
          ....Y
          ..h.GY
          ..jhGg
          .hggt
          .jgtt
          ..tt
          h.gtg
          jLggg
          .jbtt
          .ttGx
          ..AGt
          ..ttt`);
        s(9,18,coat);
        s(9+hand,23,leather);
        s(6,3,`
          ......h
          ....hjjg...j
          ....gjjggjjg
          ....ghhhjjjjgg
          ...ghhhjjjjjjjg
          ..ghhjjjjjjhhhjg
          .ghhjjjjjhYHYhhjg
          gjhjjggjhYGGGhhjg
          gjjjggjhwYGFEGGhjg
          ggghgjhYwGFEEEFEg
          .gggjhYwYKKEEEKKE
          .ggjhhYYYcuEEEcuF
          ..gghGYGHnKEEEnKF
          ..ggjGYwGFEFFFEF
          .egggGYGwwFEEFP
          .eggqqGwwGGFGG
          ...egq.G`);
        s(5,11,`E FFH PEEFG .PFEEWG ...PFF`);
        s(9,18,collar);
        s(23,10,`
          ...Y
          ..jG
          .jHY
          .GttY
          .SGwjg
          .S.tghj
          .S.Gwgh
          .S.tgjg
          .S..YG
          .S..tt
          .S..YG
          .S..tt
          .S.tgg
          .S.Yjg
          .Stjj
          .GtG
          .jY
          .G`);
        s(18,20,`..h.....h ...j...hY twwtGGGGYYHH .xx....jY ........g`);
      }
      if(id==='ember') {
        s(2,6+trailing,`
          ......ORR
          .O....ROPORR
          .RO...ROPORR
          ..RR.RORPORR
          ..RORRROORR
          ..rRRRROOR
          ...rRROOOR
          ...rROOrRr
          .O.rrRORr
          .ORRROORR
          ..OOPORORR
          .RrRRROORR
          ..RrrROOR
          .RR..Rrr
          .r....r`);
        s(8,18,robe);
        s(6,3,`
          ........O
          .......OPO
          .....ROOPPO.R
          ...ROOOPOOOROOR
          ..ROPPPOPOOOPOR
          .RPOOPOOOPPPOOOR
          .OOROROOOOPOORRO
          .ROPORROROORORRO
          .OOROORFRRROFROO
          .ROGROFEEEFFEFRO
          ..RYROFEKKEEEKKE
          ..RGROFEYOEEEYOF
          .RrRROFEKrEEEKrF
          .rRROOPFFPEEEEP
          .r.ROOPPFFEEEFP
          ...RROP.GFFFF
          ...r.RO.`);
        s(6,9,`.Y ..HY ...YG..Y ...GYGYH ....OYG .....Y`);
        s(5+hand,22,leather);
        s(24,11,`
          ..Gt..G
          ..wG.GG
          ..GYYGt
          ...GYA
          ....G
          ...YG
          ...wt
          ...wt
          ...wt
          ..tg
          ..wt
          ..wt
          ..wt
          .tt
          .wt
          .wt
          ww
          wt
          G`);
        s(23,5,`
          ....O
          ...OR
          ...OPO
          ..OYOOR
          .OOYYO.R
          .OYHYYOO
          .YHWHYOO
          .OYHHYO
          ..ROOR`);
        s(22,20,leather);
      }
      if(id==='coil') {
        s(8,18,robe);
        s(6,9,`
          ....vllvva
          ..pvlllvvppa
          .ppvvvpavvvpp
          .pvvpaaappavvp
          ppvpaaKKKKKKKK
          pvpaaKKKKKKKKKK
          ppvaKKKKKKKKKKK
          .ppaDKKlcKKKKlc
          .ppaBKKvvKKKKvv
          .apppBDKKKKKKKD
          ..apppavpvvvp
          ...apavaaapav`);
        s(3,2,`
          ......apvvllvvpa
          .....apvvlvvvpppa
          .....pvvvpppvppvpa
          ....avvvpppapvpppa
          ...apvvpaaappvppvpa
          ...pvvpaappYllvpap
          ..apvvpappYGlllvpp
          ..pYYGGYYYGWvpYYYG
          .aYYYHHYYYYGYHYGYGpa
          pvllvvvvvvpppvpvvvlvp
          apvppppaaaaaapppvvllvp
          ..aapaaKKKKKKKKKaappp
          .....aa`);
        s(4,4+trailing,`..Y .GY HY .G`);
        s(8+hand,23,glove);
        s(19,20,`.qmm..l .dmfpLLL qmmLWWL .qmmG`);
        s(24,10+trailing,`
          ...v
          ..lv
          .lWp
          lWWppv
          vllccl
          .pvcl
          ..uc
          .lc
          .u`);
        s(9,19,`GGppffmmGG ..YYHYG ....Y`);
      }
      if(id==='nun') {
        s(1,11+trailing,`
          W
          WLL
          LWLL
          .LWWLL
          .LLWWLLS
          WSLWWWWLL
          .WSLWWWWL
          .WLLSLWWWLS
          ..SLLSLWLLS
          .WLLLSLLWL
          ..SSLLSLLL
          ....LSSSS
          .....SS`);
        s(8,18,robe);
        s(8,24,glove);
        s(6,6,`
          .....SLWWWWWLL
          ...SLLWWWWLLWLL
          ..SLLWWWWLLWLLLS
          .SLWWWWLYHHYYLSS
          SLWWWLYHHYYGGYYSC
          SLWWLYYGYYYYHHYYG
          SWWLYHYYYHYYGYYYG
          SLWGGYYYGYGGFEYGY
          SLWYGYYYFEEEEEFFE
          SLLGYYFFKKEEEEKKE
          SLLGYYFEcuEEEEcuF
          .LSGYYFFnKEEEEnK
          .SCtGYGPPEFEEFP
          ..CGtYYGPFEEEF
          ..SGYGG..EFFE
          .SCGYYG..GYG
          .SSGGGG`);
        s(10,2,`..YHHWWWHHYY .YW........HY GYYHHHHHHHHYG ...GGGGGGGG`);
        s(13,21,`.Y..YG..Y .GYGHGYG ..GHcHG ....Y`);
        s(24,11,`
          ..HH
          ..HY
          .GYHG
          HHYYHHY
          GHcWcYG
          .GLcLG
          ..YYG
          ..YG
          ..GY
          ..YG
          ..SY
          ..LY
          ..LY
          ..SY
          ..GY
          ..YG
          ..SY
          ..GY
          ..Y`);
        s(22,21,glove);
      }
      if(id==='shade') {
        s(2,14+trailing,`
          mm......m
          .ffmm..mfm
          .dfffmmfffmdd
          ..ddmfffmmmmmd
          .....ddmmdmmdd
          ..mfffddqqq
          .mm..qqd
          .d..q`);
        s(9,18,coat);
        s(8+hand,23,glove);
        s(5,2,`
          ...........B
          ......B...CB
          ......CB.CBBB...B
          ....B.BBCSBDDDCBB
          .CB.BBCCSCCBDDCBD
          .CBBDCCCSBBDDDBDB
          ..BCCBBCCBBBBBBBD
          .BBCCCCBBCCBBBDDBB
          BCBDDDDDDDDBBBDDBDC
          .BDDBBDDBBBBBBCBBBB
          ...nbbbububuuuccuub
          ..nubbuubbubccucbubn
          .nbbbbbbnnBBSSSBBnn
          .nnbnbnnFEEKKEEEKK
          ..nnbnnnFEccFEFEcu
          ...nbnnbbuunnnbbbn
          ....nnnnbbbbuubbbn
          .....nnnnbbbbbbbb
          ......nnnnnnbbnn`);
        s(10,19,collar);
        s(19,21,glove);
        s(22,15+hand,`
          ....LcW
          ....uL
          ...uLc
          L..cLc
          WLSSbcLLW
          .uScYLcc
          ...cb...b
          ...uL
          ..LcL
          .Sc`);
      }
      if(id==='alch') {
        s(3,11,`
          ..SY
          .SLWY
          .CLCC
          .BSLB
          .BLCL
          SLWLLC
          SWjjhh
          LWhjjg
          SLhjgj
          CSjjgc
          tttttt
          WChjgg
          Sjjjgg
          .CCSC`);
        s(9,18,coat);
        s(8+hand,23,leather);
        s(5,2,`
          ......w
          ......Gwt....t
          ...w..GOGwt.tw
          ...GwtwGYOGwGt
          ....wGGYYGtGGt.G
          ..ttGGGYGGwOGGww
          .wtGGGwwGtGwwtwtt
          .ttwGwttwtwtwtttw
          .twwwtttttwtwtttw
          xxtGGGGGWGGGGGGGG
          xttGcuWcGGGCuWccG
          xttGubucYGGuubbuuG
          .tGGuubbYGGububucG
          .twGbbbbGtYGbbbbYG
          .tttGGGGtFGYGGGGG
          ..tttGGFFEFEFFF
          ...xttGEFKKKKE
          ....txFFPPPPF`);
        s(10,18,`..mfmffmfdmd .dddmmmddd ...qdqdq`);
        s(22,15+hand,`
          .....Y.
          ....YHY
          ...G.O
          ...tt
          ..AGGG
          .BCSSC
          BBLSSCB
          DBSCBBBD
          DBBYGDBD
          .DBAGDD
          ..DDD`);
        s(20,22,leather);
      }
      if(id==='death') {
        s(3,18+trailing,`
          ...pv..p
          p..pv..vp
          vp.vp.pvpp
          .pvvppvpppp
          .apvvapppppa
          ..pappppaa
          ..paappaa
          .vp.apaaa
          .p..paap
          v..ap.p
          ...p`);
        s(8,18,robe);
        s(5,3,`
          ..C.......C
          .CB..BCCCC
          .CB.CSBBBBBB
          .SBCBCCDDDCCBB
          ..CCBDDDDDDCCBB
          ..BBDDBCCCBBCCBB
          .BDDBBBDDDDBBBBBB
          .DDBBDDKKKKDDDBCB
          .DBBKKKLLWLLLKKDCB
          DDBKKSLWWWWWWLSKDB
          DDBKBSLWWWWWWLLSKDB
          DBBKCSKKKLLLKKKSBBD
          .DBDKBRORKKKRORCBBD
          .DDBKSROOLCBOORSBDD
          ..DBKCSLLBKBBLSBB
          ..DDDKCLLLSLSLCBD
          ...BBDKCLBLBLBCD
          ....DBDKSBSBSBDD`);
        s(9,18,`pavpaaaavvp .ppvvvpvv ..YGvYG ....G`);
        s(6,2,`L..........W. CS........SS ..SC....CS .BCS....CSB ...CC..CC`);
        s(17,2,`
          ......ccLLL..
          ....cLWccucb
          ...cLLcuubbvY
          ..cLcubb.plYG
          .cLcub....aGp
          .cLcu.....pt
          cLcu......tt
          ccu.......pt
          cu........tt
          u.........pt
          u........tp
          .........tp
          .........tt
          .........tp
          .........tt
          ........pt
          ........tt
          ........pt
          ........tt
          ........tp
          .......pt
          .......tt
          .......tp
          .......tt
          .......pt
          ......tt
          ......pt
          ......pp`);
        s(22,21,`LCLS SCBC SSSB`);
        s(8+hand,23,`..CL .LSC .SSC`);
      }
    },suit[id]);
  }

  // Transparent 16×16 pickups with a dark outline for visibility over floor tiles.
  const icons = {
    blade:`
      ...........LWW
      ..........LWLL
      .........LWLcS
      ........LWLcSS
      .......LWLcSS
      ..Y...LWLcSS
      ..GY.LWLcSS
      ..GHYWLcSS
      ...GHYcSS
      ....GORHYGG
      ...GYRGYYHH
      ..twAG...GG
      .Ytt
      YHG
      .G`,
    bow:`
      ..hj
      ..Ygj
      ...SYjjg
      ...S.GYjg
      ...S..Ghjg
      ...S...Ggj..H
      jh.S...tGY..HY
      .jYYYYYGYYYHHHY
      jh.S...tGY..HY
      ...S...Ggj..H
      ...S..Ghjg
      ...S.GYjg
      ...SYjjg
      ..Ygj
      ..hj`,
    fire:`
      ...........R
      .........R.OR
      ........ROOPY
      .......ROOYYYR
      .......OYYHWYO
      ......Y.OYHHYO
      ......GYROYOOR
      .....GHYGORRG
      .....GYGYYYY
      ....GtG..GG
      ...YtG
      ..YtG
      .GtG
      YtG
      .G`,
    bolt:`
      ........vlll
      .......vllW
      ......vllW
      .....vlWW
      ....vlWW
      ...vllWlllvvv
      ..vllWWWHWlv
      .vllvvlHWlv
      .ppppvWWlv
      .....lWlv
      ....lWlv
      ...vllv
      ...vlv
      ..vlv
      ..v`,
    halo:`
      .......H
      ..L..YHHHY..L
      .LW.YYYYYYY.WL
      WLLSGG...GGWLLW
      WWSY..HH...YSWW
      .WSY.YWWY..YSW
      .LLG.HWWH..GLL
      ..WGY.YH..YGW
      ..LSGH...HGSLL
      ...WGYHHHYGW
      ...LSGYYYGSL
      ....SLGYGLS
      .....SYHYS
      .......Y`,
    star:`
      ......uLLW
      .....uLLC
      .....uLC
      .....uLC
      W....uLC
      LW..ubLLu
      LLWucLGYbnnnbb
      ccccCGHYGSLWWW
      ubbbbbGYWcccb
      .....ucLC
      ......uLC
      .....uLC
      ....uLLC
      ...WLLC`,
    bomb:`
      ............Y
      .........R.OHO
      .........tw.Y
      ........t..R
      ......GGGY
      .....YHHYG
      ...BSLLLSCB
      ..CSLWLSCCBB
      .BSLCCSCBBBDD
      .BCSCCBBGYBDD
      .BCBBBGYHHGDD
      .DBBBDDGYYGDD
      ..DBDDDDGGDD
      ...DDDBBBDD
      .....DBDD`,
    scythe:`
      .....SLWLL
      ...SLccLWWLc
      ..Scuuuuccccc
      .Suubbb..pvluc
      .ub.....pvlG.c
      ub......YGtG.
      u......YGtG
      b.....YGtG
      .....YGtG
      ....YttG
      ...YttG
      ..YttG
      .YttG
      GttG
      .vG`,
    ice:`
      .......W
      ......WLc
      .....WLcuc
      ....WLccuuc
      ...WLccuubbu
      ..WLccuuuubbu
      .WLLLLcccubbbu
      .Sccuubbbbbnbu
      ..Wcuubbbbubu
      ...Wccubbuub
      ....Wcbbuub
      .....Wcbub
      ......Wub
      .......u`,
    book:`
      ........HYGG.
      ......HGGvvGG
      ....HGGpvppGG
      ..HGGpvllpvYG
      GGGpvvllvvppG
      YYvpvlYHlvppG
      GpvvvYHHYpppG
      GpvvvlYYlpapG
      YGpppvvvpppaY
      GGvpppapppGYL
      GAavpppGYLS.C
      GtAAaGYLSSCGG
      GAAALSSCOGY
      .GGGCCGO
      ...GGG`,
    sun:`
      .......Y
      .Y....YHY....Y
      .HY..OGGGO..HY
      ..YGOYYYYYOGY
      ...OYHHHHHYO
      ..OGYHWWWHYGO
      .YGYYWWWWWYYGY
      YHHYYWWWWWYYHHY
      .YGYYHWWWHYGGY
      ..OGYHHHHHYGO
      ...OYHYYYHYO
      ..YGOYYYYYOGY
      .HY..OGGGO..HY
      .Y....YHY....Y
      .......Y`,
    void:`
      ......apvvvp
      ....pvlllvp
      ...pllccllv
      ..pllcupaalv
      .plcuvDKK.apv
      .vluvDKKKKpvv
      pvaapKKKKKpvlc
      ap..aKKKKKpvlu
      .avvpKKKKaplu
      ..vllpaapvllu
      ...vlllclluv
      ....pvvllvp
      ...avvvvv
      ...pa`
  };
  function weapon(id) {
    if(!Object.hasOwn(icons,id)) id='blade';
    return pixelSheet(id,16,s=>s(1,1,icons[id]));
  }
  window.HeroArt={hero,weapon};
})();
