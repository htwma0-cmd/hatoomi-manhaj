// اختبارات v1.6.8-r6 — المرحلة 0 + 1 من خطة ChatGPT: إكمال نواقص أساس تجربة العمل
// ١) إعادة ترتيب الطبقات بالسحب في مختبر التصميم ومحرر الصور + إعادة التسمية بالنقر المزدوج
// ٢) اتجاه النص (تلقائي · من اليمين · من اليسار) في مختبر التصميم: حقل + حفظ في المشروع + رسم وتصدير
// ٣) منطق إعادة الترتيب يعمل فعلياً (تحاكى على مصفوفتين وهميتين) مع احترام الأقفال ومجموعات القناع
// ٤) كل أدوات المختبرين ووظائفها باقية، وكل كتل السكربتات تُصرَّف بلا أخطاء
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const dl = fs.readFileSync(path.join(DIR, 'design-lab.html'), 'utf8');
const img = fs.readFileSync(path.join(DIR, 'design-lab-images.html'), 'utf8');

// ── ٤أ) كل كتل السكربتات في المختبرين تُصرَّف بلا أخطاء نحوية ──
for (const [f, s] of [['design-lab.html', dl], ['design-lab-images.html', img]]) {
  const blocks = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  ck(blocks.length >= 3, `${f}: ٣ كتل سكربتات على الأقل (${blocks.length})`);
  let bad = '';
  for (const b of blocks) { try { new vm.Script(b); } catch (e) { bad += ' | ' + e.message; } }
  ck(!bad, `${f}: كل السكربتات سليمة نحوياً${bad}`);
}

// ── ١) إعادة الترتيب بالسحب + إعادة التسمية ──
for (const [f, s, rowSel] of [['design-lab.html', dl, 'li.lay'], ['design-lab-images.html', img, 'li.st']]) {
  ck(/\.lay\.drag\{opacity:\.45\}/.test(s) || /\.st\.drag\{opacity:\.45\}/.test(s), `${f}: تنسيق السحب (opacity .45)`);
  ck(new RegExp(`\\.${rowSel.split('.')[1]}\\.drop-on\\{box-shadow:inset 0 0 0 2px var\\(--accent\\)\\}`).test(s), `${f}: تنسيق موضع الإفلات (drop-on)`);
  ck(s.includes("addEventListener('pointerdown'") && s.includes("addEventListener('pointermove'") && s.includes("addEventListener('pointerup'"), `${f}: أحداث المؤشر للسحب (pointerdown/move/up)`);
  ck(s.includes('setPointerCapture'), `${f}: يلتقط المؤشر أثناء السحب (لمس وماوس)`);
  ck(s.includes("addeventlistener('dblclick'") || s.includes("addEventListener('dblclick'"), `${f}: النقر المزدوج يعيد التسمية`);
  ck(s.includes('function startRename('), `${f}: دالة إعادة التسمية موجودة`);
  ck(s.includes('function moveLayerTo('), `${f}: دالة نقل الطبقة موجودة`);
  ck(s.includes(`rows=()=>[...ul.querySelectorAll('${rowSel}')]`), `${f}: صفوف القائمة تُقرأ بالمعرّف الصحيح ${rowSel}`);
  ck(s.includes('Math.hypot(e.clientX-g.x, e.clientY-g.y)<8'), `${f}: عتبة السحب 8px (لا يتحرك بتة نقرة)`);
  ck(s.includes('quiet=true'), `${f}: النقرة بعد السحب لا تغيّر التحديد`);
  ck(s.includes('nm-edit'), `${f}: حقل التسمية داخل القائمة`);
  ck(/\.in\.nm-edit\{width:100%;min-width:0;box-sizing:border-box;text-align:inherit\}/.test(s), `${f}: تنسيق حقل التسمية بلا عروض ثابتة`);
}
ck(dl.includes('li.dataset.id=l.id;ul.append(li);'), 'design-lab: صف الطبقة يحمل data-id');
ck(img.includes("li.dataset.id=q.id;b.dataset.f=q.id+'n';"), 'design-lab-images: صف الطبقة يحمل data-id');
ck(dl.includes("if(!m)nm.title='اسحب لإعادة الترتيب، وانقر مرتين لإعادة التسمية';"), 'design-lab: تلميح السحب وإعادة التسمية على اسم الطبقة');
ck(dl.includes('moveLayer:moveLayerTo'), 'design-lab: moveLayer مكشوف للاختبار (HatDesignLab)');
ck(img.includes('moveLayer:moveLayerTo'), 'design-lab-images: moveLayer مكشوف للاختبار (HatImageLab)');
ck(!/overflow-x\s*:\s*hidden/i.test(dl) && !/overflow-x\s*:\s*hidden/i.test(img), 'لا overflow-x:hidden في المختبرين');
ck(dl.includes('.pro{--tap:44px;') && img.includes('.pro{--tap:44px;'), 'أهداف اللمس 44px باقية');
ck(dl.includes('const li=el(\'li\', {className:\'lay\'') && /li\.dataset\.id=l\.id;ul\.append\(li\);/.test(dl), 'design-lab: القائمة أُعيدت لبناء li مباشرة');

// ── ٢) اتجاه النص ──
ck(dl.includes("pickF(t, 'اتجاه النص', [['', 'تلقائي'], ['rtl', 'من اليمين'], ['ltr', 'من اليسار']], ...tx('dir', ''));"), 'design-lab: حقل اتجاه النص في لوحة الخصائص (تلقائي/يمين/يسار)');
ck(dl.includes("const x=l.text, rtl=x.dir?x.dir==='rtl':isRtl(x.content)"), 'design-lab: الرسم العادي يحترم x.dir');
ck(dl.includes("rtl = x.dir ? x.dir === 'rtl' : isRtl(x.content)"), 'design-lab: الرسم الغني (pro) يحترم x.dir');
ck(dl.includes("if (r.dir === 'rtl' || r.dir === 'ltr') o.dir = r.dir;"), 'design-lab: okT يحفظ dir عند الحفظ وإعادة الفتح');
ck(!dl.includes("x.dir ? x.dir === 'rtl' : isRtl(x.content), al = x.align, lh") === false, 'design-lab: نفس المنطق في textGeom');

// ── ٣) محاكاة منطق إعادة الترتيب (نفس الكود المستخرج من الصفحة) ──
function extractFn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return null;
  let d = 0, j = src.indexOf('{', i);
  const start = i;
  for (let k = j; k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}') { d--; if (d === 0) return src.slice(start, k + 1); }
  }
  return null;
}
{
  const fn = extractFn(dl, 'moveLayerTo');
  ck(!!fn, 'design-lab: استُخرجت moveLayerTo');
  const mk = () => ({ page: { layers: [{ id: 'a', clip: null }, { id: 'b', clip: null }, { id: 'c', clip: null }] }, commits: 0, sel: [] });
  const run = st => { st.ctx = { page: st.page, sel: st.sel, byId: id => st.page.layers.find(l => l.id === id), tidy: a => a, commit: () => { st.commits++; }, Math }; vm.createContext(st.ctx); vm.runInContext(fn, st.ctx); return st.ctx; };
  let st = mk(), c = run(st);
  ck(c.moveLayerTo('c', 'a') === true && st.page.layers.map(l => l.id).join('') === 'cab', 'design-lab: سحب أعلى طبقة على أسفل واحدة ينقلها للأسفل (c a b)');
  ck(st.commits === 1 && c.sel[0] === 'c', 'design-lab: النقل يعمل commit ويحدد الطبقة المنقولة');
  st = mk(); c = run(st);
  ck(c.moveLayerTo('a', 'c') === true && st.page.layers.map(l => l.id).join('') === 'bca', 'design-lab: سحب الأسفل إلى الأعلى يضعه فوق الهدف (b c a)');
  st = mk(); c = run(st);
  ck(c.moveLayerTo('c', 'b') === true && st.page.layers.map(l => l.id).join('') === 'acb', 'design-lab: سحب الأعلى على الوسط يضعه مكانه (a c b)');
  st = mk(); c = run(st);
  ck(c.moveLayerTo('a', 'a') === false && st.commits === 0, 'design-lab: النقل إلى نفسها مرفوض');
  st = mk(); st.page.layers[0].clip = 'm'; c = run(st);
  ck(c.moveLayerTo('a', 'b') === false, 'design-lab: لا نقل بين مجموعتي قناع مختلفتين');
  st = mk(); st.page.layers[1].locked = true; c = run(st);
  ck(c.moveLayerTo('b', 'a') === false, 'design-lab: الطبقة المقفلة لا تُنقل');
}
{
  const fn = extractFn(img, 'moveLayerTo');
  ck(!!fn, 'design-lab-images: استُخرجت moveLayerTo');
  const mk = () => ({ project: { items: [{ id: 'a', name: 'أ' }, { id: 'b', name: 'ب' }, { id: 'c', name: 'ج' }] }, commits: 0, sel: [] });
  const run = st => { st.ctx = { project: st.project, sel: st.sel, commit: () => { st.commits++; }, Math }; vm.createContext(st.ctx); vm.runInContext(fn, st.ctx); return st.ctx; };
  let st = mk(), c = run(st);
  ck(c.moveLayerTo('c', 'a') === true && st.project.items.map(l => l.id).join('') === 'cab', 'design-lab-images: سحب أعلى طبقة على أسفلها ينقلها للأسفل (c a b)');
  ck(st.commits === 1 && c.sel[0] === 'c', 'design-lab-images: النقل يعمل commit ويحدد الطبقة المنقولة');
  st = mk(); c = run(st);
  ck(c.moveLayerTo('a', 'c') === true && st.project.items.map(l => l.id).join('') === 'bca', 'design-lab-images: سحب الأسفل للأعلى يضعه فوق الهدف (b c a)');
  st = mk(); c = run(st);
  ck(c.moveLayerTo('c', 'b') === true && st.project.items.map(l => l.id).join('') === 'acb', 'design-lab-images: سحب الأعلى على الوسط يضعه مكانه (a c b)');
  st = mk(); st.project.items[1].locked = true; c = run(st);
  ck(c.moveLayerTo('b', 'a') === false, 'design-lab-images: الطبقة المقفلة لا تُنقل');
}

// ── ٤ب) الأدوات باقية (نفس قوائم اختبار r3) ──
const toolDl = ['xDirect', 'xPoly', 'xStar', 'xShape', 'xArrow', 'xPencil', 'xBrush', 'xErase', 'xCut', 'xKnife', 'xPara', 'bImage', 'xDrop', 'xGrad', 'xRuler', 'xHand', 'xZoom'];
const toolImg = ['bAdd', 'bMove', 'bArea', 'xEll', 'xLasso', 'xPoly', 'xWand', 'xQuick', 'bMask', 'bBrush', 'xErase', 'xBucket', 'xGrad', 'bStamp', 'xHeal', 'xDodge', 'xBurn', 'xSponge', 'xBlur', 'xSharp', 'xSmudge', 'xLiq', 'bCrop', 'xPersp', 'xDrop', 'xText', 'xShape', 'xHand', 'xZoom'];
ck(toolDl.every(id => dl.includes(`'${id}'`) || dl.includes(`id="${id}"`)), 'design-lab: كل أدوات الشريط باقية');
ck(toolImg.every(id => img.includes(`'${id}'`) || img.includes(`id="${id}"`)), 'design-lab-images: كل أدوات الشريط باقية');
for (const id of ['bUndo', 'bRedo', 'bMenu', 'bTheme', 'pname', 'layList', 'bMulti', 't-props', 'glList', 'pgPreset', 'dMenu', 'fileJson']) ck(dl.includes(`id="${id}"`), `design-lab: العنصر #${id} باقٍ`);
for (const id of ['bUndo', 'bRedo', 'bMenu', 'bTheme', 'bBefore', 'pname', 'laList', 'multi', 't-props', 'dMenu', 'fileJson', 'xType', 'xQ']) ck(img.includes(`id="${id}"`), `design-lab-images: العنصر #${id} باقٍ`);
ck(!/<script\s+src=/i.test(dl) && !/<script\s+src=/i.test(img), 'لا سكربتات خارجية أُضيفت للمختبرين');
ck(!/fonts\.googleapis|https?:\/\/[^"']*\.(css|js)/.test(dl.slice(0, 20000)) && !/fonts\.googleapis/.test(img), 'لا روابط خارجية جديدة');

console.log((fails ? '❌' : '✅') + ` test_v1680_r6_lab_phase1: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
