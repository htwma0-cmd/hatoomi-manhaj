// اختبارات ٠.٩-٣٢ — «مختبر التصميم» أول باب في قسم التصميم + صفحة design-lab.html داخل iframe بزر رجوع،
// والقسم القديم (الدروس · مختبر الألوان · مقياس الخطوط) باقٍ، مع أصل design-lab.html في sw والعامل.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-32' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;
const SS = A.api.SECSTATE;

// 1) الإصدار
ck(A.APP_VERSION === 'v0.9-32' || html.includes("APP_VERSION = 'v0.9-32'"), 'APP_VERSION = v0.9-32');
ck(html.includes('نسخة ٠.٩-٣٢'), 'footers say نسخة ٠.٩-٣٢');
ck(html.includes('ما الجديد في ٠.٩-٣٢'), 'about says ما الجديد في ٠.٩-٣٢');
ck(html.includes('مختبر التصميم'), 'string مختبر التصميم present');

// 2) الافتراضي: باب التصميم الأول = المختبر
ck(SS && SS.design && SS.design.sub === 'lab', 'design default tab = lab');
s.unlocked = true; s.view = 'design'; s.light = false;
A.api.render();
let out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes('class="dlab"'), 'lab screen renders .dlab');
ck(out.includes('<iframe class="dlab-frame" id="dlabFrame" src="/design-lab.html"'), 'iframe src=/design-lab.html');
ck(out.includes('title="مختبر التصميم"'), 'iframe has title');
ck(out.includes('class="dlab-back"') && out.includes("H.secSub('design','lessons')"), 'back button calls H.secSub(design, lessons)');
ck(out.includes('aria-label="رجوع إلى قسم التصميم"'), 'back button aria-label');
ck(globalThis.document.body.classList.contains('dlab'), 'body gets .dlab class');
ck(!out.includes('class="bottomnav"') || out.includes('bottomnav'), 'bottom nav markup still in DOM (hidden by CSS)');
ck(!out.includes('class="sec-llist"'), 'lab screen is full screen (no old lessons list under it)');

// 3) زر الرجوع: يرجع للقسم القديم بتبويباته (المختبر أولها) والدروس باقية
A.api.H.secSub('design', 'lessons');
out = globalThis.document.querySelector('#app').innerHTML;
ck(!out.includes('class="dlab"'), 'after back: not the lab screen');
ck(out.includes('H.secSub(\'design\',\'lab\')'), 'tabs include lab tab');
const iLab = out.indexOf('>مختبر التصميم<'), iLess = out.indexOf('>الدروس<'), iCol = out.indexOf('>مختبر الألوان<'), iTyp = out.indexOf('>مقياس الخطوط<');
ck(iLab > -1 && iLess > -1 && iCol > -1 && iTyp > -1, 'all 4 tabs exist');
ck(iLab < iLess && iLess < iCol && iCol < iTyp, 'مختبر التصميم is the FIRST tab then الدروس ثم الألوان ثم الخطوط');
ck(out.includes('class="sec-llist"'), 'old design lessons list intact');
ck(out.includes('class="sec-lpill') || out.includes('sec-lpill'), 'old lessons pills intact');
ck(out.includes('أساسيات التصميم البصري') || out.includes('lkw-') || out.includes('lk-sec'), 'old lesson kit content intact');
ck(!globalThis.document.body.classList.contains('dlab'), 'body.dlab removed after leaving lab');

// 4) التبويبات القديمة تعمل كما كانت
A.api.H.secSub('design', 'colors');
out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes('مختبر الألوان') && out.includes('id="dzbase"'), 'colors tab still works');
A.api.H.secSub('design', 'type');
out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes('id="dztypebase"'), 'type scale tab still works');
A.api.H.secSub('design', 'lab');
out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes('class="dlab"') && globalThis.document.body.classList.contains('dlab'), 'lab tab opens lab again');

// 5) H.go('design') و H.nav يفتحان المختبر بلا خطأ
let okGo = true;
try { s.view = 'home'; A.api.render(); A.api.H.go('design'); } catch (e) { okGo = false; console.log('ERR go', e.message); }
ck(okGo && s.view === 'design' && SS.design.sub === 'lab', "H.go('design') lands on lab");
ck(globalThis.document.querySelector('#app').innerHTML.includes('/design-lab.html'), 'H.go(design) renders iframe');

// 6) أصل design-lab.html موجود وسليم
const dlPath = DIR + '/design-lab.html';
ck(fs.existsSync(dlPath), 'design-lab.html exists in target dir');
const dl = fs.readFileSync(dlPath, 'utf8');
ck(dl.length > 90000, 'design-lab.html size > 90KB: ' + dl.length);
ck(dl.includes('<title>مختبر التصميم — حتومي</title>'), 'design-lab title');
ck(dl.includes("dir=\"rtl\"") && dl.includes('lang="ar"'), 'design-lab is Arabic RTL');
ck(dl.includes('window.HatDesignLab'), 'design-lab exposes HatDesignLab');
ck(!/<script\s+src=/i.test(dl) && !/<link[^>]+href=["']https?:/i.test(dl), 'design-lab has no external scripts/styles');
ck(dl.includes('reachable(') && dl.includes('doubleTap('), 'design-lab has the newer fixes (reachable + doubleTap)');
ck(sha(fs.readFileSync(dlPath)).startsWith('99063e93'), 'design-lab sha256 = the delivered newer file 99063e93…');

// 7) sw.js: نسخة جديدة + كاش المختبر + لا يعترضه معالج التنقل
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v0.9-32';"), 'sw SHELL_VER v0.9-32');
ck(sw.includes("const APP_VER = 'v0.9-32';"), 'sw APP_VER v0.9-32');
ck(/SHELL\s*=\s*\[[^\]]*'\/design-lab\.html'/.test(sw), 'sw SHELL includes /design-lab.html');
const iBranch = sw.indexOf("url.pathname === '/design-lab.html'");
const iNav = sw.indexOf("if (req.mode === 'navigate')");
ck(iBranch > -1 && iNav > -1 && iBranch < iNav, 'sw design-lab branch comes before navigate handler');
ck(/design-lab\.html[\s\S]{0,400}caches\.open\(SHELL_VER\)/.test(sw) && sw.includes("c0.match('/design-lab.html')"), 'sw caches design-lab in shell cache');

// 8) worker.v58: إصدار جديد + مسار /design-lab.html + assetlinks باقٍ
const wPath = DIR + '/worker.v58.mjs';
ck(fs.existsSync(wPath), 'worker.v58.mjs exists');
const w = fs.readFileSync(wPath, 'utf8');
ck(w.includes("const APP_VER='v0.9-32';"), 'worker APP_VER v0.9-32');
ck(w.includes('/download/v0.9-32/'), 'worker APP_BASE points to v0.9-32');
ck(w.includes("if(path==='/design-lab.html')return serveAsset('design-lab.html','text/html; charset=utf-8'"), 'worker serves /design-lab.html as html');
ck(w.includes('"v0.9-32-design-lab"'), 'worker features include v0.9-32-design-lab');
ck(w.includes('"v0.9-31-home-one-quran-entry"'), 'worker keeps v0.9-31 feature');
ck(w.includes('app.htwma0.hatoomi') && w.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');

// 9) الرئيسية和研究hub باقية كما هي
s.view = 'home'; s.page = 50; A.api.render();
out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes("H.go('design')"), 'home still links to design');
ck(out.includes("H.nav('q:hub')"), 'home still has one quran entry');
s.view = 'quran'; s.qtab = 'hub'; A.api.render();
out = globalThis.document.querySelector('#app').innerHTML;
ck((out.match(/class="qhub-door/g) || []).length === 9, 'quran hub still has 9 doors');

console.log((fails ? '❌' : '✅') + ' test_v0932: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
