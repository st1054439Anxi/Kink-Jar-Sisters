// Kink Jar by ANXI · Build the single-file offline edition with Node.js
const fs=require("node:fs");
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,"utf8");
let html=read("index.html").replace('<link rel="stylesheet" href="jar.css">',()=>'<style>'+read('jar.css')+'</style>');
html=html.replace(/<script src="([\w.-]+)"><\/script>/g,(_,file)=>'<script>\n// '+file+'\n'+read(file)+'\n</script>');
html=html.replace(/(src="|url\(")([\w.-]+\.(png|svg))"/g,(_,prefix,file,ext)=>prefix+'data:image/'+(ext==='svg'?'svg+xml':'png')+';base64,'+fs.readFileSync(file).toString('base64')+'"');
fs.writeFileSync('Kink-Jar.html',html);
