// اختبارات v1.6.8-r7 — المرحلة 2 من خطة ChatGPT: حماية المشاريع
// ١) نسخ تلقائية دوّارة (٣ نسخ · كل ٣ دقائق كحد أقصى · سقف 900k حرف) للاثنين
// ٢) قائمة «استعادة نسخة تلقائية…» في قائمة ملف + نافذة استعادة تعمل (normProject → useProject → commit)
// ٣) عند فشل قراءة آخر حفظ: يرجع لأحدث نسخة تلقائية سليمة بدل البدء من جديد
// ٤) الحفظ التلقائي (400ms) وIndexedDB والـpagehide/visibilitychange والتراجع باقية، ومنطق النسخ يعمل فعلياً
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };
const dl = fs.readFileSync(path.join(DIR, 'design-lab.html'), 'utf8');
const img = fs.readFileSync(path.join(DIR, 'design-lab-images.html'), 'utf8');

for (const [f, s] of [['design-lab.html', dl], ['design-lab-images.html', img]]) {
  // ١) وجود الدوال وربطها
  ck(s.includes('function rollAuto(list, s, at, max){'), `${f}: rollAuto موجودة`);
  ck(s.includes('function autoBackup(s){'), `${f}: autoBackup موجودة`);
  ck(s.includes('function autos(){'), `${f}: autos موجودة`);
  ck(s.includes('function openAutos(){'), `${f}: openAutos موجودة`);
  ck(s.includes("KEY+'.autos'"), `${f}: التخزين بمفتاح .autos`);
  ck(s.includes('now-autoAt<180000'), `${f}: معدل النسخ كل ٣ دقائق`);
  ck(s.includes('s.length>900000'), `${f}: سقف الحجم 900k حرف`);
  ck(s.includes('rollAuto(autos(), s, now, 3)'), `${f}: يحتفظ بآخر ٣ نسخ`);
  ck(s.includes("loadAutos") === false && s.includes('autos()'), `${f}: قراءة النسخ عبر autos()`);
  // الحفظ يستدعي النسخ في المسارين (محلي/IndexedDB)
  ck((s.match(/autoBackup\(s\);/g) || []).length >= 2, `${f}: autoBackup يُستدعى في حفظ localStorage وفي مسار IndexedDB`);
  // القائمة والنافذة
  ck(s.includes("{ t: 'استعادة نسخة تلقائية…', run: () => X.openAutos() }"), `${f}: بند القائمة موجود`);
  ck(s.includes("get openAutos(){return openAutos},get autos(){return autos},"), `${f}: openAutos وautos مكشوفان لسكربت pro`);
  ck(s.includes("el('dialog', {id:'dAuto'})") && s.includes("el('h2', {textContent:'استعادة نسخة تلقائية'})"), `${f}: نافذة الاستعادة تُبنى عند الطلب`);
  ck(s.includes('normProject(p)') && (s.includes('pr.project||pr')), `${f}: الاستعادة تمر عبر normProject`);
  ck(s.includes("toast('رجعت النسخة التلقائية. يمكنك التراجع بزر التراجع.')"), `${f}: تأكيد بعد الاستعادة`);
  // ٣) الرجوع للنسخة التلقائية عند فشل قراءة الحفظ
  ck(s.includes('فاسترجعنا أحدث نسخة تلقائية سالمة'), `${f}: loadSaved يجرّب النسخ التلقائية عند فشل القراءة`);
  ck(s.includes("localStorage.setItem(KEY+'.broken', s)"), `${f}: الحفظ التالف يُنقل إلى .broken كما كان`);
  // ٤) الأساس باقٍ
  ck(s.includes('setTimeout(saveNow, 400)'), `${f}: الحفظ التلقائي 400ms باقٍ`);
  ck(s.includes("indexedDB.open('hatoomi-designlab', 1)"), `${f}: IndexedDB باقٍ`);
  ck(s.includes("addEventListener('pagehide',") && s.includes("addEventListener('visibilitychange',"), `${f}: الحفظ عند إخفاء الصفحة/إغلاقها باقٍ`);
  ck(s.includes('MAX_UNDO=50') && s.includes('MAX_SNAPS=5'), `${f}: التراجع 50 واللقطات 5 باقية`);
  ck(!/overflow-x\s*:\s*hidden/i.test(s), `${f}: لا overflow-x:hidden`);
  ck(s.includes('.pro{--tap:44px;'), `${f}: أهداف اللمس 44px باقية`);
}

// محاكاة فعلية: rollAuto + autoBackup بنفس الكود المستخرج
function extractFn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return null;
  const j = src.indexOf('{', i); let d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (d === 0) return src.slice(i, k + 1); } }
  return null;
}
function extractVars(src, from, to) {
  const i = src.indexOf(from); const j = src.indexOf(to, i);
  return i < 0 || j < 0 ? '' : src.slice(i, j);
}
for (const [f, s] of [['design-lab.html', dl], ['design-lab-images.html', img]]) {
  const code = extractFn(s, 'rollAuto') + '\n' + extractFn(s, 'autos') + '\n' + extractVars(s, 'let autoAt=0;', 'function openAutos') + '\n' + extractFn(s, 'autoBackup');
  ck(code.length > 500, `${f}: استُخرج منطق النسخ التلقائي`);
  const store = {};
  let now = 1000000;
  const ctx = {
    KEY: 'k', localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    Date: { now: () => now }, JSON, Array, isFinite, Math, console,
  };
  // rollAuto caps and filters
  ctx.__list = null; vm.createContext(ctx);
  vm.runInContext(code, ctx);
  let L = ctx.rollAuto(null, 'one', 5, 3);
  ck(Array.isArray(L) && L.length === 1 && L[0].s === 'one' && L[0].at === 5, `${f}: rollAuto يبدأ من لا شيء`);
  L = ctx.rollAuto([{ at: 1, s: 'a' }, { at: 2, s: 'b' }, { at: 3, s: 'c' }], 'd', 4, 3);
  ck(L.length === 3 && L.map(x => x.s).join('') === 'bcd', `${f}: rollAuto يحتفظ بآخر ثلاث نسخ فقط`);
  L = ctx.rollAuto([null, { at: 'x', s: 5 }, { at: 9, s: 'ok' }], 'new', 10, 3);
  ck(L.length === 2 && L[0].s === 'ok' && L[1].s === 'new', `${f}: rollAuto يتجاهل المدخلات غير الصالحة`);
  // autoBackup: writes once, throttles within 3 min, rotates, caps size, ignores huge
  ctx.autoBackup('v1');
  ck(JSON.parse(store['k.autos']).length === 1, `${f}: autoBackup كتب أول نسخة`);
  ctx.autoBackup('v1b');
  ck(JSON.parse(store['k.autos']).length === 1, `${f}: لا نسخة ثانية قبل ٣ دقائق`);
  for (let i = 2; i <= 5; i++) { now += 190000; ctx.autoBackup('v' + i); }
  let A = JSON.parse(store['k.autos']);
  ck(A.length === 3 && A.map(x => x.s).join(',') === 'v3,v4,v5', `${f}: بعد ٥ نسخ يبقى آخر ٣ (v3..v5)`);
  now += 190000; ctx.autoBackup('x'.repeat(900001));
  ck(JSON.parse(store['k.autos']).length === 3, `${f}: النص الأكبر من 900k لا يُحفظ`);
  ck(typeof ctx.openAutos === 'undefined', `${f}: openAutos ليست في كتلة المنطق المستخرجة (تُختبر نصياً)`);
}

console.log((fails ? '❌' : '✅') + ` test_v1680_r7_lab_phase2: ${oks} ok, ${fails} fail`);
process.exit(fails ? 1 : 0);
