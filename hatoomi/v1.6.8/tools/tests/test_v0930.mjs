// اختبارات ٠.٩-٣٠ — «مركز القرآن» (qhub): 9 أبواب، مدخل واحد للقرآن، وحذف qTabsHtml القديم.
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// 1) شاشة المركز: ٩ أبواب بكل التسميات
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-30' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;
s.unlocked = true; s.view = 'quran'; s.qtab = 'hub'; s.qtab = 'hub'; s.page = 50;
A.api.render();
const hub = globalThis.document.querySelector('#app').innerHTML;
ck((hub.match(/class="qhub-door/g) || []).length === 9, 'hub has 9 doors');
for (const t of ['المصحف', 'التسميع', 'الحفظ', 'التجويد والمتون', 'التفسير', 'البحث والانتقال', 'الآية الملوّنة', 'الختمات', 'إعدادات القرآن']) {
  ck(hub.includes('<span class="qhub-t">' + t + '</span>'), 'door label: ' + t);
}
ck(hub.includes("H.nav('q:mushaf')"), 'mushaf door -> q:mushaf');
ck(hub.includes("H.nav('q:tashmi')"), 'tashmi door');
ck(hub.includes("H.nav('q:hifz')"), 'hifz door');
ck(hub.includes("H.nav('q:manhaj')"), 'manhaj door');
ck(hub.includes("H.nav('q:tafsir')"), 'tafsir door');
ck(hub.includes('H.qSearchOpen()'), 'search+go door');
ck(hub.includes('H.openColoredMushaf()'), 'colored ayah door');
ck(hub.includes("H.nav('q:khatma')"), 'khatmas door');
ck(hub.includes("H.v94Settings('reading')"), 'quran settings door');
ck(hub.includes('صفحة ٥٠'), 'mushaf door shows current page');

// 2) نقطة الدخول: الشريط + بطاقة الرئيسية + الأقسام => q:hub
ck(html.includes("['q:hub', 'book', 'القرآن'],"), 'bottom nav quran -> q:hub');
ck(html.includes("else if(state.view === 'quran') cur = 'q:hub';"), 'nav highlight follows quran view');
ck(html.includes("s7HomeSecCard('book', 'القرآن', 'المصحف · التفسير · التسميع · الحفظ · التجويد', \"H.nav('q:hub')\")"), 'home quran card -> q:hub');
ck(html.includes("\"H.nav('q:hub')\"") && html.includes("'مركز القرآن · ٩ أبواب"), 'sections quran card -> q:hub');
ck(html.includes("h += '<button class=\"hero\" onclick=\"H.nav(\\'q:mushaf\\')\">'"), 'continue-reading hero still opens mushaf');

// 3) H.nav('q:hub') يعمل ومقبول في قائمة qtab
s.view = 'home'; s.qtab = 'mushaf';
A.api.H.nav('q:hub');
ck(s.view === 'quran' && s.qtab === 'hub', 'H.nav(q:hub) sets view=quran qtab=hub');
A.api.H.nav('q:khatma');
ck(s.view === 'quran' && s.qtab === 'khatma', 'H.nav(q:khatma) sets view=quran qtab=khatma');
A.api.render();
const kh = globalThis.document.querySelector('#app').innerHTML;
ck(kh.includes('خطط الختمات') && kh.includes('أضف خطة ختمة'), 'khatma screen renders existing khatmas UI');

// 4) qTabsHtml القديمة محذوفة
ck(!html.includes('qTabsHtml'), 'qTabsHtml removed');
ck(!/qsub-reader|qsubbtn/.test(html), 'old qsub tab styles/classes removed');
ck(html.includes('<style id="v930-qhub-css">'), 'new qhub css block present');

console.log((fails ? '❌' : '✅') + ' test_v0930: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
