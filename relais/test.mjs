// Test du relais en local, environ 45 s. Dans un autre terminal, d'abord :
// npx wrangler@4.177.0 dev --port 8790 --ip 127.0.0.1 --var TEST_HOST:127.0.0.1:8792
// puis : node test.mjs
import http from 'node:http'; import assert from 'node:assert';
const B='http://127.0.0.1:8790', wait=ms=>new Promise(r=>setTimeout(r,ms));
const hits=[]; let answer=()=>201;
http.createServer((q,s)=>{let n=0;q.on('data',d=>n+=d.length);q.on('end',()=>{hits.push({at:Date.now(),path:q.url,h:q.headers,n});s.statusCode=answer(q.url);s.end()})}).listen(8792,'127.0.0.1');
const post=(p,b,o=B)=>fetch(B+'/api/'+p,{method:'POST',headers:{origin:o,'content-type':'application/json'},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const u=x=>'http://127.0.0.1:8792/'+x, last=async x=>(await post('status',{url:u(x)})).j.last;
const {key}=await (await fetch(B+'/api/key')).json(); assert.equal(Buffer.from(key,'base64url').length,65); assert.equal((await (await fetch(B+'/api/key')).json()).key,key);
// refus
assert.equal((await post('reminders',{url:u('a'),times:[Date.now()+1e3]},'https://autre.fr')).s,403);
for(const url of ['https://example.com/x','http://fcm.googleapis.com/x','https://fcm.googleapis.com.evil.com/x','https://evilpush.apple.com/x','https://fcm.googleapis.com:8443/x','file:///x','x',null]) assert.equal((await post('reminders',{url,times:[]})).s,400,String(url));
for(const url of ['https://fcm.googleapis.com/fcm/send/x','https://web.push.apple.com/x']) assert.equal((await post('reminders',{url,times:[]})).s,200,url);
for(const times of [Array(13).fill(0).map((_,i)=>Date.now()+1e6+i),[Date.now()-120e3],[Date.now()+9*864e5],['x'],[1.5],null]) assert.equal((await post('reminders',{url:u('a'),times})).s,400);
assert.equal((await fetch(B+'/api/reminders')).status,405); assert.equal((await fetch(B+'/api/nope')).status,404);
assert.equal((await fetch(B+'/')).status,200); assert.equal((await fetch(B+'/src/relay.js')).status,404);
// envoi
const t0=Date.now(); await post('reminders',{url:u('a'),times:[t0+4e3,t0+2e3]}); await wait(6000);
let a=hits.filter(h=>h.path==='/a'); assert.equal(a.length,2); console.log('retards ms',a[0].at-t0-2e3,a[1].at-t0-4e3); assert.equal(a[0].n,0); assert(+a[0].h.ttl>0); assert.equal(a[0].h.urgency,'high');
const m=a[0].h.authorization.match(/^vapid t=(.+)\.(.+)\.(.+), k=(.+)$/); assert.equal(m[4],key);
const pk=await crypto.subtle.importKey('raw',Buffer.from(key,'base64url'),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
assert(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pk,Buffer.from(m[3],'base64url'),new TextEncoder().encode(m[1]+'.'+m[2])));
const c=JSON.parse(Buffer.from(m[2],'base64url')); assert.equal(c.aud,'http://127.0.0.1:8792'); assert(c.exp-Date.now()/1e3<86400&&c.exp>Date.now()/1e3); console.log('jwt',c.aud,c.sub);
assert.equal(a[1].h.authorization,a[0].h.authorization,'jeton réutilisé'); assert.equal((await last('a')).code,201);
// annuler, remplacer, téléphone disparu, panne puis reprise
await post('reminders',{url:u('b'),times:[Date.now()+2e3]}); await post('reminders',{url:u('b'),times:[]}); 
await post('reminders',{url:u('c'),times:[Date.now()+2e3]}); await post('reminders',{url:u('c'),times:[Date.now()+3e3]});
answer=p=>p==='/d'?410:p==='/e'?503:201; await post('reminders',{url:u('d'),times:[Date.now()+1e3,Date.now()+3e3]}); await post('reminders',{url:u('e'),times:[Date.now()+1e3]});
await wait(5000); const n=x=>hits.filter(h=>h.path==='/'+x).length;
assert.equal(n('b'),0); assert.equal(n('c'),1); assert.equal(n('d'),1); assert.equal((await last('d')).code,410); assert.equal(n('e'),1);
answer=()=>201; await wait(30000); assert.equal(n('e'),2); assert.equal((await last('e')).code,201); await wait(2000); assert.equal(n('e'),2);
console.log('RELAIS OK'); process.exit(0);
