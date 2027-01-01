/* HATOOMI — shared/lab-options-panel.js
 * لوحة خيارات الأداة: Bottom Sheet على الهاتف · لوحة عائمة بجوار الأداة على المكتب.
 * تقرأ العقد (HatoomiLabToolOptions) وترسم عبر (HatoomiLabOptionsRenderer)،
 * وتحفظ عبر (HatoomiLabPreferences) وتطبّق فوراً عبر adapter الصفحة.
 * الفتح: زر صغير في شريط الخيارات · ضغط مطوّل على الأداة · قائمة السياق · Shift+F10
 * API: open({lab, toolId, anchor, adapter}) · close() · attach(cfg)
 */
(function (global) {
  'use strict';
  var CSS = [
    '.lop-panel{position:fixed;z-index:9000;background:var(--panel,#fff);color:var(--ink,#15241e);border:1px solid var(--line,#c9d2e3);border-radius:16px;box-shadow:0 14px 44px rgba(0,0,0,.18);padding:12px;box-sizing:border-box;max-block-size:min(70vh,560px);overflow:auto;direction:rtl;font-family:inherit}',
    '.lop-panel.lop-sheet{inset-inline:8px;inset-block-end:8px;max-block-size:70vh}',
    '.lop-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-block-end:8px}',
    '.lop-title{font-weight:700;font-size:14.5px;margin:0}',
    '.lop-x{min-inline-size:44px;min-block-size:44px;border:0;border-radius:12px;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer}',
    '.lop-x:focus-visible{outline:2px solid var(--primary,#3559d8);outline-offset:2px}',
    '.lop-foot{display:flex;justify-content:flex-start;gap:8px;margin-block-start:10px;border-block-start:1px solid var(--line,#e3e8f3);padding-block-start:10px}',
    '.lop-reset{min-block-size:44px;padding-inline:14px;border:1px solid var(--line,#c9d2e3);border-radius:12px;background:transparent;color:inherit;font:inherit;cursor:pointer}',
    '.lop-reset:focus-visible{outline:2px solid var(--primary,#3559d8);outline-offset:2px}',
    '.lop-scrim{position:fixed;inset:0;z-index:8999;background:rgba(8,14,20,.28)}'
  ].join('\n');

  var S = { panel: null, scrim: null, anchor: null, lab: null, toolId: null, adapter: null, lastFocus: null };

  function doc() { return global.document; }
  function ensureCSS() {
    var d = doc(); if (!d || d.getElementById('lop-panel-css')) return;
    var st = d.createElement('style'); st.id = 'lop-panel-css'; st.textContent = CSS;
    (d.head || d.documentElement).appendChild(st);
  }
  function nodeOf(lab, toolId) {
    var C = global.HatoomiLabToolOptions;
    return C ? C.tool(lab, toolId) : null;
  }
  function currentValues(lab, toolId, adapter) {
    var base = global.HatoomiLabPreferences ? global.HatoomiLabPreferences.get(lab, toolId) : {};
    if (adapter && typeof adapter.get === 'function') {
      var t = nodeOf(lab, toolId);
      (t ? t.options : []).forEach(function (o) {
        try { var v = adapter.get(toolId, o.id); if (v !== undefined && v !== null) base[o.id] = v; } catch (e) {}
      });
    }
    return base;
  }

  function place(panel, anchor) {
    var d = doc();
    var narrow = global.matchMedia ? global.matchMedia('(max-width:719px)').matches : (d.documentElement.clientWidth < 720);
    panel.classList.toggle('lop-sheet', narrow);
    if (narrow) { panel.style.left = ''; panel.style.top = ''; return; }
    var vw = d.documentElement.clientWidth, vh = d.documentElement.clientHeight;
    var pw = Math.min(340, Math.max(260, vw * 0.3));
    panel.style.width = pw + 'px';
    var r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
    var left = r ? r.left + r.width / 2 - pw / 2 : (vw - pw) / 2;
    if (left < 8) left = 8; if (left + pw > vw - 8) left = vw - pw - 8;
    var top = r ? r.bottom + 8 : 80;
    panel.style.left = left + 'px';
    panel.style.top = top + 'px';
    panel.style.maxHeight = Math.min(560, vh - top - 12) + 'px';
  }

  function close(restore) {
    if (!S.panel) return;
    if (S.scrim && S.scrim.parentNode) S.scrim.parentNode.removeChild(S.scrim);
    if (S.panel.parentNode) S.panel.parentNode.removeChild(S.panel);
    S.panel = null; S.scrim = null;
    if (S.anchor && S.anchor.setAttribute) S.anchor.setAttribute('aria-expanded', 'false');
    if (S.labBtn) S.labBtn.setAttribute('aria-expanded', 'false');
    if (restore !== false && S.lastFocus && S.lastFocus.focus) { try { S.lastFocus.focus(); } catch (e) {} }
    S.anchor = null;
  }

  function open(opts) {
    ensureCSS();
    var d = doc();
    var toolId = opts.toolId, lab = opts.lab, adapter = opts.adapter;
    var tool = nodeOf(lab, toolId);
    if (!tool) return false;
    close(false);
    S.lab = lab; S.toolId = toolId; S.adapter = adapter; S.anchor = opts.anchor || null;
    S.lastFocus = d.activeElement;

    var panel = d.createElement('div');
    panel.className = 'lop-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', 'خيارات ' + (tool.labelAr || toolId));

    var head = d.createElement('div'); head.className = 'lop-head';
    var title = d.createElement('h3'); title.className = 'lop-title'; title.textContent = tool.labelAr || toolId;
    var x = d.createElement('button'); x.type = 'button'; x.className = 'lop-x'; x.setAttribute('aria-label', 'إغلاق'); x.textContent = '×';
    x.addEventListener('click', function () { close(); });
    head.appendChild(title); head.appendChild(x);
    panel.appendChild(head);

    var bodyHost = d.createElement('div');
    panel.appendChild(bodyHost);

    var foot = d.createElement('div'); foot.className = 'lop-foot';
    var reset = d.createElement('button'); reset.type = 'button'; reset.className = 'lop-reset'; reset.textContent = 'إرجاع الافتراضي';
    reset.addEventListener('click', function () {
      if (global.HatoomiLabPreferences) global.HatoomiLabPreferences.reset(lab, toolId);
      if (adapter && typeof adapter.reset === 'function') adapter.reset(toolId);
      close();
      open({ lab: lab, toolId: toolId, anchor: opts.anchor, adapter: adapter });
    });
    foot.appendChild(reset); panel.appendChild(foot);

    d.body.appendChild(panel);
    var R = global.HatoomiLabOptionsRenderer;
    if (!R) return false;
    var values = currentValues(lab, toolId, adapter);
    R.render(bodyHost, tool, values, function (optId, val) {
      if (global.HatoomiLabPreferences) global.HatoomiLabPreferences.set(lab, toolId, optId, val);
      if (adapter && typeof adapter.set === 'function') {
        try { adapter.set(toolId, optId, val); } catch (e) {}
      }
    });

    place(panel, opts.anchor || null);
    S.panel = panel;

    /* قفل بالخارج */
    var scrim = d.createElement('div'); scrim.className = 'lop-scrim';
    scrim.addEventListener('click', function () { close(); });
    if (panel.classList.contains('lop-sheet')) d.body.appendChild(scrim); else { d.body.appendChild(scrim); }
    S.scrim = scrim;
    panel.parentNode.insertBefore(scrim, panel);

    /* Escape + إعادة موضع عند التغيير */
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    if (opts.anchor && opts.anchor.setAttribute) opts.anchor.setAttribute('aria-expanded', 'true');
    if (S.labBtn) S.labBtn.setAttribute('aria-expanded', 'true');

    var first = panel.querySelector('input,select,button');
    if (first && first.focus) { try { first.focus({ preventScroll: true }); } catch (e) { try { first.focus(); } catch (e2) {} } }
    return true;
  }

  function toggle(anchor, toolId, cfg) {
    if (S.panel && S.toolId === toolId) { close(); return false; }
    return open({ lab: cfg.lab, toolId: toolId, anchor: anchor, adapter: cfg.adapter });
  }

  /* يربط كل أزرار شريط الأدوات: ضغط مطوّل · سياق · Shift+F10، ويضيف زر «خيارات الأداة» */
  function attach(cfg) {
    var d = doc(); if (!d) return;
    ensureCSS();
    var adapter = cfg.adapter;
    var bar = d.querySelector(cfg.toolbar || '#tools');
    if (bar) {
      var buttons = bar.querySelectorAll('button');
      Array.prototype.forEach.call(buttons, function (b) {
        var tid = adapter && adapter.toolFor ? adapter.toolFor(b) : null;
        if (!tid) return;
        if (global.HatoomiLabLongPress) {
          global.HatoomiLabLongPress.bind(b, function () {
            open({ lab: cfg.lab, toolId: tid, anchor: b, adapter: adapter });
          });
        }
        b.addEventListener('contextmenu', function (e) {
          e.preventDefault();
          open({ lab: cfg.lab, toolId: tid, anchor: b, adapter: adapter });
        });
        b.addEventListener('keydown', function (e) {
          if (e.key === 'F10' && e.shiftKey) {
            e.preventDefault();
            open({ lab: cfg.lab, toolId: tid, anchor: b, adapter: adapter });
          }
        });
      });
    }
    /* زر صغير «خيارات الأداة» بجوار شريط الخيارات */
    var host = d.querySelector(cfg.obar || '#obar');
    if (host && !d.getElementById('labOptBtn')) {
      var btn = d.createElement('button');
      btn.type = 'button'; btn.id = 'labOptBtn'; btn.className = 'ib';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'خيارات الأداة');
      btn.title = 'خيارات الأداة';
      btn.style.marginInlineStart = '6px';
      btn.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      btn.addEventListener('click', function () {
        var t = adapter && adapter.currentTool ? adapter.currentTool() : null;
        if (!t) return;
        toggle(btn, t, { lab: cfg.lab, adapter: adapter });
      });
      host.appendChild(btn);
      S.labBtn = btn;
    }
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && S.panel) close();
    });
  }

  var api = { open: open, close: close, toggle: toggle, attach: attach, isOpen: function () { return !!S.panel; }, state: S };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HatoomiLabOptionsPanel = api;
})(typeof window !== 'undefined' ? window : globalThis);
