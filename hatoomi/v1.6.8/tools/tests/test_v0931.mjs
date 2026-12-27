// اختبارات ٠.٩-٣١ — مدخل واحد للقرآن في الرئيسية (بلا بطاقات مكرّرة) + الشريط زر واحد + الأبواب التسعة باقية.
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-31' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;

// 1) الرئيسية: مدخل قرآن واحد فقط
s.unlocked = true; s.view = 'home'; s.page = 50;
A.api.render();
const home = globalThis.document.querySelector('#app').innerHTML;
const qlinks = [...new Set([...home.matchAll(/H\.nav\('q:[a-z]+'\)/g)].map(m => m[0]))];
ck(qlinks.length === 1 && qlinks[0] === "H.nav('q:hub')", 'home has only one quran entry -> q:hub: ' + JSON.stringify(qlinks));
ck(!home.includes('q:manhaj'), 'home has no q:manhaj gate');
ck(!home.includes('q:progress'), 'home has no q:progress gate');
ck(!home.includes('q:mushaf'), 'home has no q:mushaf gate');
ck(!home.includes('المنهج والتجويد'), 'home has no المنهج والتجويد card');
ck(!home.includes('تقدّمي'), 'home has no تقدّمي card');
ck(!home.includes('تابع القراءة'), 'home has no تابع القراءة hero');
ck(home.includes('القرآن'), 'home has القرآن card');
ck(home.includes('واصل فيه'), 'home keeps واصل فيه');
ck(home.includes('الألمانية'), 'home keeps الألمانية');
ck(home.includes('البحث العلمي'), 'home keeps البحث العلمي');
ck(home.includes('مهام اليوم'), 'home keeps مهام اليوم');
ck(home.includes('نسخة ٠.٩-٣١'), 'home footer says ٠.٩-٣١');

// 2) الشريط السفلي: ثلاثة أزرار وزر قرآن واحد
const navBtns = [...home.matchAll(/class="navbtn[^"]*"[^>]*>(.*?)<\/button>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
ck(navBtns.length === 3, 'bottom nav has 3 buttons: ' + JSON.stringify(navBtns));
ck(navBtns.includes('القرآن'), 'bottom nav has القرآن');
ck((home.match(/H\.nav\('q:hub'\)/g) || []).length === 2, 'one q:hub card + one q:hub nav button');

// 3) مركز القرآن: ٩ أبواب باقية وكلها تفتح
s.view = 'quran'; s.qtab = 'hub';
A.api.render();
const hub = globalThis.document.querySelector('#app').innerHTML;
ck((hub.match(/class="qhub-door/g) || []).length === 9, 'hub still has 9 doors');
for (const q of ["q:mushaf", "q:tashmi", "q:hifz", "q:manhaj", "q:tafsir", "q:khatma"]) {
  ck(hub.includes("H.nav('" + q + "')"), 'hub door ' + q);
}
ck(hub.includes('H.qSearchOpen()'), 'hub search+go door');
ck(hub.includes('H.openColoredMushaf()'), 'hub colored-ayah door');
ck(hub.includes("H.v94Settings('reading')"), 'hub quran-settings door');

// 4) الوظائف المحذوفة من الرئيسية لسه تفتح
for (const q of ['q:mushaf', 'q:manhaj', 'q:progress', 'q:tafsir', 'q:hifz', 'q:tashmi']) {
  let ok = true;
  try { s.view = 'home'; A.api.H.nav(q); A.api.render(); } catch (e) { ok = false; console.log('ERR', q, e.message); }
  ck(ok, 'H.nav(' + q + ') renders without error');
}

console.log((fails ? '❌' : '✅') + ' test_v0931: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
