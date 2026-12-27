// اختبارات ٠.٩-٣٥ — تدقيق التسميع بوحدة tashmi-verify.js (ES module):
// وحدة التدقيق في مجلد الهدف + استيرادها في شاشة التسميع + عرض دقة الكلمات (٪)
// والكلمات الناقصة/الزائدة/الخطأ + «لا يمكن الحكم» لأحكام التجويد (بلا قياس صوتي)
// + خدمة العامل /tashmi-verify.js وsw يخزنها.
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
ck(html.includes("APP_VERSION = 'v0.9-35'"), 'APP_VERSION = v0.9-35');
ck(html.includes('نسخة ٠.٩-٣٥'), 'footers say نسخة ٠.٩-٣٥');
ck(html.includes('ما الجديد في ٠.٩-٣٥'), 'about says ما الجديد في ٠.٩-٣٥');
ck(!html.includes('نسخة ٠.٩-٣٤') && !html.includes("APP_VERSION = 'v0.9-34'"), 'no stale ٠.٩-٣٤ version strings');

// 2) وحدة التدقيق في مجلد الهدف مطابقة لملف المستخدم
const modPath = DIR + '/tashmi-verify.js';
ck(fs.existsSync(modPath), 'tashmi-verify.js exists in target dir');
ck(fs.existsSync(DIR + '/tashmi-verify.test.mjs'), 'tashmi-verify.test.mjs exists in target dir');
ck(fs.existsSync(DIR + '/tashmi-verify.js') && sha(fs.readFileSync(modPath)) === '6c79a537f318821b10257ef8cd52afc71b44f7841e4da02d06d18c6a23efa1ea', 'tashmi-verify.js sha256 matches delivered file');
ck(sha(fs.readFileSync(DIR + '/tashmi-verify.test.mjs')) === '4da5d4ec9a33b43cf6b76071a110b3ace5f79de967f9a367ce1ccbde17699087', 'tashmi-verify.test.mjs sha256 matches delivered file');

// 3) استيراد الوحدة كـ ES module (Node) والتحقق من واجهتها
const mod = await import(pathToFileURL(modPath).href);
ck(typeof mod.verify === 'function', 'module exports verify()');
ck(typeof mod.expectedChecks === 'function', 'module exports expectedChecks()');
const AYA1 = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const r1 = mod.verify(AYA1, 'بسم الله الرحمن الرحيم');
ck(r1.accuracy === 100 && r1.counts.correct === 4 && r1.counts.missing === 0, 'verify: full correct transcript = 100% (4 words)');
ck(r1.violations.length === 0 && r1.words.flatMap(w => w.rules).every(x => x.verdict === 'cannot_judge'), 'verify: text-only rules are all cannot_judge (never ok/violation)');
ck(r1.words.flatMap(w => w.rules).some(x => String(x.reason || '').includes('لا يمكن الحكم')), 'verify: cannot_judge reason says لا يمكن الحكم');
const rMissing = mod.verify('الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', 'الحمد رب العالمين');
ck(rMissing.counts.missing === 1 && rMissing.missingWords.length === 1 && rMissing.accuracy < 100, 'verify: missing word detected with accuracy drop');
const rExtra = mod.verify(AYA1, 'بسم الله الرحمن الرحيم زائد');
ck(rExtra.counts.extra === 1 && rExtra.extraWords.length === 1, 'verify: extra word detected');

// 4) ربط الوحدة في index.html (استيراد + حفظ المسموع + العرض)
ck(html.includes("import('/tashmi-verify.js')"), 'index imports /tashmi-verify.js as a module');
ck(html.includes('window.HatTashmiVerify') && html.includes('function tvEnsure()') && html.includes('function tvCollect()') && html.includes('function tvSummaryHtml()'), 'index has verify module loader and collect/summary functions');
ck(html.includes('T.wHeardIdx[idx] = all[k];'), 'r10TwProcess records heard tokens per word index');
ck(html.includes('wHeardIdx: {}'), 'twDefaults initialises wHeardIdx');
ck(/r10TashmiAfterRender\(\)\{[\s\S]{0,120}tvEnsure\(\)/.test(html), 'r10TashmiAfterRender calls tvEnsure');
ck(html.includes('تدقيق التسميع — دقة الكلمات والحروف') && html.includes('الكلمات الناقصة') && html.includes('الكلمات الزائدة') && html.includes('الكلمات الخطأ'), 'summary labels: accuracy + missing/extra/wrong');
ck(html.includes("g.verdict === 'cannot_judge' ? 'لا يمكن الحكم'"), 'summary prints لا يمكن الحكم for cannot_judge rules');
ck(html.includes('<style id="v935-tv-css">'), 'CSS block v935-tv-css present');

// 5) سلوكي: شاشة التسميع تعرض التدقيق بعد التسميع (وحدة مضخّة كـ window.HatTashmiVerify)
globalThis.HatTashmiVerify = mod;
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-35' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;
const H = A.api.H;
s.unlocked = true; s.view = 'quran'; s.qtab = 'tashmi'; s.page = 1; s.qs = s.qs || {};
s.curPage = { number: 1, ayahs: [{ number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة' }, text: AYA1, page: 1 }] };
s.tashmi = { view: 'text', wordMode: true, on: false, activeRefs: null, refs: [], refPage: null };
A.api.render();
const T = s.tashmi;
ck(Array.isArray(T.wSt) && T.wSt.length === 4, 'tashmi page has 4 active words');

// (أ) تسميع صحيح كامل → 100٪
H.r10TshType('بسم الله الرحمن الرحيم');
ck(T.wDone === true, 'full correct recitation finishes (wDone)');
let info = globalThis.HatR10.verifyInfo();
ck(info && info.accuracy === 100, 'verifyInfo accuracy = 100: ' + (info && info.accuracy));
ck(info && info.counts.correct === 4 && info.counts.missing === 0 && info.counts.wrong === 0 && info.counts.extra === 0, 'verifyInfo counts correct=4 missing/wrong/extra=0');
ck(info && info.ruleGroups.length > 0 && info.ruleGroups.every(g => g.verdict === 'cannot_judge'), 'verifyInfo rule groups are cannot_judge');
ck(info && info.ruleGroups.some(g => g.kind === 'madd'), 'verifyInfo includes madd rule group');
ck(info && typeof info.notice === 'string' && info.notice.includes('الأحكام'), 'verifyInfo carries the notice about audio measurement');
A.api.render();
let out = appHtml();
ck(out.includes('تدقيق التسميع — دقة الكلمات والحروف'), 'summary renders the verification block');
ck(out.includes('لا يمكن الحكم'), 'summary renders لا يمكن الحكم');
ck(out.includes('أحكام التجويد'), 'summary renders tajweed rules section');
ck(out.includes('طول المد لا يظهر في النص المكتوب'), 'summary shows why madd cannot be judged');
ck(out.includes('٪'), 'summary shows a percentage');

// (ب) كلمة متجاوَزة → تنقص الدقة وتظهر «الكلمات الناقصة»
H.r10TshReset();
ck(T.wDone === false && T.wIdx === 0, 'reset clears session');
H.r10TshType('بسم');
H.r10TshSkip();
H.r10TshType('الرحمن الرحيم');
ck(T.wDone === true, 'recitation with skipped word finishes');
info = globalThis.HatR10.verifyInfo();
ck(info && info.counts.missing === 1 && info.missing.length === 1, 'verifyInfo reports 1 missing word');
ck(info && info.accuracy === 75, 'accuracy drops to 75 with one missing of four: ' + (info && info.accuracy));
A.api.render();
out = appHtml();
ck(out.includes('الكلمات الناقصة'), 'summary renders missing words list');
ck(out.includes('آية ١'), 'missing word entry names the ayah');

// (ج) بلا وحدة محمّلة → لا انهيار (ملاحظة فقط)
delete globalThis.HatTashmiVerify;
H.r10TshReset();
ck(T.wDone === false, 'reset works without module');
let threw = false;
try { A.api.render(); } catch (e) { threw = true; }
ck(!threw, 'tashmi screen renders without module (no crash)');

// 6) sw.js: نسخة جديدة + كاش الوحدة + الفرع قبل معالج التنقل
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v0.9-35';"), 'sw SHELL_VER v0.9-35');
ck(sw.includes("const APP_VER = 'v0.9-35';"), 'sw APP_VER v0.9-35');
ck(/SHELL\s*=\s*\[[^\]]*'\/tashmi-verify\.js'/.test(sw), 'sw SHELL includes /tashmi-verify.js');
ck(sw.includes("url.pathname === '/tashmi-verify.js'"), 'sw has a branch for /tashmi-verify.js');
const iBranch = sw.indexOf("url.pathname === '/tashmi-verify.js'");
const iNav = sw.indexOf("if (req.mode === 'navigate')");
ck(iBranch > -1 && iNav > -1 && iBranch < iNav, 'sw module branch comes before navigate handler');
ck(sw.includes('FRAME_PAGES') && sw.includes("'/tajweed-audit.html'"), 'sw keeps v0.9-34 frame pages');

// 7) worker.v61: إصدار جديد + مسار /tashmi-verify.js text/javascript + ميزات جديدة والقديم باقٍ
const wPath = DIR + '/worker.v61.mjs';
ck(fs.existsSync(wPath), 'worker.v61.mjs exists');
const w = fs.readFileSync(wPath, 'utf8');
ck(w.includes("const APP_VER='v0.9-35';"), 'worker APP_VER v0.9-35');
ck(w.includes('/download/v0.9-35/'), 'worker APP_BASE points to v0.9-35');
ck(w.includes('download/v0.9-35/manhaj.json.gz'), 'worker MANHAJ_URL points to v0.9-35');
ck(w.includes("if(path==='/tashmi-verify.js')return serveAsset('tashmi-verify.js','text/javascript; charset=utf-8',3600);"), 'worker serves /tashmi-verify.js as text/javascript');
ck(w.includes("build:'v0.9-35'"), 'worker /api/version build v0.9-35');
ck(w.includes('"v0.9-35-tashmi-verify"') && w.includes('"v0.9-35-tashmi-verify-screen"'), 'worker features include v0.9-35');
ck(w.includes('"v0.9-34-cards-screen"') && w.includes('"v0.9-33-german-trainer"') && w.includes('"v0.9-32-design-lab"'), 'worker keeps previous features');
ck(w.includes("if(path==='/tajweed-audit.html')return serveAsset('tajweed-audit.html','text/html; charset=utf-8',3600);") && w.includes("if(path==='/design-lab.html')return serveAsset('design-lab.html','text/html; charset=utf-8',3600);"), 'worker keeps previous html routes');
ck(w.includes('app.htwma0.hatoomi') && w.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');

console.log((fails ? '❌' : '✅') + ' test_v0935: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
