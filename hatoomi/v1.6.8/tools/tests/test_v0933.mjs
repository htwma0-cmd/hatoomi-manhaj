// اختبارات ٠.٩-٣٣ — «مدرّب الألماني»: تبويب جديد في قسم الألمانية يفتح german-trainer.html بملء الشاشة داخل iframe بزر رجوع،
// والألمانية القديمة (المنهج · الحروف · القاموس · الأفعال · البطاقات · الامتحان · الخطة · Glossar · المراجع) باقية كما هي،
// مع أصل german-trainer.html في sw.js والعامل worker.v59.mjs.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-33' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const s = A.api.state;
const SS = A.api.SECSTATE;
const DEUI = A.api.DEUI;

// 1) الإصدار
ck(A.APP_VERSION === 'v0.9-33' || html.includes("APP_VERSION = 'v0.9-33'"), 'APP_VERSION = v0.9-33');
ck(html.includes('نسخة ٠.٩-٣٣'), 'footers say نسخة ٠.٩-٣٣');
ck(html.includes('ما الجديد في ٠.٩-٣٣'), 'about says ما الجديد في ٠.٩-٣٣');
ck(html.includes('مدرّب الألماني'), 'string مدرّب الألماني present');

// 2) الألمانية: تبويب «مدرّب الألماني» موجود في شريط تبويبات القسم
s.unlocked = true; s.view = 'german'; DEUI.view = 'plan'; s.light = false;
A.api.render();
let out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes("H.deView('trainer')"), 'german plan has trainer tab');
ck(out.includes('>مدرّب الألماني<'), 'trainer tab label present');
const iPlan = out.indexOf('>المنهج<'), iTrain = out.indexOf('>مدرّب الألماني<'), iAbc = out.indexOf('>الحروف<');
ck(iPlan > -1 && iTrain > -1 && iAbc > -1, 'المنهج · مدرّب الألماني · الحروف all in top tabs');
ck(iPlan < iTrain && iTrain < iAbc, 'trainer tab sits after المنهج and before الحروف');
ck(out.includes('class="shell de-shell"'), 'german plan shell still renders');

// 3) فتح المدرّب: شاشة كاملة بإطار وزر رجوع
A.api.H.deView('trainer');
ck(DEUI.view === 'trainer', "H.deView('trainer') sets DEUI.view");
out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes('class="dtrain"'), 'trainer screen renders .dtrain');
ck(out.includes('<iframe class="dtrain-frame" id="dtrainFrame" src="/german-trainer.html"'), 'iframe src=/german-trainer.html');
ck(out.includes('title="مدرّب الألماني"'), 'iframe has title');
ck(out.includes('class="dtrain-back"') && out.includes("H.deView('plan')"), "back button calls H.deView('plan')");
ck(out.includes('aria-label="رجوع إلى قسم الألمانية"'), 'back button aria-label');
ck(globalThis.document.body.classList.contains('dtrain'), 'body gets .dtrain class');
ck(!out.includes('class="shell de-shell"'), 'trainer screen is full screen (no german shell under it)');
ck(out.includes('class="dtrain-ttl"') && out.includes('<b>مدرّب الألماني</b>'), 'trainer header title');

// 4) زر الرجوع: يرجع للألمانية بتبويباتها القديمة، ويشيل كلاس الجسم
A.api.H.deView('plan');
out = globalThis.document.querySelector('#app').innerHTML;
ck(!out.includes('class="dtrain"'), 'after back: not the trainer screen');
ck(!globalThis.document.body.classList.contains('dtrain'), 'body.dtrain removed after leaving trainer');
for (const t of ['المنهج', 'الحروف', 'القاموس', 'الأفعال', 'البطاقات', 'الامتحان', 'الخطة', 'Glossar', 'المراجع', 'مدرّب الألماني']) {
  ck(out.includes('>' + t + '<'), 'old german tab intact: ' + t);
}
ck(out.includes('de-pathbox') && out.includes('مسارك التعليمي'), 'old german path box intact');
ck(out.includes('de26-scaf') || out.includes('المسار البنائي'), 'old german scaffold intact');

// 5) التبويبات القديمة تعمل كما كانت
const views = [['abc', 'الأبجدية الألمانية'], ['dict', 'بحث في القاموس'], ['cards', 'بطاقات'], ['plan12', 'الخطة'], ['glossar', 'Glossar'], ['sources', 'المصادر'], ['exam', 'الامتحان']];
for (const [v, needle] of views) {
  let ok = true;
  try { A.api.H.deView(v); } catch (e) { ok = false; console.log('ERR view', v, e.message); }
  const h = globalThis.document.querySelector('#app').innerHTML;
  ck(ok && h.length > 200 && !h.includes('class="dtrain"'), 'german view still works: ' + v);
  ck(h.includes(needle) || h.includes('de26') || h.includes('de-'), 'german view has content: ' + v);
}
A.api.H.deView('plan');
A.api.H.deGoLesson('a1_1');
out = globalThis.document.querySelector('#app').innerHTML;
ck(DEUI.view === 'lesson' && DEUI.lesson === 'a1_1' && out.includes('de-shell'), 'german lesson a1_1 opens');
A.api.H.deView('plan');

// 6) الرئيسية والمختبرات القديمة ما تأثرت
s.view = 'design'; SS.design.sub = 'lab'; A.api.render();
out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes('class="dlab"') && out.includes('/design-lab.html'), 'design lab still works');
s.view = 'home'; s.page = 50; A.api.render();
out = globalThis.document.querySelector('#app').innerHTML;
ck(out.includes("H.go('german')"), 'home still links to german');
ck(out.includes("H.nav('q:hub')"), 'home still has one quran entry');

// 7) أصل german-trainer.html موجود وسليم
const gtPath = DIR + '/german-trainer.html';
ck(fs.existsSync(gtPath), 'german-trainer.html exists in target dir');
const gt = fs.readFileSync(gtPath, 'utf8');
ck(gt.length > 60000, 'german-trainer.html size > 60K chars: ' + gt.length);
ck(gt.includes('<title>مدرّب الألمانية A1–A2</title>'), 'german-trainer title');
ck(gt.includes('dir="rtl"') && gt.includes('lang="ar"'), 'german-trainer is Arabic RTL');
ck(!/<script\s+src=/i.test(gt) && !/<link[^>]+href=["']https?:/i.test(gt), 'german-trainer has no external scripts/styles');
ck(sha(fs.readFileSync(gtPath)) === 'b8fa5efbc5ddf2611bfa47d7a7fead87327a10b64f07756fe973b7254b823c47', 'german-trainer sha256 = the delivered file b8fa5efb…');

// 8) sw.js: نسخة جديدة + كاش المدرّب + الفرع قبل معالج التنقل
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v0.9-33';"), 'sw SHELL_VER v0.9-33');
ck(sw.includes("const APP_VER = 'v0.9-33';"), 'sw APP_VER v0.9-33');
ck(/SHELL\s*=\s*\[[^\]]*'\/german-trainer\.html'/.test(sw), 'sw SHELL includes /german-trainer.html');
ck(/SHELL\s*=\s*\[[^\]]*'\/design-lab\.html'/.test(sw), 'sw SHELL keeps /design-lab.html');
const iBranch = sw.indexOf("url.pathname === '/german-trainer.html'");
const iNav = sw.indexOf("if (req.mode === 'navigate')");
ck(iBranch > -1 && iNav > -1 && iBranch < iNav, 'sw german-trainer branch comes before navigate handler');
ck(/german-trainer\.html[\s\S]{0,400}caches\.open\(SHELL_VER\)/.test(sw) && sw.includes("c0.match('/german-trainer.html')"), 'sw caches german-trainer in shell cache');
ck(sw.includes("url.pathname === '/design-lab.html'"), 'sw design-lab branch intact');

// 9) worker.v59: إصدار جديد + مسار /german-trainer.html + المسارات القديمة باقية
const wPath = DIR + '/worker.v59.mjs';
ck(fs.existsSync(wPath), 'worker.v59.mjs exists');
const w = fs.readFileSync(wPath, 'utf8');
ck(w.includes("const APP_VER='v0.9-33';"), 'worker APP_VER v0.9-33');
ck(w.includes('/download/v0.9-33/'), 'worker APP_BASE points to v0.9-33');
ck(w.includes("if(path==='/german-trainer.html')return serveAsset('german-trainer.html','text/html; charset=utf-8'"), 'worker serves /german-trainer.html as html');
ck(w.includes("if(path==='/design-lab.html')return serveAsset('design-lab.html','text/html; charset=utf-8'"), 'worker keeps /design-lab.html route');
ck(w.includes('"v0.9-33-german-trainer"'), 'worker features include v0.9-33-german-trainer');
ck(w.includes('"v0.9-32-design-lab"'), 'worker keeps v0.9-32-design-lab feature');
ck(w.includes('"v0.9-31-home-one-quran-entry"'), 'worker keeps v0.9-31 feature');
ck(w.includes('app.htwma0.hatoomi') && w.includes('/.well-known/assetlinks.json'), 'worker keeps assetlinks route');

console.log((fails ? '❌' : '✅') + ' test_v0933: ' + oks + ' ok, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
