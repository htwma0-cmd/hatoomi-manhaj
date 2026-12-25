/* ============================================================
   Hatoomi components: window.HUI. Needs tokens.css and components.css.
   No library, no build step: <script src="components.js"></script>

   Makers return an HTML string, because the app draws its screens from strings:
     HUI.button, card, cards, row, list, chip, chips, tabs, empty, input, slider, toggle
   Actions open something now:
     HUI.modal, HUI.sheet, HUI.confirm   give a promise with the chosen value, or null when closed
     HUI.toast                           gives a function that closes it
     HUI.setError(control, text)         shows or clears the error of a field

   Text is always escaped. Two kinds of option are put in as they are, so never fill
   them with text a person typed: `icon` (an SVG) and every option that ends in Html.
   `attrs` adds attributes, for example {id:'save', onclick:"H.go('home')"}.
   ============================================================ */
(function () {
  'use strict';
  if (window.HUI) return;

  var count = 0;
  function uid(p) { return 'ui-' + p + '-' + (++count); }
  function esc(s) { return s == null ? '' : String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  /* true gives a bare attribute; false, null and undefined leave it out */
  function attrs(o) {
    return Object.keys(o || {}).map(function (k) {
      var v = o[k];
      return v == null || v === false ? '' : ' ' + k + (v === true ? '' : '="' + esc(v) + '"');
    }).join('');
  }
  function mix(a, b) { return Object.assign({}, a, b); }
  function ico(svg) { return svg ? '<span class="ui-ico" aria-hidden="true">' + svg + '</span>' : ''; }
  function span(cls, text) { return text == null || text === '' ? '' : '<span class="' + cls + '">' + esc(text) + '</span>'; }
  function digits(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  /* ---------- Makers ---------- */

  /* {label, icon, kind:'primary'|'danger'|'plain', iconOnly, wide, busy, disabled, pressed, attrs} */
  function button(o) {
    return '<button class="ui-btn ui-press"' + attrs(mix({
      type: 'button', 'data-kind': o.kind, 'data-icon': !!o.iconOnly, 'data-wide': !!o.wide,
      'aria-label': o.iconOnly ? o.label : null, 'aria-busy': o.busy ? 'true' : null,
      'aria-pressed': o.pressed == null ? null : String(!!o.pressed), disabled: !!(o.disabled || o.busy)
    }, o.attrs)) + '>' + ico(o.icon) + (o.iconOnly ? '' : '<span>' + esc(o.label) + '</span>') + '</button>';
  }

  /* {title, text, icon, bodyHtml, actions:[button options], press, attrs}. With press the whole card is one button */
  function card(o) {
    var inner = ico(o.icon) + (o.press ? span('ui-title', o.title) : '<h3 class="ui-title" style="margin:0">' + esc(o.title) + '</h3>') + span('ui-text', o.text);
    if (o.press) return '<button type="button" class="ui-card ui-press"' + attrs(o.attrs) + '>' + inner + '</button>';
    return '<article class="ui-card"' + attrs(o.attrs) + '>' + inner + (o.bodyHtml ? '<div class="ui-body">' + o.bodyHtml + '</div>' : '') +
      (o.actions ? '<div class="ui-btns">' + o.actions.map(button).join('') + '</div>' : '') + '</article>';
  }
  function cards(items, label) { return '<ul class="ui-cards"' + attrs({ 'aria-label': label }) + '>' + items.map(function (c) { return '<li>' + card(c) + '</li>'; }).join('') + '</ul>'; }

  /* {title, text, icon, value, endHtml, press, current, attrs}. endHtml is a control at the end of the row, so not together with press */
  function row(o) {
    var inner = ico(o.icon) + '<span class="ui-grow">' + span('ui-title', o.title) + span('ui-text', o.text) + '</span>' + span('ui-value', o.value);
    if (o.press) return '<button type="button" class="ui-row ui-press"' + attrs(mix({ 'aria-current': o.current ? 'true' : null }, o.attrs)) + '>' + inner + '<span class="ui-chev" aria-hidden="true"></span></button>';
    return '<div class="ui-row"' + attrs(o.attrs) + '>' + inner + (o.endHtml || '') + '</div>';
  }
  function list(items, label) { return '<ul class="ui-list"' + attrs({ 'aria-label': label }) + '>' + items.map(function (r) { return '<li>' + row(r) + '</li>'; }).join('') + '</ul>'; }

  /* {label, icon, pressed, value, attrs}. With `pressed` given, a press flips it and sends ui-change */
  function chip(o) {
    var t = o.pressed != null;
    return '<button type="button" class="ui-chip ui-press"' + attrs(mix({ 'aria-pressed': t ? String(!!o.pressed) : null, 'data-toggle': t, 'data-value': o.value }, o.attrs)) + '>' + ico(o.icon) + '<span>' + esc(o.label) + '</span></button>';
  }
  /* one: true keeps exactly one chip chosen */
  function chips(items, label, one) { return '<div class="ui-chips" role="group"' + attrs({ 'aria-label': label, 'data-one': !!one }) + '>' + items.map(chip).join('') + '</div>'; }

  /* {label, items:[{value, label, icon, panel, attrs}], value, nav, attrs}
     panel is the id of the element the tab shows. nav:true makes the bottom bar of the app: places, not panels */
  function tabs(o) {
    var cur = o.value == null && o.items[0] ? o.items[0].value : o.value;
    var body = o.items.map(function (t) {
      var on = String(t.value) === String(cur);
      return '<button type="button" class="ui-tab ui-press"' + attrs(mix(o.nav
        ? { 'data-value': t.value, 'aria-current': on ? 'page' : null }
        : { role: 'tab', id: t.panel ? t.panel + '-tab' : null, 'data-value': t.value, 'aria-selected': String(on), 'aria-controls': t.panel, tabindex: on ? '0' : '-1' }, t.attrs)) + '>' + ico(t.icon) + '<span>' + esc(t.label) + '</span></button>';
    }).join('');
    return (o.nav ? '<nav class="ui-tabs" data-nav' : '<div class="ui-tabs" role="tablist"') + attrs(mix({ 'aria-label': o.label }, o.attrs)) + '>' + body + (o.nav ? '</nav>' : '</div>');
  }

  /* {title, text, icon, actions, attrs} */
  function empty(o) {
    return '<div class="ui-empty"' + attrs(o.attrs) + '>' + ico(o.icon) + '<strong class="ui-title">' + esc(o.title) + '</strong>' + span('ui-text', o.text) +
      (o.actions ? '<div class="ui-btns">' + o.actions.map(button).join('') + '</div>' : '') + '</div>';
  }

  /* {label, value, type, placeholder, hint, error, rows, options:[[value,label]], disabled, attrs}
     rows makes a text area, options makes a drop-down */
  function input(o) {
    var id = (o.attrs && o.attrs.id) || uid('in');
    var a = mix({
      id: id, 'aria-describedby': (o.hint ? id + '-hint ' : '') + id + '-error', 'aria-invalid': o.error ? 'true' : null,
      placeholder: o.options ? null : o.placeholder, disabled: !!o.disabled
    }, o.attrs), c;
    if (o.options) c = '<select class="ui-control"' + attrs(a) + '>' + o.options.map(function (x) { return '<option' + attrs({ value: x[0], selected: String(x[0]) === String(o.value) }) + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
    else if (o.rows) c = '<textarea class="ui-control"' + attrs(mix({ rows: o.rows }, a)) + '>\n' + esc(o.value) + '</textarea>';
    else c = '<input class="ui-control"' + attrs(mix({ type: o.type || 'text', value: o.value }, a)) + '>';
    return '<div class="ui-field"><label for="' + esc(id) + '">' + esc(o.label) + '</label>' + c +
      (o.hint ? '<span class="ui-hint" id="' + esc(id) + '-hint">' + esc(o.hint) + '</span>' : '') +
      '<span class="ui-error" id="' + esc(id) + '-error" role="alert">' + esc(o.error) + '</span></div>';
  }

  /* {label, min, max, step, value, unit, latin, attrs}. Numbers show in Arabic digits unless latin is true */
  function slider(o) {
    var id = (o.attrs && o.attrs.id) || uid('sl'), min = o.min == null ? 0 : +o.min, max = o.max == null ? 100 : +o.max;
    var v = Math.min(max, Math.max(min, o.value == null ? min : +o.value)), txt = sliderText(v, o.unit, o.latin);
    return '<div class="ui-slider"' + attrs({ style: '--ui-at:' + at(v, min, max) }) + '><label for="' + esc(id) + '">' + esc(o.label) + '</label><output for="' + esc(id) + '">' + esc(txt) + '</output><input' +
      attrs(mix({ type: 'range', id: id, min: min, max: max, step: o.step || 1, value: v, 'aria-valuetext': txt, 'data-unit': o.unit, 'data-latin': !!o.latin }, o.attrs)) + '></div>';
  }
  function at(v, min, max) { return (max > min ? (v - min) / (max - min) * 100 : 0).toFixed(2) + '%'; }
  function sliderText(v, unit, latin) { return (latin ? String(v) : digits(v).replace('.', '٫').replace('-', '\u061c-')) + (unit || ''); }

  /* {label, text, checked, disabled, attrs}. Named toggle because switch is a reserved word */
  function toggle(o) {
    return '<label class="ui-switch"><span class="ui-grow">' + span('ui-title', o.label) + span('ui-text', o.text) + '</span><input' +
      attrs(mix({ type: 'checkbox', role: 'switch', 'aria-label': o.label, checked: !!o.checked, disabled: !!o.disabled }, o.attrs)) + '><span class="ui-track" aria-hidden="true"></span></label>';
  }

  /* ---------- Windows ---------- */

  var CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  /* {title, text, bodyHtml, actions:[{label, value, kind, keepOpen}], must, onOpen(dialog), closeLabel}
     must: true leaves only the action buttons as a way out.
     An action with keepOpen runs onAction(value, dialog), and the window stays until that returns true */
  function open(shape, o) {
    return new Promise(function (done) {
      var id = uid('dlg'), d = document.createElement('dialog'), from = document.activeElement, result = null;
      d.className = 'ui-dialog'; d.dataset.shape = shape;
      d.setAttribute('aria-labelledby', id);
      if (o.text) d.setAttribute('aria-describedby', id + '-text');
      if (document.documentElement.dir) d.dir = document.documentElement.dir;
      d.innerHTML = '<header><h2 id="' + id + '" tabindex="-1">' + esc(o.title) + '</h2>' +
        (o.must ? '' : button({ label: o.closeLabel || 'إغلاق', icon: CLOSE, iconOnly: true, kind: 'plain', attrs: { 'data-close': true } })) + '</header>' +
        '<div class="ui-scroll">' + (o.text ? '<p id="' + id + '-text">' + esc(o.text) + '</p>' : '') + (o.bodyHtml || '') + '</div>' +
        (o.actions && o.actions.length ? '<footer>' + o.actions.map(function (a, i) { return button(mix(a, { attrs: mix({ 'data-act': i }, a.attrs) })); }).join('') + '</footer>' : '');
      function shut(v) { result = v === undefined ? null : v; d.close(); }
      d.addEventListener('click', function (e) {
        if (e.target === d) { if (!o.must && outside(d, e)) shut(null); return; } /* the dark area belongs to the dialog element */
        var b = e.target.closest('button'); if (!b || !d.contains(b)) return;
        if (b.hasAttribute('data-close')) return shut(null);
        if (!b.hasAttribute('data-act')) return;
        var a = o.actions[+b.dataset.act], v = a.value === undefined ? a.label : a.value;
        if (!a.keepOpen || !o.onAction || o.onAction(v, d) === true) shut(v);
      });
      d.addEventListener('cancel', function (e) { if (e.target === d && o.must) e.preventDefault(); });
      /* Some browsers let a second Esc through even when the first was refused, so stop the key itself */
      d.addEventListener('keydown', function (e) { if (o.must && e.key === 'Escape') e.preventDefault(); });
      d.addEventListener('close', function (e) {
        if (e.target !== d) return;
        if (toasts && d.contains(toasts)) document.body.appendChild(toasts);
        d.remove();
        if (from && from.isConnected && from.focus) from.focus({ preventScroll: true });
        done(result);
      });
      if (shape === 'sheet' && !o.must) drag(d, function () { shut(null); });
      document.body.appendChild(d);
      d.showModal();
      if (!d.querySelector('[autofocus]')) d.querySelector('h2').focus({ preventScroll: true }); /* the title is read first */
      if (o.onOpen) o.onOpen(d, shut);
    });
  }
  function outside(d, e) { var r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; }
  /* Pull a sheet down by its header to close it */
  function drag(d, shut) {
    var h = d.querySelector('header'), y0 = 0, dy = 0, on = false;
    h.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('button')) return; on = true; y0 = e.clientY; dy = 0; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', function (e) { if (!on) return; dy = Math.max(0, e.clientY - y0); d.style.translate = '0 ' + dy + 'px'; });
    function end(e) { if (!on) return; on = false; if (e.type === 'pointerup' && dy > 90) shut(); else d.style.translate = ''; }
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  }
  function modal(o) { return open('modal', o); }
  function sheet(o) { return open('sheet', o); }
  /* Gives true or false. danger: true paints the button that goes ahead red */
  function confirm(o) {
    return modal({
      title: o.title, text: o.text, must: true,
      actions: [{ label: o.yes || 'موافق', value: true, kind: o.danger ? 'danger' : 'primary' }, { label: o.no || 'إلغاء', value: false }]
    }).then(function (v) { return v === true; });
  }

  /* ---------- Toast ---------- */

  var toasts = null;
  /* toast('تم الحفظ', {action:{label:'تراجع', run:fn}, ms:4000, kind:'error'}). Stays longer when it has an action.
     The clock stops while the pointer or the focus is on it */
  function toast(text, o) {
    o = o || {};
    if (!toasts || !toasts.isConnected) {
      toasts = document.createElement('div'); toasts.className = 'ui-toasts';
      toasts.setAttribute('role', 'status'); toasts.setAttribute('aria-live', 'polite');
    }
    /* An open window makes the rest of the page unreachable, so the message moves into it */
    var all = document.querySelectorAll('dialog[open]'), home = all[all.length - 1] || document.body;
    if (toasts.parentNode !== home) home.appendChild(toasts);
    while (toasts.children.length > 2) toasts.firstChild.remove();
    var t = document.createElement('div'), timer = 0, dead = false, ms = o.ms || (o.action ? 7000 : 4000);
    t.className = 'ui-toast'; if (o.kind) t.dataset.kind = o.kind;
    t.innerHTML = '<span>' + esc(text) + '</span>' + (o.action ? button({ label: o.action.label }) : '');
    function shut() { dead = true; clearTimeout(timer); t.remove(); }
    function start() { clearTimeout(timer); timer = setTimeout(shut, ms); }
    function hold() { clearTimeout(timer); }
    t.addEventListener('pointerenter', hold); t.addEventListener('pointerleave', start);
    t.addEventListener('focusin', hold); t.addEventListener('focusout', start);
    if (o.action) t.querySelector('button').addEventListener('click', function () { shut(); o.action.run(); });
    /* A live region is only read when it changes after it is in the page */
    requestAnimationFrame(function () { if (!dead) toasts.appendChild(t); });
    start();
    return shut;
  }

  function setError(el, text) {
    if (!el) return;
    if (text) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    var e = document.getElementById(el.id + '-error'); if (e) e.textContent = text || '';
  }

  /* ---------- Behaviour ----------
     One listener on the document, so a screen that is drawn again needs no wiring.
     Tabs, chips and tab bars send `ui-change` with detail {value, on} */
  function tell(el, detail) { el.dispatchEvent(new CustomEvent('ui-change', { bubbles: true, detail: detail })); }
  function pick(tab, focus) {
    var bar = tab.closest('.ui-tabs'), nav = bar.hasAttribute('data-nav');
    var was = nav ? tab.getAttribute('aria-current') === 'page' : tab.getAttribute('aria-selected') === 'true';
    bar.querySelectorAll('.ui-tab').forEach(function (t) {
      var on = t === tab;
      if (nav) { if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); return; }
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      var p = t.getAttribute('aria-controls') && document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (!was) tell(tab, { value: tab.dataset.value, on: true });
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.ui-tab,.ui-chip[data-toggle]'); if (!el || el.disabled) return;
    if (el.classList.contains('ui-tab')) return pick(el, false);
    var one = el.closest('.ui-chips[data-one]'), on = one ? true : el.getAttribute('aria-pressed') !== 'true';
    if (one) { if (el.getAttribute('aria-pressed') === 'true') return; one.querySelectorAll('.ui-chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); }); }
    el.setAttribute('aria-pressed', String(on));
    tell(el, { value: el.dataset.value, on: on });
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target.closest && e.target.closest('.ui-tab[role="tab"]'); if (!t || e.altKey || e.ctrlKey || e.metaKey) return;
    var all = [].filter.call(t.closest('.ui-tabs').querySelectorAll('.ui-tab'), function (x) { return !x.disabled; }), i = all.indexOf(t);
    var fwd = getComputedStyle(t).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight', back = fwd === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    var to = e.key === fwd ? i + 1 : e.key === back ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : null;
    if (to == null) return;
    e.preventDefault(); pick(all[(to + all.length) % all.length], true);
  });
  document.addEventListener('input', function (e) {
    var r = e.target, box = r.type === 'range' && r.closest('.ui-slider'); if (!box) return;
    var txt = sliderText(r.value, r.dataset.unit, r.hasAttribute('data-latin'));
    box.style.setProperty('--ui-at', at(+r.value, +r.min, +r.max));
    box.querySelector('output').textContent = txt; r.setAttribute('aria-valuetext', txt);
  });

  window.HUI = {
    button: button, card: card, cards: cards, row: row, list: list, chip: chip, chips: chips, tabs: tabs, empty: empty,
    input: input, slider: slider, toggle: toggle, modal: modal, sheet: sheet, confirm: confirm, toast: toast, setError: setError, esc: esc, digits: digits
  };
})();
