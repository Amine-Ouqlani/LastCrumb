// Shared by the page and the service worker: reminders stay on the phone.
// { at: planned time (ms, unique), n: label, title, body, actions, got: received (ms), tap: answer }
const open = () => new Promise((ok, no) => {
  const r = indexedDB.open('lc-essai', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('r', { keyPath: 'at' });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const run = async (mode, fn) => {
  const db = await open();
  return new Promise((ok, no) => {
    const tx = db.transaction('r', mode), q = fn(tx.objectStore('r'));
    tx.oncomplete = () => { db.close(); ok(q?.result); }; tx.onerror = () => { db.close(); no(tx.error); };
  });
};
export const all = () => run('readonly', s => s.getAll());
export const put = x => run('readwrite', s => s.put(x));
export const clear = () => run('readwrite', s => s.clear());
