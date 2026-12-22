// Hand-pixelled title lettering and small arcade interface sprites.
(() => {
  const bitmap={
    sound:['....O.....','...OO..O..','..OOO...O.','OOOOO.O.O.','OOOOO.O.O.','OOOOO.O.O.','OOOOO.O.O.','..OOO...O.','...OO..O..','....O.....'],
    mute:['....O.....','...OO.....','..OOO.....','OOOOO.O..O','OOOOO..OO.','OOOOO..OO.','OOOOO.O..O','..OOO.....','...OO.....','....O.....'],
    help:['..OOOOOO..','.OO....OO.','.OO....OO.','.......OO.','.....OOO..','....OO....','....OO....','..........','....OO....','....OO....'],
    full:['OOOO..OOOO','O........O','O........O','O........O','..........','..........','O........O','O........O','O........O','OOOO..OOOO'],
    close:['..........','.OO....OO.','.OOO..OOO.','..OOOOOO..','...OOOO...','...OOOO...','..OOOOOO..','.OOO..OOO.','.OO....OO.','..........'],
    pause:['..........','.OOO..OOO.','.OOO..OOO.','.OOO..OOO.','.OOO..OOO.','.OOO..OOO.','.OOO..OOO.','.OOO..OOO.','.OOO..OOO.','..........'],
    go:['.OO.......','.OOOO.....','.OOOOOO...','.OOOOOOOO.','.OOOOOOOOO','.OOOOOOOOO','.OOOOOOOO.','.OOOOOO...','.OOOO.....','.OO.......'],
    coin:['...YYYY...','..YWWWWY..','.YWYYYYYO.','YWWYOYYOYO','YWYYOYYOYO','YFYYOYYOYO','YFYYOYYOYO','.OFYYYYOO.','..OOOOOO..','...RRRR...'],
    skull:['..WWWWWW..','.WWWWWWWL.','WWWWWWWWLL','WWWWWWWWLL','WKKKWWKKKL','WKKKWWKKKL','.LWWKKWWL.','..LLLLLL..','..WLWLWL..','..LLLLLL..'],
    heart:['.RRR..RRR.','RHHHRRHHHR','RWHHHHHHHR','RHHHHHHHHR','RHHHHHHHHR','.RHHHHHHR.','..RHHHHR..','...RHHR...','....RR....','..........'],
    lock:['...WWWW...','..WL..LW..','..WL..LW..','..WL..LW..','.WWWWWWWW.','.LLLKKLLL.','.LLLKKLLL.','.LLLKKLLL.','.LLLLLLLL.','.MMMMMMMM.'],
    trophy:['..YYYYYY..','YYYYYYYYYY','Y.YWWYYY.Y','Y.YYYYYY.Y','.YOYYYYOY.','...OYYO...','....YO....','....YO....','..YYYYYY..','..OOOOOO..'],
    gem:['....W.....','...WBW....','..WBBBW..','.WBBBBBW..','WBBCBBBBCB','CBBBCBBBBC','.CBBBBBBC.','..CBBBBC..','...CBB...','....C.....']
  };
  const palette={W:'#fff6d7',Y:'#ffcf42',O:'#e6802b',R:'#a43635',H:'#ff525c',L:'#a5b0cd',M:'#4d5875',B:'#56e8ff',C:'#1287df',K:'#141229',F:'#ff9724'};
  window.icon=(id,color='#ffdfa3')=>{
    const c=document.createElement('canvas');c.width=c.height=10;
    const ctx=c.getContext('2d');
    bitmap[id].forEach((line,y)=>[...line].forEach((p,x)=>{
      if(p!=='.'){ctx.fillStyle=color && p==='O' && !['trophy','coin'].includes(id)?color:palette[p];ctx.fillRect(x,y,1,1);}
    }));
    c.className='icon';return c;
  };
  const c=document.getElementById('logo').getContext('2d');
  const glyphs=[
    [[2,1,13,2],[0,6,17,2],[7,3,3,4],[6,7,3,3],[5,9,3,3],[4,11,3,2],[3,12,3,2],[1,13,4,2],[0,14,3,2],[9,8,3,7],[10,14,6,2],[14,12,3,3]],
    [[0,0,2,16],[2,0,4,2],[4,1,2,3],[3,4,2,3],[4,6,2,5],[2,10,3,2],[7,0,2,16],[8,0,8,2],[14,2,2,6],[8,4,7,1],[8,7,8,2],[8,13,3,2],[10,9,2,2],[11,10,2,2],[12,12,2,2],[13,13,2,2],[14,14,3,2],[14,10,3,2]],
    [[0,0,3,2],[2,1,2,3],[0,6,4,2],[2,7,2,6],[0,13,3,2],[1,12,3,2],[3,13,3,2],[5,14,12,2],[5,2,12,2],[5,7,12,2],[7,0,2,10],[6,9,2,3],[5,11,2,2],[12,0,2,13]],
    [[4,0,3,3],[3,2,3,3],[2,4,3,3],[1,5,2,3],[0,6,3,3],[3,5,2,11],[8,0,3,15],[14,2,3,3],[12,4,3,3],[10,6,3,2],[6,7,4,2],[6,8,2,2],[9,14,7,2],[14,11,3,4]]
  ];
  const print=(dx,dy,outline,col)=>{
    c.fillStyle=col;
    glyphs.forEach((glyph,i)=>glyph.forEach(([x,y,w,h])=>{
      c.fillRect(1+dx+x+i*20-outline,1+dy+y-outline,w+outline*2,h+outline*2);
    }));
  };
  print(0,2,1,'#100b1d');print(0,1,1,'#100b1d');print(0,0,1,'#100b1d');
  print(0,2,0,'#732435');print(0,1,0,'#bd5026');
  const grad=c.createLinearGradient(0,1,0,17);
  ['#fff7c5','#ffe58a','#ffd25a','#ffad36','#f58029'].forEach((color,i)=>grad.addColorStop(i*.25,color));
  print(0,0,0,grad);
})();
