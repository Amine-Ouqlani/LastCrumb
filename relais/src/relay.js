// The LastCrumb – reminder relay (prototype, step 1).
// It knows a push address and the times to wake it. No text, no dish, no name:
// the push is empty and the phone writes its own message.
import { DurableObject } from 'cloudflare:workers';

const MAX = 12, HORIZON = 8 * 864e5, TTL = 3600, RETRY = 30e3, GIVE_UP = 30 * 60e3;
// Only real push services: the relay must never call another address.
const HOSTS = [/^fcm\.googleapis\.com$/, /^([\w-]+\.)*push\.apple\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^[\w-]+\.notify\.windows\.com$/];

const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const text = s => b64(new TextEncoder().encode(s));
const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

// One pair of keys for the relay, created on first use. The private key never leaves this object.
export class Keys extends DurableObject {
  async pair() {
    let k = await this.ctx.storage.get('pair');
    if (!k) await this.ctx.blockConcurrencyWhile(async () => {
      k = await this.ctx.storage.get('pair');
      if (k) return;
      const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
      k = { priv: await crypto.subtle.exportKey('jwk', p.privateKey), pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)) };
      await this.ctx.storage.put('pair', k);
    });
    return k;
  }
  async publicKey() { return (await this.pair()).pub; }
  // Signed token for one push service. Kept 6 h: Apple asks not to renew it more than once an hour.
  async auth(aud, sub) {
    const now = Math.floor(Date.now() / 1000), id = 'jwt:' + aud + sub;
    const k = await this.pair();
    let c = await this.ctx.storage.get(id);
    if (!c || c.until < now) {
      const head = text(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + text(JSON.stringify({ aud, exp: now + 12 * 3600, sub }));
      const key = await crypto.subtle.importKey('jwk', k.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
      const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head));
      c = { jwt: head + '.' + b64(sig), until: now + 6 * 3600 };
      await this.ctx.storage.put(id, c);
    }
    return `vapid t=${c.jwt}, k=${k.pub}`;
  }
}

// One object per phone, named after a hash of its push address.
export class Phone extends DurableObject {
  // The phone always sends its full list; an empty list erases everything.
  async set(url, sub, times) {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
    if (!times.length) return;
    await this.ctx.storage.put({ url, sub, times });
    await this.ctx.storage.setAlarm(times[0]);
  }
  async last() { return (await this.ctx.storage.get('last')) || null; }
  async alarm() {
    const { storage } = this.ctx;
    const url = await storage.get('url'), sub = await storage.get('sub');
    let times = await storage.get('times');
    if (!url || !times) return;
    let code = 0, wait = 0;
    for (const at of times.filter(x => x <= Date.now())) {
      code = await this.push(url, sub);
      const gone = code === 404 || code === 410, later = code === 0 || code === 429 || code >= 500;
      if (gone) { await storage.deleteAll(); await storage.put('last', { code, at: Date.now() }); return; }
      if (later && Date.now() - at < GIVE_UP) { wait = RETRY; break; }
      // Read again: the phone may have changed its list while we were sending.
      const now = await storage.get('times'); if (!now) return;
      times = now.filter(x => x !== at); await storage.put('times', times);
    }
    times = (await storage.get('times')) || [];
    if (times.length) { await storage.put('last', { code, at: Date.now() }); return storage.setAlarm(wait ? Date.now() + wait : times[0]); }
    // Nothing left to send: forget the address, keep only the last answer code.
    await storage.deleteAll(); await storage.put('last', { code, at: Date.now() });
  }
  async push(url, sub) {
    try {
      const Authorization = await this.env.KEYS.getByName('main').auth(new URL(url).origin, sub);
      const r = await fetch(url, { method: 'POST', redirect: 'manual', headers: { Authorization, TTL: String(TTL), Urgency: 'high', 'Content-Length': '0' } });
      await r.body?.cancel();
      return r.status;
    } catch { return 0; }
  }
}

function address(s, env) {
  try {
    const u = new URL(s);
    if (env.TEST_HOST && u.host === env.TEST_HOST) return u.href;       // local tests only, never set online
    return u.protocol === 'https:' && !u.port && !u.username && s.length < 1000 && HOSTS.some(h => h.test(u.hostname)) ? u.href : null;
  } catch { return null; }
}

export default {
  async fetch(req, env) {
    const { pathname, origin } = new URL(req.url);
    if (pathname === '/api/key' && req.method === 'GET') return json({ key: await env.KEYS.getByName('main').publicKey() });
    if (!['/api/reminders', '/api/status'].includes(pathname)) return json({ error: 'not found' }, 404);
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    if (req.headers.get('origin') !== origin) return json({ error: 'origin' }, 403);
    if (+(req.headers.get('content-length') || 9999) > 3000) return json({ error: 'size' }, 413);
    const body = await req.json().catch(() => null), url = address(body?.url, env);
    if (!url) return json({ error: 'address' }, 400);
    const phone = env.PHONE.getByName(b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url))));
    if (pathname === '/api/status') return json({ last: await phone.last() });
    const now = Date.now(), t = body.times;
    if (!Array.isArray(t) || t.length > MAX || !t.every(x => Number.isInteger(x) && x > now - 60e3 && x < now + HORIZON)) return json({ error: 'times' }, 400);
    const times = [...new Set(t)].sort((a, b) => a - b);
    await phone.set(url, origin, times);
    return json({ ok: true, count: times.length });
  },
};
