// اختبارات ٠.٩-٢٠ — إصلاحات مراجعة ٠.٩-١٨ + مراجعة الواجهة/الأزرار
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

// 1) الإصدار والعامل والـsw
ck(html.includes("const APP_VERSION = 'v0.9-20'"), 'APP_VERSION v0.9-20');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-20'"), 'SW SHELL_VER v0.9-20');
ck(sw.includes("APP_VER = 'v0.9-20'"), 'SW APP_VER v0.9-20');
ck(worker.includes("APP_VER='v0.9-20'"), 'worker APP_VER v0.9-20');
ck(workerFile === 'worker.v47.mjs', 'worker v47 is highest worker file (' + workerFile + ')');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique');
  for (const f of ['v0.9-20-tafsir-share', 'v0.9-20-data-cleanup', 'v0.9-20-search-cap-exact', 'v0.9-20-progress-zero', 'v0.9-20-ui-a11y', 'v0.9-20-input-labels', 'v0.9-20-light-contrast']) {
    ck(arr.includes('"' + f + '"'), 'worker has ' + f);
  }
}

// 2) ما الجديد ٠.٩-٢٠
{
  const start = html.indexOf('<b>ما الجديد في ٠.٩-٢٠</b>');
  ck(start > 0, 'whats-new label 0.9-20 found');
  const end = html.indexOf('</div></div>', start);
  const row = html.slice(start, end + 12);
  const opens = (row.match(/<span/g) || []).length;
  const closes = (row.match(/<\/span>/g) || []).length;
  ck(opens === 1 && closes === 1, 'whats-new row has one span pair (' + opens + '/' + closes + ')');
  ck(!row.includes('</span></span>'), 'whats-new row has no double </span>');
}

// 3) مشاركة كصورة داخل تبويب التفسير
ck(html.includes("class=\"btns taf-share\"><button class=\"btn sm gold\" onclick=\"H.qShareImg(' + t.s + ',' + t.a + ')\">مشاركة كصورة</button>"), 'tafsir tab has share-as-image button');
ck(html.includes("if(!taf && state.taf && state.taf.key === key && state.taf.text) taf = state.taf.text;"), 'qShareImg reads state.taf');

// 4) الترجمات الميتة والمكررة في Q109_TRANS_FALLBACK
{
  const m = html.match(/const Q109_TRANS_FALLBACK = \[([\s\S]*?)\n\];/);
  ck(!!m, 'Q109_TRANS_FALLBACK found');
  if (m) {
    const ids = [...m[1].matchAll(/\{ id: (\d+),/g)].map(x => Number(x[1]));
    ck(ids.length > 50, 'fallback has many translations (' + ids.length + ')');
    for (const dead of [159, 160, 165, 166]) ck(!ids.includes(dead), 'dead fallback translation ' + dead + ' removed');
    ck(new Set(ids).size === ids.length, 'fallback ids unique (no duplicate 79)');
    const c79 = (m[1].match(/\{ id: 79,/g) || []).length;
    ck(c79 === 1, 'id 79 appears once in fallback (' + c79 + ')');
  }
}

// 5) DATA.imgBase الميتة محذوفة
ck(!html.includes('imgBase('), 'DATA.imgBase removed completely');

// 6) البحث: لا يعرض «جرّب كلمة أدق» عند 80 بالضبط
ck(html.includes('if(ok){ out.push(it); if(out.length > 80) break; }'), 'search collects up to 81 to detect more');
ck(html.includes('S.more = S.res.length > 80;'), 'search sets more flag from real count');
ck(html.includes("S.more ? ('أول ' + toArabicNum(S.res.length) + ' نتيجة — جرّب كلمة أدق')"), 'search hint depends on more flag');
ck(!html.includes('S.res.length >= 80 ?'), 'old >=80 heuristic gone');
{
  // simulate the exact logic: 80 results total => more=false; 81+ => more=true & list 80
  const apply = (all) => { let res = all.slice(0, 81); const more = res.length > 80; if (more) res = res.slice(0, 80); return { res, more }; };
  const a = apply(Array.from({ length: 80 }, (_, i) => i));
  ck(a.res.length === 80 && a.more === false, 'exactly 80 => no more hint');
  const b = apply(Array.from({ length: 95 }, (_, i) => i));
  ck(b.res.length === 80 && b.more === true, 'more than 80 => hint shown with 80 items');
}

// 7) مراجعة الواجهة: النسب، أزرار de-mini، الشرط، الصفوف، التسميات، النصوص، التباين
ck(!html.includes('const pct = Math.max(2, Math.min(100, Math.round(pagesRead.length'), 'home pct has no 2% floor');
ck(!html.includes('var pct = Math.max(2, Math.min(100, Math.round(pagesRead.length'), 's7 home pct has no 2% floor');
ck(!html.includes('const pct = Math.max(2, Math.min(100, Math.round(today.length'), 'wird pct has no 2% floor');
ck(!html.includes('style="width:34px;height:34px;font-size:13px"'), 'deSpeakRate inline 34px removed');
ck(!html.includes('style="width:32px;height:32px;font-size:12px"'), 'deExamRate inline 32px removed');
ck(!html.includes('style="width:32px;height:32px"'), 'deWeekToggle inline 32px removed');
ck(html.includes('aria-label="\'+esc(rb[0])+\': \'+toArabicNum(v)+\' من ٥"'), 'deSpeakRate has aria-label');
ck(html.includes("h += '<div id=\"mkxMain\">'"), 'dead mkx-main class removed');
ck(!html.includes('class="mkx-main"'), 'mkx-main class gone');
ck(!html.includes('class="lk-wrap"'), 'lk-wrap class gone');
ck(!html.includes('class="s7-audbtn"') && !html.includes('s7-spk s7-audbtn'), 's7-audbtn class gone');
ck(!html.includes('class="vc-lisword"'), 'vc-lisword class gone');
ck(html.includes("cur = (state.qtab === 'manhaj') ? 'q:manhaj' : ((state.qtab === 'mushaf' || !state.qtab) ? 'q:mushaf' : '');"), 'navHtml only highlights mushaf on mushaf tab');
ck((html.match(/role="button" tabindex="0"/g) || []).length >= 5, 'chapter/usul rows are keyboard buttons');
ck(!html.includes('onclick="H.deLessonTab(\\\'listen\\\')" style="display:none"'), 'hidden empty button removed');
ck(!html.includes('(محفوظ في localStorage)'), 'localStorage wording replaced');
ck(!html.includes('(Web Speech)'), 'Web Speech wording replaced');
ck(html.includes("'الدروس الجانبية', sideSub, bundleReady ? s7Pct(dg.passed + dk.passed + nu.passed, dg.total + dk.total + nu.total) : 0, \"H.go('sections')\""), 'side-lessons card routes to sections');
ck(html.includes("html.light .mkx-pbeats b{color:var(--accent2) !important}"), 'light-theme madd label contrast rule');
ck(html.includes('data-tj="'), 'tajweed spans carry data-tj for light contrast');
ck(html.includes('html.light .tj[data-tj="i"]'), 'light-theme tajweed contrast rules present');
ck(html.includes("function v9SetRow(title, sub, control){\nif(control && control.indexOf('aria-label') < 0"), 'v9SetRow auto-labels switches');
ck(html.includes('aria-label="القفل التلقائي"') && html.includes('aria-label="شاشة البداية"'), 'settings selects labelled');
ck(html.includes('aria-label="مصدر التفسير"'), 'tafsir source select labelled');
ck(html.includes('aria-label="مصدر التفسير"') && html.includes('aria-label="طبعة المصحف"'), 'mushaf settings labels present');

// 8) تشغيل التطبيق: تبويب التفسير يعرض زر المشاركة + فحص عدم وجود أخطاء إقلاع
{
  const loaded = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-20' });
  ck(!loaded.evalError, 'app boots (' + (loaded.evalError || 'ok') + ')');
  const A = loaded.api;
  if (A) {
    A.state.unlocked = true; A.state.view = 'quran'; A.state.qtab = 'tafsir';
    A.state.curPage = null; A.state.page = 1;
    A.render();
    A.state.curPage = { number: 1, ayahs: [{ number: 1, numberInSurah: 1, surah: { number: 1 }, text: 'بِسْمِ اللَّهِ' }] };
    A.state.taf = { s: 1, a: 1, text: 'نص التفسير التجريبي للآية', key: '1:1', loading: false, err: '', cache: {} };
    A.render();
    const out = globalThis.document.querySelector('#app').innerHTML || '';
    ck(out.includes('مشاركة كصورة'), 'tafsir tab renders share-as-image button');
    ck(out.includes('H.qShareImg(1,1)'), 'share button calls qShareImg with current ayah');
    ck(out.includes('aria-label="مصدر التفسير"'), 'rendered tafsir source select has aria-label');
  }
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
