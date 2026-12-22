// base64 copies of every binary asset so the game also runs straight from disk (file://), where fetch is blocked. node tools/pack.mjs
import fs from 'fs';import path from 'path';
const out='assets/pack';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});let n=0,sz=0;
for(const d of['models','tex','audio'])for(const f of fs.readdirSync('assets/'+d)){const k=(d+'/'+f).replace(/[^\w]/g,'_');const s=`(window.__PACK=window.__PACK||{}).${k}="${fs.readFileSync(path.join('assets',d,f)).toString('base64')}"`;fs.writeFileSync(path.join(out,k+'.js'),s);n++;sz+=s.length}
console.log('packed',n,'files',(sz/1e6).toFixed(1)+' MB');
