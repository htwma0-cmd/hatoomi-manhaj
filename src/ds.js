/* ============================================================
   Hatoomi UI layer v2 (DS) — سكربت مساعد اختياري، بلا أي تبعية.

   يوضع في أي صفحة مستقلة بجانب ds.css:
     <link rel="stylesheet" href="/ds.css">
     <script src="/ds.js" defer></script>

   ماذا يفعل (وما لا يفعله):
   - ds-homebar: حين تُفتح الصفحة خارج iframe (متصفح/اختصار/PWA) يضيف رابط
     «حتومي» للعودة إلى الرئيسية في أول <main> — وداخل iframe لا يضيف شيئاً
     لأن التطبيق نفسه يوفّر زر الرجوع.
     لإيقافه في صفحة: data-ds-nohome على <html>.
   - DS.theme: قراءة/ضبط الفاتح والداكن (يُحفظ في hatoomi.ds.theme) ويطبّق
     data-theme على <html> — لا يغيّر شيئاً تلقائياً إن كانت الصفحة تتبع
     النظام بوسيط CSS فقط.
   - DS.toast(text, ms): تنبيه عائم بـ aria-live ثم يختفي.
   - لا يلمس أي عنصر قائم، ولا يقرأ ولا يكتب أي بيانات تطبيق.
   ============================================================ */
(function () {
  'use strict';
  if (window.DS) return;

  var THEME_KEY = 'hatoomi.ds.theme';
  var root = document.documentElement;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function mq() { try { return window.matchMedia('(prefers-color-scheme: dark)'); } catch (e) { return null; } }

  var theme = {
    get: function () { var v = lsGet(THEME_KEY); return (v === 'light' || v === 'dark') ? v : null; },
    system: function () { var m = mq(); return !!(m && m.matches); },
    effective: function () { var t = theme.get(); return t || (theme.system() ? 'dark' : 'light'); },
    set: function (mode) {
      if (mode === 'light' || mode === 'dark') { lsSet(THEME_KEY, mode); root.setAttribute('data-theme', mode); root.style.colorScheme = mode; }
      else { try { localStorage.removeItem(THEME_KEY); } catch (e) {} root.removeAttribute('data-theme'); root.style.colorScheme = theme.system() ? 'dark' : 'light'; }
      return theme.effective();
    },
    toggle: function () { return theme.set(theme.effective() === 'dark' ? 'light' : 'dark'); }
  };
  try {
    var st = theme.get();
    if (st) { root.setAttribute('data-theme', st); root.style.colorScheme = st; }
    else if (root.hasAttribute('data-theme') && root.getAttribute('data-theme') !== 'light') { root.style.colorScheme = root.getAttribute('data-theme'); }
    var m = mq();
    if (m && m.addEventListener) m.addEventListener('change', function () { if (!theme.get() && !root.hasAttribute('data-theme')) root.style.colorScheme = theme.system() ? 'dark' : 'light'; });
  } catch (e) {}

  var HOUSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>';

  function isIndexPath() {
    var p = location.pathname || '/';
    return p === '/' || /\/index\.html?$/.test(p);
  }

  function addHome() {
    if (window.top !== window.self) return false;            /* داخل iframe: التطبيق يوفّر الرجوع */
    if (root.hasAttribute('data-ds-nohome')) return false;
    var head = document.head;
    if (head && !head.querySelector('link[href="/ds.css"],link[href$="/ds.css"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/ds.css'; head.appendChild(l);
    }
    if (isIndexPath()) return false;
    if (document.querySelector('.ds-homebar')) return true;
    var bar = document.createElement('div');
    bar.className = 'ds-homebar';
    var a = document.createElement('a');
    a.className = 'ds-home';
    a.href = '/';
    a.setAttribute('aria-label', 'العودة إلى حتومي');
    a.innerHTML = HOUSE + '<span>حتومي</span>';
    bar.appendChild(a);
    var main = document.querySelector('main') || document.body;
    if (main && main.firstChild) main.insertBefore(bar, main.firstChild);
    else if (main) main.appendChild(bar);
    return true;
  }

  var toastEl = null, toastTimer = 0;
  function toast(text, ms) {
    if (!text) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'ds-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.appendChild(document.createElement('span'));
      document.body.appendChild(toastEl);
    }
    toastEl.firstChild.textContent = String(text);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (toastEl && toastEl.parentNode) toastEl.parentNode.removeChild(toastEl); toastEl = null; }, ms || 2600);
  }

  function boot() { addHome(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.DS = { version: '2.0', theme: theme, toast: toast, homeLink: addHome };
})();

/* ============================================================
   Hatoomi UI layer v3 — سكربت مساعد (فوق ds.js v2 بلا تعديل دواله)

   يضيف:
   - فئة html.ds-v3 (تربط متغيّرات الصفحة برموز DS الجديدة) مع
     ds-v3-autodark للصفحات التي تتبع نظام الجهاز أصلاً. إيقافها:
     data-ds-nov3 على <html>.
   - زر تبديل الثيم داخل شريط «حتومي» العلوي (خارج التطبيق).
   - DS.tabs: تبويبات ARIA بلوحة المفاتيح (RTL/LTR).
   - DS.dialog / DS.confirm: حوار موحّد، والتركيز الافتراضي على «إلغاء».
   - [data-ds-confirm]: تأكيد للأفعال الحساسة قبل تنفيذ الضغطة.
   - details.ds-menu: إغلاق بالنقر خارجها أو Escape.
   - DS.toast(text, ms, kind): نوع للتنبيه العائم (success/danger/warning/info).
   - [data-ds-side-toggle]: طيّ الشريط الجانبي في الشل (يُحفظ في hatoomi.ds.sidebar).
   لا يقرأ ولا يكتب أي بيانات تطبيق، ولا يلمس منطق الصفحات.
   ============================================================ */
;(function () {
  'use strict';
  var DS = window.DS;
  if (!DS || DS.v3) return;
  var root = document.documentElement;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- 1) ربط رموز DS بالصفحة ---------- */
  var AUTODARK = /^\/(adhkar|secretary|cards-engine|german-trainer|english-trainer|english-games|tajweed-audit|sync-demo|design-lab-layout|design-lab-motion|design-lab-video|design-lab-3d)\.html$/;
  function applyThemeLayer() {
    if (root.hasAttribute('data-ds-nov3')) return;
    root.classList.add('ds-v3');
    var p = (location.pathname || '/').toLowerCase();
    if (AUTODARK.test(p)) root.classList.add('ds-v3-autodark');
  }

  /* ---------- 2) تبديل الثيم في الشريط العلوي ---------- */
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  function enhanceBar() {
    var bar = document.querySelector('.ds-homebar');
    if (!bar || bar.querySelector('.ds-theme-toggle')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-home ds-theme-toggle';
    btn.setAttribute('aria-label', 'تبديل الوضع الفاتح والداكن');
    btn.addEventListener('click', function () {
      DS.theme.toggle();
      paintToggle();
    });
    function paintToggle() {
      var dark = DS.theme.effective() === 'dark';
      btn.innerHTML = (dark ? SUN : MOON) + '<span>' + (dark ? 'فاتح' : 'داكن') + '</span>';
    }
    paintToggle();
    bar.appendChild(btn);
  }

  /* ---------- 3) تبويبات ARIA ---------- */
  function initTabs(scope) {
    var lists = (scope || document).querySelectorAll('.ds-tabs, [data-ds-tabs]');
    for (var i = 0; i < lists.length; i++) {
      if (lists[i].__dsTabs) continue;
      lists[i].__dsTabs = true;
      wireTablist(lists[i]);
    }
  }
  function wireTablist(list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    function select(tab, focus) {
      tabs.forEach(function (t, idx) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        var id = t.getAttribute('aria-controls');
        var panel = id ? document.getElementById(id) : null;
        if (panel) panel.hidden = !on;
        if (on && focus) t.focus();
      });
    }
    tabs.forEach(function (t, idx) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var rtl = (root.dir || root.getAttribute('dir') || '') === 'rtl';
        var k = e.key, next = -1;
        if (k === 'ArrowRight') next = rtl ? idx - 1 : idx + 1;
        else if (k === 'ArrowLeft') next = rtl ? idx + 1 : idx - 1;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = tabs.length - 1;
        if (next < 0 || k.indexOf('Arrow') !== 0 && k !== 'Home' && k !== 'End') return;
        e.preventDefault();
        next = (next + tabs.length) % tabs.length;
        select(tabs[next], true);
      });
    });
    var cur = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    select(cur, false);
  }

  /* ---------- 4) حوارات ---------- */
  function buildDialog() {
    var d = document.createElement('dialog');
    d.className = 'ds-dialog';
    var head = document.createElement('div'); head.className = 'ds-dialog-head';
    var title = document.createElement('h2'); title.className = 'ds-dialog-title'; title.id = 'ds-dlg-title';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'ds-iconbtn'; x.setAttribute('aria-label', 'إغلاق');
    x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    head.appendChild(title); head.appendChild(x);
    var body = document.createElement('div'); body.className = 'ds-dialog-body';
    var foot = document.createElement('div'); foot.className = 'ds-dialog-foot';
    d.appendChild(head); d.appendChild(body); d.appendChild(foot);
    d.setAttribute('aria-labelledby', 'ds-dlg-title');
    document.body.appendChild(d);
    return { d: d, title: title, body: body, foot: foot, close: x };
  }
  function openDialog(opts) {
    opts = opts || {};
    var box = buildDialog();
    box.title.textContent = opts.title || 'تأكيد';
    box.body.innerHTML = '';
    if (opts.text) {
      var p = document.createElement('p'); p.style.margin = '0'; p.textContent = opts.text; box.body.appendChild(p);
    }
    return new Promise(function (resolve) {
      var done = false;
      function finish(val) { if (done) return; done = true; try { box.d.close(); } catch (e) {} box.d.remove(); resolve(val); }
      var cancel = document.createElement('button');
      cancel.type = 'button'; cancel.className = 'ds-btn'; cancel.setAttribute('data-kind', 'ghost');
      cancel.textContent = opts.cancelLabel || 'إلغاء';
      var ok = document.createElement('button');
      ok.type = 'button'; ok.className = 'ds-btn'; ok.setAttribute('data-kind', 'primary');
      if (opts.danger) { ok.setAttribute('data-kind', 'danger'); ok.setAttribute('data-fill', '1'); }
      ok.textContent = opts.okLabel || 'تأكيد';
      box.foot.appendChild(cancel); box.foot.appendChild(ok);
      cancel.addEventListener('click', function () { finish(false); });
      ok.addEventListener('click', function () { finish(true); });
      box.close.addEventListener('click', function () { finish(false); });
      box.d.addEventListener('cancel', function (e) { e.preventDefault(); finish(false); });
      box.d.addEventListener('click', function (e) { if (e.target === box.d) finish(false); });
      if (typeof box.d.showModal === 'function') box.d.showModal(); else box.d.setAttribute('open', '');
      /* الإجراءات الحساسة: التركيز يبدأ على «إلغاء» */
      try { cancel.focus(); } catch (e) {}
    });
  }

  /* ---------- 5) تأكيد الأفعال الحساسة ---------- */
  function initConfirm() {
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-ds-confirm]') : null;
      if (!el || el.__dsOk) return;
      e.preventDefault();
      e.stopPropagation();
      var msg = el.getAttribute('data-ds-confirm') || 'تأكيد الإجراء؟';
      var danger = el.hasAttribute('data-ds-danger');
      openDialog({ title: el.getAttribute('data-ds-confirm-title') || 'تأكيد', text: msg, okLabel: el.getAttribute('data-ds-confirm-ok') || 'تأكيد', danger: danger })
        .then(function (yes) { if (yes) { el.__dsOk = true; try { el.click(); } finally { setTimeout(function () { el.__dsOk = false; }, 0); } } });
    }, true);
  }

  /* ---------- 6) قوائم details ---------- */
  function initMenus() {
    var menus = document.querySelectorAll('details.ds-menu');
    for (var i = 0; i < menus.length; i++) {
      (function (m) {
        m.addEventListener('toggle', function () {
          if (!m.open) return;
          for (var j = 0; j < menus.length; j++) if (menus[j] !== m && menus[j].open) menus[j].open = false;
        });
      })(menus[i]);
    }
    document.addEventListener('click', function (e) {
      for (var i = 0; i < menus.length; i++) {
        if (menus[i].open && !menus[i].contains(e.target)) menus[i].open = false;
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      for (var i = 0; i < menus.length; i++) {
        if (menus[i].open) {
          menus[i].open = false;
          var s = menus[i].querySelector('summary');
          if (s) try { s.focus(); } catch (err) {}
        }
      }
    });
  }

  /* ---------- 7) الشريط الجانبي في الشل ---------- */
  function initShells() {
    var shells = document.querySelectorAll('[data-ds-shell]');
    for (var i = 0; i < shells.length; i++) {
      (function (sh) {
        var saved = lsGet('hatoomi.ds.sidebar');
        if (saved === 'collapsed') sh.setAttribute('data-collapsed', 'true');
        sh.querySelectorAll('[data-ds-side-toggle]').forEach(function (b) {
          b.addEventListener('click', function () {
            var wide = false;
            try { wide = window.matchMedia('(min-width:1024px)').matches; } catch (e) {}
            if (wide) {
              var c = sh.getAttribute('data-collapsed') === 'true';
              if (c) sh.removeAttribute('data-collapsed'); else sh.setAttribute('data-collapsed', 'true');
              lsSet('hatoomi.ds.sidebar', c ? 'open' : 'collapsed');
              b.setAttribute('aria-expanded', c ? 'true' : 'false');
            } else {
              var o = sh.getAttribute('data-nav') === 'open';
              if (o) sh.removeAttribute('data-nav'); else sh.setAttribute('data-nav', 'open');
              b.setAttribute('aria-expanded', o ? 'false' : 'true');
            }
          });
        });
        var scrim = sh.querySelector('.ds-scrim');
        if (scrim) scrim.addEventListener('click', function () { sh.removeAttribute('data-nav'); });
      })(shells[i]);
    }
  }

  /* ---------- 8) أنواع التنبيه العائم ---------- */
  var baseToast = DS.toast;
  function toastKind(text, ms, kind) {
    baseToast(text, ms);
    var el = document.querySelector('.ds-toast');
    if (el && kind) el.setAttribute('data-kind', kind);
  }

  /* ---------- التهيئة ---------- */
  applyThemeLayer();
  function boot() {
    applyThemeLayer();
    enhanceBar();
    initTabs(document);
    initConfirm();
    initMenus();
    initShells();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  DS.toast = toastKind;
  DS.dialog = openDialog;
  DS.confirm = function (opts) { return openDialog(Object.assign({ title: 'تأكيد' }, opts || {})); };
  DS.tabs = initTabs;
  DS.v3 = { version: '3.0', themeLayer: applyThemeLayer, toast: toastKind };
})();

/* ============================================================
   Hatoomi UI layer v4 — تفعيل طبقة الإنتاج (فوق v2+v3 بلا تعديل)
   يضيف على <html> الصنف ds-v4 وصنف الصفحة ds-v4-<name> (مثل
   ds-v4-adhkar · ds-v4-lab-layout) حتى تعمل قواعد v4 فقط على
   الصفحة المعنية. لا يقرأ ولا يكتب أي بيانات ولا يلمس أي عنصر.
   إيقافه لصفحة: data-ds-nov4 على <html>.
   ============================================================ */
;(function () {
  'use strict';
  var root = document.documentElement;
  if (!root || !root.classList) return;
  try { if (root.hasAttribute('data-ds-nov4')) return; } catch (e) {}
  var NAME = [
    [/design-lab-layout/i, 'lab-layout'],
    [/design-lab-motion/i, 'lab-motion'],
    [/design-lab-video/i, 'lab-video'],
    [/design-lab-3d/i, 'lab-3d'],
    [/design-lab-images/i, 'lab-images'],
    [/design-lab/i, 'lab'],
    [/adhkar/i, 'adhkar'],
    [/cards-engine/i, 'cards'],
    [/secretary/i, 'secretary'],
    [/german/i, 'german'],
    [/english/i, 'english'],
    [/makharij/i, 'makharij'],
    [/tajweed/i, 'tajweed'],
    [/sync-demo/i, 'sync']
  ];
  var path = '';
  try { path = String(location.pathname || ''); } catch (e) {}
  var name = 'page';
  for (var i = 0; i < NAME.length; i++) {
    if (NAME[i][0].test(path)) { name = NAME[i][1]; break; }
  }
  root.classList.add('ds-v4');
  root.classList.add('ds-v4-' + name);
  /* r23: صفحة فيها شريط سفلي ثابت؟ (لضبط padding-bottom للمحتوى في ds.css) */
  try {
    var navs = document.querySelectorAll('nav');
    for (var n = 0; n < navs.length; n++) {
      var cs = window.getComputedStyle ? getComputedStyle(navs[n]) : null;
      if (cs && cs.position === 'fixed') { root.classList.add('ds-hasnav'); break; }
    }
  } catch (e) {}
  if (name.indexOf('lab') === 0) root.classList.add('ds-v4-lab');
  window.DS = window.DS || {};
  window.DS.v4 = { version: '4.0', page: name };
})();
