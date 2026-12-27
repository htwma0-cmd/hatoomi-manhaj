// اختبارات ١.٠.٠ — إصلاح عاجل (hotfix) لـ٠.٩-٣٨ + بداية الترقيم الاحترافي:
// (1) الإصدار: APP_VERSION = 'v1.0.0' · sw.js SHELL_VER hatoomi-shell-v1.0.0 / APP_VER v1.0.0 ·
//     worker.v65.mjs APP_BASE/MANHAJ_URL/APP_VER/build = v1.0.0 + ميزة v1.0.0-hotfix.
// (2) P0: `tshModeSegHtml` كان محذوف الإعلان في ٠.٩-٣٨ وبقيت له إسناداتها → ReferenceError في strict mode
//     يوقف التطبيق كله. الآن: إعلان `function tshModeSegHtml(){ return ''; }` قبل الإسناد.
// (3) فحص ساكن يحرس من نفس الغلط: أي `NAME = function...` بلا إعلان `function/var/let/const NAME`.
// (4) سلوكي: تلوين التسميع (٢:٢ كاملة وجزئية) وفتح «الأحكام العلمية» لا يرميان خطأ.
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
ck(html.includes("const APP_VERSION = 'v1.0.0';"), 'APP_VERSION = v1.0.0');
ck(!html.includes("APP_VERSION = 'v0.9-38'"), 'no old APP_VERSION');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v1.0.0';") && sw.includes("const APP_VER = 'v1.0.0';"), 'sw.js v1.0.0');
const wPath = DIR + '/worker.v65.mjs';
ck(fs.existsSync(wPath), 'worker.v65.mjs exists');
const w = fs.readFileSync(wPath, 'utf8');
ck(w.includes("const APP_VER='v1.0.0';"), 'worker APP_VER v1.0.0');
ck(w.includes("const APP_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.0.0/';"), 'worker APP_BASE points to v1.0.0');
ck(w.includes('download/v1.0.0/manhaj.json.gz'), 'worker MANHAJ_URL points to v1.0.0');
ck(w.includes("build:'v1.0.0'"), 'worker /api/version build v1.0.0');
ck(w.includes('"v1.0.0-hotfix"'), 'worker features include v1.0.0-hotfix');
ck(w.includes('"v0.9-38-ahkam-offline"') && w.includes('"v0.9-37-tashmi-single-source"') && w.includes('"v0.9-36-ahkam-ilmia"'), 'worker keeps previous features');
ck(w.includes("if(path==='/tashmi-verify.js')return serveAsset('tashmi-verify.js','text/javascript; charset=utf-8',0,{'cache-control':'no-cache, no-store, must-revalidate'});"), 'worker keeps no-cache tashmi-verify route');
ck(w.includes('app.htwma0.hatoomi') && w.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');
ck(fs.existsSync(DIR + '/CHANGELOG.md') && fs.readFileSync(DIR + '/CHANGELOG.md', 'utf8').includes('1.0.0'), 'CHANGELOG.md has 1.0.0');

// 2) P0 من الكود: الإعلان موجود وقبل الإسناد
const iDecl = html.indexOf('function tshModeSegHtml(){ return \'\'; }');
const iAsgn = html.indexOf('tshModeSegHtml = function(){ return \'\'; };');
ck(iDecl > 0, 'tshModeSegHtml is declared again');
ck(iAsgn > 0, 'tshModeSegHtml assignment still present');
ck(iDecl > 0 && iAsgn > 0 && iDecl < iAsgn, 'declaration comes before the assignment');
ck(html.indexOf('const APP_VERSION') < iDecl, 'declaration sits after APP_VERSION');

// 3) حارس ساكن: لا إسناد `NAME = function…` بلا إعلان (نفس صنف غلط ٠.٩-٣٨)
const lines = html.split('\n');
const undeclared = [];
for (let i = 0; i < lines.length; i++) {
  const m = /^([A-Za-z_$][\w$]*)\s*=\s*(function\b|\{)/.exec(lines[i]);
  if (!m) continue;
  const name = m[1];
  const re = new RegExp('(?:function\\s+' + name + '\\s*\\(|(?:var|let|const)\\s+' + name + '\\b)');
  if (!re.test(html)) undeclared.push(name + ' (line ' + (i + 1) + ')');
}
ck(undeclared.length === 0, 'no undeclared top-level assignment (would throw ReferenceError in strict mode): ' + undeclared.slice(0, 5).join(', '));

// 4) سلوكي: التطبيق يحمل بلا خطأ، والتسميع والأحكام يعملان
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v1.0.0' });
ck(!A.evalError, 'app loads without error: ' + (A.evalError || ''));
const H = A.api.H;
const s = A.api.state;
// Node vm لا يرمي دائمًا عند الإسناد لمتغير غير معلن — الضمانة فحص ساكن + إثبات نمط strict هنا
let strictThrew = false;
try { new Function('"use strict"; __probeUndeclared = function(){ return ""; };')(); } catch (e) { strictThrew = (e instanceof ReferenceError); }
ck(strictThrew, 'strict mode rejects an undeclared assignment (the 0.9-38 failure mode)');

const mod = await import(pathToFileURL(DIR + '/tashmi-verify.js').href);
ck(sha(fs.readFileSync(DIR + '/tashmi-verify.js')) === '6c79a537f318821b10257ef8cd52afc71b44f7841e4da02d06d18c6a23efa1ea', 'tashmi-verify.js unchanged');
globalThis.HatTashmiVerify = mod;
const R10 = globalThis.HatR10;

const setupPage = (ayahs) => {
  s.unlocked = true; s.view = 'quran'; s.qtab = 'tashmi'; s.page = 2; s.qs = s.qs || {};
  s.curPage = { number: 2, ayahs: ayahs };
  s.tashmi = { view: 'text', wordMode: true, on: false, activeRefs: null, refs: [], refPage: null, hideAyah: false };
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

// (أ) التلوين: ٢:٢ فيها علامتا وقف منفصلتان — ٧ كلمات محفوظة والتدقيق ١٠٠٪
const AYA_22 = 'ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًۭى لِّلْمُتَّقِينَ';
let T = setupPage([{ number: 9, numberInSurah: 2, surah: { number: 2, name: 'البقرة' }, text: AYA_22, page: 2 }]);
ck(Array.isArray(T.wSt) && T.wSt.length === 7, '2:2 has 7 kept words: ' + (T.wSt || []).length);
let threw = false;
try { H.r10TshType('ذلك الكتاب لا ريب فيه هدى للمتقين'); } catch (e) { threw = true; }
ck(!threw, 'typing 2:2 word by word does not throw');
ck(T.wDone === true, 'reciting 2:2 finishes');
let info = R10.verifyInfo();
ck(info && info.accuracy === 100 && info.counts.correct === 7, '2:2 verify accuracy 100 with 7 correct: ' + JSON.stringify(info && info.counts));
ck(T.wSt.every(x => x === 1), '2:2 word colours all green: ' + JSON.stringify(T.wSt));
threw = false;
try { A.api.render(); } catch (e) { threw = true; }
ck(!threw, 'summary render does not throw');
let out = appHtml();
ck(out.includes('تدقيق التسميع — دقة الكلمات والحروف') && sumSlice().includes('١٠٠٪'), '2:2 summary shows 100%');

// (ب) جزئي: أول ٥ كلمات — الخامسة «فِيهِ» خضراء والباقي ناقص
T = setupPage([{ number: 9, numberInSurah: 2, surah: { number: 2, name: 'البقرة' }, text: AYA_22, page: 2 }]);
H.r10TshType('ذلك الكتاب لا ريب فيه');
ck(T.wIdx === 5, 'five words heard');
info = R10.verifyInfo();
ck(info && info.counts.correct === 5 && info.counts.missing === 2, 'partial 2:2: correct=5 missing=2: ' + JSON.stringify(info && info.counts));
ck(JSON.stringify(T.wSt) === JSON.stringify([1, 1, 1, 1, 1, 0, 0]), 'colours follow the verify indices: ' + JSON.stringify(T.wSt));
T.wDone = true;
threw = false;
try { A.api.render(); } catch (e) { threw = true; }
ck(!threw, 'partial summary render does not throw');
ck(sumSlice().includes('الكلمات الناقصة (٢)'), 'summary lists the two missing words');

// (ج) فتح «الأحكام العلمية» لا يرمي
const tj = JSON.parse(fs.readFileSync(DIR + '/tajweed-content.json', 'utf8'));
s.unlocked = true; s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'ahkam';
threw = false;
try { H.ahkApply(tj); H.ahkFilter(''); A.api.render(); } catch (e) { threw = true; }
ck(!threw, 'opening the ahkam section does not throw');
out = appHtml();
ck(out.includes('الأحكام العلمية للتجويد') && out.includes('id="ahkQ"'), 'ahkam section renders');
ck((out.match(/<details class="ahk-rule"/g) || []).length === 24, 'all 24 rulings render');

console.log((fails ? '❌' : '✅') + ' test_v1000: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
