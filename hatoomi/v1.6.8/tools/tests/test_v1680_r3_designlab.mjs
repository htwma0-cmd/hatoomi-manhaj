// اختبارات v1.6.8-r3 — إصلاح تجاوزات مختبرَي التصميم على 360/390/768 + أهداف اللمس ≥44 على سطح المكتب + الصور ذات src الفارغ
// ١) شريط الأدوات على الجوال يلتف بدل التمرير الأفقي (بلا overflow-x:hidden)
// ٢) كل هدف تفاعلي ≥44×44 في واجهة سطح المكتب (.pro) من قواعد CSS (بلا تضخيم الأيقونات)
// ٣) لا <img> ثابتة بلا src في design-lab (القص) ولا daily-tasks (المعاينة) — تُنشأ عند الحاجة فقط
// ٤) كل الأدوات ووظائفها باقية، ولا تغيير في البيانات/API، ولا overflow-x:hidden
import fs from 'node:fs';
import path from 'node:path';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const files = ['design-lab.html', 'design-lab-images.html', 'daily-tasks.html'];
const src = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(DIR, f), 'utf8')]));

// ── ٤) لا overflow-x:hidden في الملفات الثلاثة (الشرط الصريح) ──
for (const f of files) ck(!/overflow-x\s*:\s*hidden/i.test(src[f]), `${f}: لا يوجد overflow-x:hidden`);

for (const f of ['design-lab.html', 'design-lab-images.html']) {
  const s = src[f];
  // ── ١) الجوال: شريط الأدوات يلتف ──
  const m = s.match(/@media\(max-width:899px\)\{#phome\{display:none\}#tools\{([^}]*)\}#tools>\*\{flex:none\}\}/);
  ck(!!m, `${f}: قاعدة الجوال لشريط الأدوات موجودة`);
  if (m) {
    ck(/flex-wrap\s*:\s*wrap/.test(m[1]), `${f}: #tools يلتف (flex-wrap:wrap)`);
    ck(!/overflow-x\s*:\s*auto/.test(m[1]), `${f}: أزيل overflow-x:auto من #tools على الجوال`);
    ck(!/overflow\s*:\s*hidden/.test(m[1]), `${f}: لا إخفاء للتجاوز`);
  }
  ck(/@media\(max-width:899px\)\{#phome\{display:none\}#tools\{[^}]*justify-content:flex-start/.test(s), `${f}: المحاذاة من بداية RTL`);

  // ── ٢) سطح المكتب: --tap 44 + فحص كل قواعد CSS للعناصر التفاعلية ──
  ck(/\.pro\{--tap:44px;/.test(s), `${f}: .pro يستخدم --tap:44px`);
  ck(/\.pro\.big\{--tap:48px;/.test(s), `${f}: .pro.big أكبر (48px)`);
  ck(!/\.pro #tools \.ib\{width:34px/.test(s) && /\.pro #tools \.ib\{width:44px;height:44px;min-width:44px;min-height:44px\}/.test(s), `${f}: أزرار الأدوات 44×44`);
  ck(/\.mb\{border:0;background:none;min-height:44px;min-width:44px;/.test(s), `${f}: أزرار القوائم 44`);
  ck(/\.pro #tabs button\{flex:1 1 auto;padding:0 8px;min-height:44px;/.test(s), `${f}: تبويبات اللوحة 44`);
  ck(/\.pro #sbar\{grid-area:sbar;[^}]*height:44px;/.test(s), `${f}: شريط الحالة 44`);
  ck(/\.pro #sbar \.ib\{min-width:44px;min-height:44px\}/.test(s), `${f}: أزرار شريط الحالة 44`);
  ck(/\.pro #zlabel\{min-width:48px!important;min-height:44px!important;/.test(s), `${f}: عيّنة التكبير 44`);
  ck(/\.pro #sbar #chip\{min-height:44px;/.test(s), `${f}: شريحة الحالة 44`);
  ck(/\.pro \.lay:not\(:has\(\.in\)\) \.nm\{min-height:44px\}/.test(s), `${f}: صفوف الطبقات 44`);
  ck(/\.pro #fgbg input\{width:44px;height:44px\}/.test(s), `${f}: لونا الرسم 44`);
  ck(/\.pro input\[type=range\]\{height:44px\}/.test(s), `${f}: المنزلقات 44`);
  ck(/\.pro dialog\{--tap:44px;/.test(s), `${f}: نوافذ الحوار 44`);
  ck(/\.chk input\{position:relative;width:44px;height:44px;/.test(s), `${f}: مربعات الاختيار 44 مع رسم 22px`);
  ck(/\.pro \.chk input\{width:44px;height:44px\}/.test(s), `${f}: مربعات الاختيار في سطح المكتب 44`);
  ck(/\.pi\{width:100%;min-height:44px;/.test(s), `${f}: بنود القوائم 44`);
  ck(/var\(--pw,336px\)/.test(s), `${f}: عرض اللوحة 336 ليتسع صفّ الطبقات بأزرار 44`);

  // مسح قواعد CSS: أي عرض/ارتفاع ثابت <44px لعنصر تفاعلي = فشل
  const styles = [...s.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(x => x[1]).join('\n');
  const lastCompound = (sel) => {
    let depth = 0, start = 0;
    for (let i = 0; i < sel.length; i++) {
      const c = sel[i];
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      else if (depth === 0 && /[\s>+~]/.test(c)) start = i + 1;
    }
    return sel.slice(start).trim();
  };
  const NON_TARGET = /(\.i\b|#i-|svg|\bpath\b|\bspan\b|::before|::after)/;
  const IS_TARGET = /(^|[\s>+~])(button|a|input|select|textarea)([\s.#:[>]|$)|\.(ib|btn|mb|pi|pf|chk|nm|sw)([\s.#:[>]|$)|#(zlabel|chip|phome|pname)([\s.#:[>]|$)/;
  const bad = [];
  for (const rm of styles.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selRaw = rm[1].trim(), decl = rm[2];
    if (selRaw.startsWith('@')) continue;
    for (const sel of selRaw.split(',')) {
      const last = lastCompound(sel.trim());
      if (!last || NON_TARGET.test(last) || !IS_TARGET.test(last)) continue;
      if (/^input\[type=?(?:checkbox|radio|range|color|file|hidden)/.test(last)) continue; // تُقاس عبر min-height/--tap
      for (const dm of decl.matchAll(/(?:^|;)\s*(width|height|min-width|min-height)\s*:\s*([0-9.]+)px/g)) {
        const val = parseFloat(dm[2]);
        if (val > 0 && val < 44) bad.push(`${sel.trim().slice(0, 70)} → ${dm[1]}:${val}px`);
      }
    }
  }
  ck(bad.length === 0, `${f}: لا أحجام <44px لعناصر تفاعلية في CSS${bad.length ? ' — ' + bad.slice(0, 6).join(' | ') : ''}`);

  // ── ٤) الأدوات باقية: لا حذف لأي زر من شريط الأدوات ──
  const toolIds = f === 'design-lab.html'
    ? ['xDirect', 'xPoly', 'xStar', 'xShape', 'xArrow', 'xPencil', 'xBrush', 'xErase', 'xCut', 'xKnife', 'xPara', 'bImage', 'xDrop', 'xGrad', 'xRuler', 'xHand', 'xZoom']
    : ['bAdd', 'bMove', 'bArea', 'xEll', 'xLasso', 'xPoly', 'xWand', 'xQuick', 'bMask', 'bBrush', 'xErase', 'xBucket', 'xGrad', 'bStamp', 'xHeal', 'xDodge', 'xBurn', 'xSponge', 'xBlur', 'xSharp', 'xSmudge', 'xLiq', 'bCrop', 'xPersp', 'xDrop', 'xText', 'xShape', 'xHand', 'xZoom'];
  let missing = toolIds.filter(id => !s.includes(`'${id}'`) && !s.includes(`id="${id}"`));
  ck(missing.length === 0, `${f}: كل أدوات الشريط موجودة${missing.length ? ' — ناقص: ' + missing.join(',') : ''}`);
  ck(/fgbg/.test(s) && /getElementById\('tools'\)|append\(two\)/.test(s), `${f}: دمج لوني الرسم في الشريط باقٍ`);
}

// ── ٣أ) design-lab: صورة القص تُنشأ عند الحاجة فقط ──
const dl = src['design-lab.html'];
ck(!/<img[^>]*id="cropImg"[^>]*>/.test(dl.split('<script')[0]), 'design-lab: أزيل <img id="cropImg"> الثابت من HTML');
ck(dl.includes("el('img', { id: 'cropImg', alt: 'الصورة الأصلية قبل القص' })") && dl.includes("box.replaceChildren();"), 'design-lab: صورة القص تُنشأ ديناميكياً عند فتح الحوار');
ck(!/<img(?![^>]*\bsrc=)[^>]*>/.test(dl.replace(/<script[\s\S]*?<\/script>/g, '')), 'design-lab: لا <img> ثابتة بلا src في الترميز');
ck(dl.includes("$('dCrop').showModal()") && dl.includes("im.src=a.dataUrl"), 'design-lab: وظيفة القص كما هي (src + showModal)');

// ── ٣ب) daily-tasks: صورة المعاينة تُنشأ عند الحاجة فقط ──
const dt = src['daily-tasks.html'];
ck(!/<img[^>]*id="previewImg"[^>]*>/.test(dt.split('<script')[0]), 'daily-tasks: أزيل <img id="previewImg"> الثابت من HTML');
ck(dt.includes("previewImg = document.createElement('img'); previewImg.id = 'previewImg'; previewImg.alt = f.name;"), 'daily-tasks: صورة المعاينة تُنشأ في openFile');
ck(dt.includes("$('previewName').after(previewImg);"), 'daily-tasks: المعاينة في مكانها بين الاسم والأزرار');
ck(dt.includes("URL.revokeObjectURL(previewImg.src); previewImg.remove(); previewImg = null;"), 'daily-tasks: تُنظَّف الصورة ويُلغى الرابط عند الإغلاق');
ck(dt.includes("'preview-save': () => preview && download(preview.blob, preview.name)"), 'daily-tasks: زر التنزيل يعمل كما هو (preview)');
ck(dt.includes("if (!/^image\\//.test(f.type)) return download(f.blob, f.name);"), 'daily-tasks: غير الصور تُنزَّل مباشرة كما هي');
ck(!/<img(?![^>]*\bsrc=)[^>]*>/.test(dt.replace(/<script[\s\S]*?<\/script>/g, '')), 'daily-tasks: لا <img> ثابتة بلا src في الترميز');

// ── ٥) الصفحات النظيفة الأربع الأخرى لم تُلمس في هذا الاختبار (تأكيد وجودها فقط) ──
for (const f of ['index.html', 'adhkar.html', 'german.html', 'english-exam.html', 'secretary.html']) ck(fs.existsSync(path.join(DIR, f)), `${f} موجودة`);

console.log(fails ? `❌ test_v1680_r3_designlab: ${oks} ok, ${fails} fail` : `✅ test_v1680_r3_designlab: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
