// Toute la suite, en parallèle : node tests/lancer.mjs            (environ une minute et demie)
//   node tests/lancer.mjs calculs        sans navigateur, quelques secondes
//   node tests/lancer.mjs pages          ceux qui ouvrent un navigateur
//   node tests/lancer.mjs flow prix      seulement ceux-là
// Chaque test a son port, et un navigateur neuf : ils ne se gênent pas.
import { spawn } from 'child_process'; import os from 'os'; import path from 'path'; import fs from 'fs';
const DIR = import.meta.dirname, CALC = ['recettes', 'nutrition', 'boites', 'sessions', 'heures', 'quantites', 'menu', 'v4', 'v8', 'prix', 'regles.py', 'garde.py', 'v11', 'langues'], PAGE = ['parcours', 'page9', 'audit', 'flow', 'boites-page', 'boites-page2', 'prix-page', 'largeur', 'debord', 'coupe', 'messages', 'migration', 'v11-page', 'acces', 'langues-page'], EVENING = new Set(['boites-page2', 'migration']);
const arg = process.argv.slice(2), all = [...CALC, ...PAGE].filter(t => fs.existsSync(path.join(DIR, t.includes('.') ? t : t + '.mjs'))), list = !arg.length ? all : arg[0] === 'calculs' ? all.filter(t => CALC.includes(t)) : arg[0] === 'pages' ? all.filter(t => PAGE.includes(t)) : all.filter(t => arg.includes(t.split('.')[0]));
const HALVES = { parcours: 5, page9: 3 }, jobs = list.flatMap(t => HALVES[t] ? Array.from({ length: HALVES[t] }, (_, i) => `${t}:${i + 1}/${HALVES[t]}`) : t);   // the long ones run in parts, side by side
const PY = process.platform === 'win32' ? 'python' : 'python3', bad = []; let port = 8900 + Math.floor(Math.random() * 20) * 2;
const run = job => new Promise(end => {
  const [t, part] = job.split(':'), at = Date.now(), py = t.endsWith('.py'), env = { ...process.env, LC_PORT: String(port += 2), PYTHONIOENCODING: 'utf8', ...(part ? { LC_PART: part } : {}), ...(EVENING.has(t) ? { LC_HOUR: '19' } : {}) }; let out = '';
  const c = spawn(py ? PY : process.execPath, [path.join(DIR, py ? t : t + '.mjs')], { cwd: path.join(DIR, '..'), env }); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
  c.on('close', code => { const ko = code || /^ *(KO|PAGE KO|LONG)/m.test(out); if (ko) bad.push(job); console.log(`${ko ? 'KO ' : 'ok '} ${job} (${Math.round((Date.now() - at) / 1000)} s)`); if (ko) { const why = out.split('\n').filter(l => /KO|Error|LONG|^\s+at .*tests/.test(l)).slice(0, 12).join('\n') || out.slice(-900); console.log(why); if (process.env.GITHUB_ACTIONS) console.log(`::error title=${job.replace(':', ' ')}::${why.slice(0, 1500).replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}`); } end(); });
});
const page = j => PAGE.includes(j.split(':')[0]), queue = jobs.slice().sort((a, b) => page(b) - page(a) || b.includes(':') - a.includes(':')), lanes = process.env.CI ? 2 : Math.max(2, Math.min(4, Math.floor(os.cpus().length / 3)));
await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) await run(queue.shift()); }));
console.log(bad.length ? `\n${bad.length} sur ${jobs.length} à revoir : ${bad.join(', ')}` : `\nTout est bon (${list.length}).`); process.exit(bad.length ? 1 : 0);
