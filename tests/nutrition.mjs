import assert from 'node:assert'; import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs'; import {pathToFileURL} from 'node:url';
// Lancer : node tests/nutrition.mjs
const src=new URL('../',import.meta.url),dir=fs.mkdtempSync(path.join(os.tmpdir(),'lc-'))+path.sep;
fs.writeFileSync(dir+'package.json','{"type":"module"}');
for(const f of ['food.js','nutri.js','data.js','recipes.js']) fs.copyFileSync(new URL(f,src),dir+f);
const {F,D,UP,DC,DAIRY}=await import(pathToFileURL(dir+'food.js')); const N=await import(pathToFileURL(dir+'nutri.js')); const {ING,REC,S:SRC}=await import(pathToFileURL(dir+'data.js'));
for(const [k,x] of Object.entries(D)){assert(DC[x.c],k);assert(x.w[0]&&x.w[1],k);x.p.forEach(([f,g])=>assert(F[f]&&g>0,k+f));const r=N.count(x.p,x.g);assert(Number.isFinite(r.kcal)&&Object.values(r).every(Number.isFinite),k)}
for(const g in UP)UP[g].forEach(u=>{u.h.forEach(h=>assert(F[h]||D[h],g+' '+h));u.add.forEach(([f])=>assert(F[f],f))});
for(const k in F)if(F[k][3]==='d')assert(DAIRY[k],k);
console.log(Object.keys(D).length,'dishes'); if(process.argv[2])for(const k in D){const r=N.count(D[k].p,D[k].g);console.log(k.padEnd(12),Math.round(r.kcal),Math.round(r.prot))}
const days=N.weekOf('2026-12-26');assert.equal(days[0],'2026-12-21');assert.equal(days[6],'2026-12-27');
assert.equal(N.weekOf('2026-10-25')[6],'2026-10-25');assert.equal(N.addDays('2026-10-24',2),'2026-10-26');assert.equal(N.addDays('2026-03-28',2),'2026-03-30');
const me={age:20,cm:178,kg:70,sex:'m',act:'l'};const W=(l,m=me,t='2026-12-26')=>N.week(l,D,m,days,t);
let w=W({});assert(w.marks.every(m=>m.st==='wait'));assert.equal(w.energy.st,'wait');assert.equal(N.ideas({},D,me,days,w).list.length,0);
const e=w.energy;console.log('need',e.lo,e.hi,'prot',e.prot,w.prot.target);assert.equal(e.lo,2400);
const M=(...a)=>a.map(d=>({d,q:'n'}));
let part={'2026-12-22':{l:M('bolo')}};w=W(part);assert.equal(w.energy.st,'wait');assert(w.marks.filter(m=>m.per==='day').every(m=>m.st==='wait'));let I=N.ideas(part,D,me,days,w);assert(I.list.length>0);console.log('partial',I.list.map(x=>x.gap+':'+x.id));
const day={b:M('toast','coffee'),l:M('hamsand','cola'),d:M('pastaplain'),s:M('cookie'),ok:1};const full=Object.fromEntries(days.map(d=>[d,day]));
w=W(full);console.log('full',w.marks.map(m=>m.id+' '+m.v.toFixed(1)+' '+m.st).join(' | '),Math.round(w.energy.v),w.energy.st,Math.round(w.prot.v),w.prot.st);
assert.equal(w.marks.find(m=>m.id==='charc').st,'over');I=N.ideas(full,D,me,days,w);console.log(I.list.map(x=>x.gap+':'+x.id+' '+x.up.t[1]),I.repeat);assert(I.list.length===3);
const v={...me,veg:1};w=W(full,v);assert(!w.marks.some(m=>/fish|meat|charc/.test(m.id)));assert(N.ideas(full,D,v,days,w).list.every(x=>!x.up.meat));
w=W(full,{...me,age:17});assert.equal(w.marks.length,0);assert.equal(w.energy,null);assert(N.ideas(full,D,{...me,age:17},days,w).list.length>0);
w=W(full,null);assert(w.marks.length&&!w.energy);assert.equal(W(full,{...me,age:62}).why,'senior');
const un=N.needs({...me,sex:'x'}),fe=N.needs({...me,sex:'f'});assert(un.lo===fe.lo&&un.hi===e.hi);
assert.equal(W(Object.fromEntries(days.map(d=>[d,{...day,l:[{d:'burgerf',q:'l'}],d:[{d:'carbo',q:'l'}]}])),{...me,kg:50}).energy.low,true);
assert(!N.isVeg(D.bolo)&&N.isVeg(D.dahl)&&!N.isVeg(D.pizza)&&!N.isVeg(D.carbo));
assert.equal(N.week({'2026-12-20':day},D,me,N.weekOf('2026-12-20'),'2026-12-26').marks.find(m=>m.id==='leg').st,'wait');
console.log('OK');
// poids bas : jamais « atteint », même quand les apports sont dans la fourchette
{const thin={...me,kg:50};let seen=false;for(const extra of [[],['fruit'],['yogurt','fruit'],['fruit','fruit','fruit'],['fruit','fruit','fruit','yogurt'],['bolo']]){const dd={...day,s:M('cookie',...extra)};const r=N.week(Object.fromEntries(days.map(d=>[d,dd])),D,thin,days,'2026-12-28');assert.notEqual(r.energy.st,'ok');assert.notEqual(r.prot.st,'ok');if(r.energy.st==='care')seen=true}assert(seen,'aucun cas dans la fourchette');console.log('poids bas OK')}
