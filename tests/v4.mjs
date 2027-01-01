// Test de la v4. Lancer : node tests/v4.mjs (calculs seulement, sans navigateur)
import assert from 'node:assert'; import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs'; import {pathToFileURL} from 'node:url';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}}; Object.defineProperty(globalThis,'navigator',{value:{language:'fr'},configurable:true}); globalThis.document={querySelector:()=>null};
const src=new URL('../',import.meta.url),dir=fs.mkdtempSync(path.join(os.tmpdir(),'lc4-'))+path.sep; fs.writeFileSync(dir+'package.json','{"type":"module"}');
for(const f of fs.readdirSync(src).filter(f=>f.endsWith('.js')&&f!=='app.js'&&f!=='sw.js')) fs.copyFileSync(new URL(f,src),dir+f);
const im=f=>import(pathToFileURL(dir+f)); const C=await im('cook.js'),D=await im('deals.js'),U=await im('ui.js'),{REC,ING}=await im('data.js');
const show=process.argv[2];
for(const lang of ['fr','en']){U.setLang(lang);REC.forEach((r,i)=>r.s.forEach(s=>{const a=U.L(s);assert.equal(C.scale(a,1),a);const b=C.scale(a,2),mins=z=>(z.match(/[\d–]+ (min|h)\b/g)||[]).join();assert.equal(mins(a),mins(b),i+a);if(show&&a!==b)console.log(i,'|',a,'\n   ×2',b,'\n   ×4',C.scale(a,4))}))}
U.setLang('fr');assert.equal(C.amount([.5,'can'],1),'½\u00a0boîte');assert.equal(C.amount([.5,'can'],4),'2 boîtes');assert.equal(C.amount([1.5,'']),'1½');assert.equal(C.amount([400,'g'],4),'1,6\u00a0kg');assert.equal(C.amount([1,'can'],1),'1 boîte');
U.setLang('en');assert.equal(C.amount([1,'can'],1),'1 can');assert.equal(C.amount([.5,'can'],4),'2 cans');
let half=0,n=0;for(let i=0;i<300;i++)for(const f of [{k:2},{k:2,veg:true},{k:1}]){const l=C.build(5,f);n++;assert.equal(new Set(l).size,l.length);assert(l.length===Math.min(5,C.pool(f).length));l.forEach(j=>assert(REC[j].k<=f.k&&(!f.veg||REC[j].veg)));const m={};l.forEach(j=>Object.entries(REC[j].q).forEach(([k,[a,u]])=>{if(u==='can')m[k]=(m[k]||0)+a}));half+=Object.values(m).filter(v=>v%1).length}
const G=[];for(const N of [3,5,7])for(let i=0;i<60;i++)G.push(...C.gaps(C.build(N,{k:2})));console.log('jours entre deux usages d’une même boîte : max',Math.max(...G),'| > 1 jour :',G.filter(g=>g>1).length+'/'+G.length);assert(Math.max(...G)<=3);
console.log('boîtes entamées en moyenne par semaine',(half/n).toFixed(2),'| recettes sans rien / micro-ondes / plaque',C.pool({k:0}).length,C.pool({k:1}).length,C.pool({k:2}).length);
assert.equal(D.live([{end:'2026-12-25'},{end:'2026-12-26'},{}],'2026-12-26').length,2);D.OFFERS.forEach(o=>assert(o.u.startsWith('https://')&&o.s[1].startsWith('https://')&&o.o[0]&&o.o[1],o.n));
const ru=JSON.parse(fs.readFileSync(new URL('ru.json',src))).r;assert(ru.length>900&&ru.every(r=>r.length===7&&r[0]&&Math.abs(r[5])<=90));assert(!/[\w.-]+@[\w-]+\.[a-z]{2,}/i.test(JSON.stringify(ru)));
const near=D.findRu(ru,'',[43.6022,1.4545],'r');console.log(near.map(x=>x.r[0]+' '+x.d.toFixed(1)+' km').join(', '));assert(near.every(x=>x.r[2].includes('Toulouse')));assert(D.findRu(ru,'toulouse medecine',null,'a').length>0);assert.equal(D.findRu(ru,'zzzz',null,'a').length,0);
console.log('V4 OK');
