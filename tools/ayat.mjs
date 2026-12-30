// node tools/ayat.mjs
// The verses that the tajweed course quotes. Nobody types a verse into a lesson: the lesson names it and the build prints it.
//   {112:1}            the whole verse, with its place          {112:1 هو الله}    those words of it, with their place
//   {112:1* هو الله}   the same without the place
// This tool reads the names used in content/tajweed and src/course-tajweed.js, takes the missing verses from the Tanzil Uthmani text
// (api.alquran.cloud, edition quran-uthmani) and keeps them in content/tajweed/ayat.json. The build itself needs no network.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), dir = path.join(root, 'content', 'tajweed'), store = path.join(dir, 'ayat.json');
export const REF = /\{(\d{1,3}):(\d{1,3})(\*?)(?: ([^{}]+))?\}/g;
export const load = () => fs.existsSync(store) ? JSON.parse(fs.readFileSync(store, 'utf8')) : { source: 'Tanzil Uthmani, api.alquran.cloud quran-uthmani', names: [], ayat: {} };
/* letters only, without alif, hamza and marks: enough to find a word of a verse from its everyday spelling */
const bare = w => w.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0621]/g, '').replace(/[\u0671\u0623\u0625\u0622\u0627]/g, '').replace(/\u0624/g, 'و').replace(/[\u0626\u0649]/g, 'ي').replace(/\u0629/g, 'ه').replace(/[\u06CC]/g, 'ي');
const isMark = w => /^[\u06D6-\u06ED]+$/.test(w), tail = s => s.replace(/\s*[\u06D6-\u06DB]+$/, '');
/* every verse opens at its own first word: the source puts the basmala before the first verse of a surah */
const clean = (s, a, text) => { text = text.replace(/^\uFEFF/, '').trim(); const w = text.split(' '); return a === 1 && s !== 1 && w.length > 4 && bare(w.slice(0, 4).join('')) === bare('بسم الله الرحمن الرحيم'.replace(/ /g, '')) ? w.slice(4).join(' ') : text; };
export function words(text, wanted) {
  if (!wanted) return tail(text);
  const all = text.split(' '), look = wanted.trim().split(/\s+/).map(bare), at = all.map((w, i) => i).filter(i => !isMark(all[i]));
  for (let i = 0; i + look.length <= at.length; i++) if (look.every((w, j) => bare(all[at[i + j]]) === w)) return tail(all.slice(at[i], at[i + look.length - 1] + 1).join(' '));
  return '';
}
export function expander(bad) {
  const D = load();
  return line => line.replace(REF, (m, s, a, star, w) => { const v = D.ayat[s + ':' + a]; if (!v) { bad('no verse ' + s + ':' + a + ' yet, run node tools/ayat.mjs'); return m; } const got = words(v, w); if (!got) { bad(`${m} is not in the verse: ${v}`); return m; } return '﴿' + got + '﴾' + (star ? '' : ' [' + D.names[s - 1] + ': ' + a + ']'); });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const D = load(), need = new Set(), get = async u => { const r = await fetch('https://api.alquran.cloud/v1/' + u); if (!r.ok) throw new Error(u + ' ' + r.status + (r.status === 429 ? ': asked too often, run this again in a minute' : '')); return (await r.json()).data; };
  const add = (s, a) => { if (!D.ayat[s + ':' + a]) need.add(s + ':' + a); };
  if (D.names.length !== 114) D.names = (await get('surah')).map(x => x.name.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\u0671/g, 'ا').replace(/^سورة /, '').replace(/^ال عمران/, 'آل عمران'));
  const files = [path.join(root, 'src', 'course-tajweed.js'), ...fs.readdirSync(path.join(dir, 'more')).map(f => path.join(dir, 'more', f))].filter(f => fs.existsSync(f));
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(REF)) add(+m[1], +m[2]);
  const book = fs.readFileSync(path.join(root, 'src', 'reciter-path.json'), 'utf8'), flat = n => n.replace(/[أإآٱ]/g, 'ا').replace(/ئ/g, 'ي'), lost = new Set();
  for (const m of book.matchAll(/﴿[^﴾]+﴾ \[([^\]:]+): (\d+)\]/g)) { const s = D.names.findIndex(n => flat(n) === flat(m[1])) + 1; if (s) add(s, +m[2]); else lost.add(m[1]); }
  if (lost.size) console.log('surah names not known: ' + [...lost].join('، '));
  const bySurah = {}; for (const k of need) { const [s, a] = k.split(':').map(Number); (bySurah[s] = bySurah[s] || []).push(a); }
  const save = () => fs.writeFileSync(store, JSON.stringify(D, null, 1) + '\n');
  // the whole text comes in one request and waits in the temp folder: the service limits how often it is asked
  if (need.size) {
    const kept = path.join(os.tmpdir(), 'quran-uthmani.json'); if (!fs.existsSync(kept)) fs.writeFileSync(kept, JSON.stringify((await get('quran/quran-uthmani')).surahs.map(s => s.ayahs.map(a => a.text))));
    const all = JSON.parse(fs.readFileSync(kept, 'utf8')); if (all.length !== 114 || all.flat().length !== 6236) throw new Error('the text in ' + kept + ' is not whole');
    for (const [s, list] of Object.entries(bySurah)) for (const a of list) { const v = all[s - 1][a - 1]; if (!v) throw new Error('no verse ' + s + ':' + a); D.ayat[s + ':' + a] = clean(+s, a, v); }
  }
  D.ayat = Object.fromEntries(Object.entries(D.ayat).sort((x, y) => { const [a, b] = x[0].split(':'), [c, d] = y[0].split(':'); return a - c || b - d; }));
  save();
  // the quotations already in the path are checked against the same text
  let n = 0, off = 0; const bad = [];
  for (const m of book.matchAll(/﴿([^﴾]+)﴾ \[([^\]:]+): (\d+)\]/g)) { const s = D.names.findIndex(x => flat(x) === flat(m[2])) + 1; if (!s) continue; n++; if (!D.ayat[s + ':' + m[3]].includes(m[1].trim())) { off++; bad.push(m[0]); } }
  console.log(`${Object.keys(D.ayat).length} verses kept, ${need.size} new; ${n} quotations of the path checked, ${off} differ`); bad.slice(0, 20).forEach(x => console.log('  ' + x));
}
