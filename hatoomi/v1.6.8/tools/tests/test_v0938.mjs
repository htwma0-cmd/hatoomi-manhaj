// اختبارات ٠.٩-٣٨ — إصلاح ملاحظات مراجعة ٠.٩-٣٧:
// (1) P1: تلوين الكلمات لا ينزاح في الآيات التي فيها علامة وقف منفصلة (مثل ٢:٢ «رَيْبَ ۛ فِيهِ ۛ»)
//     — wi = عدّاد الكلمات المُبقاة فقط، مطابق لترقيم كلمات وحدة tashmi-verify.
// (2) P2: عند إخفاء الآيات تُخفى أيضًا حروف سبب الوحدة (why/reason) في قائمة الخطأ وبطاقة الخطأ.
// (3) حذف الكود الميت: twCounts · twSummaryHtml القديم · renderTashmiWordTab القديم · H.tshToggleHide/H.tshGoPage.
// (4) ملاحظة ٠.٩-٣٦: «الأحكام العلمية» — فهرس + بحث + «اطوِ الكل» + طيّ افتراضي + خدمة أوفلاين من كاش الـshell.
// (5) العامل v64 وsw v0.9-38.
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
ck(html.includes("APP_VERSION = 'v0.9-38'"), 'APP_VERSION = v0.9-38');
ck(html.includes('نسخة ٠.٩-٣٨'), 'footers say نسخة ٠.٩-٣٨');
ck(html.includes('ما الجديد في ٠.٩-٣٨'), 'about says ما الجديد في ٠.٩-٣٨');
ck(!html.includes('نسخة ٠.٩-٣٧') && !html.includes("APP_VERSION = 'v0.9-37'"), 'no stale ٠.٩-٣٧ version strings');

// 2) P1 من الكود: عدّاد الكلمات المُبقاة
ck(html.includes('let wc = 0;') && html.includes('const wi = wc++;'), 'tshBuildRefs numbers wi over kept words only');
ck(!html.includes('toks.forEach((raw, wi)=>{'), 'raw whitespace token index is not used as wi');
ck(html.includes('function tshBuildRefs(page, startAyah){'), 'tshBuildRefs still present');
ck(html.includes('groups[r.ayah].wiIdx[r.wi] = i;'), 'tvCollect still maps by r.wi');
ck(html.includes('var idx = it.wiIdx[(w.n || 0) - 1];'), 'verify word index (1-based → 0-based) still maps through wiIdx');

// 3) P2 من الكود: إخفاء السبب مع إخفاء الآيات
ck(html.includes("(!T.hideAyah && w.reason ? ' — ' + esc(w.reason) : '')"), 'wrong list hides the unit reason when hideAyah is on');
ck(html.includes("if(e.why && !T.hideAyah) hint += '<span class=\"said\">' + esc(e.why) + '</span>';"), 'error card hides e.why when hideAyah is on');

// 4) الكود الميت انتهى
ck(!html.includes('function twCounts('), 'old twCounts removed');
ck(html.includes("function tshModeSegHtml(){ return ''; }"), '1.0.0 hotfix: tshModeSegHtml declaration restored (the 0.9-38 removal broke the app)');
ck(!html.includes('H.tshToggleHide'), 'old H.tshToggleHide removed');
ck(!html.includes("'tshGoPage'"), 'old tshGoPage handler removed');
ck((html.match(/function twSummaryHtml\(/g) || []).length === 1, 'exactly one twSummaryHtml definition');
ck((html.match(/function renderTashmiWordTab\(/g) || []).length === 1, 'exactly one renderTashmiWordTab definition');
ck(html.includes('window.renderTashmiWordTab = renderTashmiWordTab;'), 'renderTashmiWordTab exposed to the app scope');
ck(!html.includes('function twSummaryHtml(){\nvar T = twS(); var C = twCounts();'), 'old summary body is gone');
ck(!html.includes('.tsh-errs{') && !html.includes('.tw-done{') && !html.includes('.tw-big{'), 'dead CSS of old tashmi UI removed');

// 5) الأحكام العلمية: من الكود
ck(html.includes("onclick=\"H.ahkCollapseAll()\"") && html.includes('>اطوِ الكل</button>'), 'collapse-all button present');
ck(html.includes('oninput="H.ahkFilter(this.value)"') && html.includes('id="ahkQ"'), 'search input wired to H.ahkFilter');
ck(html.includes('class="ahk-toc"') && html.includes('onclick="H.ahkJump('), 'index (toc) with jump buttons present');
ck(!html.includes('<details class="ahk-rule" open>'), 'rulings are collapsed by default');
ck(html.includes("els[i].removeAttribute('open')"), 'collapse-all clears open on every ruling');
ck(html.includes('function ahkNormQ(') && html.includes('function ahkHitText('), 'search normalizer helpers present');

// 6) العامل v64 + sw
const wPath = DIR + '/worker.v64.mjs';
ck(fs.existsSync(wPath), 'worker.v64.mjs exists');
const w = fs.readFileSync(wPath, 'utf8');
ck(w.includes("const APP_VER='v0.9-38';"), 'worker APP_VER v0.9-38');
ck(w.includes('/download/v0.9-38/'), 'worker APP_BASE points to v0.9-38');
ck(w.includes('download/v0.9-38/manhaj.json.gz'), 'worker MANHAJ_URL points to v0.9-38');
ck(w.includes("build:'v0.9-38'"), 'worker /api/version build v0.9-38');
ck(w.includes('"v0.9-38-tashmi-word-index"') && w.includes('"v0.9-38-tashmi-hidden-reason"') && w.includes('"v0.9-38-ahkam-index-search"') && w.includes('"v0.9-38-ahkam-offline"'), 'worker features list v0.9-38 additions');
ck(w.includes('"v0.9-37-tashmi-single-source"') && w.includes('"v0.9-36-ahkam-ilmia"'), 'worker keeps previous features');
ck(w.includes("if(path==='/tashmi-verify.js')return serveAsset('tashmi-verify.js','text/javascript; charset=utf-8',0,{'cache-control':'no-cache, no-store, must-revalidate'});"), 'worker keeps no-cache tashmi-verify route');
ck(w.includes('app.htwma0.hatoomi') && w.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v0.9-38';") && sw.includes("const APP_VER = 'v0.9-38';"), 'sw v0.9-38');
ck(sw.includes("'/tajweed-content.json'"), 'sw SHELL still includes /tajweed-content.json');
ck(sw.includes("url.pathname === '/api/tajweed-content'") && sw.includes("url.pathname === '/tajweed-content.json'"), 'sw routes both tajweed-content paths');
ck(/c0\.match\('\/tajweed-content\.json'\)/.test(sw) && sw.includes('if (hit) return hit;'), 'sw falls back to the shell copy of tajweed-content.json offline');
ck(sw.includes("'/tashmi-verify.js'"), 'sw keeps the tashmi-verify module route');

// 7) سلوكي
const mod = await import(pathToFileURL(DIR + '/tashmi-verify.js').href);
ck(typeof mod.verify === 'function', 'module exports verify()');
ck(sha(fs.readFileSync(DIR + '/tashmi-verify.js')) === '6c79a537f318821b10257ef8cd52afc71b44f7841e4da02d06d18c6a23efa1ea', 'tashmi-verify.js unchanged');

globalThis.HatTashmiVerify = mod;
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-38' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;
const H = A.api.H;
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

// (أ) P1: آية ٢:٢ مع علامتَي الوقف المنفصلتين ۛ — التلوين لا ينزاح
const AYA_22 = 'ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًۭى لِّلْمُتَّقِينَ';
const AYA_25 = 'أُو۟لَٰٓئِكَ عَلَىٰ هُدًۭى مِّن رَّبِّهِمْ ۖ وَأُو۟لَٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ';
let T = setupPage([{ number: 9, numberInSurah: 2, surah: { number: 2, name: 'البقرة' }, text: AYA_22, page: 2 }]);
ck(Array.isArray(T.wSt) && T.wSt.length === 7, '2:2 has 7 kept words (waqf marks are not counted): ' + (T.wSt || []).length);
ck(T.activeRefs && T.activeRefs[4] && T.activeRefs[4].wi === 4, '«فِيهِ» carries word index 4 (the verify numbering)');
ck(T.activeRefs && T.activeRefs[5] && T.activeRefs[5].wi === 5 && T.activeRefs[6].wi === 6, '«هُدًى» = 5 and «لِّلْمُتَّقِينَ» = 6');
H.r10TshType('ذلك الكتاب لا ريب فيه هدى للمتقين');
ck(T.wDone === true, 'reciting 2:2 word by word finishes');
let info = R10.verifyInfo();
ck(info && info.counts.correct === 7 && info.counts.missing === 0 && info.counts.wrong === 0, '2:2 all 7 words correct (no shift from the waqf marks): ' + JSON.stringify(info && info.counts));
ck(info && info.accuracy === 100, '2:2 accuracy 100');
ck(T.wSt.every(x => x === 1), '2:2 word colours all green: ' + JSON.stringify(T.wSt));
A.api.render();
let out = appHtml();
ck(out.includes('تدقيق التسميع — دقة الكلمات والحروف') && sumSlice().includes('١٠٠٪'), '2:2 summary shows 100%');
ck(!sumSlice().includes('الكلمات الخطأ (') && !sumSlice().includes('الكلمات الناقصة ('), '2:2 summary has no wrong or missing list');

// (ب) آية ٢:٢ جزئياً (أول ٥ كلمات) — «فِيهِ» الخامسة تُعلَّم صحيحة والبواقي ناقصة بلا انزياح
T = setupPage([{ number: 9, numberInSurah: 2, surah: { number: 2, name: 'البقرة' }, text: AYA_22, page: 2 }]);
H.r10TshType('ذلك الكتاب لا ريب فيه');
ck(T.wIdx === 5, 'five words heard');
info = R10.verifyInfo();
ck(info && info.counts.correct === 5 && info.counts.missing === 2, 'partial 2:2: correct=5 missing=2: ' + JSON.stringify(info && info.counts));
ck(JSON.stringify(T.wSt) === JSON.stringify([1, 1, 1, 1, 1, 0, 0]), 'colours follow the same indices (word 5 «فِيهِ» green): ' + JSON.stringify(T.wSt));
ck(info.missing.length === 2 && info.missing[0].text === 'هُدًۭى' && info.missing[1].text === 'لِّلْمُتَّقِينَ', 'missing list names «هُدًى» and «لِّلْمُتَّقِينَ» (not «فِيهِ»): ' + JSON.stringify(info.missing.map(x => x.text)));
T.wDone = true;
A.api.render();
ck(sumSlice().includes('الكلمات الناقصة (٢)'), 'summary lists the two missing words');
ck(!sumSlice().includes('الكلمات الخطأ ('), 'no wrong words in the partial 2:2 summary');

// (ج) آية ٢:٥ مع ۖ — نفس الاتساق
T = setupPage([{ number: 12, numberInSurah: 5, surah: { number: 2, name: 'البقرة' }, text: AYA_25, page: 2 }]);
ck(T.wSt.length === 8, '2:5 has 8 kept words');
H.r10TshType('أولئك على هدى من ربهم وأولئك هم المفلحون');
ck(T.wDone === true, 'reciting 2:5 finishes');
info = R10.verifyInfo();
ck(info && info.accuracy === 100 && info.counts.correct === 8, '2:5 accuracy 100 with 8 correct words: ' + JSON.stringify(info && info.counts));

// (د) P2: إخفاء الآيات يخفي حروف سبب الوحدة في قائمة الخطأ وبطاقة الخطأ
const AYA_YU = 'يُؤْمِنُونَ بِالْغَيْبِ';
const refWhy = (() => { const r = mod.verify(AYA_YU, ['يومنون']); return (r.words[0].letters || []).map(l => l.reason).join(' · '); })();
ck(refWhy.length > 0, 'module gives an Arabic letter reason for «يومنون»');
T = setupPage([{ number: 10, numberInSurah: 3, surah: { number: 2, name: 'البقرة' }, text: AYA_YU, page: 2 }]);
H.r10TshType('يومنون');
ck(T.wErrAt === 0 && T.wErr && T.wErr[0] && T.wErr[0].why === refWhy, 'error card holds the unit reason in e.why');
A.api.render();
ck(appHtml().includes(refWhy), 'hideAyah off: error reason is shown');
T.hideAyah = true;
A.api.render();
let cur = appHtml();
ck(!cur.includes(refWhy), 'hideAyah on: error card does not print the letter reason');
ck(cur.includes('•••'), 'hideAyah on: the wrong word itself is shown as •••');
// القائمة: خطأ + كلمة ناقصة
T.wDone = true; T.wErrAt = -1;
T.wHeardIdx = { 0: 'يومنون' };
T.wSt = [2, 0];
A.api.render();
let sum = sumSlice();
ck(sum.includes('الكلمات الخطأ (١)'), 'summary shows one wrong word');
ck(!sum.includes(refWhy), 'hideAyah on: wrong list hides the letter reason');
T.hideAyah = false;
A.api.render();
sum = sumSlice();
ck(sum.includes(refWhy), 'hideAyah off: wrong list shows the letter reason');
// قائمة الناقص مع إخفاء الآيات
T = setupPage([{ number: 9, numberInSurah: 2, surah: { number: 2, name: 'البقرة' }, text: AYA_22, page: 2 }]);
T.hideAyah = true;
T.wHeardIdx = { 0: 'ذلك', 1: 'الكتاب', 2: 'لا', 3: 'ريب' };
T.wSt = [1, 1, 1, 1, 0, 0, 0]; T.wIdx = 4; T.wDone = true; T.wErrAt = -1;
A.api.render();
sum = sumSlice();
ck(sum.includes('الكلمات الناقصة (٣)') && (sum.match(/•••/g) || []).length >= 3, 'hideAyah on: three missing words as •••');
ck(!sum.includes('هُدًۭى') && !sum.includes('فِيهِ'), 'hideAyah on: missing list prints none of the hidden words');

// (هـ) الأحكام العلمية: طيّ افتراضي + فهرس + بحث + «اطوِ الكل»
const tj = JSON.parse(fs.readFileSync(DIR + '/tajweed-content.json', 'utf8'));
s.unlocked = true; s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'ahkam';
H.ahkApply(tj);
H.ahkFilter('');
A.api.render();
out = appHtml();
ck(out.includes('الأحكام العلمية للتجويد'), 'ahkam section renders');
ck(out.includes('id="ahkQ"') && out.includes('اطوِ الكل'), 'ahkam search box and collapse-all button render');
ck(out.includes('class="ahk-toc"') && out.includes('H.ahkJump('), 'ahkam index renders with jump buttons');
ck((out.match(/<details class="ahk-rule"/g) || []).length === 24, 'all 24 rulings render: ' + (out.match(/<details class="ahk-rule"/g) || []).length);
ck(!/<details class="ahk-rule"[^>]*\bopen\b/.test(out), 'no ruling is open by default');
ck(out.includes('id="ahk-r-izhar"') && out.includes('id="ahk-r-qalqala"'), 'rulings carry stable anchor ids');
ck(!out.includes(' open>'), 'no raw open attribute in the ahkam markup');
// بحث: «القلقلة» يصفّي القائمة والعداد
const AHK = globalThis.HatAhk;
ck(AHK && typeof AHK.filtered === 'function' && typeof AHK.listHtml === 'function', 'HatAhk helpers exposed');
ck(typeof H.ahkFilter === 'function' && typeof H.ahkCollapseAll === 'function' && typeof H.ahkJump === 'function', 'ahkam handlers on H');
const f1 = AHK.filtered('القلقلة');
ck(f1.rulings >= 1 && f1.rulings < 24, 'search «القلقلة» narrows the rulings: ' + f1.rulings);
const list1 = AHK.listHtml('القلقلة');
ck(list1.includes('القلقلة') && !list1.includes('id="ahk-r-izhar"'), 'search list keeps the matching ruling only');
const res1 = AHK.countLabel('القلقلة');
ck(/نتيجة البحث: [٠-٩]+ حكم في [٠-٩]+ باب/.test(res1), 'search result count label: ' + res1);
// بحث بتطبيع الهمزة: «الاظهار» يلقى «الإظهار»
const list2 = AHK.listHtml('الاظهار');
ck(list2.includes('id="ahk-r-izhar"') && list2.includes('الإظهار الحلقي'), 'search normalizes alef/hamza (الاظهار → الإظهار)');
// بحث بلا نتيجة
const f3 = AHK.filtered('كلمة-غير-موجودة-xyz');
ck(f3.rulings === 0 && AHK.listHtml('كلمة-غير-موجودة-xyz').includes('ما في حكم يطابق البحث') && AHK.countLabel('كلمة-غير-موجودة-xyz').includes('ما في حكم'), 'empty search gives an Arabic no-result message');
// رجوع البحث للفراغ يرجع الـ24
ck((AHK.listHtml('').match(/<details class="ahk-rule"/g) || []).length === 24, 'clearing the search restores all 24 rulings');
// الفهرس يعرض كل الأبواب والحكام
ck((AHK.listHtml('').match(/class="ahk-toc-i"/g) || []).length === 24, 'index has one entry per ruling (24)');
// H.ahkFilter يعمل بلا خطأ
let filterThrew = false;
try { H.ahkFilter('القلقلة'); H.ahkFilter(''); } catch (e) { filterThrew = true; }
ck(!filterThrew, 'H.ahkFilter runs without throwing');
// الأزرار لا ترمي
let threw = false;
try { H.ahkCollapseAll(); H.ahkJump('izhar'); } catch (e) { threw = true; }
ck(!threw, 'collapse-all and jump do not throw');
A.api.render();
ck(appHtml().includes('id="ahk-r-izhar"'), 'ahkam still renders after the handlers run');

console.log((fails ? '❌' : '✅') + ' test_v0938: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
