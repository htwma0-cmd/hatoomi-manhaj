// اختبارات v1.6.8-r11 — المرحلة 6: إعادة تكييف التصميم لمقاس آخر (فكرة 58)
// ١) زر «نسخة بمقاس آخر» في لوح اللوحات: قائمة مقاسات (منشور/قصة/عريض/غلاف/هاتف/لوحي/A4) + زر إنشاء
// ٢) refitPage: تنسخ اللوحة لمقاس جديد وتكبّر/تصغّر العناصر بنسبة ملاءمة واحدة وتوسّطها، تحافظ على القابلية للتعديل،
//    تُحدّث الحدود والظل والزوايا وحجم الخط والأدلة، تُعيد تعيين المعرّفات وروابط القناع، ولا تلمس الأصل، وتحترم حد اللوحات.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const dl = fs.readFileSync(path.join(DIR, 'design-lab.html'), 'utf8');

// كل السكربتات تُصرَّف
{
  let bad = '';
  for (const b of [...dl.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])) { try { new vm.Script(b); } catch (e) { bad += ' | ' + e.message; } }
  ck(!bad, `design-lab: السكربتات سليمة نحوياً${bad}`);
}
ck(dl.includes('<div class="sec">\n        <h2>نسخة بمقاس آخر</h2>'), 'قسم «نسخة بمقاس آخر» في لوح اللوحات');
ck(dl.includes('id="rfPreset"') && dl.includes('id="rfGo"'), 'قائمة المقاسات وزر الإنشاء موجودان');
for (const v of ['1080x1080', '1080x1920', '1920x1080', '1280x720', '390x844', '768x1024', '794x1123']) ck(dl.includes(`<option value="${v}">`), `مقاس ${v} متاح في القائمة`);
ck(dl.includes('function refitPage(nw, nh){'), 'دالة refitPage موجودة');
ck(dl.includes('function refitWire(){') && dl.includes("if(p[0]>0&&p[1]>0)refitPage(p[0], p[1]);else toast('اختر المقاس الجديد أولاً.')"), 'الزر موصول بـrefitPage مع رسالة عند عدم اختيار مقاس');
ck(dl.includes('TEMPLATES, refitPage'), 'refitPage مكشوفة للاختبار على HatDesignLab');
ck(dl.includes("if(project.pages.length>=MAX_PAGES)return toast('بلغت الحد الأقصى من اللوحات.')"), 'تحترم حد اللوحات الأقصى');

function extractFn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return null;
  const j = src.indexOf('{', i); let d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (d === 0) return src.slice(i, k + 1); } }
  return null;
}
const ST = { fitted: 0, toasts: [] };
function makeCtx(maxPages = 30) {
  let n = 0;
  ST.fitted = 0; ST.toasts = [];
  const c = {
    MAX_PAGES: maxPages, Math, isFinite, JSON,
    uid: p => p + '-new' + (++n),
    r3: v => Math.round(v * 1000) / 1000,
    clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
    clone: o => JSON.parse(JSON.stringify(o)),
    tidy: a => a,
    flush() {}, commit() {}, fit() {},
    toast(t) { ST.toasts.push(t); },
    fitText(l) { ST.fitted++; },
    page: null, project: null, sel: [],
  };
  const mk = () => ({
    id: 'p1', name: 'لوحتي', width: 1000, height: 500, bg: '#ffffff',
    guides: { v: [100], h: [50], locked: false },
    layers: [
      { id: 'l1', kind: 'shape', shape: 'rect', name: 'خلفية', transform: { x: 100, y: 50, w: 200, h: 100, rot: 0 }, style: { fill: '#1c5b4a', strokeWidth: 4, shadow: { x: 2, y: 4, blur: 10, color: '#000000', a: .3 } }, x: { r: 12 } },
      { id: 'l2', kind: 'shape', shape: 'ellipse', name: 'قناع', transform: { x: 0, y: 0, w: 200, h: 200, rot: 0 }, style: { fill: '#d9a441', strokeWidth: 0 }, clip: null },
      { id: 'l3', kind: 'shape', shape: 'ellipse', name: 'داخل القناع', transform: { x: 20, y: 20, w: 100, h: 100, rot: 0 }, style: { fill: '#15241e', strokeWidth: 0 }, clip: 'l2' },
      { id: 'l4', kind: 'text', name: 'نص', transform: { x: 10, y: 10, w: 300, h: 60, rot: 0 }, style: { fill: '#15241e', strokeWidth: 0 }, text: { content: 'مرحباً', size: 40, weight: 400, font: 'ui', align: 'right' } },
      { id: 'l5', kind: 'image', name: 'صورة', transform: { x: 400, y: 200, w: 200, h: 100, rot: 0 }, style: { fill: '#000', strokeWidth: 0 }, assetId: 'a1' },
    ],
  });
  const page = mk();
  const project = { pages: [page], active: 'p1' };
  c.page = page; c.project = project;
  vm.createContext(c);
  vm.runInContext(extractFn(dl, 'refitPage'), c);
  return c;
}

// ١) مربع 500×500 من 1000×500: k=.5 · dx=0 · dy=125
{
  const c = makeCtx();
  const orig = JSON.stringify(c.project.pages[0].layers.find(l => l.id === 'l1'));
  const np = c.refitPage(500, 500);
  ck(c.project.pages.length === 2 && c.project.pages[1] === np, 'أُضيفت لوحة جديدة للمشروع');
  ck(np.width === 500 && np.height === 500 && np.id !== 'p1' && c.project.active === np.id && c.page === np, 'المقاس الجديد 500×500 وهي اللوحة النشطة');
  ck(np.name.includes('500×500'), 'اسم اللوحة يذكر المقاس الجديد');
  ck(np.bg === '#ffffff', 'خلفية اللوحة محفوظة');
  const by = nm => np.layers.find(l => l.name === nm);
  const sh = by('خلفية');
  ck(sh.transform.x === 50 && sh.transform.y === 150 && sh.transform.w === 100 && sh.transform.h === 50, 'الشكل: الموضع 50,150 والمقاس 100×50 (k=.5 مع توسيط رأسي +125)');
  ck(sh.style.strokeWidth === 2 && sh.style.shadow.x === 1 && sh.style.shadow.y === 2 && sh.style.shadow.blur === 5, 'الحد والظل يتناسبان مع التصغير');
  ck(sh.x && sh.x.r === 6, 'زوايا المستطيل تتناسب مع التصغير (12→6)');
  const tx = by('نص');
  ck(tx.text.size === 20 && tx.transform.x === 5 && tx.transform.y === 130, 'النص: الحجم 40→20 والموضع 5,130');
  ck(ST.fitted >= 1, 'fitText نُفذت على طبقات النص');
  const img = by('صورة');
  ck(img.assetId === 'a1' && img.transform.x === 200 && img.transform.y === 225, 'الصورة: نفس الأصل وموضع متناسق');
  const mask = by('قناع'), inside = by('داخل القناع');
  ck(mask.id !== 'l2' && inside.clip === mask.id, 'رابط القناع أُعيد تعيينه للطبقة الجديدة');
  const ids = new Set(np.layers.map(l => l.id));
  ck(ids.size === np.layers.length && !ids.has('l1') && !ids.has('l2'), 'كل المعرّفات جديدة وفريدة');
  ck(np.guides.v[0] === 50 && np.guides.h[0] === 150, 'الأدلة تتناسب وتتوسّط مع المحتوى (100→50 · 50→150)');
  ck(JSON.stringify(c.project.pages[0].layers.find(l => l.id === 'l1')) === orig, 'اللوحة الأصلية لم تتغير');
  ck(np.layers.find(l => l.name === 'خلفية').style.fill === '#1c5b4a', 'الألوان محفوظة');
}
// ٢) قصة 500×1000 من 1000×500: k=.5 · dx=0 · dy=375 (توسيط أفقي لا تغيير، رأسي +375)
{
  const c = makeCtx();
  const np = c.refitPage(500, 1000);
  const sh = np.layers.find(l => l.name === 'خلفية');
  ck(sh.transform.x === 50 && sh.transform.y === 400 && sh.transform.w === 100 && sh.transform.h === 50, 'قصة: k=.5 وdy=375 → y=400');
}
// ٣) مقاس أعرض 2000×500 من 1000×500: k=1 (بلا تكبير) · dx=500 · dy=0
{
  const c = makeCtx();
  const np = c.refitPage(2000, 500);
  const sh = np.layers.find(l => l.name === 'خلفية');
  ck(sh.transform.w === 200 && sh.transform.h === 100 && sh.transform.x === 600 && sh.transform.y === 50, 'لوحة أعرض: لا تكبير (k=1) وتوسيط أفقي +500');
}
// ٤) حد اللوحات: بلا إضافة عند الامتلاء
{
  const c = makeCtx(1);
  const before = c.project.pages.length;
  const r = c.refitPage(500, 500);
  ck(c.project.pages.length === before && r === undefined && ST.toasts.some(t => t.includes('الحد الأقصى')), 'عند بلوغ الحد الأقصى لا تُضاف لوحة وتظهر رسالة');
}
// ٥) مقاس غير صالح
{
  const c = makeCtx();
  c.refitPage(0, 500);
  ck(c.project.pages.length === 1 && ST.toasts.some(t => t.includes('مقاساً صحيحاً')), 'مقاس صفري مرفوض برسالة');
}

// ٦) الأساس باقٍ
ck(dl.includes('.pro{--tap:44px;') && !/overflow-x\s*:\s*hidden/i.test(dl), 'أهداف اللمس 44px باقية ولا overflow-x:hidden');
for (const id of ['bUndo', 'bRedo', 'bMenu', 'layList', 'pgList', 'pgAdd', 'pgSize', 't-boards', 'dMenu', 'tplList']) ck(dl.includes(`id="${id}"`), `design-lab: العنصر #${id} باقٍ`);
const tdl = ['xDirect', 'xPoly', 'xStar', 'xShape', 'xArrow', 'xPencil', 'xBrush', 'xErase', 'xCut', 'xKnife', 'xPara', 'bImage', 'xDrop', 'xGrad', 'xRuler', 'xHand', 'xZoom'];
ck(tdl.every(id => dl.includes(`'${id}'`) || dl.includes(`id="${id}"`)), 'كل أدوات مختبر التصميم باقية');
for (const fn of ['moveLayerTo', 'startRename', 'rollAuto', 'openAutos', 'renderTpl', 'applyTemplate', 'perfHit', 'openPerf', 'loadTest', 'refitPage']) ck(dl.includes('function ' + fn + '('), `function ${fn} باقية`);

console.log((fails ? '❌' : '✅') + ` test_v1680_r11_lab_phase6: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
