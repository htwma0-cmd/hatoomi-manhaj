/* HATOOMI — shared/lab-options-renderer.js
 * يرسم عناصر تحكم (range · color · select · toggle) لعقد خيارات أداة واحدة،
 * مقسومة على مجموعات واضحة (رسم · شكل · خط · تأثير) وبخصائص RTL منطقية.
 * API: render(container, toolNode, values, onChange) → { update(values), destroy() }
 */
(function (global) {
  'use strict';

  var GROUPS = [
    { id: 'draw', label: 'رسم' },
    { id: 'shape', label: 'شكل' },
    { id: 'line', label: 'خط' },
    { id: 'effect', label: 'تأثير' }
  ];
  var GROUP_OF = {
    brush: 'draw', pencil: 'draw', path: 'draw', selection: 'draw', crop: 'draw',
    liquify: 'draw', tone: 'draw', media: 'draw', audio: 'draw', drawing: 'draw',
    shape: 'shape', transform: 'shape', timing: 'shape', timeline: 'shape',
    canvas: 'shape', page: 'shape', general: 'shape', align: 'line',
    stroke: 'line', fill: 'line', style: 'line', text: 'line', color: 'line', effect: 'effect'
  };
  var GROUP_ALIAS = { drawing: 'draw', general: 'shape', align: 'line', color: 'line' };
  /* مجموعات مختبر المتجهات: تعبئة · حد · هندسة · نص · تحرير (لا تغيّر مجموعات بقية المختبرات) */
  var VECTOR_GROUPS = [
    { id: 'fill', label: 'تعبئة' },
    { id: 'stroke', label: 'حد' },
    { id: 'geometry', label: 'هندسة' },
    { id: 'text', label: 'نص' },
    { id: 'edit', label: 'تحرير' }
  ];
  var VECTOR_GROUP_OF = { fill: 'fill', stroke: 'stroke', geometry: 'geometry', text: 'text', edit: 'edit' };
  /* مجموعات مختبر التخطيط: تعبئة · حد · شكل · تخطيط · نص · صورة · تأثير · محاذاة · صفحة (لا تغيّر مجموعات بقية المختبرات) */
  var LAYOUT_GROUPS = [
    { id: 'fill', label: 'تعبئة' },
    { id: 'stroke', label: 'حد' },
    { id: 'shape', label: 'شكل' },
    { id: 'layout', label: 'تخطيط' },
    { id: 'text', label: 'نص' },
    { id: 'image', label: 'صورة' },
    { id: 'effect', label: 'تأثير' },
    { id: 'align', label: 'محاذاة' },
    { id: 'page', label: 'صفحة' }
  ];
  var LAYOUT_GROUP_OF = { fill: 'fill', stroke: 'stroke', shape: 'shape', layout: 'layout', text: 'text', image: 'image', effect: 'effect', align: 'align', page: 'page' };

  function groupOf(option) {
    var a = option && option.appliesTo;
    return GROUP_OF[a] || 'effect';
  }
  function groupOfFor(toolNode, option) {
    if (toolNode && toolNode.lab === 'vector') {
      var a = option && option.appliesTo;
      return VECTOR_GROUP_OF[a] || 'edit';
    }
    if (toolNode && toolNode.lab === 'layout') {
      var b = option && option.appliesTo;
      return LAYOUT_GROUP_OF[b] || 'effect';
    }
    return groupOf(option);
  }

  function clampNum(option, n) {
    if (typeof n !== 'number' || !isFinite(n)) return option['default'];
    if (n < option.min) n = option.min;
    if (n > option.max) n = option.max;
    if (option.step) n = option.min + Math.round((n - option.min) / option.step) * option.step;
    var d = Math.round((n - option.min) / (option.step || 1));
    n = option.min + d * (option.step || 1);
    // avoid float dust
    return Math.round(n * 1e6) / 1e6;
  }

  /* يقبل قيمة خام ويعيدها بالشكل الصحيح لعقد الخيار، أو الافتراضي إن كانت غير صالحة */
  function normalize(option, raw) {
    if (option.type === 'range') {
      var n = typeof raw === 'string' ? parseFloat(raw) : raw;
      return clampNum(option, n);
    }
    if (option.type === 'toggle') return !!raw;
    if (option.type === 'color') {
      return (typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw)) ? raw.toLowerCase() : option['default'];
    }
    if (option.type === 'select') {
      for (var i = 0; i < option.options.length; i++) if (option.options[i].value === raw) return raw;
      return option['default'];
    }
    return raw;
  }

  var CSS = [
    '.lop-body{direction:rtl;font:inherit;color:var(--ink,#15241e);display:flex;flex-direction:column;gap:10px}',
    '.lop-group{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}',
    '.lop-group>h4{margin:0;font-size:12.5px;font-weight:700;opacity:.72;letter-spacing:.2px}',
    '.lop-row{display:flex;align-items:center;gap:10px;min-height:44px}',
    '.lop-row>.lop-lab{flex:0 0 40%;font-size:13.5px;line-height:1.3}',
    '.lop-row>.lop-ctl{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px}',
    '.lop-row input[type=range]{flex:1 1 auto;min-width:0;height:44px;accent-color:var(--primary,#3559d8)}',
    '.lop-val{flex:0 0 auto;min-width:44px;text-align:start;font-variant-numeric:tabular-nums;font-size:12.5px;opacity:.8}',
    '.lop-row input[type=color]{inline-size:44px;block-size:44px;padding:0;border:1px solid var(--line,#c9d2e3);border-radius:10px;background:none}',
    '.lop-hex{direction:ltr;unicode-bidi:isolate;text-align:left}',
    '.lop-row select{flex:1 1 auto;min-width:0;min-height:44px;padding:0 10px;border:1px solid var(--line,#c9d2e3);border-radius:10px;background:var(--panel,#fff);color:inherit;font:inherit}',
    '.lop-switch{position:relative;display:inline-flex;align-items:center;width:52px;height:44px;flex:0 0 auto}',
    '.lop-switch input{position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0}',
    '.lop-switch i{position:relative;inline-size:44px;block-size:26px;border-radius:999px;background:#c9d2e3;transition:background .15s}',
    '.lop-switch i::after{content:"";position:absolute;inset-inline-start:3px;inset-block-start:3px;inline-size:20px;block-size:20px;border-radius:50%;background:#fff;transition:inset-inline-start .15s}',
    '.lop-switch input:checked+i{background:var(--primary,#3559d8)}',
    '.lop-switch input:checked+i::after{inset-inline-start:21px}',
    '.lop-switch input:focus-visible+i{outline:2px solid var(--primary,#3559d8);outline-offset:2px}',
    '.lop-row input:focus-visible,.lop-row select:focus-visible{outline:2px solid var(--primary,#3559d8);outline-offset:2px}'
  ].join('\n');

  function ensureCSS(doc) {
    doc = doc || (typeof document !== 'undefined' ? document : null);
    if (!doc) return;
    if (doc.getElementById('lop-css')) return;
    var st = doc.createElement('style');
    st.id = 'lop-css';
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  function el(doc, tag, attrs, text) {
    var e = doc.createElement(tag);
    if (attrs) for (var k in attrs) if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function buildControl(doc, option, value, onInput) {
    var row = el(doc, 'div', { class: 'lop-row', 'data-opt': option.id });
    var lab = el(doc, 'label', { class: 'lop-lab', for: 'lop-' + option.id }, option.labelAr);
    row.appendChild(lab);
    var ctl = el(doc, 'div', { class: 'lop-ctl' });
    var input;

    if (option.type === 'range') {
      input = el(doc, 'input', {
        type: 'range', id: 'lop-' + option.id, min: String(option.min), max: String(option.max),
        step: String(option.step || 1), value: String(value),
        'aria-label': option.labelAr, 'aria-valuemin': String(option.min),
        'aria-valuemax': String(option.max), 'aria-valuenow': String(value)
      });
      var out = el(doc, 'output', { class: 'lop-val', for: 'lop-' + option.id });
      var unit = (option.effect && option.effect.unit) || '';
      out.textContent = value + (unit ? ' ' + unit : '');
      input.addEventListener('input', function () {
        var v = normalize(option, parseFloat(input.value));
        input.setAttribute('aria-valuenow', String(v));
        out.textContent = v + (unit ? ' ' + unit : '');
        onInput(option.id, v);
      });
      ctl.appendChild(input); ctl.appendChild(out);
    } else if (option.type === 'color') {
      input = el(doc, 'input', { type: 'color', id: 'lop-' + option.id, value: String(value), 'aria-label': option.labelAr });
      /* 1.6.9.117: اللوحة direction:rtl، فكانت «#d9b665» تتعرض «d9b665#» — الحل: اتجاه LTR معزول للكود */
      var code = el(doc, 'span', { class: 'lop-val lop-hex' }, String(value));
      input.addEventListener('input', function () {
        var v = normalize(option, input.value);
        code.textContent = v;
        onInput(option.id, v);
      });
      ctl.appendChild(input); ctl.appendChild(code);
    } else if (option.type === 'select') {
      input = el(doc, 'select', { id: 'lop-' + option.id, 'aria-label': option.labelAr });
      option.options.forEach(function (s) {
        var o = el(doc, 'option', { value: s.value }, s.labelAr);
        if (s.value === value) o.selected = true;
        input.appendChild(o);
      });
      input.addEventListener('change', function () { onInput(option.id, normalize(option, input.value)); });
      ctl.appendChild(input);
    } else if (option.type === 'toggle') {
      var sw = el(doc, 'label', { class: 'lop-switch' });
      input = el(doc, 'input', { type: 'checkbox', role: 'switch', id: 'lop-' + option.id, 'aria-label': option.labelAr });
      input.checked = !!value;
      var i = el(doc, 'i'); i.setAttribute('aria-hidden', 'true');
      input.addEventListener('change', function () { onInput(option.id, !!input.checked); });
      sw.appendChild(input); sw.appendChild(i);
      ctl.appendChild(sw);
      lab.setAttribute('for', 'lop-' + option.id);
    }
    row.appendChild(ctl);
    return row;
  }

  function render(container, toolNode, values, onChange) {
    var doc = container.ownerDocument || document;
    ensureCSS(doc);
    container.textContent = '';
    var body = el(doc, 'div', { class: 'lop-body', role: 'group', 'aria-label': toolNode.labelAr || toolNode.id });
    var groups = {};
    var isVector = toolNode && toolNode.lab === 'vector';
    var isLayout = toolNode && toolNode.lab === 'layout';
    var groupList = isVector ? VECTOR_GROUPS : isLayout ? LAYOUT_GROUPS : GROUPS;
    (toolNode.options || []).forEach(function (o) {
      var gid = (isVector || isLayout) ? groupOfFor(toolNode, o) : groupOf(o);
      (groups[gid] = groups[gid] || []).push(o);
    });

    var lookup = {};
    groupList.forEach(function (g) {
      var list = groups[g.id];
      if (!list || !list.length) return;
      var sec = el(doc, 'section', { class: 'lop-group', 'data-group': g.id });
      sec.appendChild(el(doc, 'h4', null, g.label));
      list.forEach(function (o) {
        var v = (values && values[o.id] !== undefined) ? values[o.id] : o['default'];
        var row = buildControl(doc, o, v, function (id, val) {
          lookup[id] = val;
          if (typeof onChange === 'function') onChange(id, val);
        });
        lookup[o.id] = v;
        sec.appendChild(row);
      });
      body.appendChild(sec);
    });
    container.appendChild(body);
    return { el: body, values: lookup };
  }

  var api = { render: render, normalize: normalize, groupOf: groupOf, groupOfFor: groupOfFor, GROUPS: GROUPS, VECTOR_GROUPS: VECTOR_GROUPS, LAYOUT_GROUPS: LAYOUT_GROUPS, ensureCSS: ensureCSS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.HatoomiLabOptionsRenderer = api;
})(typeof window !== 'undefined' ? window : globalThis);
