/* hatoomi — studio/sound.js — UI Sound Engine (Phase 1, v1.0.0)
   محرك أصوات واجهة صغير مبني على WebAudio فقط: بلا مكتبات، بلا ملفات صوت، بلا blob/data وبلا أي خدمة خارجية.
   API: Snd.play(name) · Snd.setEnabled(bool) · Snd.isEnabled() · Snd.setVolume(0..1) · Snd.getVolume()
        Snd.toggle() · Snd.bindToggle(button, opts) · Snd.unlock() · Snd.supported() · Snd.names()
   الأسماء: ok|success · bad|error · complete · notification · click|transition · zoom-in · zoom-out
   قواعد الأمان: لا صوت قبل أول تفاعل (autoplay)، ولا صوت والتطبيق في الخلفية، والكل محفوظ في localStorage.
   r21 (قرار المستخدم 20:54): الأصوات مستقلة عن تقليل الحركة — لا كتم تلقائي بسبب prefers-reduced-motion؛
   reducedMotion() باقية للاستعلام فقط. أي فشل (بلا WebAudio، تخزين مقفول) يُبتلع بهدوء ولا يكسر الصفحة. */
(function (root, factory) {
  var Snd = factory(root || {});
  if (typeof module !== 'undefined' && module.exports) module.exports = Snd;
  if (root) { try { root.Snd = Snd; } catch (e) {} }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  var VERSION = '1.0.0';
  var KEY = 'hatoomi.sound.v1';

  /* نغمات قصيرة: f تردد البداية (Hz) · to انزلاق اختياري · t تأخير البداية (ث) · d المدة (ث) · g ذروة الكسب قبل مستوى الصوت */
  var SOUNDS = {
    click: [
      { f: 1000, to: 760, t: 0, d: 0.045, g: 0.14, type: 'sine', glide: 0.045 }
    ],
    ok: [
      { f: 659.25, t: 0, d: 0.10, g: 0.16, type: 'sine' },
      { f: 987.77, t: 0.075, d: 0.16, g: 0.15, type: 'sine' }
    ],
    bad: [
      { f: 311.13, t: 0, d: 0.12, g: 0.15, type: 'triangle' },
      { f: 233.08, t: 0.10, d: 0.20, g: 0.13, type: 'triangle' }
    ],
    complete: [
      { f: 523.25, t: 0, d: 0.12, g: 0.14, type: 'triangle' },
      { f: 659.25, t: 0.09, d: 0.12, g: 0.14, type: 'triangle' },
      { f: 783.99, t: 0.18, d: 0.12, g: 0.14, type: 'triangle' },
      { f: 1046.5, t: 0.27, d: 0.34, g: 0.16, type: 'sine' }
    ],
    notification: [
      { f: 880, t: 0, d: 0.30, g: 0.15, type: 'sine' },
      { f: 1320, t: 0.01, d: 0.26, g: 0.09, type: 'sine' },
      { f: 1760, t: 0.02, d: 0.18, g: 0.05, type: 'sine' }
    ],
    'zoom-in': [
      { f: 420, to: 880, t: 0, d: 0.13, g: 0.12, type: 'sine', glide: 0.12 }
    ],
    'zoom-out': [
      { f: 880, to: 420, t: 0, d: 0.13, g: 0.12, type: 'sine', glide: 0.12 }
    ]
  };
  var ALIASES = { success: 'ok', error: 'bad', transition: 'click', zoomin: 'zoom-in', zoomout: 'zoom-out' };
  var NAMES = ['ok', 'bad', 'complete', 'notification', 'click', 'zoom-in', 'zoom-out'];

  function reducedMotion() {
    try {
      return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }
  function clamp01(n) { return n < 0 ? 0 : (n > 1 ? 1 : n); }

  /* الحالة تُقرأ من localStorage مرة واحدة: enabled منطقي و volume بين 0 و1. أي تالف يُتجاهل.
     r21: الافتراضي مفعّل دائماً — تقليل الحركة لا يكتم الصوت (المستخدم وحده يقرر بالكتم). */
  function loadState() {
    var st = { enabled: true, volume: 0.7 };
    try {
      var raw = root.localStorage && root.localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          if (typeof o.enabled === 'boolean') st.enabled = o.enabled;
          if (typeof o.volume === 'number' && isFinite(o.volume)) st.volume = clamp01(o.volume);
        }
      }
    } catch (e) {}
    return st;
  }
  var state = loadState();
  function persist() {
    try { root.localStorage.setItem(KEY, JSON.stringify({ enabled: state.enabled, volume: state.volume })); } catch (e) {}
  }

  /* ===== محرك الصوت ===== */
  var AC = root.AudioContext || root.webkitAudioContext;
  function supported() { return typeof AC === 'function'; }
  var actx = null;
  var gestureSeen = false;
  var armed = false;

  function resumeCtx() {
    try {
      if (actx && actx.state === 'suspended' && typeof actx.resume === 'function') {
        var p = actx.resume();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (e) {}
  }
  function suspendCtx() {
    try {
      if (actx && actx.state === 'running' && typeof actx.suspend === 'function') {
        var p = actx.suspend();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (e) {}
  }
  function getCtx() {
    if (actx) return actx;
    if (!supported()) return null;
    try { actx = new AC(); } catch (e) { actx = null; }
    if (actx) resumeCtx();
    return actx;
  }

  /* يُفتح الصوت من أول لمسة/ضغطة/مفتاح فقط — شرط autoplay في Chrome وSafari iOS. */
  function unlock() {
    gestureSeen = true;
    var c = getCtx();
    if (c) resumeCtx();
    return !!c;
  }
  function isHidden() {
    try { return !!(root.document && root.document.hidden); } catch (e) { return false; }
  }
  function userActivated() {
    if (gestureSeen) return true;
    try {
      var ua = root.navigator && root.navigator.userActivation;
      if (ua && ua.hasBeenActive) { gestureSeen = true; return true; }
      if (ua && typeof ua.hasBeenActive === 'boolean') return false;
    } catch (e) {}
    return gestureSeen;
  }
  function arm() {
    if (armed) return;
    var doc = root.document;
    if (!doc || typeof doc.addEventListener !== 'function') return;
    armed = true;
    var on = function () {
      gestureSeen = true;
      if (state.enabled) { var c = getCtx(); if (c) resumeCtx(); }
      try {
        doc.removeEventListener('pointerdown', on, true);
        doc.removeEventListener('touchstart', on, true);
        doc.removeEventListener('keydown', on, true);
        doc.removeEventListener('click', on, true);
      } catch (e) {}
    };
    try {
      doc.addEventListener('pointerdown', on, true);
      doc.addEventListener('touchstart', on, true);
      doc.addEventListener('keydown', on, true);
      doc.addEventListener('click', on, true);
      doc.addEventListener('visibilitychange', function () { if (isHidden()) suspendCtx(); });
    } catch (e) {}
  }

  function normalize(name) {
    if (typeof name !== 'string') return '';
    var k = name.replace(/_/g, '-').replace(/\s+/g, '').toLowerCase();
    return ALIASES[k] || k;
  }

  function schedule(c, note, t0, vol) {
    var o = c.createOscillator();
    var g = c.createGain();
    var start = t0 + (note.t || 0);
    var dur = note.d || 0.1;
    var peak = Math.max(0.0002, Math.min(1, (note.g || 0.2) * vol));
    o.type = note.type || 'sine';
    var p = o.frequency;
    if (typeof p.setValueAtTime === 'function') p.setValueAtTime(note.f || 440, start); else p.value = note.f || 440;
    if (note.to) {
      var end = start + Math.max(0.01, note.glide || dur);
      if (typeof p.exponentialRampToValueAtTime === 'function') p.exponentialRampToValueAtTime(note.to, end);
      else if (typeof p.linearRampToValueAtTime === 'function') p.linearRampToValueAtTime(note.to, end);
    }
    var gn = g.gain;
    if (typeof gn.setValueAtTime === 'function') gn.setValueAtTime(0.0001, start);
    if (typeof gn.exponentialRampToValueAtTime === 'function') {
      gn.exponentialRampToValueAtTime(peak, start + 0.012);
      gn.exponentialRampToValueAtTime(0.0001, start + dur);
    } else if (typeof gn.setValueAtTime === 'function') {
      gn.setValueAtTime(peak, start);
    } else {
      gn.value = peak;
    }
    o.connect(g);
    g.connect(c.destination);
    o.start(start);
    o.stop(start + dur + 0.02);
  }

  function play(name) {
    try {
      var key = normalize(name);
      var recipe = SOUNDS[key];
      if (!recipe) return false;
      if (!state.enabled || state.volume <= 0) return false;
      if (isHidden()) return false;
      if (!supported()) return false;
      if (!userActivated()) return false;
      var c = getCtx();
      if (!c) return false;
      resumeCtx();
      var t0 = (typeof c.currentTime === 'number' ? c.currentTime : 0) + 0.01;
      for (var i = 0; i < recipe.length; i++) schedule(c, recipe[i], t0, state.volume);
      return true;
    } catch (e) { return false; }
  }

  function setEnabled(v) {
    state.enabled = !!v;
    persist();
    if (!state.enabled) suspendCtx();
    repaint();
    return state.enabled;
  }
  function setVolume(v) {
    var n = Number(v);
    if (!isFinite(n)) return state.volume;
    state.volume = clamp01(n);
    persist();
    return state.volume;
  }
  function toggle() { return setEnabled(!state.enabled); }

  /* ===== أزرار الكتم: bindToggle يضبط aria-pressed والـlabel ويعيد الطلاء على كل الأزرار المربوطة ===== */
  var bound = [];
  function repaint() {
    for (var i = 0; i < bound.length; i++) {
      var b = bound[i];
      try {
        b.btn.setAttribute('aria-pressed', state.enabled ? 'true' : 'false');
        var lab = state.enabled ? b.opts.labelOn : b.opts.labelOff;
        if (lab) b.btn.setAttribute('aria-label', lab);
        if (b.opts.title) b.btn.setAttribute('title', state.enabled ? (b.opts.titleOn || b.opts.title) : (b.opts.titleOff || b.opts.title));
        if (typeof b.opts.onChange === 'function') b.opts.onChange(state.enabled);
      } catch (e) {}
    }
  }
  function bindToggle(btn, opts) {
    if (!btn || typeof btn.addEventListener !== 'function') return false;
    opts = opts || {};
    for (var i = 0; i < bound.length; i++) if (bound[i].btn === btn) { bound[i].opts = opts; repaint(); return true; }
    var entry = { btn: btn, opts: opts };
    bound.push(entry);
    try {
      btn.addEventListener('click', function () {
        var now = toggle();
        if (now && opts.preview) play(opts.preview === true ? 'click' : opts.preview);
        if (typeof opts.onClick === 'function') { try { opts.onClick(now); } catch (e) {} }
      });
    } catch (e) {}
    repaint();
    return true;
  }

  arm();

  return {
    version: VERSION,
    KEY: KEY,
    play: play,
    setEnabled: setEnabled,
    isEnabled: function () { return state.enabled; },
    setVolume: setVolume,
    getVolume: function () { return state.volume; },
    toggle: toggle,
    bindToggle: bindToggle,
    unlock: unlock,
    supported: supported,
    reducedMotion: reducedMotion,
    names: function () { return NAMES.slice(); }
  };
});
