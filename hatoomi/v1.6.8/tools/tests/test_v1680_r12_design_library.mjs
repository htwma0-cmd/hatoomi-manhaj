// اختبارات v1.6.8-r12 — مكتبة التصميم (مخزون حتومي):
// ١) بيانات: ٥٦ شكلاً وأيقونة SVG · ٢٤ لوحة ألوان (HEX + أسماء AR/EN) · ١٨ تدرجاً · ٨ ظلال · ١٢ إطاراً · ١٤ نمط خلفية · ٤ تركيبات خطوط محلية · ١٠ أحجام مقياس طباعي
// ٢) بحث عربي/إنجليزي بمرادفات وتطبيع الحروف والتشكيل + تصنيفات + مفضلة + تحميل كسول
// ٣) واجهة «مكتبة» في مختبر التصميم ومحرر الصور: إدراج بالنقر/السحب، بيانات كل أصل (id · AR/EN · تصنيف · وسوم · ترخيص/مصدر)، التراجع محفوظ
// ٤) الخطوط المحلية فعلاً في SVG والقوالب: IBM Plex Sans Arabic · Hatoomi Naskh · Amiri · Noto Naskh Arabic · Amiri Quran
// ٥) ٨ قوالب عربية RTL جديدة (منشور مربع · قصة · غلاف يوتيوب · اقتباس عربي · إعلان دورة · تبرعات · بطاقة شكر · دعوة) فوق الستة القديمة
// ٦) أبسط الأدوات مكتملة في شريط مختبر التصميم: ممحاة · قص · تكرار (مع الموجود)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const dl = fs.readFileSync(path.join(DIR, 'design-lab.html'), 'utf8');
const im = fs.readFileSync(path.join(DIR, 'design-lab-images.html'), 'utf8');
const HEXRE = /^#[0-9a-fA-F]{6}$/;

// ── ٠) سلامة الصياغة في الصفحتين ──
for (const [name, s] of [['design-lab', dl], ['design-lab-images', im]]) {
  let bad = '';
  for (const b of [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])) { try { new vm.Script(b); } catch (e) { bad += ' | ' + e.message; } }
  ck(!bad, `${name}: السكربتات سليمة نحوياً${bad}`);
}

// ── ١) استخراج بيانات المكتبة من الصفحتين ──
function dataOf(src) {
  const a = src.indexOf('const LIB_DATA={');
  ck(a > 0, 'LIB_DATA موجود');
  if (a < 0) return null;
  const j = src.indexOf(';\nconst LIB_LIC', a);
  return vm.runInNewContext('(' + src.slice(a + 'const LIB_DATA='.length, j) + ')');
}
const D = dataOf(dl), D2 = dataOf(im);
for (const [name, d] of [['design-lab', D], ['images', D2]]) {
  if (!d) continue;
  ck(d.assets.length === 56, `${name}: ٥٦ شكلاً وأيقونة SVG (${d.assets.length})`);
  ck(d.palettes.length === 24, `${name}: ٢٤ لوحة ألوان (${d.palettes.length})`);
  ck(d.gradients.length === 18, `${name}: ١٨ تدرجاً (${d.gradients.length})`);
  ck(d.shadows.length === 8, `${name}: ٨ ظلال (${d.shadows.length})`);
  ck(d.frames.length === 12, `${name}: ١٢ إطاراً (${d.frames.length})`);
  ck(d.patterns.length === 14, `${name}: ١٤ نمط خلفية (${d.patterns.length})`);
  ck(d.fontCombos.length === 4, `${name}: ٤ تركيبات خطوط (${d.fontCombos.length})`);
  ck(d.typeScale.length === 10, `${name}: مقياس طباعي من ١٠ أحجام (${d.typeScale.length})`);
}
ck(JSON.stringify(D) === JSON.stringify(D2), 'بيانات المكتبة متطابقة بين مختبر التصميم ومحرر الصور');

// ── ٢) فحص كل أصل: id فريد + أسماء AR/EN + تصنيف + وسوم + ترخيص/مصدر ──
const all = [];
for (const k of ['assets', 'palettes', 'gradients', 'shadows', 'frames', 'patterns', 'fontCombos', 'typeScale']) for (const it of D[k]) all.push({ ...it, type: k });
const ids = all.map(x => x.id);
ck(new Set(ids).size === ids.length, 'معرّفات كل عناصر المكتبة فريدة');
let metaOK = true, catOK = true, arOK = true;
for (const it of all) {
  if (!/^[a-z0-9-]{3,20}$/.test(it.id) || !it.ar || !it.en || !it.cat || !Array.isArray(it.tags) || !it.tags.length || !it.lic || !it.src) metaOK = false;
  if (!D.cats[it.cat]) catOK = false;
  if (!/[\u0600-\u06FF]/.test(it.ar) || !/[A-Za-z]/.test(it.en)) arOK = false;
}
ck(metaOK, 'لكل أصل: id + اسم عربي/إنجليزي + تصنيف + وسوم + ترخيص ومصدر');
ck(catOK, 'كل تصنيف له اسم عربي/إنجليزي في LIB_DATA.cats');
ck(arOK, 'الأسماء العربية والإنجليزية مكتوبة فعلاً بالحرفين');

// أشكال وأيقونات: جسم SVG صالح بلا NaN
let bodyOK = true;
for (const it of D.assets) {
  if (!/<(path|circle|rect)/.test(it.b) || /NaN|undefined/.test(it.b)) bodyOK = false;
  if (typeof it.f !== 'number') bodyOK = false;
}
ck(bodyOK, 'كل الأشكال/الأيقونات لها جسم SVG صالح');

// لوحات الألوان
let palOK = true;
for (const p of D.palettes) {
  if (!Array.isArray(p.colors) || p.colors.length < 4) palOK = false;
  for (const c of p.colors) if (!HEXRE.test(c.h) || !c.ar || !c.en) palOK = false;
}
ck(palOK, 'كل لوحة ألوان فيها ألوان HEX مع أسماء عربية وإنجليزية');
const palHex = new Set(D.palettes.flatMap(p => p.colors.map(c => c.h.toLowerCase())));
ck(palHex.size >= 80, `ألوان لوحات فريدة ومنوعة (${palHex.size} لوناً)`);

// تدرجات
let grOK = true;
for (const g of D.gradients) {
  if (!['linear', 'radial'].includes(g.type) || typeof g.angle !== 'number' || !Array.isArray(g.stops) || g.stops.length < 2) grOK = false;
  for (const s of g.stops) if (!HEXRE.test(s.c) || !(s.o >= 0 && s.o <= 1)) grOK = false;
}
ck(grOK, 'التدرجات: نوع خطي/دائري وزاوية ولونان سداسيان على الأقل بمواضع صحيحة');

// ظلال
let shOK = true;
for (const s of D.shadows) if (typeof s.x !== 'number' || typeof s.y !== 'number' || typeof s.blur !== 'number' || typeof s.a !== 'number' || !(s.a > 0 && s.a <= 1) || !HEXRE.test(s.c)) shOK = false;
ck(shOK, 'الظلال الثمانية: إزاحة وتمويه ولون وشفافية صالحة');

// إطارات وأنماط: مولّدات SVG
{
  const code = dl.slice(dl.indexOf('function libFrameBody('), dl.indexOf('function libFrameSvg('));
  const code2 = dl.slice(dl.indexOf('function libFrameSvg('), dl.indexOf('function libPatternTile('));
  const code3 = dl.slice(dl.indexOf('function libPatternTile('), dl.indexOf('function libAccent('));
  const ctx = { r3: v => Math.round(v * 1000) / 1000, Math };
  vm.createContext(ctx);
  try { vm.runInContext(code + code2 + code3, ctx); } catch (e) { console.log('gen parse', e.message); }
  let frOK = typeof ctx.libFrameSvg === 'function', ptOK = typeof ctx.libPatternSvg === 'function';
  for (const f of D.frames) {
    const s = ctx.libFrameSvg(f, 1080, 1080, '#0f6b53');
    if (!/^<svg [^>]*viewBox="0 0 1080 1080"/.test(s) || !/<\/svg>$/.test(s) || /NaN|undefined|\$\{/.test(s) || !/<(rect|path|circle)/.test(s)) { frOK = false; console.log('frame bad', f.id); }
  }
  for (const p of D.patterns) {
    const s = ctx.libPatternSvg(p, 1080, 1080, '#0f6b53');
    if (!/^<svg [^>]*viewBox="0 0 1080 1080"/.test(s) || !/<pattern /.test(s) || !/fill="url\(#hatlibp\)"/.test(s) || /NaN|undefined|\$\{/.test(s)) { ptOK = false; console.log('pattern bad', p.id); }
  }
  ck(frOK, 'الإطارات الاثنا عشر يولّد كل منها SVG صالحاً بمقاس اللوحة');
  ck(ptOK, 'أنماط الخلفية الأربعة عشر تولّد SVG بنمط متكرر');
}

// خطوط: المحلية المستخدمة فعلاً + تركيبات + مقياس
const FN = dl.slice(dl.indexOf("const FONTS={"), dl.indexOf('};', dl.indexOf("const FONTS={")) + 2);
ck(/'IBM Plex Sans Arabic'/.test(FN) && /'Hatoomi Naskh'/.test(FN) && /'Noto Naskh Arabic'/.test(FN) && /'Amiri'/.test(FN) && /'Amiri Quran'/.test(FN), 'الخطوط المحلية مضافة إلى FONTS: Plex · Hatoomi Naskh · Noto Naskh · Amiri · Amiri Quran');
ck(!/fonts\.googleapis|fonts\.gstatic/.test(dl.split('</style>')[0] + FN), 'لا طلب خطوط خارجية (كلها محلية)');
const LOCAL = ['ui', 'naskh', 'noto', 'serif', 'quran'];
ck(D.fontCombos.every(c => LOCAL.includes(c.head) && LOCAL.includes(c.body)), 'تركيبات الخطوط الأربعة تستخدم مفاتيح الخطوط المحلية فقط');
ck(D.typeScale.every((t, i, A) => t.size >= 10 && (i === 0 || t.size > A[i - 1].size)), 'المقياس الطباعي تصاعدي من ١٠ إلى ٩٦');
for (const key of ['naskh', 'noto', 'quran']) {
  ck(dl.includes(`${key}:"`) && im.includes(`${key}:"`), `مفتاح الخط ${key} موجود في الصفحتين`);
  ck(dl.includes(`naskh: 'نسخ حتومي'`) || key !== 'naskh', 'اسم الخط في قائمة الخطوط');
}
ck(dl.includes("naskh: 'نسخ حتومي'") && dl.includes("noto: 'نسخ نوتو'") && dl.includes("quran: 'خط المصحف'"), 'أسماء الخطوط المحلية في قائمة مختبر التصميم');
ck(im.includes("naskh:'نسخ حتومي'") && im.includes("noto:'نسخ نوتو'") && im.includes("quran:'خط المصحف'"), 'أسماء الخطوط المحلية في محرر الصور');

// ── ٣) البحث العربي/الإنجليزي بالمرادفات فعلياً في vm ──
{
  const start = dl.indexOf('const LIB_FAV_KEY=');
  const end = dl.indexOf('function libFavRead(');
  const code = dl.slice(start, end);
  const ctx = { LIB_DATA: D, localStorage: { getItem: () => null, setItem() {} } };
  vm.createContext(ctx);
  try { vm.runInContext(code, ctx); } catch (e) { console.log('search parse', e.message); }
  const S = (q, o) => ctx.libSearch(q, o || {});
  ck(S('سهم').length === 8 && S('سهم').every(x => x.cat === 'arrows'), 'بحث «سهم» يرجع الأسهم الثمانية');
  ck(S('arrow').length === 8, 'بحث «arrow» بالإنجليزية يرجع الأسهم');
  ck(S('قلب').some(x => x.id === 'sh-heart') && S('heart').some(x => x.id === 'sh-heart'), 'بحث «قلب» و«heart» يرجع القلب');
  ck(S('قَلْب').some(x => x.id === 'sh-heart'), 'البحث يتجاهل التشكيل');
  ck(S('ايقونة').length > 0 && S('أيقونة').length === S('ايقونة').length, 'تطبيع الهمزات: أيقونة = ايقونة');
  ck(S('بريد').some(x => x.id === 'cm-mail') && S('mail').some(x => x.id === 'cm-mail') && S('ايميل').some(x => x.id === 'cm-mail'), 'مرادفات البريد: بريد · mail · ايميل');
  ck(S('phone').some(x => x.id === 'cm-phone'), 'بحث phone يرجع الهاتف');
  ck(S('لوحة').filter(x => x.type === 'palette').length === 24 && S('palette').filter(x => x.type === 'palette').length === 24, 'بحث «لوحة»/«palette» يرجع اللوحات الـ٢٤');
  ck(S('لون').filter(x => x.type === 'palette').length === 24, 'مرادف «لون» يرجع لوحات الألوان');
  ck(S('تدرج').filter(x => x.type === 'gradient').length === 18 && S('gradient').filter(x => x.type === 'gradient').length === 18, 'بحث «تدرج»/«gradient» يرجع ١٨ تدرجاً');
  ck(S('ظل').filter(x => x.type === 'shadow').length === 8 && S('shadow').filter(x => x.type === 'shadow').length === 8, 'بحث «ظل»/«shadow» يرجع ٨ ظلال');
  ck(S('اطار').filter(x => x.type === 'frame').length === 12 && S('إطار').filter(x => x.type === 'frame').length === 12 && S('frame').filter(x => x.type === 'frame').length === 12, 'بحث «إطار»/«frame» يرجع ١٢ إطاراً');
  ck(S('نمط').filter(x => x.type === 'pattern').length === 14 && S('pattern').filter(x => x.type === 'pattern').length === 14 && S('خلفية').filter(x => x.type === 'pattern').length === 14, 'بحث «نمط»/«pattern»/«خلفية» يرجع ١٤ نمطاً');
  ck(S('خط').some(x => x.type === 'fontcombo') && S('font').some(x => x.type === 'fontcombo'), 'بحث «خط»/«font» يجد تركيبات الخطوط');
  ck(S('مقياس').some(x => x.type === 'typescale'), 'بحث «مقياس» يجد المقياس الطباعي');
  ck(S('قهوة').length === 0, 'كلمة غير موجودة ترجع صفر نتائج');
  ck(S('', { cat: 'patterns' }).length === 14, 'تصفية التصنيف: أنماط = ١٤');
  ck(S('', { cat: 'arrows' }).every(x => x.cat === 'arrows') && S('', { cat: 'arrows' }).length === 8, 'تصفية التصنيف: أسهم = ٨');
  ck(S('', { favOnly: true, favs: new Set(['sh-heart', 'pt-dots']) }).length === 2, 'المفضلة: ترجع العناصر المفضلة فقط');
  ck(S('أخضر').some(x => x.type === 'palette'), 'البحث داخل أسماء ألوان اللوحات (أخضر)');
  ck(S('#0f6b53').some(x => x.type === 'palette'), 'البحث برمز HEX يجد اللوحة');
}

// SVG للأيقونة والقالب: يُبنى بالمقاس المطلوب
{
  const code = dl.slice(dl.indexOf('function libBuildSvg('), dl.indexOf('function libFrameBody('));
  const ctx = {}; vm.createContext(ctx); vm.runInContext(code, ctx);
  const heart = D.assets.find(x => x.id === 'sh-heart');
  const s = ctx.libBuildSvg(heart, '#b03a5b', 320);
  ck(s.includes('viewBox="0 0 24 24"') && s.includes('width="320"') && s.includes('fill="#b03a5b"') && s.includes(heart.b), 'libBuildSvg يبني SVG بالمقاس واللون الصحيحين');
}

// ── ٤) واجهة المكتبة في الصفحتين ──
for (const [name, s] of [['design-lab', dl], ['images', im]]) {
  ck(s.includes('<button data-tab="lib" aria-controls="t-lib">مكتبة</button>'), `${name}: تبويب «مكتبة» مضاف إلى التبويبات`);
  ck(s.includes('<div class="body" id="t-lib" hidden>'), `${name}: لوحة t-lib موجودة`);
  for (const id of ['libQ', 'libCats', 'libList', 'libMore', 'libFav', 'libCount']) ck(s.includes(`id="${id}"`), `${name}: العنصر ${id} موجود`);
  ck(s.includes('function libSearch(') && s.includes('function libCard(') && s.includes('function renderLib('), `${name}: دوال البحث والبطاقة والعرض`);
  ck(s.includes('function libLazyInit(') && s.includes('new IntersectionObserver(') && s.includes('LIB_PAGE=18'), `${name}: تحميل كسول بـIntersectionObserver وصفحات ١٨`);
  ck(s.includes('libShown+='), `${name}: زر «تحميل المزيد» يزيد الصفحة`);
  ck(s.includes("localStorage.setItem(LIB_FAV_KEY"), `${name}: المفضلة محفوظة محلياً`);
  ck(s.includes("draggable=true") && s.includes("dataTransfer.setData(LIB_DRAG") && s.includes("getData(LIB_DRAG"), `${name}: الإدراج بالسحب والإفلات`);
  ck(s.includes('title=meta') && s.includes("aria-label"), `${name}: بيانات الأصل تظهر في التلميح ووصف الوصول`);
  ck(s.includes("' · المصدر: '") && s.includes("' · الترخيص: '") && s.includes("' · المعرف: '") && s.includes("' · '+tags"), `${name}: بيانات كل أصل تشمل id/تصنيف/وسوم/مصدر/ترخيص`);
  ck(s.includes('library:LIB_API'), `${name}: المكتبة مكشوفة للاختبار وللتطبيق`);
  ck(s.includes("const LIB_API={data:LIB_DATA") && s.includes('search:libSearch'), `${name}: LIB_API فيه البحث والبيانات`);
}
ck(dl.includes('lib:()=>renderLib()'), 'design-lab: TABS يعرف تبويب lib');
ck(im.includes('TABS.lib=()=>renderLib()'), 'images: TABS.lib مضاف');
// التراجع: كل عمليات الإدراج/التطبيق تنتهي بـcommit أو importSVG/addVec
ck(dl.includes('await libInsertSvgAsset(libBuildSvg(') && dl.includes('await importSVG(svg, name'), 'design-lab: إدراج الأشكال عبر importSVG (يسجّل في التراجع)');
ck(dl.includes('function libApplyHex(') && dl.includes('commit();toast(\'طُبّق \'') && dl.includes('function libApplyShadow(') && dl.includes('function libApplyGradient('), 'design-lab: تطبيق اللون/التدرج/الظل يُسجَّل في التراجع');
ck(dl.includes('function libInsertPattern(') && dl.includes('page.layers.unshift(...fresh);sel=fresh.map(l=>l.id);commit();'), 'design-lab: النمط خلفية في الأسفل وخطوة تراجع واحدة بعد الإدراج');
ck(im.includes('async function libAddSvgLayer(') && im.includes('await addPicture(libSvgFile(svg, name))') && im.includes('insert(q);commit();'), 'images: إدراج الأشكال كطبقات SVG ثم commit');
ck(im.includes('function libApplyGradient(') && im.includes("addFill({c1, c2, grad:g.type==='radial'?'round':'line', ga:g.angle})"), 'images: التدرج طبقة لون بتدرج');
ck(im.includes('q.ds=true;q.dsx=s.x') && im.includes('q.dsb=s.blur'), 'images: الظل على خصائص الظل الساقط للطبقة');
ck(im.includes('HatPro.spec.api') && im.includes('api.addVec('), 'images: تركيبات الخطوط والمقياس عبر طبقات النص المتجهة');
ck(im.includes("api.addVec({type:'text'") && im.includes("font:fc.head") && im.includes("font:fc.body"), 'images: النص يستخدم الخط المحلي المختار');

// ── ٥) القوالب العربية الثمانية الجديدة ──
{
  const i0 = dl.indexOf('const TEMPLATES=['), i1 = dl.indexOf('\n];', i0);
  const T = vm.runInNewContext('(' + dl.slice(i0 + 'const TEMPLATES='.length, i1 + 2) + ')');
  ck(T.length === 14, `قوالب مختبر التصميم: ١٤ (٦ قديمة + ٨ عربية جديدة) — ${T.length}`);
  const need = ['rtl-quote', 'rtl-course', 'rtl-donate', 'rtl-thanks', 'rtl-invite', 'rtl-post', 'rtl-story', 'rtl-youtube'];
  for (const id of need) ck(T.some(t => t.id === id), `قالب ${id} موجود`);
  const pick = id => T.find(t => t.id === id);
  ck(pick('rtl-post').w === 1080 && pick('rtl-post').h === 1080, 'منشور مربع 1080×1080');
  ck(pick('rtl-story').w === 1080 && pick('rtl-story').h === 1920, 'قصة 1080×1920');
  ck(pick('rtl-youtube').w === 1280 && pick('rtl-youtube').h === 720, 'غلاف يوتيوب 1280×720');
  ck(pick('rtl-quote').name.includes('اقتباس') && pick('rtl-course').name.includes('دورة') && pick('rtl-donate').name.includes('تبرعات') && pick('rtl-thanks').name.includes('شكر') && pick('rtl-invite').name.includes('دعوة'), 'أنواع القوالب: اقتباس · دورة · تبرعات · شكر · دعوة');
  let inside = true, local = true, hasNaskh = false;
  for (const t of T.filter(x => x.id.startsWith('rtl-'))) {
    for (const L of t.layers) {
      const [x, y, w, h] = L.t;
      if (!(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= t.w && y + h <= t.h)) inside = false;
      if (L.kind === 'text' && L.font) { if (!LOCAL.includes(L.font)) local = false; if (L.font === 'naskh') hasNaskh = true; }
    }
  }
  ck(inside, 'كل طبقات القوالب الثمانية داخل حدود لوحاتها');
  ck(local && hasNaskh, 'نصوص القوالب تستخدم الخطوط المحلية (منها نسخ حتومي)');
  ck(dl.includes("font:spec.font||'ui'"), 'tplLayer يحفظ خط القالب المختار');
  ck(!/Google Fonts|fonts\.googleapis/.test(dl.slice(i0, i1)), 'القوالب لا تستدعي خطوطاً خارجية');
}

// ── ٦) أبسط الأدوات مكتملة في مختبر التصميم ──
{
  const i = dl.indexOf('<nav id="tools"'), j = dl.indexOf('</nav>', i), nav = dl.slice(i, j);
  for (const [tool, label] of [['select', 'تحديد'], ['rect', 'مستطيل'], ['ellipse', 'قطع ناقص'], ['line', 'خط'], ['pen', 'قلم بيزييه'], ['text', 'نص']])
    ck(nav.includes(`data-tool="${tool}"`), `أداة ${label} في الشريط`);
  ck(nav.includes('id="bEraseTool"') && nav.includes('data-tool="eraser"') && dl.includes('id="i-eraser"'), 'أداة الممحاة في الشريط السفلي');
  ck(nav.includes('id="bCropTool"') && dl.includes('$(\'bCrop\').click()'), 'زر القص في الشريط موصول بحوار القص');
  ck(nav.includes('id="bDupTool"') && dl.includes("$('bDupTool');if(d)d.onclick=()=>duplicate()"), 'زر التكرار في الشريط موصول بـduplicate');
  ck(dl.includes("c.onclick=()=>{if(sel.length===1&&selected()[0].kind==='image')$('bCrop').click();else toast('حدّد صورة أولاً لقصّها.')"), 'القص يرشد المستخدم إن لم تكن هناك صورة محددة');
  ck(im.includes('id="bCrop"') && im.includes("id: 'xErase'") && im.includes("id=\"laDup\""), 'محرر الصور عنده القص والممحاة والتكرار');
}

console.log(fails ? `❌ test_v1680_r12_design_library: ${oks} ok, ${fails} fail` : `✅ test_v1680_r12_design_library: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
