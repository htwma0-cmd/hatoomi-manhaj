// اختبارات ١.٧.٠ (F3 + F4) — زر «تحديث جديد جاهز» + مدير النوافذ (Escape · رجوع أندرويد · التركيز · role=dialog)
// F3: الزر لا يظهر إلا عند وجود registration.waiting فعليًا، ويختفي عند فتح نافذة/قائمة، وz-index أقل من النوافذ، وزر إغلاق، وبلا لمس skipWaiting في sw.js.
// F4: pushState عند فتح النافذة · popstate يغلق الأعلى بدل الخروج · Escape يغلق النافذة النشطة فقط · role=dialog/aria-modal · حبس التركيز وإعادته.
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const desk = fs.readFileSync(DIR + '/desktop.js', 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// ─────────── F3: زر التحديث ───────────
ck(!html.includes("if(!document.getElementById('swUpdBtn')){ var b=document.createElement('button')"), 'F3: controllerchange لا يُنشئ الزر من أول زيارة');
ck(html.includes('swUpdReg.waiting && navigator.serviceWorker && navigator.serviceWorker.controller'), 'F3: الزر مشروط بوجود registration.waiting فعلي مع controller');
ck(html.includes("reg.addEventListener('updatefound'") && html.includes("addEventListener('statechange', swUpdSync)"), 'F3: المتابعة عبر updatefound وstatechange');
ck(html.includes('z-index:85;display:none'), 'F3: z-index 85 أقل من طبقة النوافذ (.sheet-bg = 100) والزر مخفي ابتداءً');
ck(!html.includes('z-index:999;padding:10px 16px;border-radius:999px;border:1px solid #2ec495'), 'F3: أزيل z-index:999 القديم');
ck(html.includes("x.id='swUpdClose'") && html.includes("x.setAttribute('aria-label','إغلاق إشعار التحديث')"), 'F3: زر إغلاق منفصل للإشعار');
ck(html.includes("swUpdReg.waiting.postMessage({type:'SKIP_WAITING'})") && html.includes("addEventListener('controllerchange', updGo)"), 'F3: زر التحديث يوقظ الـSW المنتظر ثم يعيد التحميل عند controllerchange');
ck(html.includes('swUpdDialogOpen') && html.includes(".sheet-bg,[data-hatdlg],dialog[open]") && html.includes("contains('desk-open')"), 'F3: يختفي عند فتح نافذة/قائمة (ورقة · HatDlg · قائمة الجوال)');
ck(html.includes("document.addEventListener('hatdlgchange', swUpdSync)"), 'F3: يتابع تغيّر النوافذ عبر حدث hatdlgchange');
ck(sw.includes('await self.skipWaiting()') && sw.includes("d.type === 'SKIP_WAITING'"), 'F3: sw.js لم يُلمس (skipWaiting كما هو)');
ck(sw.includes("const SHELL_VER = 'hatoomi-shell-v1.6.8'") && sw.includes("const APP_VER = 'v1.6.8'"), 'F3: sw.js صار v1.6.8');

// ─────────── F4: مدير النوافذ (ثوابت) ───────────
ck(!html.includes("state.menuOpen || state.goOpen || state.indexOpen || state.pageSheet || state.sheet || (state.srsR && state.srsR.open)"), 'F4: أزيل مستمع Escape القديم (كان يختصر عبر H.back)');
ck((html.match(/__hatDlgPopGuard/g) || []).length >= 4, 'F4: حرّاس popstate الثلاثة موجودون (مسارات · TV · توجيه)');
ck(html.includes('window.__hatWinMgr') && html.includes('window.__hatDlgSync') && html.includes('window.__hatDlgPopGuard'), 'F4: مدير النوافذ مسجّل على window');
ck(html.includes("history.pushState(st, '', hwUrl())") && html.includes('{ __ht:1, __hdlg:id }'), 'F4: pushState بمدخل لكل نافذة (__hdlg)');
ck(html.includes("d.setAttribute('data-hatdlg', '1')"), 'F4: HatDlg معلَّم data-hatdlg');
ck(html.includes('function hwTrapTab') && html.includes('function hwFocusFirst') && html.includes('function hwRestoreFocus'), 'F4: حبس تركيز Tab + تركيز أول عنصر + إعادة التركيز للعنصر المُرسِل');
ck(html.includes("document.addEventListener('click', function(e){") && html.includes('hwOpenerKey=hwPath(t)'), 'F4: حفظ العنصر المُرسِل (زر/رابط) قبل الفتح');
ck(html.includes("id:'drawer'") && html.includes("id:'hatdlg'") && html.includes("id:'menu'") && html.includes("id:'vc'"), 'F4: سجل النوافذ يضم القائمة (drawer) وخيارات المصحف (menu) والأوامر الصوتية (vc) وHatDlg');
ck(desk.includes('window.__hatDlgSync && window.__hatDlgSync()'), 'F4: قائمة الجوال (desktop.js) تُبلّغ المدير عند الفتح/الإغلاق');

// ترتيب السجل: القائمة قبل خيارات المصحف قبل الأوامر الصوتية (الأخير = الأعلى)
const iMenu = html.indexOf("{ id:'menu'");
const iVc = html.indexOf("{ id:'vc'");
const iDrawer = html.indexOf("{ id:'drawer'");
const iHat = html.indexOf("{ id:'hatdlg'");
ck(iMenu > 0 && iVc > iMenu && iDrawer > iVc && iHat > iDrawer, 'F4: ترتيب الطبقات (menu ← vc ← drawer ← hatdlg = الأعلى آخرًا)');

// ─────────── F4: اختبار تشغيلي بمحاكاة DOM + history وهمي ───────────
const hist = {
  _stack: [{ __ht: 1, d: 0, s: { v: 'home', q: 'mushaf', m: 'page', p: 1, c: 0, o: {} } }],
  _i: 0,
  backs: 0,
  get state() { return this._stack[this._i] || null; },
  pushState(st) {
    this._stack = this._stack.slice(0, this._i + 1);
    this._stack.push(st ? JSON.parse(JSON.stringify(st)) : null);
    this._i++;
  },
  replaceState(st) { this._stack[this._i] = st ? JSON.parse(JSON.stringify(st)) : null; },
  back() { if (this._i > 0) { this._i--; this.backs++; } },
};
globalThis.history = hist;
hist.replaceState = hist.replaceState.bind(hist);
hist.pushState = hist.pushState.bind(hist);
hist.back = hist.back.bind(hist);

const A = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v1.6.8' });
ck(!A.evalError, 'app loads: ' + (A.evalError || ''));
const api = A.api, s = api.state, H = api.H;
s.unlocked = true; s.view = 'home'; s.qtab = 'mushaf'; s.qmode = 'page';
api.render();

// role=dialog + aria-modal على أوراق التطبيق (نصّيًا في مخرَج overlayHtml)
s.view = 'quran'; s.qtab = 'mushaf'; s.menuOpen = true;
const menuHtml = api.overlayHtml();
ck(menuHtml.includes('role="dialog" aria-modal="true"'), 'F4: ورقة خيارات المصحف تحمل role=dialog وaria-modal=true');
s.menuOpen = false; s.vc = { open: true, listening: false, heard: '', interim: '', err: '', result: null };
const vcHtml = api.overlayHtml();
ck(/class="sheet vc-sheet"[^>]*role="dialog"[^>]*aria-modal="true"/.test(vcHtml) || (vcHtml.includes('vc-sheet') && vcHtml.includes('aria-modal="true"')), 'F4: ورقة الأوامر الصوتية تحمل aria-modal=true');
s.vc = { open: false };

// فتح نافذة → pushState بمدخل __hdlg
api.render();
const baseLen = hist._stack.length;
const baseIdx = hist._i;
H.openMenu();
ck(s.menuOpen === true, 'F4: openMenu فتحت النافذة');
ck(hist._stack.length === baseLen + 1 && hist.state && hist.state.__hdlg === 'menu', 'F4: الفتح أضاف مدخل history عليه __hdlg=menu');
ck(window.__hatDlgPopGuard({}) === true, 'F4: حارس popstate يحمي المدخل ونافذة مفتوحة');
ck(JSON.stringify(window.__hatWinMgr.list()) === JSON.stringify(['menu']), 'F4: قائمة النوافذ المفتوحة = [menu]');

// زر الرجوع (popstate): الحارس يمنع معالجات التطبيق، ثم المدير يغلق الأعلى فقط دون زيادة مدخلات
hist.back();
window.__hatWinMgr.onPop({ state: hist.state });
ck(s.menuOpen === false, 'F4: popstate أغلق النافذة بدل الخروج من الصفحة');
ck(hist._i === baseIdx, 'F4: الرجوع لم يخلّف مدخلات إضافية (المؤشر عاد لمكانه)');

// فتح ثم إغلاق بالزر (✕): يجب أن يُسحب مدخل التاريخ الذي أضفناه
H.openMenu();
ck(hist._stack.length === baseLen + 1, 'F4: فتح ثانٍ أضاف مدخلًا');
H.closeMenu();
ck(s.menuOpen === false, 'F4: closeMenu أغلقت');
ck(hist._i === baseIdx && hist.backs === 2, 'F4: الإغلاق بالزر سحب مدخلنا من history (history.back مرة واحدة)');
window.__hatWinMgr.onPop({ state: hist.state }); // استهلاك popstate الذي سببناه

// نوافذ متداخلة: قائمة + أوامر صوتية → الأعلى أولًا
H.openMenu();
H.vcOpen();
ck(s.menuOpen === true && s.vc && s.vc.open === true, 'F4: فُتحت القائمة ثم الأوامر الصوتية فوقها');
ck(JSON.stringify(window.__hatWinMgr.list()) === JSON.stringify(['menu', 'vc']), 'F4: الطبقات = menu ثم vc (الأعلى vc)');
ck(hist._stack.length === baseLen + 2, 'F4: مدخلان في history للنافذتين');
window.__hatWinMgr.closeTop();
ck(s.vc && s.vc.open === false && s.menuOpen === true, 'F4: closeTop أغلق الأعلى (vc) وأبقى القائمة');
window.__hatWinMgr.onPop({ state: hist.state }); // استهلاك popstate الخاص بالسحب
hist.back();
window.__hatWinMgr.onPop({ state: hist.state });
ck(s.menuOpen === false, 'F4: الرجوع الثاني أغلق القائمة');
ck(hist._i === baseIdx, 'F4: عاد مؤشر سجل التاريخ لأصله');

// Escape يُغلق النافذة النشطة فقط (نفس مسار closeTop في مستمع keydown)
ck(html.includes("if(e.key==='Escape'){") && html.includes('hwCloseTop();') && html.includes("if(top.id==='drawer') return;"), 'F4: Escape يستدعي إغلاق الأعلى فقط، وقائمة الجوال تدير مفاتيحها بنفسها');

console.log(fails ? `❌ test_v1700_f3f4: ${oks} ok, ${fails} fail` : `✅ test_v1700_f3f4: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
