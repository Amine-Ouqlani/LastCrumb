// Le message après un ajout : texte entier, et le bouton mène à la liste. FR et EN. LC_PORT=8891 node tests/messages.mjs
// Aussi : aucune clé de texte écrite deux fois (la seconde écrase la première, sans erreur).
import assert from 'assert';import fs from 'fs';import path from 'path';import {browser,page,B,wait,PORT} from './lib.mjs';setTimeout(()=>process.exit(1),55e3);
const R=path.resolve(import.meta.dirname,'..');for(const f of fs.readdirSync(R).filter(f=>f.endsWith('.js')))for(const m of fs.readFileSync(path.join(R,f),'utf8').matchAll(/(?:const|let) [XT] = \{\r?\n([^]*?)\n\};/g)){const k=[...m[1].matchAll(/(?:^|[,{]\s*|\n\s*)(\w+): \[(?=['"`])/g)].map(z=>z[1]);assert.deepEqual(k.filter((z,i)=>k.indexOf(z)!==i),[],f)}
const p=await browser();
for(const lang of ['fr','en'])for(const [h,b] of [['cook/plan','#all'],['cook/prep','#all'],['cook/12','#rs']]){const g=await page(p,{w:320,h:700,seed:{lang},url:B+'#/'+h});await wait(400);await g.js(`document.querySelector('${b}').click()`);await wait(300);
 const t=await g.js(`const e=document.querySelector('.toast');return [e.innerText,document.documentElement.scrollWidth,e.getBoundingClientRect().right]`),n=await g.js(`return JSON.parse(localStorage.getItem('lc.shop')).length`);console.log('   ',lang,h,t[0].replace(/\s+/g,' '));assert(!/undefined|\{|NaN/.test(t[0]));assert(t[0].replace(/\s/g,' ').includes('('+n+')'));assert(t[1]<=320&&t[2]<=320);
 await g.js(`document.querySelector('[data-also]').click()`);await wait(400);assert.equal(await g.js('return location.hash'),'#/cook/list');assert.equal(g.errs().length,0)}
console.log('MESSAGES OK');process.exit(0);
