// اختبارات v1.6.8-r4 — توحيد الخطوط: IBM Plex Sans Arabic واجهةً في كل الصفحات،
// Naskh للقرآن والنصوص التراثية فقط، استضافة محلية (assets/fonts) بلا Google Fonts،
// وfont-display:swap، وتغطية SHELL للعمل أوفلاين، ومسارات العامل.
import fs from 'node:fs';
import path from 'node:path';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');

const FONTS = ['plex-ar-400.woff2','plex-ar-500.woff2','plex-ar-600.woff2','plex-ar-700.woff2',
  'plex-lat-400.woff2','plex-lat-500.woff2','plex-lat-600.woff2','plex-lat-700.woff2',
  'amiri-quran-ar-400.woff2','amiri-ar-400.woff2','amiri-ar-700.woff2','amiri-lat-400.woff2',
  'noto-naskh-ar-400.woff2','noto-naskh-ar-600.woff2','noto-naskh-ar-700.woff2',
  'scheherazade-ar-400.woff2','scheherazade-ar-700.woff2'];

const HTML_PAGES = ['index.html','adhkar.html','cards-engine.html','daily-tasks.html','design-lab.html',
  'design-lab-images.html','design-lab-layout.html','design-lab-motion.html','design-lab-video.html',
  'design-lab-3d.html','design-samples-a.html','design-samples-b.html','design-samples-c.html',
  'desktop-sample-a.html','desktop-sample-b.html','desktop-sample-c.html','english-exam.html',
  'english-games.html','english-trainer.html','german-b1b2.html','german-games.html',
  'german-trainer.html','german.html','makharij-3d.html','secretary.html','sync-demo.html','tajweed-audit.html'];

// ── ١) لا Google Fonts في أي ملف ───────────────────────────────────────
for (const f of HTML_PAGES.concat(['tokens.css','fonts.css','desktop.css','components.css','sw.js','worker.v87.mjs'])) {
  const s = read(f);
  ck(!/fonts\.(googleapis|gstatic)\.com/.test(s), `${f}: بلا fonts.googleapis/gstatic`);
}
ck(!/googleapis|gstatic/i.test(read('sw.js')), 'sw.js: أُزيل معالج Google Fonts');

// ── ٢) fonts.css المحلي ─────────────────────────────────────────────────
const fc = read('fonts.css');
const faces = [...fc.matchAll(/@font-face\{([^}]*)\}/g)].map(m => m[1]);
ck(faces.length >= 19, `fonts.css: @font-face كافية (${faces.length})`);
for (const face of faces) ck(/font-display\s*:\s*swap/.test(face), 'fonts.css: كل @font-face فيه font-display:swap');
ck(/font-family:"Hatoomi Naskh";src:local\("Sakkal Majalla"\)/.test(fc), 'fonts.css: Hatoomi Naskh المحلي باقٍ للتراث والعناوين');
ck(/font-family:'IBM Plex Sans Arabic'[^}]*weight:400/.test(fc) && /font-family:'IBM Plex Sans Arabic'[^}]*weight:700/.test(fc), 'fonts.css: IBM Plex Sans Arabic بأوزان 400–700');
ck(/font-family:'Amiri Quran'/.test(fc) && /font-family:'Amiri';/.test(fc) && /font-family:'Noto Naskh Arabic'/.test(fc) && /font-family:'Scheherazade New'/.test(fc), 'fonts.css: خطوط القرآن والتراث كلها معرّفة');
const refs = [...fc.matchAll(/url\(\/assets\/fonts\/([^)]+)\)/g)].map(m => m[1]);
ck(refs.length === FONTS.length, `fonts.css: ${FONTS.length} مرجع woff2 (وجد ${refs.length})`);
for (const f of FONTS) {
  ck(refs.includes(f), `fonts.css: مرجع ${f}`);
  const p = path.join(DIR, 'assets', 'fonts', f);
  ck(fs.existsSync(p), `assets/fonts/${f} موجود`);
  if (fs.existsSync(p)) {
    const b = fs.readFileSync(p);
    ck(b.length > 2000 && b.slice(0, 4).toString() === 'wOF2', `${f}: ملف woff2 صالح (${b.length}B)`);
  }
}

// ── ٣) كل الصفحات تحمّل fonts.css معاً ─────────────────────────────────
for (const f of HTML_PAGES) {
  const s = read(f);
  ck((s.match(/<link rel="stylesheet" href="\/fonts\.css">/g) || []).length === 1, `${f}: link واحد لـ /fonts.css`);
  const head = s.slice(0, s.indexOf('</head>'));
  ck(head.includes('href="/fonts.css"'), `${f}: fonts.css داخل <head>`);
}

// ── ٤) الخط موحّد: IBM Plex Sans Arabic واجهةً، بلا Segoe UI/Dubai/Reem Kufi ──
for (const f of HTML_PAGES.concat(['tokens.css','desktop.css','components.css'])) {
  const s = read(f);
  ck(!/["']Segoe UI["']/.test(s.replace(/Segoe UI Emoji/g, '')), `${f}: لا Segoe UI في الخطوط`);
  ck(!/["']Dubai["']/.test(s), `${f}: لا Dubai`);
  ck(!/["']Reem Kufi["']/.test(s), `${f}: لا Reem Kufi`);
  ck(!/--font-ui\s*:\s*["']Hatoomi Naskh/.test(s), `${f}: Hatoomi Naskh ليس خط استعمال الواجهة`);
}
const tokens = read('tokens.css');
ck(/--font-ui:'IBM Plex Sans Arabic',system-ui,Tahoma,sans-serif;/.test(tokens), 'tokens.css: --font-ui خط أساسي IBM Plex بلا Segoe');
ck(/--font-serif:"Hatoomi Naskh","Amiri","Noto Naskh Arabic",serif;/.test(tokens), 'tokens.css: Hatoomi Naskh باقٍ للنصوص التراثية (--font-serif)');
ck(/--font-head:"Amiri","Noto Naskh Arabic","IBM Plex Sans Arabic",serif;/.test(tokens), 'tokens.css: عناوين تصميم B Naskh محمّل (Amiri · Noto Naskh · IBM Plex) — أُزيل Hatoomi Naskh غير المحمّل (r5)');
ck((tokens.match(/--font-ui:'IBM Plex Sans Arabic',system-ui,Tahoma,sans-serif;/g) || []).length >= 4, 'tokens.css: --font-ui موحّد في الأساس وA وB وC');
ck(!/data-desk="a"[^\n]*\n\s*--font-ui(?!:'IBM Plex)/.test(tokens), 'tokens.css: تصميم A يستعمل IBM Plex');
const idx = read('index.html');
ck((idx.match(/--font-ui:'IBM Plex Sans Arabic',system-ui,Tahoma,sans-serif;/g) || []).length >= 4, 'index.html: رموز الخطوط موحّدة مثل tokens.css');
ck(/href="\/fonts\.css"/.test(idx) && !/fonts\.googleapis/.test(idx), 'index.html: fonts.css محلي بلا Google Fonts');
for (const s of [tokens, idx]) {
  ck(/--font-ui:'IBM Plex Sans Arabic',system-ui,Tahoma,sans-serif;/.test(s), 'توحيد --font-ui');
  ck(!/--font-ui:"Segoe|--font-ui:"Dubai|--font-ui:"Hatoomi Naskh/.test(s), 'لا خط قديم في --font-ui');
}
// الصفحات المستقلة التي كان خطها Segoe UI
for (const f of ['german.html','german-games.html','german-trainer.html','german-b1b2.html','english-exam.html','english-games.html','english-trainer.html','design-samples-a.html','design-samples-b.html','design-samples-c.html','desktop-sample-a.html','desktop-sample-b.html','desktop-sample-c.html']) {
  const s = read(f);
  ck(/--font:'IBM Plex Sans Arabic'(,'Plex AR Fallback')?,system-ui,Tahoma,sans-serif;/.test(s), `${f}: --font صار IBM Plex Sans Arabic`);
}
for (const f of ['english-exam.html','english-games.html','english-trainer.html']) {
  ck(/\.ipa\{font-family:'IBM Plex Sans Arabic'(,'Plex AR Fallback')?,"Noto Sans"/.test(read(f)), `${f}: .ipa بلا Segoe UI`);
}

// ── ٥) لا تغيير في الأحجام (قيم الرموز الأساسية كما هي) ────────────────
for (const [k, v] of [['--fs-xs','12px'],['--fs-sm','13px'],['--fs-base','13.5px'],['--fs-md','14px'],['--fs-lg','15px'],['--fs-xl','17px'],['--lh','1.72'],['--tap','44px']]) {
  ck(tokens.includes(`${k}:${v}`), `tokens.css: ${k}:${v} كما هو`);
}
ck(/\.hello\{font-size:24px;font-weight:700;line-height:1.3\}/.test(idx), 'index.html: .hello 24px كما هو');

// ── ٦) sw.js: كل الملفات في SHELL + معالج أوفلاين ──────────────────────
const sw = read('sw.js');
const shellBlock = (sw.match(/const SHELL = \[([^\]]*)\]/) || ['',''])[1];
const shellUrls = [...shellBlock.matchAll(/'([^']+)'/g)].map(m => m[1]);
ck(shellUrls.includes('/fonts.css'), 'sw.js SHELL: /fonts.css');
for (const f of FONTS) ck(shellUrls.includes('/assets/fonts/' + f), `sw.js SHELL: /assets/fonts/${f}`);
ck(sw.includes("url.pathname === '/fonts.css'") && sw.includes("url.pathname.indexOf('/assets/fonts/') === 0"), 'sw.js: معالج الخطوط المحلية (كاش أولاً)');
ck(/caches\.open\(FONTS_VER\)/.test(sw.slice(sw.indexOf("url.pathname === '/fonts.css'") - 60, sw.indexOf("url.pathname === '/fonts.css'") + 600)), 'sw.js: الخطوط من كاش FONTS_VER المبصوم (أوفلاين)');

// ── ٧) العامل v87: المسارات + SyncStore + الإصدار ───────────────────────
const wk = read('worker.v87.mjs');
ck(wk.includes("APP_VER='v1.6.8'"), 'worker.v87: APP_VER v1.6.8');
ck(wk.includes("const APP_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.6.8/'"), 'worker.v87: APP_BASE v1.6.8');
ck(wk.includes("export class SyncStore"), 'worker.v87: SyncStore (التخزين الدائم للمزامنة) محفوظ');
ck(wk.includes("if(path==='/fonts.css')return serveAsset('fonts.css','text/css; charset=utf-8',3600);"), 'worker.v87: مسار /fonts.css');
ck(wk.includes("if(path.indexOf('/assets/fonts/')===0)"), 'worker.v87: مسار /assets/fonts/');
for (const f of FONTS) ck(wk.includes(`'${f}':1`), `worker.v87: ${f} في قائمة الخطوط`);
ck(/serveAsset\(fn,'font\/woff2',31536000\)/.test(wk), 'worker.v87: نوع font/woff2 وكاش سنة');
ck(wk.includes("version:'1.6.8',build:'v1.6.8'"), 'worker.v87: /api/version = 1.6.8');
ck(wk.includes('v1.6.8-fonts-local'), 'worker.v87: ميزة v1.6.8-fonts-local');

console.log(`${fails ? '❌' : '✅'} test_v1680_r4_fonts: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
