// اختبارات ١.٦.١ — إصلاح تعليق المصحف في وضع النص + صفحة التسميع كصفحة المصحف الحقيقية
// + زر المتن في التجويد + قسم التصميم يفتح على الدروس.
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const realSetTimeout = setTimeout;

// 1) الإصدارات
ck(html.includes("const APP_VERSION = 'v1.6.1'"), 'APP_VERSION = v1.6.1');
ck(html.includes('نسخة ١.٦.١'), 'footers say نسخة ١.٦.١');
ck(html.includes('ما الجديد في ١.٦.١'), 'about says ما الجديد في ١.٦.١');
ck(fs.readFileSync(DIR + '/sw.js', 'utf8').includes("const APP_VER = 'v1.6.1';"), 'sw APP_VER v1.6.1');
ck(fs.existsSync(DIR + '/worker.v80.mjs') && fs.readFileSync(DIR + '/worker.v80.mjs', 'utf8').includes("build:'v1.6.1'"), 'worker v80 build v1.6.1');

// 2) سبب تعليق وضع النص: لا حلقة رسم من fetchTextForPage/ensureWords
ck(html.includes('state._textFetchPage'), 'fetchTextForPage has a re-entry guard');
ck(html.includes("if(state.curPage && state.curPage.number === n) return;"), 'fetchTextForPage skips when page text is already loaded');
ck(html.includes('state.wordsErr'), 'ensureWords remembers a failed words fetch and stops retrying');

const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v1.6.1' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const api = A.api, s = api.state, H = api.H;
s.unlocked = true;

// 3) سلوكي: وضع النص مع فشل جلب الكلمات لا يلف في حلقة رسم
const of = globalThis.fetch;
globalThis.fetch = (u) => String(u).includes('/api/quran/words/') ? Promise.reject(new Error('offline')) : of(u);
let renders = 0;
const appEl = document.querySelector('#app');
const desc = Object.getOwnPropertyDescriptor(appEl, 'innerHTML');
let innerVal = appEl.innerHTML;
Object.defineProperty(appEl, 'innerHTML', {
  configurable: true,
  get() { return innerVal; },
  set(v) { renders++; innerVal = v; },
});
s.view = 'quran'; s.qtab = 'mushaf'; s.qmode = 'text'; s.page = 1; s.curPage = null; s.data = {}; s.wordsCache = {}; s.wordsLoading = {}; s.wordsErr = {};
try { api.render(); } catch (e) { /* ignore */ }
await new Promise(r => realSetTimeout(r, 400));
ck(renders < 25, 'text mode with failed words fetch does not loop renders (renders=' + renders + ')');
ck(!!(s.wordsErr && s.wordsErr[1] === 1), 'words failure recorded for page 1');
Object.defineProperty(appEl, 'innerHTML', desc || { configurable: true, writable: true, value: '' });
globalThis.fetch = of;

// 4) التسميع: شاشة صفحة مصحف حقيقية بنفس الإطار/المقاس (صورة الصفحة) مش شريط نصي ظاهر
s.view = 'quran'; s.qtab = 'tashmi'; s.qmode = 'page'; s.page = 1;
s.curPage = { number: 1, ayahs: [{ number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 }] };
s.tashmi = null;
api.render();
const th = appEl.innerHTML;
ck(th.includes('class="reader tsh-reader"'), 'tashmi uses the reader shell');
ck(th.includes('class="page-frame" id="pframe"') && th.includes('class="pageimg" id="pageimg"'), 'tashmi shows the real mushaf page frame + image');
ck(th.includes('class="tw-strip r10-twstrip tsh-strip"') && th.includes('class="tsh-dock"'), 'word strip is shown inside the dock (v1.6.5)');
ck(/tsh-reader/.test(html) && html.includes('.tsh-reader .page-frame{position:absolute;inset:0;width:100%;height:100%'), 'tashmi page CSS matches reader dimensions');
ck(document.body.classList.contains('reader') && document.body.classList.contains('tsh-reader'), 'tashmi body gets reader chrome');
ck(typeof globalThis.mountTashmiPage === 'function', 'mountTashmiPage exposed to render');

// 5) زر المتن في التجويد لا يرمي ReferenceError
ck(html.includes("function uiEsc(x){ return esc(x == null ? '' : String(x)); }\nvar MATN ="), 'matn module defines its own uiEsc');
s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'tuhfat'; s.mchap = 0; s.tjTab = 'matn';
let matnErr = '';
try { api.render(); } catch (e) { matnErr = e.message; }
const mh = appEl.innerHTML;
ck(!matnErr, 'matn tab renders without error: ' + matnErr);
ck(mh.includes('matn-bar') && mh.includes('matn-bayt'), 'matn tab shows the player bar and verses');

// 6) التصميم يفتح على صفحة القسم وليس المختبر
ck(html.includes("const SECSTATE = { design: {sub:'lessons', sel:0} };"), 'design default sub is lessons');
s.view = 'design';
try { api.render(); } catch (e) {}
const dh = appEl.innerHTML;
ck(!dh.includes('design-lab.html') && dh.includes('الدروس'), 'design opens on lessons, not the lab iframe');


// 7) شاشة الاستخدام (Usage Access) — تظهر في الويب وتقرأ الجسر الأصلي
ck(html.includes("window.HatNativeBridge") && html.includes('usageStats: function(days)'), 'inline native bridge exposes usageStats');
ck(html.includes("else if(state.view === 'usage') body = v934UsageHtml();"), 'usage view wired in render');
s.view = 'usage'; s.usageUI = null;
try { api.render(); } catch (e) {}
const uh = appEl.innerHTML;
ck(uh.includes('استخدام الهاتف') && uh.includes('تطبيق أندرويد'), 'usage screen renders with native-only note in browser');

console.log((fails ? '❌' : '✅') + ' test_v1610: ' + oks + ' ok, ' + fails + ' fail');
process.exit(fails ? 1 : 0);
