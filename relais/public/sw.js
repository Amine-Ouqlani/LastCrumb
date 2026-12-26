// Receives an empty push, finds which reminder is due, writes the message on the phone.
import { all, put } from './db.js';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const tellPages = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).forEach(c => c.postMessage('changed'));

self.addEventListener('push', e => e.waitUntil((async () => {
  const now = Date.now();
  let r = null;
  try {
    r = (await all()).filter(x => !x.got && x.at <= now + 60e3).at(-1) || null;   // the latest one due: a lost push must not shift the next ones
    if (r) await put({ ...r, got: now });
  } catch { /* a message must always be shown, or iPhone removes the permission */ }
  await self.registration.showNotification(r ? r.title : 'LastCrumb, essai', {
    body: r ? r.body : 'Rappel reçu, mais aucun n’était attendu.', tag: 'lc-' + (r ? r.at : now), data: { at: r?.at }, actions: r?.actions || [], icon: 'icon.svg', lang: 'fr',
  });
  await tellPages();
})()));

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const r = (await all()).find(x => x.at === e.notification.data?.at);
    if (r) await put({ ...r, tap: e.action || 'ouvert' });
    await tellPages();
    if (e.action) return;                                                       // answered without opening the app
    const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0];
    return w ? w.focus() : self.clients.openWindow('./');
  })());
});
