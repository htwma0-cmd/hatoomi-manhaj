/* A date field shows its date in the language of the browser. This writes it in Arabic over the closed field,
   and leaves the field itself, its value and its calendar as they are. While the field is in use its own digits show */
(function () {
  var F; try { F = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) { return; }
  var css = document.createElement('style');
  css.textContent = '@supports selector(::-webkit-datetime-edit){input[type=date][data-ar]:not(:focus){position:relative}' +
    'input[type=date][data-ar]:not(:focus)::-webkit-datetime-edit{opacity:0}' +
    'input[type=date][data-ar]:not(:focus)::before{content:attr(data-ar);position:absolute;inset-inline:12px 40px;inset-block-start:50%;transform:translateY(-50%);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}}';
  document.head.appendChild(css);
  function put(i) {
    var d = i.value ? new Date(i.value + 'T00:00:00Z') : null, t = d && !isNaN(d) ? F.format(d) : 'اختر التاريخ';
    if (d && d.getUTCFullYear() !== new Date().getFullYear()) t += ' ' + String(d.getUTCFullYear()).replace(/\d/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[c]; });
    if (i.getAttribute('data-ar') !== t) i.setAttribute('data-ar', t);
  }
  var due = 0;
  function all() { if (due) return; due = setTimeout(function () { due = 0; document.querySelectorAll('input[type=date]').forEach(put); }, 0); }
  new MutationObserver(all).observe(document.documentElement, { childList: true, subtree: true });
  ['input', 'change', 'click', 'focusout'].forEach(function (n) { document.addEventListener(n, all, true); });
  all();
})();
