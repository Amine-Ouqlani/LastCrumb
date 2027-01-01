// Chaque choix de « Cuisiner en avance » donne une semaine, et aucune boîte ne dépasse sa durée. node tests/sessions.mjs
globalThis.localStorage={getItem:()=>null,setItem(){}};globalThis.document={documentElement:{},querySelector:()=>null,addEventListener(){}};
import assert from 'assert';const {choose,layout,unfold,inFridge}=await import('../boxes.js');const {REC}=await import('../data.js');const {kindOf}=await import('../portion.js');
const no=[],use={};for(const n of [5,10])for(const fz of [false,true])for(const goal of ['even','prot','cheap'])for(const veg of [false,true])for(const vegan of [false,true])for(const pork of [false,true])for(const k of [1,2])for(let t=0;t<4;t++){
  let l,m;for(m of fz?[true,false,'mi']:[false,'mi']){l=choose({n,fz:m,goal,off:new Set(),f:{veg,vegan,pork,k}});if(l)break}
  if(!l){no.push([n,fz,goal,veg,vegan,pork,k].join());continue}use[m]=(use[m]||0)+1;assert.equal(new Set(l).size,l.length);
  for(const b of unfold(l,n,m).meals){assert(b.where);if(b.where==='fridge')assert(inFridge(kindOf(b.i),b.cooked,b.slot));if(m==='mi')assert.notEqual(b.where,'freezer');if(k===1)assert(REC[b.i].k<=1)}}
console.log('sans solution :',new Set(no).size,[...new Set(no)].slice(0,8).join(' | '),use);assert([...new Set(no)].every(s=>/^10,.*true,(true|false),1$/.test(s)&&s.split(',')[4]==='true'));console.log('SESSIONS OK');   // végan, sans plaque, 10 repas : déjà impossible en version 10, la page le dit
