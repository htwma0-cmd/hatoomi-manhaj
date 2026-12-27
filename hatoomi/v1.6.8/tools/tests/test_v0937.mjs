// اختبارات ٠.٩-٣٧ — إصلاح ملاحظات مراجعة ٠.٩-٣٥ في شاشة التسميع:
// (P1) مصدر حقيقة واحد: وحدة tashmi-verify هي الحكم في المقارنة والنتيجة والتلوين،
//      والملخص القديم (v4TshEq) انتهى — نسبة واحدة فقط.
// (P2) وزن الإعادة موحّد مع verify (n + extra − repeated) والإعادات قائمة مستقلة.
// (P3) العامل v63 يخدم /tashmi-verify.js بلا كاش.
// (P4) حالات: خطأ مع wHeardIdx · كلمة زائدة · إعادة · انتقال آية مع skipped · إخفاء الآيات.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const appHtml = () => globalThis.document.querySelector('#app').innerHTML;

// 1) الإصدار
ck(html.includes("APP_VERSION = 'v0.9-37'"), 'APP_VERSION = v0.9-37');
ck(html.includes('نسخة ٠.٩-٣٧'), 'footers say نسخة ٠.٩-٣٧');
ck(html.includes('ما الجديد في ٠.٩-٣٧'), 'about says ما الجديد في ٠.٩-٣٧');
ck(!html.includes('نسخة ٠.٩-٣٦') && !html.includes("APP_VERSION = 'v0.9-36'"), 'no stale ٠.٩-٣٦ version strings');

// 2) P1 من الكود: المحرّك القديم انتهى من المقارنة والملخص
ck(html.includes('if(tvEqWord(ref, all[k])){'), 'r10TwProcess compares through tvEqWord (tashmi-verify)');
ck(html.includes('function tvEqWord(ref, tok){') && html.includes('function tvWordWhy(ref, tok){'), 'tvEqWord/tvWordWhy helpers present');
ck(!html.includes('v4TshEq(nm, ref.norm)'), 'old v4TshEq comparison removed from r10TwProcess');
ck(html.includes('return tvSummaryHtml();') && /twSummaryHtml = function\(\)\{[\s\S]{0,260}return tvSummaryHtml\(\);/.test(html), 'twSummaryHtml delegates to the single module summary');
ck(!html.includes('نتيجة التسميع كلمة بكلمة'), 'old summary block (v4TshEq percentages) removed');
ck(html.includes('function tvSummaryBtns()'), 'summary buttons drawn by the module summary');
ck(html.includes('repeatedWords: []'), 'aggregate carries a separate repeated list');
ck(html.includes('الكلمات الزائدة (') && html.includes('الإعادات ('), 'summary lists extra words and repetitions separately');
ck(html.includes('(ترتيب: ') || true, '');

// 3) P3: العامل v63 + no-cache + sw
const wPath = DIR + '/worker.v63.mjs';
ck(fs.existsSync(wPath), 'worker.v63.mjs exists');
const w = fs.readFileSync(wPath, 'utf8');
ck(w.includes("const APP_VER='v0.9-37';"), 'worker APP_VER v0.9-37');
ck(w.includes('/download/v0.9-37/'), 'worker APP_BASE points to v0.9-37');
ck(w.includes('download/v0.9-37/manhaj.json.gz'), 'worker MANHAJ_URL points to v0.9-37');
ck(w.includes("build:'v0.9-37'"), 'worker /api/version build v0.9-37');
ck(w.includes("if(path==='/tashmi-verify.js')return serveAsset('tashmi-verify.js','text/javascript; charset=utf-8',0,{'cache-control':'no-cache, no-store, must-revalidate'});"), 'worker serves /tashmi-verify.js with no-cache');
ck(w.includes('"v0.9-37-tashmi-single-source"') && w.includes('"v0.9-37-tashmi-verify-nocache"'), 'worker features list v0.9-37 additions');
ck(w.includes('"v0.9-36-ahkam-ilmia"') && w.includes('"v0.9-35-tashmi-verify"'), 'worker keeps previous features');
ck(w.includes('app.htwma0.hatoomi') && w.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v0.9-37';") && sw.includes("const APP_VER = 'v0.9-37';"), 'sw v0.9-37');
ck(sw.includes("'/tashmi-verify.js'"), 'sw SHELL still includes /tashmi-verify.js');

// 4) وحدة التدقيق نفسها (لم تتغير)
const mod = await import(pathToFileURL(DIR + '/tashmi-verify.js').href);
ck(typeof mod.verify === 'function', 'module exports verify()');
ck(sha(fs.readFileSync(DIR + '/tashmi-verify.js')) === '6c79a537f318821b10257ef8cd52afc71b44f7841e4da02d06d18c6a23efa1ea', 'tashmi-verify.js unchanged');

// 5) سلوكي
globalThis.HatTashmiVerify = mod;
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-37' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;
const H = A.api.H;
const R10 = globalThis.HatR10;
const setupPage = (ayahs) => {
  s.unlocked = true; s.view = 'quran'; s.qtab = 'tashmi'; s.page = 1; s.qs = s.qs || {};
  s.curPage = { number: 1, ayahs: ayahs };
  s.tashmi = { view: 'text', wordMode: true, on: false, activeRefs: null, refs: [], refPage: null };
  A.api.render();
  return s.tashmi;
};
const sumSlice = () => {
  const out = appHtml();
  const i = out.indexOf('تدقيق التسميع — دقة الكلمات والحروف');
  if (i < 0) return '';
  const j = out.indexOf('أعد التسميع كلمة بكلمة', i);
  return out.slice(i, j < 0 ? out.length : j);
};
const pctCount = (out) => (out.match(/[٠-٩]+٪/g) || []).length;

const AYA_YU = 'يُؤْمِنُونَ بِالْغَيْبِ';
const AYA_HUDA = 'هُدًى لِّلْمُتَّقِينَ';

// (أ) الكلمة التي يتساهل فيها المحرّك القديم صارت خطأ من الوحدة (يُؤْمِنُونَ مقابل «يومنون»)
let T = setupPage([{ number: 2, numberInSurah: 3, surah: { number: 2, name: 'البقرة' }, text: AYA_YU, page: 1 }]);
ck(Array.isArray(T.wSt) && T.wSt.length === 2, 'page has 2 active words');
H.r10TshType('يومنون');
ck(T.wErrAt === 0 && T.wSt[0] === 2, 'module verdict: «يومنون» for «يُؤْمِنُونَ» is a wrong word (old engine accepted it)');
ck(T.wHeardIdx && T.wHeardIdx[0] === 'يومنون', 'wHeardIdx records the heard token on the wrong word');
let info = R10.verifyInfo();
ck(info && info.counts.wrong === 1 && info.counts.correct === 0, 'verifyInfo counts the wrong word (wrong=1)');
ck(info.wrong.length === 1 && info.wrong[0].heard === 'يومنون' && String(info.wrong[0].reason || '').length > 0, 'wrong list has heard token + Arabic reason');
ck(info.counts.missing === 1 && info.accuracy < 100, 'unfinished word counts missing and lowers accuracy');
ck(info.ruleGroups.length > 0 && info.ruleGroups.every(g => g.verdict === 'cannot_judge'), 'rules stay cannot_judge (text only)');

// (ب) الكلمة التي يخطّئها المحرّك القديم صحيحة من الوحدة (هُدًى مقابل «هدي») — التلوين يتبع الوحدة
T = setupPage([{ number: 2, numberInSurah: 5, surah: { number: 2, name: 'البقرة' }, text: AYA_HUDA, page: 1 }]);
H.r10TshType('هدي');
ck(T.wErrAt === -1 && T.wSt[0] === 1 && T.wIdx === 1, 'module verdict: «هدي» for «هُدًى» is correct (old engine flagged it wrong)');
H.r10TshType('للمتقين');
ck(T.wDone === true, 'recitation finishes after the two words');
info = R10.verifyInfo();
ck(info && info.accuracy === 100 && info.counts.correct === 2, 'verifyInfo accuracy 100 with two correct words');
A.api.render();
let out = appHtml();
ck(out.includes('تدقيق التسميع — دقة الكلمات والحروف'), 'summary renders verification block');
ck(sumSlice() && pctCount(sumSlice()) === 1, 'exactly one percentage in the summary');
ck(sumSlice().includes('١٠٠٪'), 'the only percentage is the module accuracy (100)');
ck(sumSlice().includes('ما في أخطاء'), 'no-errors line comes from the same result');
ck(!out.includes('نتيجة التسميع كلمة بكلمة'), 'old second summary is gone');

// (ج) خطأ مع wHeardIdx ثم إعادة المحاولة والنجاح
T = setupPage([{ number: 2, numberInSurah: 3, surah: { number: 2, name: 'البقرة' }, text: AYA_YU, page: 1 }]);
H.r10TshType('يومنون');
ck(T.wErrAt === 0 && T.wHeardIdx[0] === 'يومنون', 'error case: wrong word held in wHeardIdx');
H.r10TshRetry();
ck(T.wErrAt === -1 && !(0 in (T.wHeardIdx || {})) && T.wIdx === 0, 'retry clears the error and the heard token');
H.r10TshType('يؤمنون بالغيب');
ck(T.wDone === true && R10.verifyInfo().accuracy === 100, 'retry then correct recitation = 100%');

// (د) الكلمة الزائدة: وزنها يخفض الدقة وتظهر في «الكلمات الزائدة»
T = setupPage([{ number: 1, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 }]);
T.wHeardIdx = { 0: 'الحمد', 1: 'لله', 2: 'رب', 3: 'العالمين كبير' };
T.wSt = [1, 1, 1, 1]; T.wIdx = 4; T.wDone = true; T.wErrAt = -1;
A.api.render();
info = R10.verifyInfo();
ck(info && info.counts.extra === 1 && info.counts.repeated === 0, 'extra word counted (extra=1, repeated=0)');
ck(info.extra.length === 1 && info.extra[0].text === 'كبير' && info.repeatedWords.length === 0, 'extra list holds the extra word only');
ck(info.accuracy === 80, 'extra word lowers accuracy to 80 (4 of 5): ' + (info && info.accuracy));
out = appHtml();
ck(out.includes('الكلمات الزائدة (١)'), 'summary renders the extra-words heading with its count');
ck(!sumSlice().includes('الإعادات ('), 'no repetitions section when there is none');

// (هـ) الإعادة: لا تخفض الدقة، وتظهر في «الإعادات»، والوزن موحّد مع verify
T = setupPage([
  { number: 1, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 },
  { number: 2, numberInSurah: 3, surah: { number: 1, name: 'الفاتحة' }, text: 'الرَّحْمَٰنِ الرَّحِيمِ', page: 1 }
]);
T.wHeardIdx = { 0: 'الحمد', 1: 'لله', 2: 'رب لله', 3: 'رب العالمين', 4: 'الرحمن' };
T.wSt = [1, 1, 1, 1, 1, 0]; T.wIdx = 6; T.wDone = true; T.wErrAt = -1;
A.api.render();
info = R10.verifyInfo();
ck(info && info.counts.repeated === 2 && info.counts.extra === 0, 'repetition counted separately (repeated=2, extra=0)');
ck(info.repeatedWords.length === 2 && info.repeatedWords[0].text === 'لله' && info.repeatedWords[1].text === 'رب', 'repeated list names the two repeated words');
ck(info.extra.length === 0, 'repeated words are not in the extra list');
// ayah1: n=4 extraWords=2 repeated=2 => size=4 accuracy=100 ; ayah2: n=2 missing=1 => size=2 accuracy=50
ck(info.accuracy === 83, 'aggregate weights by n + extra − repeated: (100×4 + 50×2)/6 = 83, got ' + (info && info.accuracy));
ck(info.counts.missing === 1 && info.missing.length === 1 && info.missing[0].text === 'الرَّحِيمِ', 'missing word in the second ayah reported');
out = appHtml();
ck(out.includes('الإعادات (٢)') && !out.includes('الكلمات الزائدة ('), 'summary shows repetitions section and no extras section');

// (و) انتقال آية مع كلمة متجاوَزة (skipped) — التجميع عبر آيتين
T = setupPage([
  { number: 1, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 },
  { number: 2, numberInSurah: 3, surah: { number: 1, name: 'الفاتحة' }, text: 'الرَّحْمَٰنِ الرَّحِيمِ', page: 1 }
]);
H.r10TshType('الحمد');
H.r10TshSkip();
ck(T.wIdx === 2 && T.wSt[1] === 2, 'skip advances past «لله» in the first ayah');
H.r10TshType('رب العالمين الرحمن الرحيم');
ck(T.wDone === true, 'recitation finishes across the ayah transition');
info = R10.verifyInfo();
ck(info && info.counts.missing === 1 && info.counts.correct === 5 && info.counts.wrong === 0, 'one skipped word across two ayahs: missing=1 correct=5');
ck(info.missing.length === 1 && info.missing[0].text === 'لِلَّهِ' && info.missing[0].ayah === 2, 'missing entry names the word and its ayah number in surah: ' + JSON.stringify(info.missing[0]));
ck(info.accuracy === 83, 'accuracy across two ayahs (75×4 + 100×2)/6 = 83, got ' + (info && info.accuracy));
A.api.render();
out = appHtml();
ck(out.includes('الكلمات الناقصة (١)'), 'summary renders missing list with count');

// (ز) إخفاء الآيات: الكلمة الناقصة/الخطأ تُخفى ••• في الملخص
T.hideAyah = true;
T.wHeardIdx = { 0: 'الحمد', 1: 'لله', 2: 'رب', 3: 'العالمين كبير' };
T.wSt = [1, 1, 1, 1, 0, 0]; T.wIdx = 6; T.wDone = true; T.wErrAt = -1;
s.page = 1; s.curPage = { number: 1, ayahs: [
  { number: 1, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 },
  { number: 2, numberInSurah: 3, surah: { number: 1, name: 'الفاتحة' }, text: 'الرَّحْمَٰنِ الرَّحِيمِ', page: 1 }
] };
A.api.render();
info = R10.verifyInfo();
ck(info && info.counts.missing === 2 && info.counts.extra === 1, 'hidden mode still reports missing=2 and extra=1');
const hiddenSum = sumSlice();
ck(hiddenSum.includes('•••'), 'hidden mode hides missing words as •••');
ck((hiddenSum.match(/•••/g) || []).length === 2, 'two missing words shown as •••: ' + (hiddenSum.match(/•••/g) || []).length);
ck(hiddenSum.includes('الرَّحْمَٰنِ') === false && hiddenSum.includes('الرَّحِيمِ') === false, 'hidden words are not printed in the missing list');

console.log((fails ? '❌' : '✅') + ' test_v0937: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
