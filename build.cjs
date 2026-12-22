// Bundle all game resources so the HTML alone runs offline.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname,file),'utf8');
const art = fs.readFileSync(path.join(__dirname,'moon.png')).toString('base64');
const css = read('night.css').replace('url(moon.png)',()=> 'url(data:image/png;base64,'+art+')');
const page = read('index.html')
  .replace('<link rel="stylesheet" href="night.css">',()=>'<style>\n'+css+'\n</style>')
  .replace(/<script src="([\w.-]+\.js)"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>');
const out = path.join(__dirname,'..','无限进化-永夜猎场.html');
fs.writeFileSync(out,page,'utf8');
console.log(out,fs.statSync(out).size+' bytes');
