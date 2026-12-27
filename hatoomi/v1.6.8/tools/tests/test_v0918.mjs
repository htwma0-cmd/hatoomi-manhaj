// اختبارات ٠.٩-١٨ — مراجعة قسم القرآن: مشاركة الآية بالتفسير، BOM في الأوفلاين، حد البحث، إزالة ترجمة ميتة
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
let fails = 0, oks = 0;
const ck = (cond, msg) => { if (cond) oks++; else { fails++; console.log('FAIL:', msg); } };

// 1) version strings + worker features + whats-new
ck(html.includes("const APP_VERSION = 'v0.9-18'"), 'APP_VERSION v0.9-18');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-18'"), 'SW SHELL_VER v0.9-18');
ck(sw.includes("APP_VER = 'v0.9-18'"), 'SW APP_VER v0.9-18');
ck(worker.includes("APP_VER='v0.9-18'"), 'worker APP_VER v0.9-18');
ck(workerFile === 'worker.v45.mjs', 'worker v45 is highest worker file');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique');
  for (const f of ['v0.9-18-qshare-tafsir', 'v0.9-18-offline-bom', 'v0.9-18-search-cap', 'v0.9-18-fallback-trans-fix']) {
    ck(arr.includes('"' + f + '"'), 'worker has ' + f);
  }
}

// 2) whats-new row 0.9-18 exists and is balanced
{
  const start = html.indexOf('<b>ما الجديد في ٠.٩-١٨</b>');
  ck(start > 0, 'whats-new label 0.9-18 found');
  const end = html.indexOf('</div></div>', start);
  const row = html.slice(start, end + 12);
  const opens = (row.match(/<span/g) || []).length;
  const closes = (row.match(/<\/span>/g) || []).length;
  ck(opens === 1 && closes === 1, 'whats-new row has one span pair (' + opens + '/' + closes + ')');
  ck(!row.includes('</span></span>'), 'whats-new row has no double </span>');
  ck(row.includes('BOM') && row.includes('id 131'), 'whats-new row names the 0.9-18 fixes');
}

// 3) share image includes tafsir tab text
ck(html.includes("if(!taf && state.taf && state.taf.key === key && state.taf.text) taf = state.taf.text;"), 'qShareImg reads tafsir tab text');

// 4) offline bulk strips BOM + dead imgBase gone
ck(html.includes('const ayahsClean = list.map(function(a){ if(a && typeof a.text === \'string\' && a.text.charCodeAt(0) === 0xFEFF) return Object.assign({}, a, { text: a.text.slice(1) }); return a; });'), 'offline bulk strips BOM');
ck(html.includes('ayahs: ayahsClean'), 'offline bulk uses cleaned ayahs');
ck(!html.includes('const imgBase = DATA.imgBase(v, t);'), 'dead imgBase removed');
{
  // eval the cleaner exactly as written and check it strips a leading BOM only
  const fn = new Function('list', "return list.map(function(a){ if(a && typeof a.text === 'string' && a.text.charCodeAt(0) === 0xFEFF) return Object.assign({}, a, { text: a.text.slice(1) }); return a; });");
  const out = fn([{ text: '\uFEFFبِسْمِ' }, { text: 'الْحَمْدُ' }]);
  ck(out[0].text === 'بِسْمِ' && out[1].text === 'الْحَمْدُ', 'BOM cleaner output correct');
}

// 5) search cap states "أول ٨٠ نتيجة"
ck(html.includes("S.res.length >= 80 ? ('أول ' + toArabicNum(S.res.length) + ' نتيجة — جرّب كلمة أدق')"), 'search cap message present');

// 6) invalid fallback translation removed
ck(!html.includes("id: 131, name: 'Dr. Mustafa Khattab"), 'fallback translation 131 removed');
ck(!/fallback[^;]*id: 131/i.test(html), 'no id 131 anywhere in fallback');

// 7) runtime: app boots on v0.9-18, 29 tafsir sources, tafsir tab renders selector
{
  const loaded = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-18' });
  ck(!loaded.evalError, 'app boots (' + (loaded.evalError || 'ok') + ')');
  const A = loaded.api;
  if (A) {
    ck(Array.isArray(A.TAFSIRS) && A.TAFSIRS.length === 29, 'TAFSIRS has 29 sources (' + (A.TAFSIRS || []).length + ')');
    A.state.unlocked = true; A.state.view = 'quran'; A.state.qtab = 'tafsir'; A.state.curPage = null; A.state.page = 1;
    A.render();
    const out = globalThis.document.querySelector('#app').innerHTML || '';
    ck(out.includes('qsrcsel'), 'tafsir tab renders source selector');
    ck(out.includes('تفاسير الكتب'), 'tafsir tab has base-9 group');
    ck(out.includes('تفاسير Quran.com'), 'tafsir tab has quran.com group');
    // mushaf text mode still renders
    A.state.qtab = 'mushaf'; A.state.qmode = 'text'; A.render();
    const out2 = globalThis.document.querySelector('#app').innerHTML || '';
    ck(out2.includes('textpage') || out2.includes('تحميل'), 'mushaf text mode renders');
  }
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
