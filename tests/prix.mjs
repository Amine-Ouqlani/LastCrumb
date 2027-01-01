// Calculs du comparateur sur des données fixes, puis contrôle des vrais fichiers : node tests/prix.mjs
import assert from 'assert';import fs from 'fs';import path from 'path';import {need,needs,offer,level,basket,oldest,CHAIN} from '../prices.js';import {REC,ING} from '../data.js';
const T='2026-12-28',r=(n,s,p,c,d,i,h={})=>[n,s,p,c,d,i,h];
const P={date:'2026-12-27',since:'2026-06-28',chains:{a:[5,900],b:[20,300],c:[0,0]},foods:{
 rice:['g',{a:[r('Riz 1 kg',1000,2,'Lyon','2026-11-01',1),r('Riz 500',500,1.2,'Lyon','2026-11-01',2)],b:[r('Riz b',500,1,'Lyon','2026-06-01',3)]}],
 egg:['pc',{a:[r('6 œufs',6,1.8,'Lyon','2026-11-01',4),r('10 œufs',10,2.5,'Lyon','2026-11-01',5)]}],
 tomato:['g',{a:[r('Tomates',400,.9,'Lyon','2026-11-01',6,{'31555':[1.1,'2026-12-01',60]})],b:[r('Tomates b',400,.7,'Lyon','2026-11-01',7)]}],
 pasta:['g',{b:[r('Pâtes futur',500,1,'Lyon','2027-02-01',8)]}]},veg:{onion:['kg',2,3,9,'2026-12-01']}};
assert.equal(oldest(T),'2026-06-28');
// unités de la liste
assert.deepEqual(need({k:'bread',q:[4,'slice']}),{k:'bread',n:140,by:'g'});assert.deepEqual(need({k:'lentils',q:[1,'can']}),{k:'clentils',n:1,by:'can'});assert.deepEqual(need({k:'lentils',q:[100,'g']}),{k:'redlentils',n:100,by:'g'});assert.deepEqual(need({k:'tomato',q:[.5,'can']}),{k:'tomato',n:1,by:'can'});assert.deepEqual(need({k:'egg',q:[2.5,'']}),{k:'egg',n:3,by:'pc'});
assert.equal(needs([{k:'rice',q:[60,'g']},{k:'rice',q:[50,'g']}])[0].n,110);
// paquets entiers, au plus petit coût ; une boîte est une boîte
let o=offer(P,{k:'rice',n:160,by:'g'},'a','',T);assert.equal(o.id,2);assert.equal(o.cost,1.2);o=offer(P,{k:'rice',n:640,by:'g'},'a','',T);assert.equal(o.id,1);assert.equal(o.n,1);
o=offer(P,{k:'rice',n:1001,by:'g'},'a','',T);assert.equal(o.n,1);o=offer(P,{k:'rice',n:1500,by:'g'},'a','',T);assert.equal(o.cost,3.6);
o=offer(P,{k:'egg',n:7,by:'pc'},'a','',T);assert.equal(o.id,5);assert.equal(o.cost,2.5);o=offer(P,{k:'tomato',n:3,by:'can'},'a','',T);assert.equal(o.cost,2.7);
// un relevé de la ville passe avant ; périmé ou daté du futur : jamais montré
o=offer(P,{k:'tomato',n:1,by:'can'},'a','31555',T);assert.equal(o.price,1.1);assert(o.local);assert.equal(o.id,60);assert.equal(offer(P,{k:'tomato',n:1,by:'can'},'a','31555','2027-06-05'),null);
assert.equal(offer(P,{k:'rice',n:1,by:'g'},'b','',T),null);assert.equal(offer(P,{k:'pasta',n:1,by:'g'},'b','',T),null);
// panier : les deux totaux portent sur les mêmes aliments ; un manque est dit
const L=[{k:'rice',q:[160,'g']},{k:'egg',q:[4,'']},{k:'tomato',q:[2,'can']},{k:'onion',q:[2,'']},{k:'garlic',q:[1,'clove']}];let b=basket(P,L,'b',['a','b'],'',T);
assert.equal(b.one.length,1);assert.equal(b.total,1.4);assert.equal(b.low,1.4);assert.equal(b.of,4);assert.deepEqual(b.none.map(z=>[z.k,z.other?.chain]),[['rice','a'],['egg','a'],['garlic',undefined]]);assert.deepEqual(b.veg,['onion']);
b=basket(P,L,'a',['a','b'],'',T);assert.equal(b.total,4.8);assert.equal(b.low,4.4);assert.equal(b.shops,2);assert(b.low<=b.total);
assert.deepEqual(level(P,{b:[],a:[],lidl:[]}).map(z=>[z.c,+z.x.toFixed(3)]),[['a',1],['b',1.143]]);
// ---------- les vrais fichiers
const R=path.resolve(import.meta.dirname,'..')+'/',p=JSON.parse(fs.readFileSync(R+'prix.json','utf8')),m=JSON.parse(fs.readFileSync(R+'magasins.json','utf8')),old=oldest(p.date);let n=0;
for(const[c]of Object.entries(p.chains))assert(CHAIN[c],c);
for(const[k,[u,by]]of Object.entries(p.foods)){assert(['g','ml','pc'].includes(u));for(const[c,l]of Object.entries(by)){assert(p.chains[c],c);for(const z of l){n++;const[name,s,pr,city,d,id,h]=z;assert(name&&s>0&&pr>0&&pr<30&&/^20[23]\d-\d\d-\d\d$/.test(d)&&d>=old&&Number.isInteger(id),k+JSON.stringify(z));assert(!/<|�|\\/.test(name),name);for(const t in h)assert(m.v[t],'ville '+t)}}}
let sh=0;for(const[code,[name,by]]of Object.entries(m.v)){assert(/^\d[\dAB]\d{3}$/.test(code)&&!/^97/.test(code)&&name);for(const[c,l]of Object.entries(by)){assert(CHAIN[c],c);assert(l.length);for(const s of l){sh++;assert(s[0]&&s[2]>41&&s[2]<51.2&&s[3]>-5.2&&s[3]<9.7,JSON.stringify(s));assert(!/drive/i.test(s[0]))}}}
// chaque ligne que l'appli peut mettre dans la liste donne une réponse, jamais NaN
const C=Object.keys(p.chains),unk=new Set;REC.forEach((x,i)=>Object.entries(x.q).forEach(([k,q])=>{if(!need({k,q}))unk.add(k+'/'+q[1]);const b=basket(p,[{k,q},{k}],C[0],C,'69123',T);assert(Number.isFinite(b.total)&&b.low<=b.total+1e-9);if(!b.one.length&&!b.none.length&&!b.veg.length)assert.fail(k)}));
console.log('PRIX OK',n,'relevés,',sh,'magasins,',Object.keys(m.v).length,'villes ; sans conversion :',[...unk].join(' ')||'rien');
