import { all, put, clear } from './db.js';

const $ = s => document.querySelector(s), say = s => { $('#say').textContent = s; };
const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const MIN = 60e3, LATE = 10 * MIN;
let reg, sub, key;

const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const post = async (path, body) => {
  const r = await fetch('/api/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('relais ' + r.status);
  return r.json();
};
const hour = ms => new Date(ms).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const delay = ms => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`; };

// The real v4 messages, so that the test also checks length and buttons.
const TEXTS = [
  ['Tu cuisines ce soir ?', [['riz', 'Riz ou pâtes'], ['plat', 'Autre plat']]],
  ['S’il te reste du riz : au frigo maintenant, en boîte fermée et peu remplie.', [['fait', 'C’est fait'], ['rien', 'Pas de reste']]],
  ['Ton riz d’hier t’attend. Avec un œuf, une carotte et un oignon : 12 min.', [['voir', 'Voir comment'], ['mange', 'Déjà mangé']]],
  ['Tu pars demain. Ouvre le frigo 10 secondes : ce qui n’attendra pas ton retour, c’est pour ce soir.', [['vu', 'Vu']]],
];
const PLANS = { one: [1], rice: [90], ten: Array.from({ length: 10 }, (_, i) => (i + 1) * 18) };

async function start(plan) {
  const mins = PLANS[plan], now = Date.now();
  const list = mins.map((m, i) => {
    const [body, act] = plan === 'rice' ? TEXTS[1] : TEXTS[i % TEXTS.length];
    return { at: now + m * MIN, title: `Essai ${i + 1} sur ${mins.length}`, body, actions: act.map(([action, title]) => ({ action, title })) };
  });
  await post('reminders', { url: sub.endpoint, times: list.map(x => x.at) });
  await clear(); for (const x of list) await put(x);
  say(`C’est parti : ${list.length === 1 ? 'un rappel' : list.length + ' rappels'}, le dernier à ${hour(list.at(-1).at)}. Verrouille ton téléphone.`);
  await show();
}

async function show() {
  const list = await all(), now = Date.now();
  $('#go').hidden = !sub; $('#off').hidden = !sub; $('#on').hidden = !!sub || !key; $('#res').hidden = !list.length;
  const good = list.filter(x => x.got && x.got - x.at < LATE).length, due = list.filter(x => x.got || x.at + LATE < now).length;
  $('#score').textContent = `${good} sur ${list.length} reçus avec moins de 10 min de retard` + (due < list.length ? `, ${list.length - due} à venir` : '');
  $('#rows').replaceChildren(...list.map(x => {
    const tr = document.createElement('tr');
    tr.append(...[hour(x.at), x.got ? hour(x.got) : x.at + LATE < now ? 'pas reçu' : '…', x.got ? delay(x.got - x.at) : '', x.tap || ''].map(v => { const td = document.createElement('td'); td.textContent = v; return td; }));
    return tr;
  }));
  if (sub && list.length) post('status', { url: sub.endpoint }).then(({ last }) => { $('#relay').textContent = last ? `Dernière réponse du service de notification : ${last.code} (${last.code >= 200 && last.code < 300 ? 'envoi accepté' : 'envoi refusé'}).` : ''; }).catch(() => {});
}

const guard = fn => async e => { const b = e?.currentTarget; if (b) b.disabled = true; try { await fn(e); } catch (err) { say('Ça n’a pas marché : ' + err.message); } finally { if (b) b.disabled = false; } };

$('#on').onclick = guard(async () => {
  // Subscribe straight from the tap: iPhone refuses otherwise.
  sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }).catch(err => { throw new Error(Notification.permission === 'denied' ? 'les notifications sont refusées dans les réglages du téléphone.' : err.message); });
  say('Rappels autorisés. Commence par « Un rappel dans 1 minute ».'); await show();
});
document.querySelectorAll('[data-plan]').forEach(b => { b.onclick = guard(() => start(b.dataset.plan)); });
$('#off').onclick = guard(async () => {
  await post('reminders', { url: sub.endpoint, times: [] }); await sub.unsubscribe(); sub = null; await clear();
  say('Tout est arrêté et effacé, sur ce téléphone et sur le relais.'); await show();
});
$('#copy').onclick = guard(async () => {
  const list = await all(), sys = ios ? 'iPhone ' + (ua.match(/OS (\d+[_\d]*)/)?.[1].replace(/_/g, '.') || '') : 'Android ' + (ua.match(/Android (\d+)/)?.[1] || '?');
  await navigator.clipboard.writeText([`${sys}, ${$('#score').textContent}`, ...list.map(x => [hour(x.at), x.got ? hour(x.got) : 'pas reçu', x.got ? delay(x.got - x.at) : '-', x.tap || '-'].join(' ; '))].join('\n'));
  say('Résultats copiés.');
});

(async () => {
  if (ios && !installed) return say('Sur iPhone, installe d’abord la page : bouton Partager, puis « Sur l’écran d’accueil ». Ouvre-la ensuite depuis l’icône.');
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return say('Ce navigateur ne sait pas recevoir de rappels. Sur Android, utilise Chrome ; sur iPhone, il faut iOS 16.4 ou plus récent.');
  try {
    await navigator.serviceWorker.register('sw.js', { type: 'module' }); reg = await navigator.serviceWorker.ready;
    key = (await (await fetch('/api/key')).json()).key; sub = await reg.pushManager.getSubscription();
  } catch (err) { return say('Le relais ne répond pas : ' + err.message); }
  navigator.serviceWorker.onmessage = show; document.addEventListener('visibilitychange', () => { if (!document.hidden) show(); });
  say(sub ? 'Rappels autorisés sur ce téléphone.' : 'Appuie sur « Autoriser les rappels », puis accepte.');
  await show();
})();
