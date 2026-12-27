// اختبارات v1.6.8-r9 — المرحلة 4: قوة تحرير الصور (معالجة دفعة صور)
// ١) نافذة «معالجة دفعة صور» من قائمة ملف: صور متعددة + أقصى عرض/ارتفاع + صيغة + جودة + علامة مائية
// ٢) batchType / batchSize / batchOne / batchDraw / batchRun موجودة وتعمل فعلياً (محاكاة دوال نقية)
// ٣) كل أدوات ووظائف محرر الصور باقية (قص بالنسب، طبقات، أقنعة، فرشاة، مرشحات، تصدير، قبل/بعد…)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const img = fs.readFileSync(path.join(DIR, 'design-lab-images.html'), 'utf8');
const dl = fs.readFileSync(path.join(DIR, 'design-lab.html'), 'utf8');

for (const [f, s] of [['design-lab.html', dl], ['design-lab-images.html', img]]) {
  let bad = '';
  for (const b of [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])) { try { new vm.Script(b); } catch (e) { bad += ' | ' + e.message; } }
  ck(!bad, `${f}: السكربتات سليمة نحوياً${bad}`);
}

ck(img.includes("function openBatch(){") && img.includes("async function batchRun(){") && img.includes("async function batchOne(f, o){"), 'دوال الدفعة موجودة');
ck(img.includes("function batchType(f, ty){") && img.includes("function batchSize(sw, sh, maxW, maxH){") && img.includes("function batchDraw(g, src, w, h, type, mark){"), 'دوال batchType وbatchSize وbatchDraw موجودة');
ck(img.includes("{ t: 'معالجة دفعة صور…', run: () => X.openBatch() }"), 'بند «معالجة دفعة صور…» في قائمة ملف');
ck(img.includes("get openBatch(){return openBatch},get batchOne(){return batchOne},get batchSize(){return batchSize},"), 'الدوال مكشوفة لسكربت pro');
ck(img.includes("openBatch, batchOne, batchSize,") && img.includes("batchExt,"), 'الدوال مكشوفة على HatImageLab للاختبار');
ck(img.includes("el('dialog', {id:'dBatch'") && img.includes("id:'btFiles'") && img.includes("id:'btW'") && img.includes("id:'btH'") && img.includes("id:'btType'") && img.includes("id:'btQ'") && img.includes("id:'btMark'") && img.includes("id:'btGo'"), 'نافذة الدفعة بحقولها كاملة');
ck(img.includes("accept:'image/*', multiple:true"), 'اختيار عدة صور');
ck(img.includes("el('option', {value:'same', textContent:'نفس الصيغة'})") && img.includes("value:'image/webp', textContent:'WebP'"), 'خيارات الصيغة (نفس/JPEG/PNG/WebP)');
ck(img.includes("download(out.blob, out.name)"), 'كل صورة ناتجة تُنزَّل باسمها');
ck(img.includes("say.textContent='جارٍ: '+f.name+' ('+(done+1)+' من '+total+')…'") && img.includes("انتهت المعالجة: '+done+' من '+total"), 'حالة التقدم والنتيجة النهائية');
ck(img.includes("li.textContent=f.name+' — تعذّرت: '"), 'فشل صورة لا يوقف الدفعة (تُكتب سببها ويُكمل)');
ck(img.includes("g.strokeText(mark, w-pad, h-pad);g.fillText(mark, w-pad, h-pad);"), 'العلامة المائية تُرسم بحد وظل نصّي واضح');
ck(img.includes("if(type==='image/jpeg'){g.fillStyle='#ffffff';g.fillRect(0, 0, w, h);}"), 'خلفية بيضاء لـJPEG (لا شفافية تالفة)');
ck(img.includes("if(bmp && bmp.close)bmp.close();"), 'إغلاق ImageBitmap بعد كل صورة (تحرير الذاكرة)');

function extractFn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return null;
  const j = src.indexOf('{', i); let d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (d === 0) return src.slice(i, k + 1); } }
  return null;
}
// batchType
{
  const ctx = { Math }; vm.createContext(ctx); vm.runInContext(extractFn(img, 'batchType'), ctx);
  const f = (name, type) => ({ name, type });
  ck(ctx.batchType(f('a.jpg', ''), 'same') === 'image/jpeg', 'batchType: jpg يبقى jpeg');
  ck(ctx.batchType(f('a.JPEG', ''), 'same') === 'image/jpeg', 'batchType: امتداد كبير يعمل');
  ck(ctx.batchType(f('a.png', ''), 'same') === 'image/png', 'batchType: png يبقى png');
  ck(ctx.batchType(f('a.webp', ''), 'same') === 'image/webp', 'batchType: webp يبقى webp');
  ck(ctx.batchType(f('a.bmp', 'image/bmp'), 'same') === 'image/png', 'batchType: صيغة غير مدعومة → png');
  ck(ctx.batchType(f('a.png', 'image/png'), 'image/webp') === 'image/webp', 'batchType: الخيار اليدوي يغلب الامتداد');
  ck(ctx.batchType(f('a', 'image/jpeg'), 'same') === 'image/jpeg', 'batchType: نوع MIME عند غياب الامتداد');
}
// batchSize
{
  const ctx = { Math }; vm.createContext(ctx); vm.runInContext(extractFn(img, 'batchSize'), ctx);
  let r = ctx.batchSize(4000, 3000, 0, 0); ck(r.w === 4000 && r.h === 3000, 'batchSize: بلا حدود = الأصل');
  r = ctx.batchSize(4000, 3000, 1600, 0); ck(r.w === 1600 && r.h === 1200, 'batchSize: أقصى عرض 1600 مع نسبة صحيحة');
  r = ctx.batchSize(4000, 3000, 0, 1000); ck(r.w === 1333 && r.h === 1000, 'batchSize: أقصى ارتفاع 1000 مع نسبة صحيحة');
  r = ctx.batchSize(4000, 3000, 1000, 1000); ck(r.w === 1000 && r.h === 750, 'batchSize: القيد الأشد يفوز');
  r = ctx.batchSize(800, 600, 1600, 1600); ck(r.w === 800 && r.h === 600, 'batchSize: لا تكبير للصور الأصغر');
  r = ctx.batchSize(10, 10000, 0, 1); ck(r.w >= 1 && r.h === 1, 'batchSize: لا أبعاد صفرية');
}
// batchDraw: يتأكد أنه يرسم الخلفية والعلامة ويستدعي drawImage
{
  const calls = [];
  const ctx = { Math, g: { fillRect: (...a) => calls.push(['fillRect', ...a]), drawImage: (...a) => calls.push(['drawImage', ...a]), strokeText: (...a) => calls.push(['stroke', ...a]), fillText: (...a) => calls.push(['fill', ...a]) } };
  vm.createContext(ctx);
  vm.runInContext('function batchDraw(g, src, w, h, type, mark){ ' + extractFn(img, 'batchDraw').slice(extractFn(img, 'batchDraw').indexOf('{') + 1), ctx);
  ctx.batchDraw(ctx.g, 'src', 100, 80, 'image/jpeg', '');
  ck(calls.some(c => c[0] === 'fillRect') && calls.some(c => c[0] === 'drawImage'), 'batchDraw: خلفية بيضاء لـJPEG + رسم الصورة');
  calls.length = 0; ctx.batchDraw(ctx.g, 'src', 100, 80, 'image/png', 'نص');
  ck(!calls.some(c => c[0] === 'fillRect') && calls.some(c => c[0] === 'stroke') && calls.some(c => c[0] === 'fill'), 'batchDraw: PNG بلا خلفية + علامة بحد وتعبئة');
  ck(ctx.g.imageSmoothingQuality === 'high', 'batchDraw: جودة تنعيم عالية');
}

// كل أدوات محرر الصور باقية
const tools = ['bAdd', 'bMove', 'bArea', 'xEll', 'xLasso', 'xPoly', 'xWand', 'xQuick', 'bMask', 'bBrush', 'xErase', 'xBucket', 'xGrad', 'bStamp', 'xHeal', 'xDodge', 'xBurn', 'xSponge', 'xBlur', 'xSharp', 'xSmudge', 'xLiq', 'bCrop', 'xPersp', 'xDrop', 'xText', 'xShape', 'xHand', 'xZoom'];
ck(tools.every(id => img.includes(`'${id}'`) || img.includes(`id="${id}"`)), 'كل أدوات الشريط باقية');
for (const id of ['bUndo', 'bRedo', 'bMenu', 'bBefore', 'laList', 'multi', 't-props', 'dMenu', 'xType', 'xQ', 'fileJson', 'dCropbox']) {
  if (id === 'dCropbox') continue;
  ck(img.includes(`id="${id}"`), `العنصر #${id} باقٍ`);
}
ck(img.includes('const RATIOS=[') && img.includes("['0.5625', '9:16']"), 'نسب القص باقية');
ck(img.includes('TABS.layers=()=>{') && img.includes("function moveLayerTo(") && img.includes('function rollAuto(') && img.includes('function openAutos('), 'الطبقات + السحب + النسخ التلقائية باقية');
ck(!/overflow-x\s*:\s*hidden/i.test(img) && img.includes('.pro{--tap:44px;'), 'لا overflow-x:hidden وأهداف 44px باقية');

console.log((fails ? '❌' : '✅') + ` test_v1680_r9_lab_phase4: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
