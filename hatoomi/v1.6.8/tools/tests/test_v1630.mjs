// اختبارات ١.٦.٣ — المعمل Pro (محرر الصور ومعمل الرسم) · صفحات سطح المكتب بالتصميم المختار · مراجعة الألمانية · توافق الفحص
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const worker = fs.readFileSync(DIR + '/worker.v82.mjs', 'utf8');
const desktop = fs.readFileSync(DIR + '/desktop.js', 'utf8');
const german = fs.readFileSync(DIR + '/german.html', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// 1) الإصدارات
ck(html.includes("const APP_VERSION = 'v1.6.3'"), 'APP_VERSION = v1.6.3');
ck(html.includes('نسخة ١.٦.٣'), 'footers say نسخة ١.٦.٣');
ck(html.includes('ما الجديد في ١.٦.٣'), 'about says ما الجديد في ١.٦.٣');
ck(sw.includes("const APP_VER = 'v1.6.3';") && sw.includes("hatoomi-shell-v1.6.3"), 'sw is v1.6.3');
ck(worker.includes("releases/download/v1.6.3/") && worker.includes("build:'v1.6.3'"), 'worker v82 uses v1.6.3');
ck(worker.includes('v1.6.3-design-lab-pro') && worker.includes('v1.6.3-design-lab-vector'), 'worker features list v1.6.3');

// 2) ملفات المعمل Pro موجودة وموصولة
for (const f of ['design-lab-pro.js', 'design-lab-pro.css', 'design-lab-images-pro.js', 'design-lab-vector-pro.js']) {
  ck(fs.existsSync(DIR + '/' + f) && fs.statSync(DIR + '/' + f).size > 4000, f + ' exists');
}
ck(fs.existsSync(DIR + '/design-lab.html') && fs.existsSync(DIR + '/design-lab-images.html'), 'lab pages exist');
const dl = fs.readFileSync(DIR + '/design-lab.html', 'utf8');
const dli = fs.readFileSync(DIR + '/design-lab-images.html', 'utf8');
ck(dl.includes('id="dl-pro-css"') && dl.includes('id="design-lab-vector-pro-inline"') && !dl.includes('src="design-lab-vector-pro.js"'), 'design-lab.html has the pro code inline (works on worker v1.6.2 routes)');
ck(dli.includes('id="dl-pro-css"') && dli.includes('id="design-lab-images-pro-inline"') && !dli.includes('src="design-lab-images-pro.js"'), 'design-lab-images.html has the pro code inline');
ck(dl.includes('tokens.css') && dli.includes('tokens.css'), 'labs read tokens.css');

// 3) sw SHELL يشمل ملفات المعمل Pro (أوفلاين)
for (const u of ['/design-lab-pro.js', '/design-lab-pro.css', '/design-lab-images-pro.js', '/design-lab-vector-pro.js']) {
  ck(!sw.includes("'" + u + "'"), 'sw SHELL does not ask for unrouted ' + u);
}

// 4) العامل يخدم ملفات المعمل Pro
for (const u of ['/design-lab-pro.js', '/design-lab-pro.css', '/design-lab-images-pro.js', '/design-lab-vector-pro.js']) {
  ck(worker.includes("'" + u + "'"), 'worker serves ' + u);
}

// 5) سطح المكتب: الصفحات داخل الأقسام تأخذ التصميم المختار
ck(desktop.includes('FRAMED =') && desktop.includes('function palette(') && desktop.includes('function dress('), 'desktop frames follow the chosen design');
ck(desktop.includes('hatoomi.german.v1') && desktop.includes('hatoomi-german.v1'), 'desktop reads the German record with the old-key fallback');
ck(german.includes("const KEY = 'hatoomi.german.v1', OLD_KEY = 'hatoomi-german.v1';"), 'german.html uses hatoomi. key with migration');

// 6) الإصلاحات التي أرجعت الفحص ١٩/١٩
ck((html.match(/H\.deGoLesson\s*=/g) || []).length === 1, 'H.deGoLesson assigned once');
ck(!html.includes('H.v130EngTab'), 'unused v130EngTab removed');
ck((html.match(/\.navbtn\.on::before\{/g) || []).length === 1, 'one .navbtn.on::before rule');
ck(!html.includes('min-height:36px;padding:6px 10px 6px 8px'), 'qread touch target is 44px');
ck(html.includes('hatoomi.german.v1'), 'index reads the new German key');

// 7) التطبيق يقلع
const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v1.6.3' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
ck(A.api && typeof A.api.H.deGoLesson === 'function', 'H.deGoLesson is a function');
console.log(fails ? `FAILED ${fails} / ok ${oks}` : `PASS ${oks}/${oks}`);
process.exit(fails ? 1 : 0);
