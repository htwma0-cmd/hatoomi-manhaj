// اختبارات ٠.٩-٢٢ — إصلاحات مراجعة ٠.٩-٢١ (توحيد أمثلة الجزرية مع التخريج، شريط التقدم عند ٠٪، أرقام المذكرة)
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const manhaj = JSON.parse(zlib.gunzipSync(fs.readFileSync(DIR + '/manhaj.json.gz')));
let fails = 0, oks = 0;
const ck = (cond, msg) => { if (cond) oks++; else { fails++; console.log('FAIL:', msg); } };

// 1) الإصدار والعامل والـsw
ck(html.includes("const APP_VERSION = 'v0.9-22'"), 'APP_VERSION v0.9-22');
ck(html.includes("?v=v0.9-22"), 'mk3d texture query v0.9-22');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-22'"), 'SW SHELL_VER v0.9-22');
ck(sw.includes("APP_VER = 'v0.9-22'"), 'SW APP_VER v0.9-22');
ck(worker.includes("APP_VER='v0.9-22'"), 'worker APP_VER v0.9-22');
ck(worker.includes("build:'v0.9-22'"), 'worker build v0.9-22');
ck(worker.includes("/releases/download/v0.9-22/"), 'worker APP_BASE v0.9-22');
ck(workerFile === 'worker.v49.mjs', 'worker v49 is highest worker file (' + workerFile + ')');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique');
  for (const f of ['v0.9-21-shatibiyya-parens', 'v0.9-21-progress-zero-all',
    'v0.9-22-example-takhrij-unify', 'v0.9-22-progress-minwidth-zero']) {
    ck(arr.includes('"' + f + '"'), 'worker has ' + f);
  }
}

// 2) ما الجديد ٠.٩-٢٢
{
  const start = html.indexOf('<b>ما الجديد في ٠.٩-٢٢</b>');
  ck(start > 0, 'whats-new label 0.9-22 found');
  const end = html.indexOf('</div></div>', start);
  const row = html.slice(start, end + 12);
  const opens = (row.match(/<span/g) || []).length;
  const closes = (row.match(/<\/span>/g) || []).length;
  ck(opens === 1 && closes === 1, 'whats-new row has one span pair (' + opens + '/' + closes + ')');
  ck(!row.includes('</span></span>'), 'whats-new row has no double </span>');
  ck(!html.includes('ما الجديد في ٠.٩-٢١'), 'old whats-new label gone');
}

// 3) أمثلة الجزرية موحّدة مع التخريج (الآية والصفحة)
{
  const chs = manhaj.jazariyya.chapters;
  const byId = Object.fromEntries(chs.map(c => [c.id, c]));
  const expected = {
    'jaz-o3': { idx: 2, phrase: 'مِن يَوْمِ', surah: 'الجمعة', s: 62, ayah: '9', p: 554 },
    'jaz-o6': { idx: 2, phrase: 'خَبِيرٌ', surah: 'البقرة', s: 2, ayah: '234', p: 38 },
    'jaz-o7': { idx: 1, phrase: 'وَاللَّهُ غَفُورٌ', surah: 'البقرة', s: 2, ayah: '218', p: 34 },
    'jaz-o8': { idx: 2, phrase: 'يَرْزُقُكُمْ', surah: 'يونس', s: 10, ayah: '31', p: 212 },
    'jaz-o9': { idx: 1, phrase: 'وَعَظْتَ', surah: 'الشعراء', s: 26, ayah: '136', p: 372 },
    'jaz-o13': { idx: 1, phrase: 'أَلَّا تَعْبُدُوا', surah: 'فصلت', s: 41, ayah: '14', p: 478 },
    'jaz-o14': { idx: 2, phrase: 'رَحْمَتَ اللَّهِ', surah: 'البقرة', s: 2, ayah: '218', p: 34 },
    'jaz-o2': { idx: 1, phrase: 'قَالَ رَبِّ', surah: 'طه', s: 20, ayah: '25', p: 313 },
    'jaz-o15': { idx: 2, phrase: 'انْظُرُوا كَيْفَ', surah: 'الأنعام', s: 6, ayah: '11', p: 129 },
    'jaz-o17': { idx: 0, phrase: 'وَلَقَدْ يَسَّرْنَا الْقُرْآنَ', surah: 'القمر', s: 54, ayah: '17', p: 529 },
  };
  for (const [id, e] of Object.entries(expected)) {
    const ex = byId[id].examples[e.idx];
    ck(ex.phrase === e.phrase && ex.surah === e.surah && ex.s === e.s && String(ex.ayah) === e.ayah && ex.p === e.p,
      id + ' example[' + e.idx + '] unified: ' + JSON.stringify(ex));
  }
  // كل مثال يطابق تخريجه
  let pairsChecked = 0;
  for (const c of chs) {
    const ex = c.examples || [], tk = c.takhrij || [];
    for (let i = 0; i < Math.min(ex.length, tk.length); i++) {
      pairsChecked++;
      const same = ex[i].phrase === tk[i].phrase && ex[i].surah === tk[i].surah && ex[i].s === tk[i].s &&
        String(ex[i].ayah) === String(tk[i].ayah) && ex[i].p === tk[i].p && ex[i].note === tk[i].note;
      ck(same, c.id + ' example[' + i + '] equals takhrij');
    }
  }
  ck(pairsChecked >= 30, 'example/takhrij pairs checked (' + pairsChecked + ')');
  // لا مثال بلا s/p في الجزرية
  let noSp = 0;
  for (const c of chs) for (const e of (c.examples || [])) if (e.s == null || e.p == null || !e.ayah) noSp++;
  ck(noSp === 0, 'every jazariyya example has surah/ayah/s/p (' + noSp + ')');
}

// 4) شريط التقدم: بلا min-width 5px
{
  ck(!html.includes('min-width:5px'), 'no min-width:5px anywhere');
  ck(html.includes('.progress span{display:block;height:100%;border-radius:var(--r-pill);background:linear-gradient(90deg,#0f7b5f,#2ec495,#d8b25f);min-width:0;transition:width .4s}'), '.progress span min-width is 0');
}

// 5) أرقام R21-NOTES مصححة (٣٥ = ٣٠ + ٥)
{
  const notes = fs.readFileSync(DIR + '/R21-NOTES.md', 'utf8');
  ck(notes.includes('٣٥ موضعاً: ٣٠ بـ s + ٥ أمثلة بلا s في الجزرية'), 'R21-NOTES count fixed to 35 = 30 + 5');
  ck(!notes.includes('٣٤ موضعاً: ٢٩ بـ s'), 'old R21-NOTES count gone');
}

// 6) تشغيل التطبيق
{
  const loaded = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-22' });
  ck(!loaded.evalError, 'app boots (' + (loaded.evalError || 'ok') + ')');
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
