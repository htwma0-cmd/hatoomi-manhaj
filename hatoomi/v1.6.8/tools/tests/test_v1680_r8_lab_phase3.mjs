// اختبارات v1.6.8-r8 — المرحلة 3: قوة التصميم (قوالب + أنماط محفوظة + جودة التصدير)
// ١) تبويب «قوالب» و6 قوالب جاهزة بمقاسات ولطبقات صالحة داخل حدود اللوحة + حفظ اللوحة كقالب + حذف قالب المستخدم
// ٢) أنماط محفوظة مسمّاة: حفظ نمط المحدد (styleOf) وتطبيقه (wear + commit) وحذفه
// ٣) جودة تصدير JPG/WebP من حقل #jpgQ (10–100%) وتمريرها إلى toBlob عبر flat
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const dl = fs.readFileSync(path.join(DIR, 'design-lab.html'), 'utf8');
const img = fs.readFileSync(path.join(DIR, 'design-lab-images.html'), 'utf8');

// كل السكربتات تُصرَّف
for (const [f, s] of [['design-lab.html', dl], ['design-lab-images.html', img]]) {
  let bad = '';
  for (const b of [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])) { try { new vm.Script(b); } catch (e) { bad += ' | ' + e.message; } }
  ck(!bad, `${f}: السكربتات سليمة نحوياً${bad}`);
}

// ── ١) القوالب ──
ck(dl.includes('<button data-tab="tpl" aria-controls="t-tpl">قوالب</button>'), 'تبويب القوالب مضاف إلى #tabs');
ck(dl.includes('<div class="body" id="t-tpl" hidden>') && dl.includes('id="tplList"') && dl.includes('id="tplName"') && dl.includes('id="tplSave"'), 'لوحة القوالب بعناصرها موجودة');
ck(dl.includes("tpl:()=>renderTpl()"), 'TABS يعرف تبويب tpl');
ck(dl.includes('function renderTpl(){') && dl.includes('function applyTemplate(t){') && dl.includes('function tplPage(t){') && dl.includes('function tplLayer(spec){'), 'دوال القوالب موجودة');
ck(dl.includes("const TPLKEY='hatoomi.designlab.templates'"), 'قوالب المستخدم تُحفظ في localStorage بمفتاح templates');
ck(dl.includes('normProject(raw).project.pages[0]'), 'بناء القالب يمر عبر normProject (تحقق وتعبئة معرفات)');
ck(dl.includes("if(project.pages.length>=MAX_PAGES)return toast('بلغت الحد الأقصى من اللوحات.')"), 'احترام حد اللوحات الأقصى');
ck(dl.includes('applyTemplate, TEMPLATES'), 'applyTemplate وTEMPLATES مكشوفان للاختبار');
ck(dl.includes('tplUser().filter(x=>x.id!==r.t.id)'), 'حذف قالب المستخدم');
ck(dl.includes("clone(page.layers)"), 'حفظ اللوحة الحالية ينسخ طبقاتها');

// تقييم قائمة القوالب فعلياً
const i0 = dl.indexOf('const TEMPLATES=[');
const i1 = dl.indexOf('\n];', i0);
ck(i0 > 0 && i1 > i0, 'قائمة TEMPLATES موجودة');
const arrSrc = dl.slice(i0 + 'const TEMPLATES='.length, i1 + 2);
let TEMPLATES = null;
try { TEMPLATES = vm.runInNewContext('(' + arrSrc + ')'); } catch (e) { console.log('templates parse', e.message); }
ck(Array.isArray(TEMPLATES) && TEMPLATES.length >= 6, `٦ قوالب جاهزة على الأقل (${TEMPLATES && TEMPLATES.length})`);
if (Array.isArray(TEMPLATES)) {
  const HEXRE = /^#[0-9a-fA-F]{6}$/;
  for (const t of TEMPLATES) {
    ck(!!t.id && !!t.name && t.w >= 300 && t.h >= 300 && Array.isArray(t.layers) && t.layers.length >= 3, `قالب ${t.id}: اسم ومقاس و٣ طبقات على الأقل`);
    ck(HEXRE.test(t.bg || ''), `قالب ${t.id}: خلفية بلون سداسي صالح`);
    let inside = true, goodText = true, goodShape = true;
    for (const L of t.layers) {
      const [x, y, w, h] = L.t || [];
      if (!(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= t.w + 1 && y + h <= t.h + 1)) inside = false;
      if (L.kind === 'text') { if (!(typeof L.text === 'string' && L.text.trim().length > 0 && L.size >= 8 && L.size <= 500 && [400, 600, 700].includes(L.weight || 400) && HEXRE.test(L.color || '#000000'))) goodText = false; }
      else if (L.kind === 'shape') { if (!['rect', 'ellipse'].includes(L.shape || 'rect')) goodShape = false; if (L.fill !== 'none' && !HEXRE.test(L.fill || '')) goodShape = false; }
      else goodShape = false;
    }
    ck(inside, `قالب ${t.id}: كل الطبقات داخل حدود اللوحة`);
    ck(goodText, `قالب ${t.id}: نصوص صالحة (محتوى/حجم/وزن/لون)`);
    ck(goodShape, `قالب ${t.id}: أشكال صالحة (نوع/لون)`);
  }
  ck(new Set(TEMPLATES.map(t => t.id)).size === TEMPLATES.length, 'معرّفات القوالب فريدة');
}

// tplLayer يعمل فعلياً
{
  const fn = (() => { const i = dl.indexOf('function tplLayer(spec){'); let d = 0, j = dl.indexOf('{', i); for (let k = j; k < dl.length; k++) { if (dl[k] === '{') d++; else if (dl[k] === '}') { d--; if (d === 0) return dl.slice(i, k + 1); } } })();
  ck(!!fn, 'استُخرجت tplLayer');
  let n = 0; const ctx = { uid: () => 'l' + (++n) };
  vm.createContext(ctx); vm.runInContext(fn, ctx);
  const a = ctx.tplLayer({ kind: 'shape', shape: 'rect', name: 'ق', t: [10, 20, 100, 50], fill: '#1c5b4a', radius: 12 });
  ck(a.id === 'l1' && a.kind === 'shape' && a.shape === 'rect' && a.transform.x === 10 && a.transform.w === 100 && a.style.fill === '#1c5b4a' && a.x && a.x.r === 12, 'tplLayer: شكل مستطيل بزوايا وموضع صحيح');
  const b = ctx.tplLayer({ kind: 'text', name: 'ن', t: [5, 5, 200, 80], text: 'مرحباً', size: 64, weight: 700, color: '#f6efe0', align: 'center' });
  ck(b.kind === 'text' && b.text.content === 'مرحباً' && b.text.size === 64 && b.text.weight === 700 && b.text.align === 'center' && b.style.fill === '#f6efe0', 'tplLayer: نص بخاصائعه');
  const c = ctx.tplLayer({ kind: 'shape', shape: 'ellipse', name: 'د', t: [0, 0, 10, 10], fill: 'none', stroke: '#d9a441', sw: 6 });
  ck(c.shape === 'ellipse' && c.style.fill === 'none' && c.style.stroke === '#d9a441' && c.style.strokeWidth === 6, 'tplLayer: شكل بإطار بلا تعبئة');
}

// ── ٢) الأنماط المحفوظة ──
ck(dl.includes("const STY = 'hatoomi.designlab.styles'"), 'مفتاح الأنماط المحفوظة');
ck(dl.includes("sec(P, 'أنماط محفوظة', () => X.sel.length > 0)"), 'قسم «أنماط محفوظة» في لوح الخصائص');
ck(dl.includes('look: styleOf(l)'), 'الحفظ يلتقط المظهر بـstyleOf');
ck(dl.includes('wear(X.editable(), z.look); X.commit();'), 'التطبيق يمشي على المحدد القابل للتعديل ويُسجَّل في التراجع');
ck(dl.includes('savedStyles().filter(q => q.name !== z.name)'), 'حذف النمط');
ck(dl.includes("localStorage.setItem(STY, JSON.stringify(L.slice(0, 30)))"), 'حد ٣٠ نمطاً في التخزين');

// ── ٣) جودة التصدير ──
ck(dl.includes('<input class="in num" id="jpgQ" type="text" inputmode="numeric" value="92"'), 'حقل جودة JPG/WebP في نافذة التصدير (92 افتراضي)');
ck(dl.includes('const flat = async (png, type, q) =>'), 'flat تستقبل معامل الجودة');
ck(dl.includes("c.toBlob(r, type, clamp(q || .92, .1, 1))"), 'الجودة محصورة 10–100%');
ck(dl.includes("'image/jpeg', (+($('jpgQ') || { value: 92 }).value || 92) / 100)"), 'تصدير JPG يمرر جودة الحقل');
ck(dl.includes("'image/webp', (+($('jpgQ') || { value: 92 }).value || 92) / 100)"), 'تصدير WebP يمرر جودة الحقل');

// ── ٤) الأساس باقٍ ──
ck(!/overflow-x\s*:\s*hidden/i.test(dl) && !/overflow-x\s*:\s*hidden/i.test(img), 'لا overflow-x:hidden');
ck(dl.includes('.pro{--tap:44px;') && img.includes('.pro{--tap:44px;'), 'أهداف اللمس 44px باقية');
for (const id of ['bUndo', 'bRedo', 'bMenu', 'layList', 't-props', 'dMenu', 'pngScale', 'noBg', 'mSvg', 'mPng', 'mSave', 'mOpen']) ck(dl.includes(`id="${id}"`), `design-lab: العنصر #${id} باقٍ`);
for (const id of ['bUndo', 'bRedo', 'bMenu', 'laList', 't-props', 'dMenu', 'xType', 'xQ']) ck(img.includes(`id="${id}"`), `design-lab-images: العنصر #${id} باقٍ`);

console.log((fails ? '❌' : '✅') + ` test_v1680_r8_lab_phase3: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
