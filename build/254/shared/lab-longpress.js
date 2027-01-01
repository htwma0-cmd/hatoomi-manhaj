/* HATOOMI — shared/lab-longpress.js
 * الضغط المطوّل (~350ms) على زر الأداة: علامة بصرية خفيفة ثم callback.
 * الرفع قبل 350ms = نقرة عادية · الإلغاء عند الخروج/التمرير/الحركة.
 * المطوّل ليس الطريق الوحيد: قائمة السياق وزر «خيارات الأداة» ولوحة المفاتيح تعمل كذلك.
 */
(function (global) {
  'use strict';
  var CSS = '.lop-holding{box-shadow:inset 0 0 0 2px var(--primary,#3559d8);border-radius:10px}';
  function ensureCSS() {
    if (typeof document === 'undefined' || document.getElementById('lop-hold-css')) return;
    var st = document.createElement('style'); st.id = 'lop-hold-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function bind(el, onLongPress, opts) {
    ensureCSS();
    opts = opts || {};
    var ms = opts.ms || 350, timer = null, sx = 0, sy = 0, fired = false;
    function start(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      fired = false; sx = e.clientX; sy = e.clientY;
      el.classList.add('lop-holding');
      timer = setTimeout(function () {
        timer = null; fired = true; el.classList.remove('lop-holding');
        try { if (navigator.vibrate && opts.haptic !== false) navigator.vibrate(8); } catch (x) {}
        onLongPress(e);
      }, ms);
    }
    function cancel() { if (timer) { clearTimeout(timer); timer = null; } el.classList.remove('lop-holding'); }
    function move(e) { if (timer && (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8)) cancel(); }
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', cancel);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('pointerleave', cancel);
    el.addEventListener('pointermove', move);
    el.addEventListener('scroll', cancel, true);
    el.addEventListener('contextmenu', function (e) { if (fired) e.preventDefault(); });
    el.addEventListener('click', function (e) { if (fired) { e.preventDefault(); e.stopImmediatePropagation(); fired = false; } }, true);
    return { cancel: cancel };
  }
  var api = { bind: bind };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HatoomiLabLongPress = api;
})(typeof window !== 'undefined' ? window : globalThis);
