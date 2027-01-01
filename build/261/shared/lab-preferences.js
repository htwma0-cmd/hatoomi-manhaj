/* HATOOMI — shared/lab-preferences.js
 * حفظ تفضيلات خيارات الأدوات في hatoomi.prefs (نسخة 1) تحت labs.<lab>.tools.<tool>.<option>.
 * القيم الافتراضية لا تُحفظ · الحفظ بعد debounce · القيمة غير الصالحة تعود للافتراضي.
 * API: get(lab, tool) · set(lab, tool, opt, value) · reset(lab, tool) · flush()
 */
(function (global) {
  'use strict';
  var KEY = 'hatoomi.prefs';
  var PENDING = {};
  var TIMER = null;
  var LOG = [];

  /* 1.6.9.104 — داخل إطار التطبيق: الصفحة الأم تخزّن hatoomi.prefs في HATSTORE (IndexedDB + ذاكرة)
     وتمسح نسخة localStorage عند الإقلاع. لذلك نمرّ عبر جسرها المتزامن بدل الكتابة المحلية
     التي كانت تُقرأ فارغة أو يمحوها ترحيل التخزين بعد reload. مستقلة بلا أب = localStorage كما هو. */
  function host() {
    try {
      if (global.parent && global.parent !== global) {
        var H = global.parent.HATlabPrefs;
        if (H && typeof H.read === 'function' && typeof H.write === 'function') return H;
      }
    } catch (e) { /* cross-origin parent */ }
    return null;
  }
  function readAll() {
    var h = host();
    if (h) {
      try { var hv = h.read(); if (hv && typeof hv === 'object' && !Array.isArray(hv)) return hv; } catch (e) {}
    }
    try {
      var raw = global.localStorage ? global.localStorage.getItem(KEY) : null;
      var o = raw ? JSON.parse(raw) : {};
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function writeAll(o) {
    var h = host();
    if (h) {
      try { if (h.write(o)) return true; } catch (e) {}
    }
    try { global.localStorage.setItem(KEY, JSON.stringify(o)); return true; }
    catch (e) { return false; }
  }
  function defaultsOf(lab, tool) {
    var D = global.HatoomiLabOptionsDefaults;
    return (D && D.get(lab, tool)) || {};
  }
  function toolNode(lab, tool) {
    var C = global.HatoomiLabToolOptions;
    return C ? C.tool(lab, tool) : null;
  }
  /* يتحقق أن القيمة صالحة لعقد الخيار وإلا يرجع الافتراضي (مع سجل داخلي) */
  function sanitize(node, optId, v) {
    var opt = null;
    if (node) for (var i = 0; i < node.options.length; i++) if (node.options[i].id === optId) { opt = node.options[i]; break; }
    if (!opt) { LOG.push(['no-option', optId]); return undefined; }
    if (opt.type === 'range') {
      var n = typeof v === 'string' ? parseFloat(v) : v;
      if (typeof n !== 'number' || !isFinite(n) || n < opt.min || n > opt.max) { LOG.push(['range', optId, v]); return opt['default']; }
      return n;
    }
    if (opt.type === 'color') return (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)) ? v.toLowerCase() : (LOG.push(['color', optId, v]), opt['default']);
    if (opt.type === 'toggle') return typeof v === 'boolean' ? v : (LOG.push(['toggle', optId, v]), opt['default']);
    if (opt.type === 'select') {
      for (var j = 0; j < opt.options.length; j++) if (opt.options[j].value === v) return v;
      LOG.push(['select', optId, v]); return opt['default'];
    }
    return v;
  }

  function get(lab, tool) {
    var all = readAll();
    var node = toolNode(lab, tool);
    var saved = (((all.labs || {})[lab] || {}).tools || {})[tool] || {};
    var d = defaultsOf(lab, tool), out = {};
    for (var k in d) {
      out[k] = saved[k] !== undefined ? sanitize(node, k, saved[k]) : d[k];
      if (out[k] === undefined) out[k] = d[k];
    }
    return out;
  }

  function set(lab, tool, optId, value) {
    var node = toolNode(lab, tool);
    var d = defaultsOf(lab, tool);
    var v = sanitize(node, optId, value);
    if (v === undefined) return false;
    PENDING[lab + '/' + tool] = PENDING[lab + '/' + tool] || {};
    PENDING[lab + '/' + tool][optId] = (d[optId] === v) ? null : v;
    if (TIMER) clearTimeout(TIMER);
    TIMER = setTimeout(flush, 300);
    return true;
  }

  function flush() {
    if (TIMER) { clearTimeout(TIMER); TIMER = null; }
    var all = readAll();
    all.labs = all.labs || {};
    all.labs._v = 1;
    for (var key in PENDING) {
      var parts = key.split('/'), lab = parts[0], tool = parts[1];
      var L = all.labs[lab] = all.labs[lab] || {};
      L.tools = L.tools || {};
      var T = L.tools[tool] = L.tools[tool] || {};
      for (var o in PENDING[key]) { if (PENDING[key][o] === null) delete T[o]; else T[o] = PENDING[key][o]; }
      if (!Object.keys(T).length) delete L.tools[tool];
    }
    PENDING = {};
    return writeAll(all);
  }

  function reset(lab, tool) {
    var all = readAll();
    var L = all.labs && all.labs[lab];
    if (L && L.tools && L.tools[tool]) { delete L.tools[tool]; writeAll(all); }
    delete PENDING[lab + '/' + tool];
    return true;
  }

  function allValues(lab, tool) { return get(lab, tool); }
  function log() { return LOG.slice(); }

  var api = { get: get, set: set, flush: flush, reset: reset, all: allValues, log: log, KEY: KEY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HatoomiLabPreferences = api;
})(typeof window !== 'undefined' ? window : globalThis);
