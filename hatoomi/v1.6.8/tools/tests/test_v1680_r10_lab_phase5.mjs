// اختبارات v1.6.8-r10 — المرحلة 5: الأداء والاستقرار
// ١) قياس أداء داخلي في المختبرين: زمن الرسم/التصدير، نافذة «قياس الأداء…» في قائمة عرض، اختبار حمل
// ٢) Worker لمعالجة دفعة الصور في محرر الصور (OffscreenCanvas · convertToBlob · نقل ImageBitmap · مهلة ٢٠ ثانية · رجوع للمسار الرئيسي)
// ٣) منطق القياس والاختبار يعمل فعلياً (محاكاة perfHit/perfSnap/loadTest)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const dl = fs.readFileSync(path.join(DIR, 'design-lab.html'), 'utf8');
const img = fs.readFileSync(path.join(DIR, 'design-lab-images.html'), 'utf8');

for (const [f, s] of [['design-lab.html', dl], ['design-lab-images.html', img]]) {
  let bad = '';
  for (const b of [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])) { try { new vm.Script(b); } catch (e) { bad += ' | ' + e.message; } }
  ck(!bad, `${f}: السكربتات سليمة نحوياً${bad}`);
  ck(s.includes('function perfHit(k, ms){'), `${f}: perfHit موجودة`);
  ck(s.includes('function perfSnap(){'), `${f}: perfSnap موجودة`);
  ck(s.includes('function perfLines(s){'), `${f}: perfLines موجودة`);
  ck(s.includes('function loadTest('), `${f}: loadTest موجودة`);
  ck(s.includes("el('dialog', {id:'dPerf'") && s.includes("'aria-label':'قياس الأداء'"), `${f}: نافذة قياس الأداء تُبنى عند الطلب`);
  ck(s.includes("{ t: 'قياس الأداء…', run: () => X.openPerf() }"), `${f}: بند «قياس الأداء…» في قائمة عرض`);
  ck(s.includes('get openPerf(){return openPerf},get perfSnap(){return perfSnap},get loadTest(){return loadTest},'), `${f}: الدوال مكشوفة لسكربت pro`);
  ck(s.includes('openPerf, perfSnap, loadTest') || s.includes('openPerf, loadTest, perfSnap'), `${f}: الدوال مكشوفة على واجهة المختبر`);
  ck(s.includes('const __render0=render;render=function(){const t=NOW();'), `${f}: قياس الرسم يلفّ render`);
  ck(s.includes('اختبار حمل'), `${f}: زر اختبار الحمل في النافذة`);
  ck(s.includes('ذاكرة الصفحة: '), `${f}: يعرض ذاكرة الصفحة أو عدم توفرها`);
  ck(!/overflow-x\s*:\s*hidden/i.test(s), `${f}: لا overflow-x:hidden`);
  ck(s.includes('.pro{--tap:44px;'), `${f}: أهداف اللمس 44px باقية`);
}
ck(dl.includes('const __toPNG0=toPNG;toPNG=function(){const t=NOW();'), 'design-lab: قياس التصدير يلفّ toPNG');
ck(dl.includes("اختبار حمل (٣٠٠ شكل)") && dl.includes('renderLayers();const ms=NOW()-t0;page=was;renderLayers();'), 'design-lab: اختبار الحمل يرسم ٣٠٠ شكلاً في صفحة مؤقتة ثم يعيد الصفحة');
ck(img.includes('const __export0=exportPicture;exportPicture=function(){const t=NOW();'), 'design-lab-images: قياس التصدير يلفّ exportPicture');
ck(img.includes('اختبار حمل (١٢ رسمة)') && img.includes('for(let i=0;i<n;i++)render();'), 'design-lab-images: اختبار الحمل يقيس متوسط ١٢ رسمة');

// ── Worker الدفعة ──
ck(img.includes('const BATCH_WORKER_SRC = '), 'السكربت المصدر للعامل موجود');
ck(img.includes("new OffscreenCanvas(d.w, d.h)") && img.includes("c.convertToBlob({ type: d.type, quality: d.q })"), 'العامل يرسم على OffscreenCanvas ويحوّل بـconvertToBlob');
ck(img.includes("self.postMessage({ id: d.id, blob: blob, w: d.w, h: d.h })") && img.includes("self.postMessage({ id: d.id, error:"), 'العامل يعيد النتيجة أو الخطأ مع المعرّف');
ck(img.includes('function batchWorker(){') && img.includes("new Blob([BATCH_WORKER_SRC], {type:'text/javascript'})") && img.includes('new Worker(u)'), 'إنشاء العامل من Blob URL محلي (بلا شبكة)');
ck(img.includes("typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||typeof createImageBitmap==='undefined'"), 'يتحقق من دعم المتصفح قبل العامل');
ck(img.includes('function batchViaWorker(wk, bmp, o, type, w, h){') && img.includes('wk.postMessage({id, bmp, type, w, h, q:o.q, mark:o.mark||\'\'}, [bmp]);'), 'يرسل الصورة كـImageBitmap منقولة للعامل');
ck(img.includes('20000)') && img.includes('انتهت مهلة المعالجة'), 'مهلة العامل ٢٠ ثانية');
ck(img.includes("if(!out)out=await batchOne(f, {maxW, maxH, ty, q, mark});"), 'رجوع للمسار الرئيسي لو فشل العامل');
ck(img.includes('function batchExt(type){'), 'batchExt موجودة');
ck(img.includes('const wk=batchWorker();'), 'batchRun يجرّب العامل أولاً');

function extractFn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return null;
  const j = src.indexOf('{', i); let d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (d === 0) return src.slice(i, k + 1); } }
  return null;
}
// perfHit + perfSnap simulation (design lab)
{
  const code = `const NOW=()=>1000; const PERF={renderN:0, renderLast:0, renderSum:0, renderMax:0, expN:0, expLast:0, expMax:0};\n` + extractFn(dl, 'perfHit') + '\n' + extractFn(dl, 'perfSnap');
  const ctx = { performance: undefined, serialize: () => 'x'.repeat(2048), Math, isFinite }; vm.createContext(ctx);
  vm.runInContext(code, ctx);
  ctx.perfHit('render', 4); ctx.perfHit('render', 8); ctx.perfHit('render', 2); ctx.perfHit('render', -1); ctx.perfHit('render', NaN);
  ctx.perfHit('export', 20);
  const s = ctx.perfSnap();
  ck(s.renders === 3 && s.renderLast === 2 && s.renderAvg === 4.7 && s.renderMax === 8, 'perfHit: يجمع الرسم (متوسط 4.7 · أقصى 8 · يتجاهل القيم غير الصالحة)');
  ck(s.exports === 1 && s.expLast === 20 && s.expMax === 20, 'perfHit: يسجّل التصدير');
  ck(s.jsonKB === 2 && s.memMB === 0, 'perfSnap: يحسب حجم المشروع ويعرض الذاكرة 0 عند عدم توفرها');
}
// loadTest (design lab) simulation
{
  const fn = extractFn(dl, 'loadTest');
  let calls = 0;
  const page = { width: 400, height: 300, layers: [] };
  const ctx = { page, clone: o => JSON.parse(JSON.stringify(o)), uid: (() => { let n = 0; return p => p + (++n); })(), NOW: () => 5, renderLayers: () => { calls++; }, Math };
  vm.createContext(ctx); vm.runInContext(fn, ctx);
  ctx.page = page;
  const r = ctx.loadTest(300);
  ck(r.n === 300 && r.ms === 0, 'loadTest (تصميم): يرجع ٣٠٠ وقياس الزمن');
  ck(calls === 2 && ctx.page === page && page.layers.length === 0, 'loadTest (تصميم): رسم مؤقت ثم استرجاع الصفحة الأصلية بلا تغيير');
}
// loadTest (images) simulation
{
  const fn = extractFn(img, 'loadTest');
  let n = 0;
  const ctx = { project: { items: [1, 2, 3] }, NOW: () => 10, render: () => { n++; }, Math };
  vm.createContext(ctx); vm.runInContext(fn, ctx);
  const r = ctx.loadTest(12);
  ck(r.n === 12 && n === 12, 'loadTest (صور): يرسم ١٢ مرة ويرجع المتوسط');
  ctx.project = { items: [] };
  const r2 = ctx.loadTest(5);
  ck(r2.n === 0 && r2.ms === 0, 'loadTest (صور): بلا طبقات يرجع صفراً');
}

// الأساس باقٍ
const tools = ['bAdd', 'bMove', 'bArea', 'xEll', 'xLasso', 'xPoly', 'xWand', 'xQuick', 'bMask', 'bBrush', 'xErase', 'xBucket', 'xGrad', 'bStamp', 'xHeal', 'xDodge', 'xBurn', 'xSponge', 'xBlur', 'xSharp', 'xSmudge', 'xLiq', 'bCrop', 'xPersp', 'xDrop', 'xText', 'xShape', 'xHand', 'xZoom'];
ck(tools.every(id => img.includes(`'${id}'`) || img.includes(`id="${id}"`)), 'أدوات محرر الصور باقية');
const tdl = ['xDirect', 'xPoly', 'xStar', 'xShape', 'xArrow', 'xPencil', 'xBrush', 'xErase', 'xCut', 'xKnife', 'xPara', 'bImage', 'xDrop', 'xGrad', 'xRuler', 'xHand', 'xZoom'];
ck(tdl.every(id => dl.includes(`'${id}'`) || dl.includes(`id="${id}"`)), 'أدوات مختبر التصميم باقية');
for (const id of ['bUndo', 'bRedo', 'bMenu', 'layList', 't-props', 'dMenu']) ck(dl.includes(`id="${id}"`), `design-lab: #${id} باقٍ`);
for (const id of ['bUndo', 'bRedo', 'bMenu', 'laList', 't-props', 'dMenu']) ck(img.includes(`id="${id}"`), `design-lab-images: #${id} باقٍ`);

console.log((fails ? '❌' : '✅') + ` test_v1680_r10_lab_phase5: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
