// اختبارات ٠.٩-٢٤ — إصلاحات مراجعة ٠.٩-٢٣:
// خطة الألمانية (٣ دروس مختلفة أسبوعياً + مراجعة وتثبيت)، رقم النسخة في «عن التطبيق»، توحيد مدة الدرس،
// واجب الدرس ضمن إنجاز الدرس، تباين ألوان d/b في الثيم الداكن، وبداية خطة الألمانية الأحد القادم.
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
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// 1) الإصدار
ck(html.includes("const APP_VERSION = 'v0.9-24'"), 'APP_VERSION v0.9-24');
ck((html.match(/\?v=v0\.9-24/g) || []).length === 10, 'TEX_* v0.9-24 ×10');
ck(!html.includes('v0.9-23'), 'no v0.9-23 left in index');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-24'") && sw.includes("APP_VER = 'v0.9-24'"), 'sw v0.9-24');
ck(workerFile === 'worker.v51.mjs', 'worker v51 highest (' + workerFile + ')');
ck(worker.includes("APP_VER='v0.9-24'") && worker.includes("build:'v0.9-24'") && worker.includes('/releases/download/v0.9-24/'), 'worker v0.9-24');
ck(worker.includes('"v0.9-24-de-plan3-hw-contrast-about"'), 'worker has v0.9-24 feature');
ck(worker.includes('"v0.9-23-texttop-home-nav-tj-de"') && worker.includes('"v0.9-22-example-takhrij-unify"'), 'old features kept');
ck(worker.includes('/.well-known/assetlinks.json') && worker.includes('app.htwma0.hatoomi'), 'worker keeps assetlinks');

// 2) ما الجديد + عن التطبيق
{
  const i = html.indexOf('<b>ما الجديد في ٠.٩-٢٤</b>');
  ck(i > 0, 'whats-new label 0.9-24');
  const row = html.slice(i, html.indexOf('</div></div>', i) + 12);
  ck((row.match(/<span/g) || []).length === 1 && (row.match(/<\/span>/g) || []).length === 1, 'whats-new one span pair');
  ck(!html.includes('ما الجديد في ٠.٩-٢٣'), 'old whats-new label gone');
  ck((html.match(/نسخة ٠\.٩-٢٤/g) || []).length === 8, '8 x نسخة ٠.٩-٢٤');
  ck(!html.includes('نسخة ٠.٩-٢٣'), 'no old نسخة ٠.٩-٢٣');
  ck(!html.includes('٠.٩-٢٢'), 'no ٠.٩-٢٢ anywhere');
  ck(html.includes('<b>حتومي ٠.٩-٢٤</b>'), 'about version 0.9-24');
  ck(html.includes("function(){ return '٠.٩-٢٤'; }"), 'about row summary 0.9-24');
}

// 3) تباين ألوان d/b في الثيم الداكن (AA ≥ 4.5)
{
  const lum = (h) => {
    const v = h.replace('#', ''); const ch = [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16) / 255);
    const f = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    return 0.2126 * f(ch[0]) + 0.7152 * f(ch[1]) + 0.0722 * f(ch[2]);
  };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  ck(html.includes("d:{n:'إدغام متجانسين', c:'#F59E0B'"), 'd color updated');
  ck(html.includes("b:{n:'إدغام متقاربين', c:'#A78BFA'"), 'b color updated');
  ck(cr('#F59E0B', '#07130f') >= 4.5 && cr('#F59E0B', '#0b1a15') >= 4.5, 'd contrast AA on dark (' + cr('#F59E0B', '#07130f').toFixed(2) + ')');
  ck(cr('#A78BFA', '#07130f') >= 4.5 && cr('#A78BFA', '#0b1a15') >= 4.5, 'b contrast AA on dark (' + cr('#A78BFA', '#07130f').toFixed(2) + ')');
  ck(html.includes('html.light .tj[data-tj="d"],html.light .tvt[data-tj="d"]{color:#92400e !important}'), 'light d kept');
  ck(html.includes('html.light .tj[data-tj="b"],html.light .tvt[data-tj="b"]{color:#5b21b6 !important}'), 'light b kept');
}

// 4) الألمانية: المدة + خطط ١٢ أسبوعاً بثلاثة دروس مختلفة
{
  ck(de.lessons.length === 33, '33 lessons');
  ck(de.lessons.every(l => l.time === 'ساعة واحدة'), 'every lesson time = ساعة واحدة');
  ck(de.lessons.every(l => !/حصص/.test(l.time || '')), 'no حصص inside lesson time');
  ck(de.levels.every(l => !/١٠٠–١٢٠/.test(l.hours)), 'level hours sane');
  for (const lv of ['A1', 'A2']) {
    const pl = de.plans[lv];
    ck(pl && pl.weeks.length === 12, lv + ' 12 weeks');
    ck(pl.weeks.every(w => w.perWeek === 3), lv + ' perWeek 3');
    ck(pl.weeks.every(w => (w.lessons || []).length === 3 && new Set(w.lessons).size === 3), lv + ' 3 distinct lessons each week');
    const levelIds = de.lessons.filter(l => l.level === lv).map(l => l.id);
    const first4 = pl.weeks.slice(0, 4).flatMap(w => w.lessons);
    ck(first4.length === 12 && new Set(first4).size === 12 && levelIds.every(id => first4.includes(id)), lv + ' weeks 1-4 cover all 12 lessons exactly once');
    ck(pl.weeks.slice(0, 4).every(w => !w.review), lv + ' weeks 1-4 are new lessons');
    const rev1 = pl.weeks.slice(4, 8).flatMap(w => w.lessons);
    const rev2 = pl.weeks.slice(8, 12).flatMap(w => w.lessons);
    ck(rev1.length === 12 && new Set(rev1).size === 12, lv + ' weeks 5-8 review all 12 once');
    ck(rev2.length === 12 && new Set(rev2).size === 12, lv + ' weeks 9-12 review all 12 once');
    ck(pl.weeks.slice(4).every(w => w.review === true), lv + ' weeks 5-12 flagged review');
    ck(/٣ دروس مختلفة/.test(pl.note || '') && /مراجعة وتثبيت/.test(pl.note || ''), lv + ' plan note updated');
  }
}

// 5) خطة الألمانية في الواجهة + بداية الأحد
{
  ck(html.includes('function s7DePlanSlots') && html.includes('function s7DeWeekPlanHtml'), 'new plan functions');
  ck(!html.includes('s7DeSlotFor'), 'old slot fn removed');
  ck(html.includes('٣ دروس في الأسبوع') && html.includes('٣٦ حصة'), 'plan header text');
  ck(html.includes('دروس جديدة') && html.includes('مراجعة وتثبيت'), 'week labels');
  ck(!html.includes('١٢ دروس على ١٨ حصة'), 'old 18-session text gone');
  ck(html.includes('if(add === 0) add = 7;'), 'sunday start rule');
  const m = html.match(/function s7DePlanStartDate\(now\)\{[\s\S]*?\n\}/);
  ck(!!m, 's7DePlanStartDate found');
  if (m) {
    const f = new Function('return (' + m[0] + ')')();
    const sun = f(new Date(2026, 11, 27)); // الأحد ٢٧ ديسمبر ٢٠٢٦
    ck(sun.getDay() === 0 && sun.getMonth() === 0 && sun.getDate() === 3, 'Sunday -> next Sunday (Jan 3)');
    const mon = f(new Date(2026, 11, 28));
    ck(mon.getDay() === 0 && mon.getMonth() === 0 && mon.getDate() === 3, 'Monday -> next Sunday (Jan 3)');
    const sat = f(new Date(2026, 11, 26));
    ck(sat.getDay() === 0 && sat.getMonth() === 11 && sat.getDate() === 27, 'Saturday -> next Sunday (Dec 27)');
  }
}

// 6) مدة الدرس موحّدة
{
  ck(!html.includes('جلسة واحدة ≈ ٦٠ دقيقة'), 'old 60-min session wording gone');
  ck(html.includes('الدرس ساعة واحدة (٦٠ دقيقة)'), 'lesson plan says 1 hour');
  ck(html.includes('٣ حصص × ٢٠ دقيقة'), 'splits into 3×20 min');
  ck(html.includes("'٥ د'") && html.includes("'١٥ د'") && html.includes("'١٠ د'"), 'steps still sum 60 minutes');
}

// 7) واجب الدرس ضمن إنجاز الدرس
{
  ck(html.includes("['hw','واجب الدرس']"), 'checklist has hw step');
  ck(html.includes("function s7DeHwComplete(L)"), 'hw complete helper');
  ck(html.includes("if(it.id === 'hw') return s7DeHwComplete(L);"), 'hw step auto');
  ck(html.includes('deLessonDone = function(id)') && html.includes('s7DeHwComplete(L)') && html.includes('s7DeCheckStats(L).complete'), 'deLessonDone requires checklist + hw');
  ck(html.includes('إتمام الخطة + الواجب + التمارين يفتح الدرس التالي'), 'done banner mentions hw');
  ck(html.includes("it.id === 'practice' || it.id === 'hw'"), 'hw checkbox disabled/auto');
}

// 8) تربط بالشاشات (DOM محاكى)
{
  const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-24' });
  ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
  const s = A.api.state; s.unlocked = true; s.view = 'german';
  A.api.DEUI.view = 'plan'; A.api.DEUI.level = 'A1'; A.api.render();
  let h = globalThis.document.querySelector('#app').innerHTML;
  ck(h.includes('الخطة الدراسية') && h.includes('٣ دروس في الأسبوع'), 'plan screen header');
  ck(h.includes('دروس جديدة') && h.includes('مراجعة وتثبيت'), 'plan screen week kinds');
  const w1 = h.slice(h.indexOf('أسبوع ١'), h.indexOf('أسبوع ٢'));
  ck((w1.match(/حصة /g) || []).length === 3, 'week 1 has 3 sessions');
  ck(w1.includes('التحيات والتعريف بالنفس') && w1.includes('الأصدقاء والزملاء والعمل') && w1.includes('في المدينة'), 'week 1 three different lessons');
  const w5 = h.slice(h.indexOf('أسبوع ٥'), h.indexOf('أسبوع ٦'));
  ck(w5.includes('مراجعة وتثبيت (دورة ١)'), 'week 5 is review');
  A.api.DEUI.view = 'lesson'; A.api.DEUI.lesson = 'a1_1'; A.api.DEUI.tab = 'plan'; A.api.render();
  h = globalThis.document.querySelector('#app').innerHTML;
  ck(h.includes('واجب الدرس') && h.includes('٧ من ٧') === false, 'lesson checklist shows hw step');
  ck(h.includes('الدرس ساعة واحدة (٦٠ دقيقة)'), 'lesson plan tab 1 hour');
  A.api.DEUI.view = 'plan12'; A.api.DEUI.planLevel = 'A1'; A.api.render();
  h = globalThis.document.querySelector('#app').innerHTML;
  ck(h.includes('مراجعة وتثبيت — الدروس') && h.includes('التحيات والتعريف بالنفس'), 'plan12 page shows lessons + review weeks');
}

console.log((fails ? '❌ ' : '✅ ') + 'test_v0924: ' + oks + '/' + (oks + fails));
process.exit(fails ? 1 : 0);
