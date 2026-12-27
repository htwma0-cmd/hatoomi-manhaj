// اختبارات v1.6.8-r13 — إصلاحات تدقيق ChatGPT العميق (27 ديسمبر):
// ١) عدّاد المدرّب والألعاب: إجمالي ثابت وشاشة نهاية (كل كارت يُحسب مرة، والإعادة مرة واحدة فقط).
// ٢) السكرتير: حالة «مش فاهم» للنص الذي ليس مهمة مقبولة (مثل «قققققققق»).
// ٣) التركيز بعد حفظ المهمة وEscape يرجع لزر الفتح/زر الإضافة في daily-tasks.
// ٤) aria-label لزر #askY في مختبر التصميم.
// ٥) ترويسات أمنية في عامل v88 + TTL أقصر لمختبرَي التصميم.
// ٦) كاش الخطوط في sw.js مبصوم ببصمة محتوى fonts.css + woff2.
// ٧) الخطوط: بديل متري لـIBM Plex + preload في صفحات الألمانية/الإنجليزية/المختبرين.
// ٨) الرئيسية: كاش البيانات الكبير في IndexedDB + زر نسخة احتياطية.
// ٩) تباين «حتومي» في الهيدر >= WCAG AA.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// ── ١) المدرّب ───────────────────────────────────────────────
const tr = read('german-trainer.html');
ck(/seen:0, total:qs\.length, retried:\[\]/.test(tr), 'trainer: startReview saves a fixed total and an empty retried list');
ck(/const s = session, w = s\.qs\[0\], all = s\.total \|\| s\.qs\.length;/.test(tr), 'trainer: reviewScreen uses the fixed total (not seen + qs.length)');
ck(/if \(!graded\.includes\(w\.id\)\) \{ graded\.push\(w\.id\); s\.seen\+\+; \}/.test(tr), 'trainer: progress counts each card once');
ck(/if \(q < 3 && !retried\.includes\(w\.id\)\) \{ retried\.push\(w\.id\); s\.qs\.splice\(Math\.min\(5, s\.qs\.length\), 0, w\); \}/.test(tr), 'trainer: a failed card comes back once only');
ck(!/s\.seen\+\+; s\.qs\.shift\(\)/.test(tr), 'trainer: old growing-counter line removed');
ck(/if \(!w\) return \{ nodes:\[h\('section'/.test(tr), 'trainer: end screen still shown when the queue is empty');

// ── ٢) الألعاب ───────────────────────────────────────────────
const gm = read('german-games.html');
ck(/Object\.assign\(\{ L:state\.level, i:0, ok:0, no:0, xp:0, combo:0, miss:\[\], back:'' \}, s, \{ total:\(s\.qs \|\| \[\]\)\.length \}\)/.test(gm), 'games: run() stores the session total from the initial queue');
ck(/const s = session, all = s\.total \|\| s\.qs\.length, at = Math\.min\(s\.i, all\);/.test(gm), 'games: sessionBar uses the fixed total');
ck(/if \(!s\.total\) s\.total = s\.qs\.length;/.test(gm), 'games: old saved sessions get a total fallback');
ck(/if \(!q\) \{ s\.end \|\|= finish\(s\); return sessionResult\(\); \}/.test(gm), 'games: end screen on queue exhaustion kept');
ck(/\(q\.r \|\| 0\) < 2/.test(gm), 'games: retries still bounded to 2');

// ── ٣) السكرتير ──────────────────────────────────────────────
const sandbox = { module: { exports: {} }, exports: {} };
vm.runInNewContext(read('secretary-logic.js'), sandbox, { filename: 'secretary-logic.js' });
const L = sandbox.module.exports;
const NOW = '2026-12-27T14:00';
const noise = L.parseText('قققققققق', NOW);
ck(noise.unknown === true, 'secretary-logic: «قققققققق» is marked unknown');
ck(L.parseText('؟؟؟', NOW).unknown === true, 'secretary-logic: punctuation-only text is unknown');
ck(L.parseText('', NOW).unknown === true, 'secretary-logic: empty text is unknown');
ck(L.parseText('اجتماع بكرة 7', NOW).unknown === false, 'secretary-logic: a real task is not unknown');
ck(L.parseText('اشتريت خبز 2000', NOW).unknown === false, 'secretary-logic: money text is not unknown');
ck(L.parseText('راجع الدرس الثالث بكرة', NOW).unknown === false, 'secretary-logic: plain task text is not unknown');
ck(L.parseText('عاجل قق', NOW).unknown === false, 'secretary-logic: priority clue keeps it a task');
const cmd = L.parseCommand('قققققققق', NOW);
ck(cmd.cmd === 'capture' && cmd.item && cmd.item.unknown === true, 'secretary-logic: parseCommand passes unknown through capture');
const sec = read('secretary.html');
ck(sec.includes('<b>مش فاهم</b>') && /if \(p\.unknown\) return/.test(sec), 'secretary.html: «مش فاهم» card');
ck(/unknown: !!\(c\.item && c\.item\.unknown\)/.test(sec), 'secretary.html: unknown flag reaches ui.pend');
ck(sec.includes("btn('pendInbox', 'إلى الوارد')") && sec.includes("btn('pendNo', 'إلغاء')"), 'secretary.html: unknown offers inbox/cancel only (no execute)');
ck(/say\(ui\.pend && ui\.pend\.unknown \? 'مش فاهم'/.test(sec), 'secretary.html: spoken line says «مش فاهم»');

// ── ٤) التركيز في daily-tasks ─────────────────────────────────
const dt = read('daily-tasks.html');
ck(/let lastTrigger = null;/.test(dt), 'daily-tasks: lastTrigger declared');
ck(/d\.showModal = \(\) => \{ d\._opener = lastTrigger \|\| document\.activeElement; lastTrigger = null; show\(\); openDialogs\.push\(d\); \};/.test(dt), 'daily-tasks: opener recorded before showModal (works on touch)');
ck(/const o = d\._opener; d\._opener = null;/.test(dt), 'daily-tasks: opener restored on close (save/Escape)');
ck(/if \(!el && d\.id === 'taskDlg'\) el = document\.querySelector\('\[data-act="new-task"\]'\);/.test(dt), 'daily-tasks: task dialog falls back to the add button');
ck(/if \(b && db\) \{ lastTrigger = b; ACT\[b\.dataset\.act\]\(b\); \}/.test(dt), 'daily-tasks: click handler remembers its trigger');

// ── ٥) aria-label لـ#askY ────────────────────────────────────
const dl = read('design-lab.html');
ck(/<button class="btn bad" id="askY" aria-label="تأكيد"><\/button>/.test(dl), 'design-lab: #askY has an initial aria-label');
ck(/\$\('askY'\)\.setAttribute\('aria-label',String\(yes\|\|'تأكيد'\)\)/.test(dl), 'design-lab: #askY aria-label follows the button text');

// ── ٦) عامل v88: ترويسات أمنية + TTL ────────────────────────
const w88 = read('worker.v88.mjs');
ck(/const __worker = \{async fetch\(request,env\)\{/.test(w88), 'worker v88: inner handler kept');
ck(/async fetch\(request, env\)\{\s*\n\s*const res = await __worker\.fetch\(request, env\);/.test(w88), 'worker v88: outer wrapper adds headers to every response');
for (const h of ['strict-transport-security', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy', 'content-security-policy']) {
  ck(w88.includes(`'${h}'`), `worker v88: ${h} header`);
}
ck(/default-src 'self'/.test(w88) && /script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:/.test(w88), 'worker v88: CSP allows the app inline scripts and workers');
ck(/frame-ancestors 'self'/.test(w88) && /'x-frame-options':'SAMEORIGIN'/.test(w88), 'worker v88: same-origin iframes allowed (design lab embedded)');
ck(/strict-transport-security':'max-age=31536000; includeSubDomains/.test(w88), 'worker v88: HSTS one year + subdomains');
ck(w88.includes("if(path==='/design-lab.html')return serveAsset('design-lab.html','text/html; charset=utf-8',60);"), 'worker v88: design-lab.html TTL 60s');
ck(w88.includes("if(path==='/design-lab-images.html')return serveAsset('design-lab-images.html','text/html; charset=utf-8',60);"), 'worker v88: design-lab-images.html TTL 60s');
ck(!w88.includes("design-lab.html','text/html; charset=utf-8',3600"), 'worker v88: old 3600 TTL for labs gone');
ck(w88.includes("if(path==='/sw.js')return serveAsset('sw.js','application/javascript; charset=utf-8',0,{'service-worker-allowed':'/'});"), 'worker v88: sw.js route kept');

// ── ٧) sw.js: كاش الخطوط مبصوم ──────────────────────────────
const sw = read('sw.js');
const hash = crypto.createHash('sha256');
hash.update(fs.readFileSync(path.join(DIR, 'fonts.css')));
for (const f of fs.readdirSync(path.join(DIR, 'assets/fonts')).sort()) {
  hash.update(f);
  hash.update(fs.readFileSync(path.join(DIR, 'assets/fonts', f)));
}
const wantVer = 'hatoomi-fonts-' + hash.digest('hex').slice(0, 16);
ck(sw.includes(`const FONTS_VER = '${wantVer}';`), `sw.js: FONTS_VER matches content fingerprint ${wantVer}`);
ck(sw.includes("if (k.indexOf('hatoomi-fonts-') === 0 && k !== FONTS_VER) return caches.delete(k);"), 'sw.js: old font caches cleaned on activate');
ck(/await \(isFont\(u\) \? fc : c\)\.put\(u, r\.clone\(\)\)/.test(sw), 'sw.js: install stores fonts in the fingerprinted cache');
ck(/caches\.open\(FONTS_VER\)/.test(sw.slice(sw.indexOf("url.pathname === '/fonts.css'"), sw.indexOf("url.pathname === '/fonts.css'") + 500)), 'sw.js: fonts fetch handler reads FONTS_VER');

// ── ٨) الخطوط: بديل متري + preload ─────────────────────────
const fc = read('fonts.css');
ck(/@font-face\{font-family:'Plex AR Fallback';src:local\('Noto Sans Arabic'\)/.test(fc), 'fonts.css: Plex AR Fallback face');
ck(/ascent-override:108\.5%;descent-override:41\.5%/.test(fc), 'fonts.css: fallback metrics match IBM Plex Sans Arabic (1085/-415)');
const pages = ['german.html', 'german-trainer.html', 'german-games.html', 'german-b1b2.html', 'english-exam.html', 'design-lab.html', 'design-lab-images.html'];
for (const f of pages) {
  const s = read(f);
  ck(s.includes("'IBM Plex Sans Arabic','Plex AR Fallback'"), `${f}: uses the metric fallback`);
  ck(s.includes('<link rel="preload" href="/assets/fonts/plex-ar-400.woff2" as="font" type="font/woff2" crossorigin>') && s.includes('<link rel="preload" href="/assets/fonts/plex-ar-700.woff2" as="font" type="font/woff2" crossorigin>'), `${f}: preloads 400/700 fonts`);
  const pi = s.indexOf('<link rel="stylesheet" href="/fonts.css">'), pr = s.indexOf('rel="preload" href="/assets/fonts/plex-ar-400.woff2"');
  ck(pi >= 0 && pr > pi, `${f}: preload comes after fonts.css link`);
}

// ── ٩) الرئيسية: IndexedDB + نسخة احتياطية ────────────────────
const idx = read('index.html');
ck(idx.includes("indexedDB.open('hatoomi-data-cache', 1)"), 'index.html: data cache database hatoomi-data-cache');
ck(/function hCacheLoadIdb\(\)/.test(idx) && /function hCacheIdbPut\(kind, val\)/.test(idx), 'index.html: IDB read/write helpers');
ck(/var m = hCacheMem\[kind\];\s*\nif\(m && m\.v === APP_VERSION\) return m\.d;/.test(idx), 'index.html: hCacheGet reads memory (not localStorage)');
ck(/hCacheLoadIdb\(\)\.then\(bootData, bootData\);/.test(idx), 'index.html: boot loads IDB cache then runs the old path');
ck(/localStorage\.removeItem\('hatoomi\.cache\.' \+ k\)/.test(idx), 'index.html: old localStorage cache keys are removed after the move');
ck(/store\.exportAll\(\)/.test(idx), 'index.html: export still exports small localStorage settings');
ck(idx.includes('تنزيل نسخة احتياطية') && /onclick="H\.exportData\(\)"/.test(idx.slice(idx.indexOf('function s7HomeHtml'), idx.indexOf('function s7SectionsHtml'))), 'index.html: home has a backup button');

// ── ١٠) تباين «حتومي» في الهيدر ──────────────────────────────
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = rgb => { const a = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
const cr = (a, b) => { const x = lum(hex(a)), y = lum(hex(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
ck(/\.brand \.bn\{color:var\(--text\)\}/.test(idx), 'index.html: .brand .bn uses --text');
for (const [name, fg, bg] of [
  ['night text on bg', '#e9f1ec', '#07130f'], ['light text on bg', '#14261f', '#f5f2e9'],
  ['B light', '#14161c', '#ffffff'], ['B dark', '#f1efe8', '#131418'],
  ['A light accent on nav-bg', '#17614c', '#f6f8f7'], ['A dark accent on nav-bg', '#7cc4aa', '#101614'],
  ['C light on-accent on accent', '#ffffff', '#0f6b53'],
]) ck(cr(fg, bg) >= 4.5, `contrast ${name}: ${cr(fg, bg).toFixed(2)} >= 4.5`);
const dcss = read('desktop.css');
ck(/html\.desk\[data-desk="b"\] \.desk-brand\{padding:0;font-size:42px;line-height:1\.35\}/.test(dcss), 'desktop.css: B brand inherits --text on --nav-bg (contrast verified above)');
ck(/html\.desk\[data-desk="a"\] \.desk-brand\{padding:0 12px;color:var\(--accent\);font-size:20px;font-weight:600\}/.test(dcss), 'desktop.css: A brand uses --accent');
ck(/html\.desk\[data-desk="c"\] \.desk-brand\{align-self:flex-start;padding:0 24px;border-radius:99px;background:var\(--accent\);color:var\(--on-accent\);font-size:18px\}/.test(dcss), 'desktop.css: C brand is on-accent on accent');

console.log(fails ? `❌ test_v1680_r13_fixes: ${oks} ok, ${fails} fail` : `✅ test_v1680_r13_fixes: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
