// اختبارات ٠.٩-٣٤ — ثلاث شاشات كاملة داخل التطبيق (iframe + زر رجوع مثل design-lab/dtrain):
// «البطاقات» (cards-engine.html) و«مهامي اليومية» (daily-tasks.html) من الرئيسية،
// و«تدقيق التجويد» (tajweed-audit.html) من باب التجويد والمتون —
// مع أصل لكلٍّ في sw.js وworker.v60.mjs.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const appHtml = () => globalThis.document.querySelector('#app').innerHTML;

const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-34' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;
const H = A.api.H;
const SS = A.api.SECSTATE;

// 1) الإصدار
ck(A.APP_VERSION === 'v0.9-34' || html.includes("APP_VERSION = 'v0.9-34'"), 'APP_VERSION = v0.9-34');
ck(html.includes('نسخة ٠.٩-٣٤'), 'footers say نسخة ٠.٩-٣٤');
ck(html.includes('ما الجديد في ٠.٩-٣٤'), 'about says ما الجديد في ٠.٩-٣٤');
ck(!html.includes('نسخة ٠.٩-٣٣') && !html.includes("APP_VERSION = 'v0.9-33'"), 'no stale ٠.٩-٣٣ version strings');

// 2) الرئيسية: مدخل «البطاقات» و«مهامي اليومية» + البوابات القديمة باقية
s.unlocked = true; s.view = 'home'; s.page = 50; s.light = false;
A.api.render();
let out = appHtml();
ck(out.includes("H.go('cards')") && out.includes('>البطاقات<'), 'home has البطاقات gate');
ck(out.includes("H.go('tasks')") && out.includes('>مهامي اليومية<'), 'home has مهامي اليومية gate');
ck(out.includes("H.nav('q:hub')"), 'home keeps one quran entry');
ck(out.includes("H.go('german')"), 'home keeps german gate');
ck(out.includes("H.go('research')"), 'home keeps research gate');
ck(out.includes("H.go('design')"), 'home keeps design gate');
ck(out.includes("H.go('deck')"), 'home keeps deck gate');
ck(out.includes("H.go('nutrition')"), 'home keeps nutrition gate');
ck(out.includes("H.go('settings')"), 'home keeps settings gate');

// 3) شاشة «البطاقات»: كاملة بإطار وزر رجوع
H.go('cards');
ck(s.view === 'cards', "H.go('cards') sets view");
out = appHtml();
ck(out.includes('class="hscr"'), 'cards screen renders .hscr');
ck(out.includes('<iframe class="hscr-frame" id="hcardsFrame" src="/cards-engine.html"'), 'cards iframe src=/cards-engine.html');
ck(out.includes('title="البطاقات"'), 'cards iframe has title');
ck(out.includes('class="hscr-back"') && out.includes("H.go('home')"), "cards back button calls H.go('home')");
ck(out.includes('aria-label="رجوع إلى الرئيسية"'), 'cards back aria-label');
ck(globalThis.document.body.classList.contains('hscr-on'), 'body gets .hscr-on on cards');
ck(out.includes('class="hscr-ttl"') && out.includes('<b>البطاقات</b>'), 'cards header title');
ck(!out.includes('class="shell"'), 'cards screen is full screen (no shell under it)');

// 4) شاشة «مهامي اليومية»
H.go('tasks');
ck(s.view === 'tasks', "H.go('tasks') sets view");
out = appHtml();
ck(out.includes('class="hscr"') && out.includes('id="htasks"'), 'tasks screen renders .hscr#htasks');
ck(out.includes('<iframe class="hscr-frame" id="htasksFrame" src="/daily-tasks.html"'), 'tasks iframe src=/daily-tasks.html');
ck(out.includes('title="مهامي اليومية"'), 'tasks iframe has title');
ck(out.includes('class="hscr-back"') && out.includes("H.go('home')"), 'tasks back button calls H.go(home)');
ck(globalThis.document.body.classList.contains('hscr-on'), 'body gets .hscr-on on tasks');
ck(out.includes('class="hscr-ttl"') && out.includes('<b>مهامي اليومية</b>'), 'tasks header title');

// 5) الرجوع من الشاشتين يحذف كلاس الجسم ويرجع للرئيسية
H.go('home');
out = appHtml();
ck(!globalThis.document.body.classList.contains('hscr-on'), 'body.hscr-on removed after back to home');
ck(!out.includes('class="hscr"') && out.includes("H.go('cards')"), 'home renders again after back');
ck(out.includes('class="dtrain"') === false && out.includes('class="dlab"') === false, 'no other fullscreen class leftovers');

// 6) «تدقيق التجويد» من باب التجويد والمتون (q:manhaj)
s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'tuhfat'; s.mchap = null; s.mjchap = null;
A.api.render();
out = appHtml();
ck(out.includes("H.setMstage('audit')") && out.includes('تدقيق التجويد'), 'manhaj has تدقيق التجويد tab');
ck(out.includes('>التحفة<') && out.includes('>الجزرية<') && out.includes('>الألوان<') && out.includes('>المخارج 3D<'), 'old manhaj tabs intact');
H.setMstage('audit');
ck(s.mstage === 'audit', "setMstage('audit') sets mstage");
out = appHtml();
ck(out.includes('class="hscr"') && out.includes('id="haudit"'), 'audit screen renders .hscr#haudit');
ck(out.includes('<iframe class="hscr-frame" id="hauditFrame" src="/tajweed-audit.html"'), 'audit iframe src=/tajweed-audit.html');
ck(out.includes('title="تدقيق التجويد"'), 'audit iframe has title');
ck(out.includes('class="hscr-back"') && out.includes("H.setMstage('tuhfat')"), 'audit back button calls H.setMstage(tuhfat)');
ck(out.includes('aria-label="رجوع إلى باب التجويد والمتون"'), 'audit back aria-label');
ck(globalThis.document.body.classList.contains('hscr-on'), 'body gets .hscr-on on audit');
ck(!out.includes('class="mh-tabs"'), 'audit screen hides manhaj tabs (full screen)');
H.setMstage('tuhfat');
out = appHtml();
ck(!globalThis.document.body.classList.contains('hscr-on'), 'body.hscr-on removed after audit back');
ck(out.includes('class="mh-tabs"') && out.includes("H.setMstage('tuhfat')"), 'manhaj tabs back after audit');
for (const t of ['التحفة', 'الجزرية', 'أصول حفص', 'الشاطبية', 'الخطة', 'المخارج 3D', 'البطاقات', 'المراجع', 'الألوان', 'تدقيق التجويد']) {
  ck(out.includes('>' + t + '<'), 'manhaj tab intact: ' + t);
}

// 7) الأصل design-lab/dtran باقيان كما هما
s.view = 'design'; SS.design.sub = 'lab'; A.api.render();
out = appHtml();
ck(out.includes('class="dlab"') && out.includes('/design-lab.html'), 'design lab still works');
ck(!globalThis.document.body.classList.contains('hscr-on'), 'design lab not affected by hscr-on');

// 8) الملفات الثلاثة موجودة في مجلد الهدف ومطابقة للمُسلّمات
const files = [
  ['cards-engine.html', 'cba889b48948c646d08f4db0192eb3d82e90da2c97c7977fd3059ec7f0d97553', 55000, 'بطاقات حتومي'],
  ['daily-tasks.html', '71543fc15c07ca3ac9fb37e2bc213fcd0693851a8b85e9d516c24ecb39aa8835', 42000, 'مهامي اليومية — حتومي'],
  ['tajweed-audit.html', '3be9cbf9073d9abcfe833e8f53800bdcb22edeb8bc6cf66854bf80cb043ff47e', 48000, 'مدقّق أحكام التجويد — حتومي'],
];
for (const [fn, hash, minSize, title] of files) {
  const fp = DIR + '/' + fn;
  ck(fs.existsSync(fp), fn + ' exists in target dir');
  const txt = fs.readFileSync(fp, 'utf8');
  ck(txt.length > minSize, fn + ' size > ' + minSize + ' chars: ' + txt.length);
  ck(txt.includes('<title>' + title + '</title>'), fn + ' title');
  ck(txt.includes('dir="rtl"') && txt.includes('lang="ar"'), fn + ' is Arabic RTL');
  ck(!/<script\s+src=/i.test(txt) && !/<link[^>]+href=["']https?:/i.test(txt), fn + ' has no external scripts/styles');
  ck(sha(fs.readFileSync(fp)) === hash, fn + ' sha256 matches delivered file ' + hash.slice(0, 8) + '…');
}

// 9) sw.js: نسخة جديدة + كاش الثلاثة + الفرع قبل معالج التنقل (مع بقاء القديمين)
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v0.9-34';"), 'sw SHELL_VER v0.9-34');
ck(sw.includes("const APP_VER = 'v0.9-34';"), 'sw APP_VER v0.9-34');
for (const u of ['/design-lab.html', '/german-trainer.html', '/cards-engine.html', '/daily-tasks.html', '/tajweed-audit.html']) {
  const re = new RegExp("SHELL\\s*=\\s*\\[[^\\]]*'" + u.replace(/\./g, '\\.') + "'");
  ck(re.test(sw), 'sw SHELL includes ' + u);
}
const iFrame = sw.indexOf('FRAME_PAGES[url.pathname]');
const iNav = sw.indexOf("if (req.mode === 'navigate')");
const iGerman = sw.indexOf("url.pathname === '/german-trainer.html'");
const iDesign = sw.indexOf("url.pathname === '/design-lab.html'");
ck(iFrame > -1 && iNav > -1 && iFrame < iNav, 'sw frame-pages branch comes before navigate handler');
ck(iGerman > -1 && iGerman < iNav && iDesign > -1 && iDesign < iNav, 'sw old design-lab/german-trainer branches intact');
ck(/FRAME_PAGES[\s\S]{0,800}caches\.open\(SHELL_VER\)/.test(sw) && sw.includes('c0.match(pth)'), 'sw caches frame pages in shell cache');
ck(sw.includes("'/cards-engine.html': 'البطاقات'") && sw.includes("'/daily-tasks.html': 'مهامي اليومية'") && sw.includes("'/tajweed-audit.html': 'مدقّق أحكام التجويد'"), 'sw FRAME_PAGES maps the three pages');

// 10) worker.v60: إصدار جديد + المسارات الثلاثة + القديم باقٍ
const wPath = DIR + '/worker.v60.mjs';
ck(fs.existsSync(wPath), 'worker.v60.mjs exists');
const w = fs.readFileSync(wPath, 'utf8');
ck(w.includes("const APP_VER='v0.9-34';"), 'worker APP_VER v0.9-34');
ck(w.includes('/download/v0.9-34/'), 'worker APP_BASE points to v0.9-34');
ck(w.includes("download/v0.9-34/manhaj.json.gz"), 'worker MANHAJ_URL points to v0.9-34');
for (const fn of ['cards-engine.html', 'daily-tasks.html', 'tajweed-audit.html']) {
  ck(w.includes("if(path==='/" + fn + "')return serveAsset('" + fn + "','text/html; charset=utf-8'"), 'worker serves /' + fn + ' as html');
}
ck(w.includes("if(path==='/design-lab.html')return serveAsset('design-lab.html','text/html; charset=utf-8'"), 'worker keeps /design-lab.html route');
ck(w.includes("if(path==='/german-trainer.html')return serveAsset('german-trainer.html','text/html; charset=utf-8'"), 'worker keeps /german-trainer.html route');
ck(w.includes('"v0.9-34-cards-screen"') && w.includes('"v0.9-34-daily-tasks-screen"') && w.includes('"v0.9-34-tajweed-audit-screen"'), 'worker features include v0.9-34 screens');
ck(w.includes('"v0.9-33-german-trainer"') && w.includes('"v0.9-32-design-lab"'), 'worker keeps previous features');
ck(w.includes("build:'v0.9-34'"), 'worker /api/version build v0.9-34');
ck(w.includes('app.htwma0.hatoomi') && w.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');

console.log((fails ? '❌' : '✅') + ' test_v0934: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
