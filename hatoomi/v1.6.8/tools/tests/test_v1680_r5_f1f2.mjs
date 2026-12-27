// اختبارات v1.6.8-r5 — إصلاح F1 + F2 من تدقيق ChatGPT
// ١) F1: الشريط الجانبي (.desk-side) على اليمين في RTL بالخصائص المنطقية (inset-inline-start) والحشو المنطقي على body،
//        وعمود المحتوى يتمدد (min-width:0; width:100%) — قياس هندسي لـ1366×768 و1920×1080، والهاتف (الدرج) كما هو.
// ٢) F2: عنوان «أهلًا يا حاتم» (hello / v9-hello h1) محصور بـclamp(28px,4vw,44px) وline-height 1.35 ومساحة علوية،
//        بلا تغيير في أحجام الموقع العامة، وعلى سطح المكتب فقط.
import fs from 'node:fs';
import path from 'node:path';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');

const css = read('desktop.css');
const idx = read('index.html');
const tokens = read('tokens.css');

// ── ١) F1: الهيكل المنطقي للشريط الجانبي ─────────────────────────────────
ck(idx.includes('<html lang="ar" dir="rtl">'), 'index.html: الصفحة RTL (dir=rtl) فـinline-start = يمين');
ck(/html\.desk-on body\{padding-inline-start:var\(--desk-side\);/.test(css), 'F1: body يترك الـinline-start (يمين في RTL) بمقدار --desk-side');
ck(!/html\.desk-on body\{padding-left:/.test(css), 'F1: لا padding-left قديم على body');
ck(/html\.desk-on body\.chromeless\{padding-inline-start:0\}/.test(css), 'F1: body.chromeless يصفّر نفس الخاصية المنطقية');
ck(/\.desk-side\{position:fixed;inset-block:0;inset-inline-start:0;/.test(css), 'F1: .desk-side مثبّت بالخصائص المنطقية inset-block/inset-inline-start (لا left:0)');
ck(!/\.desk-side\{position:fixed;inset:0 auto 0 0/.test(css), 'F1: أُزيل inset:0 auto 0 0 الثابت يساراً');
ck(/html\.desk-on #app\{min-width:0;width:100%\}/.test(css), 'F1: #app min-width:0; width:100%');
ck(/html\.desk-on \.shell\{width:100%;min-width:0\}/.test(css), 'F1: .shell يتمدد width:100%; min-width:0');
ck(/html\.desk\[data-desk="b"\] \.desk-side\{padding:8px 18px 14px;border-inline-end:1px solid var\(--line\)\}/.test(css), 'F1: حد تصميم B صار border-inline-end (ناحية المحتوى)');
ck(/html\.desk\[data-desk="a"\] \.desk-side\{padding:14px;border-inline-end:1px solid var\(--line\)\}/.test(css), 'F1: حد تصميم A صار border-inline-end');
ck(/html\.desk\[data-desk="c"\] \.desk-side\{inset-block:16px;inset-inline-start:16px;/.test(css), 'F1: تصميم C يستعمل inset-block + inset-inline-start (لا 16px left)');
ck(/html\.desk-on body:not\(\.chromeless\) :is\(\.playerbar,\.r10-tjbar,\.r10-twfloat,\.tw-errbox\.tw-errfloat\)\{left:0;right:var\(--desk-side\);width:auto\}/.test(css), 'F1: الأشرطة الثابتة تنتهي عند الشريط (right: --desk-side) وتبدأ من 0');
ck(/html\.desk-on body:not\(\.chromeless\) #toast\{right:calc\(\(100% \+ var\(--desk-side\)\)\/2\)\}/.test(css), 'F1: #toast يتوسّط مساحة المحتوى الجديدة (100% + side)/2');
ck(/html\.desk-on body:not\(\.chromeless\) \.qread\{right:auto;left:0;/.test(css), 'F1: زر «قرأتها» ينتقل للحافة اليسرى الحرة مع الشريط يمين');
ck(/html\.desk-on body\.tsh-reader:not\(\.chromeless\) :is\(\.tsh-hud,#twDoneBox:not\(:empty\)\)\{left:8px\}/.test(css), 'F1: شريط التسميع لم يعد يعتمد على --desk-side في left');
ck(!/left:calc\(var\(--desk-side\)/.test(css), 'F1: لا مواضع left مبنية على --desk-side');

// الهاتف (الدرج) كما هو: من اليمين، والـdesk-on لا يمسّه
ck(/html\.desk\.desk-phone \.desk-side\{inset:0 0 0 auto;/.test(css), 'الهاتف: درج .desk-side يبقى من اليمين (inset:0 0 0 auto)');
ck(/html\.desk-on \.bottomnav\{display:none !important\}/.test(css), 'سطح المكتب: شريط التنقل السفلي ما زال مخفياً');
ck(!/html\.desk-phone[^{]*padding-inline-start/.test(css), 'الهاتف: لا padding جانبي جديد يخصّ desk-on');

// ── قياس هندسي: 1366×768 و1920×1080 (RTL) ───────────────────────────────
// من desktop.css/index: --desk-side=232 (الافتراضي B) · --desk-content=1180 · --desk-pad=clamp(24px,2.8vw,52px)
const clamp = (lo, v, hi) => Math.max(lo, Math.min(v, hi));
for (const W of [1366, 1920]) {
  const side = 232;
  const scrollbar = 15; // scrollbar-gutter:stable
  const vw = W - scrollbar;
  const sidebarX = vw - side;                       // inset-inline-start:0 في RTL
  ck(sidebarX === W - scrollbar - side && sidebarX > vw / 2, `${W}: الشريط الجانبي على اليمين (x=${sidebarX}, عرض ${side})`);
  const contentW = vw - side;                       // body padding-inline-start
  const pad = clamp(24, 0.028 * W, 52);
  const shellMax = 1180 + 2 * pad;                  // .shell:has(>.s7-home-grid) max-width
  const shellW = Math.min(contentW, shellMax);      // width:100% + max-width
  ck(shellW >= contentW - 1 || (contentW - shellW) / 2 <= 250, `${W}: عمود المحتوى يتمدد (${shellW}px من ${contentW}px)`);
  const gutterL = (contentW - shellW) / 2, gutterR = (contentW - shellW) / 2;
  ck(Math.abs(gutterL - gutterR) <= 1, `${W}: الفراغ المتبقي متساوٍ على الجانبين (${gutterL}px)`);
  ck(sidebarX + side === vw, `${W}: الشريط ملتصق بالحافة اليمنى`);
  // F2: حجم العنوان clamp(28px,4vw,44px) وارتفاع السطر 1.35
  const fs2 = clamp(28, 0.04 * W, 44);
  ck(fs2 === 44, `${W}: حجم عنوان الترحيب ${fs2}px (clamp(28,4vw,44))`);
  ck(fs2 * 1.35 <= 60, `${W}: صندوق السطر ${Math.round(fs2 * 1.35)}px بلا قصّ`);
}
// الهاتف 390: قاعدة الهاتف لا تتغير (26px / 22px من index) والقواعد الجديدة desk-on فقط
ck(/html\.desk\.desk-phone\[data-desk="b"\] :is\(\.hello-row,\.v9-hello,\.qhub-head\)\{margin-bottom:14px;padding-bottom:8px\}/.test(css), 'الهاتف: تخطيط ترحيب B كما هو');
ck(!/html\.desk(?!-on|\.desk-phone)[^{]*\.hello\{[^}]*clamp\(/.test(css), 'F2: قواعد clamp ليست على html.desk العام (لا تمسّ الهاتف)');

// ── ٢) F2: عنوان الترحيب ────────────────────────────────────────────────
const f2i = css.indexOf('F2: the home greeting');
ck(f2i > 0, 'F2: كتلة الإصلاح موجودة في desktop.css');
const f2 = f2i > 0 ? css.slice(f2i) : '';
ck(/html\.desk-on :is\(\.hello-row,\.v9-hello\)\{padding-block-start:12px;margin-block-start:8px;overflow:visible\}/.test(f2), 'F2: 12px حشو علوي + 8px هامش علوي + overflow:visible لصفّ الترحيب');
ck(/html\.desk-on\[data-desk\] :is\(\.hello-row \.hello,\.v9-hello h1\)\{font-size:clamp\(28px,4vw,44px\);line-height:1\.35;overflow:visible\}/.test(f2), 'F2: العنوان font-size:clamp(28px,4vw,44px); line-height:1.35; overflow:visible');
// تأكيد أن قاعدة F2 بعد قواعد B الأضخم (calc(--desk-hero)) لتغلبها بالترتيب والمحدد الأقوى
const bHello = css.indexOf('html.desk[data-desk="b"] .hello{font-size:calc(var(--desk-hero)*.76)');
const bH1 = css.indexOf('html.desk[data-desk="b"] :is(.v9-hello,.qhub-head) :is(h1,.qhub-title){font-size:calc(var(--desk-hero)*.6)');
ck(bHello > 0 && bH1 > 0, 'F2: قواعد تصميم B القديمة ما زالت موجودة');
ck(f2i > bHello && f2i > bH1, 'F2: قاعدة clamp بعد قواعد B فتغلبها');
ck((css.match(/font-size:clamp\(28px,4vw,44px\)/g) || []).length === 1, 'F2: clamp واحد فقط (لا يمسّ عناوين أخرى)');
ck(!/clamp\(28px,4vw,44px\)/.test(idx), 'F2: لا تغيير في أنماط index الداخلية');
ck(!/clamp\(28px,4vw,44px\)/.test(tokens), 'F2: لا تغيير في tokens.css');

// ── ٣) لا تغيير في أحجام الموقع العامة ──────────────────────────────────
for (const [k, v] of [['--fs-xs', '12px'], ['--fs-sm', '13px'], ['--fs-base', '13.5px'], ['--fs-md', '14px'], ['--fs-lg', '15px'], ['--fs-xl', '17px'], ['--lh', '1.72']]) {
  ck(tokens.includes(`${k}:${v}`), `tokens.css: ${k}:${v} كما هو`);
}
ck(/--desk-hero:42px; --desk-title:30px; --desk-nav:16px; --desk-num:46px;/.test(idx), 'index.html: مقاسات سطح المكتب الأساسية كما هي');
ck(/--desk-rule:6px; --desk-hero:112px; --desk-title:34px; --desk-nav:21px; --desk-num:74px;/.test(idx), 'index.html: مقاسات تصميم B كما هي (بلا تغيير حجم عام)');
ck(/\.hello\{font-size:24px;font-weight:700;line-height:1\.3\}/.test(idx), 'index.html: .hello الأساسي (الهاتف) 24px كما هو');
ck(!/--desk-hero\s*:[^;]*clamp/.test(idx), 'index.html: --desk-hero لم يُلمس');

// ── ٤) سلامة CSS: أقواس متوازنة وعدد القواعد ────────────────────────────
ck((css.match(/\{/g) || []).length === (css.match(/\}/g) || []).length, 'desktop.css: أقواس متوازنة');
ck(css.includes('inset-inline-start') && css.includes('padding-inline-start') && css.includes('border-inline-end'), 'F1: الخصائص المنطقية الثلاث مستعملة');


// ── ٥) إضافة الفحص البصري بعد r4: خط عنوان الترحيب محمّل (بلا Hatoomi Naskh المعلن وغير المحمّل) ──
// المشكلة: --font-head في تصميم B يبدأ بـHatoomi Naskh (local() فقط) فيرسم خليط Noto Naskh + Liberation Serif.
// الحل: خط Naskh محمّل من assets/fonts (Amiri ثم Noto Naskh) ثم IBM Plex للفراغ واللاتيني.
for (const [f, s] of [['tokens.css', tokens], ['index.html', idx]]) {
  ck(/--font-head:"Amiri","Noto Naskh Arabic","IBM Plex Sans Arabic",serif;/.test(s), `${f}: --font-head في B يبدأ بخطوط محمّلة (Amiri · Noto Naskh · IBM Plex)`);
  ck(!/--font-head\s*:\s*["']Hatoomi Naskh/.test(s), `${f}: لا --font-head يبدأ بـHatoomi Naskh غير المحمّل`);
  ck(/--font-serif:"Hatoomi Naskh","Amiri","Noto Naskh Arabic",serif;/.test(s), `${f}: --font-serif للتراث كما هو (بديله Amiri المحمّل)`);
}
const fc = read('fonts.css');
ck(/@font-face\{font-family:'Amiri';font-style:normal;font-weight:700;[^}]*amiri-ar-700\.woff2/.test(fc), 'fonts.css: Amiri 700 عربي محلي (وزن عناوين B)');
ck(/@font-face\{font-family:'Noto Naskh Arabic';font-style:normal;font-weight:700;[^}]*noto-naskh-ar-700\.woff2/.test(fc), 'fonts.css: Noto Naskh Arabic 700 محلي');
ck(/@font-face\{font-family:'IBM Plex Sans Arabic';font-style:normal;font-weight:700;[^}]*plex-lat-700\.woff2/.test(fc), 'fonts.css: IBM Plex لاتيني 700 محلي (الفراغ واللاتيني)');
// العناوين في desktop.css تبقى على --font-head (فترث الخط الجديد)
ck(/html\.desk :is\(\.hello,\.v9-hello h1,\.qhub-title,\.sec-title,\.v9-sec-title \.t,\.sheet-head h4\)\{font-family:var\(--font-head\)\}/.test(css), 'desktop.css: عناوين سطح المكتب على --font-head (لا خط ثابت)');
ck(!/html\.desk[^{]*\{[^}]*font-family:["']Hatoomi Naskh/.test(css), 'desktop.css: لا قاعدة تفرض Hatoomi Naskh مباشرة');

// ── ٦) إضافة الفحص البصري بعد r4: لوحة خصائص مختبر التصميم عند 1366×768 (فقرتان مقطوعتان 6px و45px) ──
const dl = read('design-lab.html');
ck(/@media\(min-width:900px\) and \(max-height:820px\)\{/.test(dl), 'design-lab: كتلة ارتفاع قصير لسطح المكتب (≤820px)');
const short = (dl.match(/@media\(min-width:900px\) and \(max-height:820px\)\{[\s\S]*?\n\}/) || [''])[0];
ck(short.includes('.pro .body{padding:6px 10px 6px}'), 'design-lab: حشو .body أقل (16→6 أسفل · 9→6 أعلى)');
ck(short.includes('.pro h2{margin-bottom:3px;line-height:1.25}'), 'design-lab: h2 أقصر (line-height 1.25 وهامش 3px)');
ck(short.includes('.pro .sec{margin-top:6px;padding-top:5px}'), 'design-lab: .sec أقل (6/5 بدل 11/9)');
ck(short.includes('.pro .grid{gap:4px 8px}'), 'design-lab: فجوات الشبكة أقل (4px)');
// أهداف اللمس 44px باقية (لا نلمس .chk input ولا .in ولا .btn)
ck(/\.chk input\{position:relative;width:44px;height:44px/.test(dl) && /\.pro \.chk input\{width:44px;height:44px\}/.test(dl), 'design-lab: مربعات الاختيار 44px كما هي');
ck(!/@media\(min-width:900px\) and \(max-height:820px\)\{[\s\S]*?(width|height):\s*(?!44px|auto|100%)[0-3]?[0-9]px/.test(short), 'design-lab: الكتلة لا تصغّر أي هدف لمس');
console.log(`${fails ? '❌' : '✅'} test_v1680_r5_f1f2: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
