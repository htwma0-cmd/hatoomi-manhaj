// اختبارات ٠.٩-٢٣ — بداية النص، الرئيسية والشريط العام، التلوين والشريط، الألمانية (ساعة + خطة + ١٢ أسبوعاً)، وأرقام R22
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const de = JSON.parse(zlib.gunzipSync(fs.readFileSync(DIR + '/de.json.gz')));
const r22 = fs.readFileSync(DIR + '/R22-NOTES.md', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// 1) الإصدار
ck(html.includes("const APP_VERSION = 'v0.9-23'"), 'APP_VERSION v0.9-23');
ck((html.match(/\?v=v0\.9-23/g) || []).length >= 9, 'TEX_* v0.9-23');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-23'") && sw.includes("APP_VER = 'v0.9-23'"), 'sw v0.9-23');
ck(worker.includes("APP_VER='v0.9-23'") && worker.includes("build:'v0.9-23'") && worker.includes('/releases/download/v0.9-23/'), 'worker v0.9-23');
ck(workerFile === 'worker.v50.mjs', 'worker v50 highest (' + workerFile + ')');
ck(worker.includes('"v0.9-23-texttop-home-nav-tj-de"'), 'worker has v0.9-23 feature');
ck(worker.includes('"v0.9-22-example-takhrij-unify"'), 'old features kept');

// 2) ما الجديد
{
  const i = html.indexOf('<b>ما الجديد في ٠.٩-٢٣</b>');
  ck(i > 0, 'whats-new label 0.9-23');
  const row = html.slice(i, html.indexOf('</div></div>', i) + 12);
  ck((row.match(/<span/g) || []).length === 1 && (row.match(/<\/span>/g) || []).length === 1, 'whats-new one span pair');
  ck(!html.includes('ما الجديد في ٠.٩-٢٢'), 'old whats-new label gone');
  ck((html.match(/نسخة ٠\.٩-٢٣/g) || []).length === 8, '8 x نسخة ٠.٩-٢٣');
  ck(!html.includes('نسخة ٠.٩-٢٢'), 'no old نسخة');
}

// 3) .de-bar min-width
ck(html.includes('.de-bar span{display:block;height:100%;border-radius:var(--r-pill);background:linear-gradient(90deg,#0f7b5f,#2ec495,#d8b25f);min-width:0}'), '.de-bar span min-width:0');
ck(!/min-width:4px/.test(html), 'no min-width:4px left');

// 4) بداية النص تحت الشريط
{
  const m = html.match(/body\.r10-text \.reader \.stage\.textstage\{padding:calc\((\d+)px \+ env\(safe-area-inset-top,0px\)\)/);
  ck(!!m && +m[1] >= 120, 'text stage padding-top >= 120 (' + (m && m[1]) + ')');
  const m2 = html.match(/body\.r10-text\.r10-tj-on \.reader \.stage\.textstage\{padding-top:calc\((\d+)px/);
  ck(!!m2 && +m2[1] >= 168, 'text+tj padding-top >= 168 (' + (m2 && m2[1]) + ')');
  ck(html.includes('scroll-padding-top:calc(132px + env(safe-area-inset-top,0px))'), 'scroll-padding-top text');
  ck(html.includes('body.r10-tj-on .qsub-reader{top:calc(104px + env(safe-area-inset-top,0px))'), 'qsub shifted with tj bar');
}

// 5) TJ colors
ck(html.includes("d:{n:'إدغام متجانسين', c:'#B45309'"), 'd color distinct');
ck(html.includes("b:{n:'إدغام متقاربين', c:'#7C3AED'"), 'b color distinct');
ck(html.includes("g:1") && (html.match(/g:1/g) || []).length >= 3, 'gray group flagged');
ck(!/html\.light \.tj\[data-tj="h"\][^\n]*data-tj="d"/.test(html), 'light gray no longer covers d');
ck(html.includes('html.light .tvt[data-tj="s"]') && html.includes('html.light .tvt[data-tj="l"]'), 'light covers tvt s/l');
ck(html.includes('state.tjPagesErr'), 'tj fetch fallback');

// 6) شريط الدليل الأفقي
{
  ck(html.includes('function r10TjBarHtml') && html.includes('class="r10-tjchips"'), 'r10 bar has chips container');
  const i = html.indexOf('function r10TjBarHtml');
  const fn = html.slice(i, i + 1400);
  ck(fn.includes('<div class="r10-tjbar"'), 'bar is div not button');
  ck(!/r10-tjbar[^>]*onclick/.test(fn), 'bar container not click-toggle');
  ck(fn.includes('onclick="H.r10LegendOpen()"'), 'legend button kept');
  ck(fn.includes("'p','o','m','d','b'"), 'all rule chips listed');
  ck(html.includes('-webkit-overflow-scrolling:touch;touch-action:pan-x'), 'chips horizontal scroll css');
  ck(html.includes('body.r10-text .tjlegendbar{display:none !important}'), 'old legend bar hidden in text');
  ck(html.includes('رمادي: لا تُنطق'), 'gray chip labelled');
}

// 7) الرئيسية والشريط
{
  const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-23' });
  ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
  const s = A.api.state; s.unlocked = true; s.view = 'home'; A.api.render();
  const h = globalThis.document.querySelector('#app').innerHTML;
  const nav = (h.match(/<nav class="bottomnav">[\s\S]*?<\/nav>/) || [''])[0];
  ck(nav.includes('الرئيسية') && nav.includes('المصحف') && nav.includes('المنهج') && nav.includes('الأقسام'), 'general bottom nav');
  ck(/class="navbtn on" onclick="H\.nav\('home'\)"/.test(nav), 'home highlighted in nav');
  ck(h.includes('كل الأقسام') && h.includes('الألمانية') && h.includes('البحث العلمي') && h.includes('المصحف'), 'home has all axes');
  ck(h.indexOf('كل الأقسام') < h.indexOf('تابع القراءة'), 'sections before reading hero');
}

// 8) الألمانية: المدة + الخطة + ١٢ أسبوعاً
{
  ck(de.lessons.length === 33, '33 lessons');
  ck(de.lessons.every(l => /ساعة واحدة/.test(l.time)), 'every lesson ~1 hour');
  ck(de.levels.every(l => !/١٠٠–١٢٠/.test(l.hours)), 'level hours updated');
  ck(de.plans.A1.weeks.every(w => w.perWeek === 3) && de.plans.A2.weeks.every(w => w.perWeek === 3), '3 per week marked');
  ck(html.includes('function s7DeCheckBlockHtml') && html.includes('id="s7DePlan"'), 'lesson checklist block');
  ck(html.indexOf('s7DeCheckBlockHtml(L);') > 0 && html.indexOf('s7DeCheckBlockHtml(L);') < html.indexOf('s7Tabs(S7_DE_TABS'), 'checklist above tabs');
  ck(html.includes('deLessonDone = function(id)') && html.includes('s7DeCheckStats(L).complete'), 'done requires checklist');
  ck(html.includes('s7DeCheckItems') && html.includes('deAllAnswered(L)'), 'practice auto from exercises');
  ck(html.includes('أكمل الدرس السابق أولاً'), 'next lesson gated');
  ck(html.includes('٣ حصص في الأسبوع') && html.includes('١٢ أسبوعاً'), '12-week plan text');
  ck(html.includes("'٥ د'") && html.includes("'١٥ د'") && html.includes("'١٠ د'"), 'steps sum 60 minutes');
  ck(html.includes('الدرس خلص ✓'), 'lesson done banner');
}

// 9) R22-NOTES
ck(r22.includes('نسخة ٠.٩-٢٢» (٨ مواضع)'), 'R22 count 8');
ck(!r22.includes('(١١ موضعاً)'), 'R22 old count gone');

console.log((fails ? '❌ ' : '✅ ') + 'test_v0923: ' + oks + '/' + (oks + fails));
process.exit(fails ? 1 : 0);
