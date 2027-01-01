// J1, J2, J6, J8 sans navigateur : chaque heure de cuisson × type × heure de regard, y compris les deux changements d'heure. TZ=Europe/Paris node tests/heures.mjs [dossier]
process.env.TZ='Europe/Paris';import fs from 'fs';import os from 'os';import path from 'path';import assert from 'assert';import {pathToFileURL} from 'url';
const root=process.argv[2]||path.join(import.meta.dirname,'..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'lc9-'));process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.js')&&f!=='app.js'&&f!=='sw.js'))fs.copyFileSync(path.join(root,f),path.join(dir,f));fs.writeFileSync(path.join(dir,'package.json'),'{"type":"module"}');
const M=new Map();globalThis.localStorage={getItem:k=>M.get(k)??null,setItem:(k,v)=>M.set(k,v),removeItem:k=>M.delete(k)};globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};globalThis.addEventListener=()=>{};globalThis.location={hash:''};
const RD=Date;let T=RD.now();globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};
const F=await import(pathToFileURL(path.join(dir,'fridge.js'))),{REC}=await import(pathToFileURL(path.join(dir,'data.js'))),{lang}=await import(pathToFileURL(path.join(dir,'ui.js')));
const H=36e5,DAY={starch:2,left:3,egg:1},ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,set=l=>M.set('lc.track',JSON.stringify(l)),can=()=>F.left(F.tracked()[0])[3]>=0;M.set('lc.lang','"fr"');
let n=0,bad=[];const ko=m=>{if(bad.length<6)bad.push(m);n++};let c=0;
// heure connue : jamais « Mangé » à la limite ni après ; et la limite n'est pas raccourcie : encore proposé juste avant
for(const start of ['2026-12-27','2027-03-26','2027-03-27','2027-03-28','2027-10-29','2027-10-30','2027-10-31'])for(let h=0;h<24;h+=.5)for(const k in DAY){const at=new RD(start+'T00:00').getTime()+h*H;set([{t:'Plat',k,d:ymd(new RD(at)),n:DAY[k],ok:1,at}]);const end=at+DAY[k]*24*H;
 for(let q=0;q<=96;q+=.5){T=at+q*H;c++;if(T>=end&&can())ko(`${k} cuit ${new RD(at)} proposé après ${q} h`);if(T<end-6e4&&!can())ko(`${k} refusé après ${q} h`);const r=F.tracked()[0];
  if(F.until&&T<end){const [d,m]=F.lastMeal(end);if(new RD(`${d}T${m?'19:00':'12:00'}`).getTime()+30*6e4>end)ko('repas annoncé après la limite '+new RD(end));if(r.over||F.level(r)===0)ko('niveau');}}}
// boîte : même règle, avec « at »
for(let h=8;h<24;h++){const at=new RD('2026-12-27T00:00').getTime()+h*H;set([{t:'B',k:'starch',d:ymd(new RD(at)),n:2,box:1,rec:1,at}]);T=at+48*H;if(can())ko('boîte');T=at+48*H-6e4;if(!can())ko('boîte trop tôt')}
// jour seul : anciennes données. Après le début d'après-midi du dernier jour, plus rien.
for(const k in DAY)for(let h=0;h<24;h++){set([{t:'Chili con carne',k,d:'2026-12-27',n:DAY[k]}]);T=new RD(2026,11,27+DAY[k],h).getTime();if(h>=13&&can())ko(`${k} jour seul, proposé à ${h} h`);if(h<13&&!can())ko(`${k} jour seul, refusé à ${h} h`)}
// une date d'emballage dure toute la journée ; une boîte décongelée aussi
set([{t:'Lait',k:'open',d:'2026-12-27',n:2}]);T=new RD(2026,11,29,23,59).getTime();if(!can())ko('emballage');T=new RD(2026,11,30,0,0).getTime();if(can())ko('emballage lendemain');
set([{t:'B',k:'left',d:'2026-12-27',n:1,box:1,rec:1,on:'2026-12-28',eve:1}]);T=new RD(2026,11,28,20).getTime();if(!can())ko('décongelée');T=new RD(2026,11,29,0,0).getTime();if(can())ko('décongelée lendemain');
console.log(c,'cas,',n,'écarts');bad.forEach(b=>console.log('  ',b));
// J6
const sel=REC[12];try{assert(!sel.cooked);assert(sel.q.rice[0]<100);assert(/riz dans l’eau bouillante/.test(sel.s.map(s=>s[1]).join()));console.log('ok J6 n° 12 cuit son riz')}catch(e){n++;console.log('KO J6',String(e.message).slice(0,120))}
// J8 : l'autre onglet a tout déplacé
set([{t:'Riz',k:'starch',d:'2026-12-27',n:2,ok:1},{t:'Chili',k:'left',d:'2026-12-27',n:3,ok:1}]);T=new RD(2026,11,27,20).getTime();const seen=F.tracked().find(r=>r.t==='Riz');set([{t:'Curry',k:'left',d:'2026-12-27',n:3,ok:1},{t:'Chili',k:'left',d:'2026-12-27',n:3,ok:1}]);
F.out(F.until?seen:seen.i,'t');const rest=JSON.parse(M.get('lc.track')).map(z=>z.t).join();if(rest!=='Curry,Chili'){n++;console.log('KO J8 : le geste sur le riz a enlevé autre chose, reste',rest)}else console.log('ok J8');
// J1 : « Mangé » refusé au moment du geste si la page est vieille
if(F.until){set([{t:'Riz',k:'starch',d:'2026-12-27',n:2,ok:1,at:T}]);const r=F.tracked()[0];T+=49*H;assert.equal(F.out(r,'e'),false);assert.equal(JSON.parse(M.get('lc.track')).length,1);assert.equal(F.out(r,'t'),true);console.log('ok J1 garde au moment du geste')}
console.log(n?'HEURES KO '+n:'HEURES OK');process.exit(n?1:0);
