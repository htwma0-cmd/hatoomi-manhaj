/* ============================================================================
   Hatoomi — جسر PSD لمحرّر الصور (design-lab-images.html)
   build: photo-psd 1.0 · MIT · يعتمد على ag-psd (MIT) المحمّل قبله في window.agPsd

   يضيف للمحرّر:
     • تصدير PSD حقيقي بطبقات: اسم، ظهور، عتامة، وضع دمج، قناع طبقة.
     • استيراد PSD: كل طبقة ترجع طبقة صورة في نفس المحرّر بنفس الاسم والعتامة والوضع.
   ولا يبني محرّكاً موازياً: كل بكسلات الطبقات تُرسم بمحرّك المحرّر نفسه (X.dots)
   بعد عزل الطبقة، فالفلاتر والأقنعة وأنماط الطبقة تخرج كما تظهر على الشاشة.

   التحميل: بعد ag-psd.min.js، وقبل تسجيل مختبر الصور (design-lab-images-pro-inline).
   ============================================================================ */
(function () {
  'use strict';
  if (window.HatPsd) return;

  /* أوضاع المحرّر → أسماء أوضاع PSD الرسمية */
  var TO_PSD = {
    normal: 'normal', multiply: 'multiply', screen: 'screen', overlay: 'overlay',
    soft: 'soft light', hard: 'hard light', darken: 'darken', lighten: 'lighten',
    dodge: 'color dodge', burn: 'color burn', add: 'linear dodge', sub: 'subtract',
    diff: 'difference', excl: 'exclusion', hue: 'hue', satur: 'saturation',
    color: 'color', lumi: 'luminosity',
    /* الأوضاع التسعة الجديدة (patch الأوضاع ٢٧) */
    diss: 'dissolve', lbrn: 'linear burn', dkcl: 'darker color', lgcl: 'lighter color',
    vlit: 'vivid light', llit: 'linear light', plit: 'pin light', hmix: 'hard mix', fdiv: 'divide'
  };
  var FROM_PSD = {};
  for (var k in TO_PSD) FROM_PSD[TO_PSD[k]] = k;
  /* أسماء قديمة كانت تُكتب في المشاريع */
  FROM_PSD['linear dodge (add)'] = 'add';
  FROM_PSD['color dodge (linear)'] = 'dodge';

  var state = { X: null, H: null, spec: null, busy: false };

  /* ---------- أدوات صغيرة ---------- */
  function el(t, o) { var e = document.createElement(t); if (o) Object.assign(e, o); return e; }
  function toast(msg) { try { state.X && state.X.toast ? state.X.toast(msg) : console.log('[psd]', msg); } catch (e) { } }
  function safeName(s) { return String(s || 'hatoomi').replace(/[\\/:*?"<>|\x00-\x1f]/g, '-').replace(/[. ]+$/, '').trim() || 'hatoomi'; }

  function canvasOfDots(X, x0, y0, w, h, k, o) {
    var c = el('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d', { willReadFrequently: true });
    var P = 1536;
    for (var b = 0; b < h; b += P) for (var a = 0; a < w; a += P) {
      var tw = Math.min(P, w - a), th = Math.min(P, h - b);
      var d = X.dots(x0 + a / k, y0 + b / k, tw, th, k, o || {});
      g.putImageData(new ImageData(d, tw, th), a, b);
    }
    return c;
  }

  /* الطبقة وحدها، بعتامة كاملة، بدون إخفاء ولا تعديلات على حالة المشروع بعد الرجوع */
  function isolated(X, item, opts) {
    var items = X.project.items, saved = [];
    for (var i = 0; i < items.length; i++) saved.push({ hidden: items[i].hidden, op: items[i].op, moff: items[i].moff });
    for (var j = 0; j < items.length; j++) {
      items[j].hidden = items[j] !== item;
      items[j].op = 1;
      /* القناع يُصدَّر قناةً مستقلة في PSD، فلا يُخبز في البكسلات مرة ثانية */
      items[j].moff = true;
    }
    try {
      return canvasOfDots(X, 0, 0, X.project.w, X.project.h, 1, { hq: true, bg: false });
    } finally {
      for (var n = 0; n < items.length; n++) {
        items[n].hidden = saved[n].hidden; items[n].op = saved[n].op; items[n].moff = saved[n].moff;
      }
    }
  }

  /* قناع الطبقة بحجم الصورة: أبيض يظهر، أسود يخفي — وهو نفس معنى قناع PSD */
  function maskCanvas(X, item) {
    if (!item.mask) return null;
    var a = X.A && X.A.get ? X.A.get(item.mask) : null;
    if (!a || !a.src) return null;
    var W = X.project.w, H = X.project.h;
    var c = el('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    /* القناع يغطي صندوق الطبقة: نضعه في مكانه من الصورة */
    var m = el('canvas'); m.width = a.src.width; m.height = a.src.height;
    var mg = m.getContext('2d', { willReadFrequently: true });
    mg.drawImage(a.src, 0, 0);
    var d = mg.getImageData(0, 0, m.width, m.height), p = d.data;
    for (var i = 0; i < p.length; i += 4) {
      var v = Math.round((p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) * (p[i + 3] / 255));
      p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255;
    }
    mg.putImageData(d, 0, 0);
    g.save();
    g.translate(item.x, item.y);
    g.rotate((item.rot || 0) * Math.PI / 180);
    g.scale(item.sx || 1, item.sy || 1);
    g.imageSmoothingQuality = 'high';
    g.drawImage(m, -Math.abs(item.w) / 2, -Math.abs(item.h) / 2, Math.abs(item.w), Math.abs(item.h));
    g.restore();
    return c;
  }

  /* ---------- تصدير ---------- */
  function buildPsd(X) {
    var agPsd = window.agPsd;
    if (!agPsd) throw new Error('ag-psd غير محمّل.');
    if (!X || !X.dots) throw new Error('لم أجد محرّك المحرّر (X.dots).');
    var p = X.project, W = p.w, H = p.h, children = [], skipped = [], n = 0;
    for (var i = 0; i < p.items.length; i++) {
      var q = p.items[i];
      if (q.kind === 'adjust') { skipped.push(q.name); continue; }
      var cv;
      try { cv = isolated(X, q); } catch (e) { skipped.push(q.name); continue; }
      var layer = {
        name: (q.clip ? '↳ ' : '') + (q.name || ('طبقة ' + (++n))),
        canvas: cv,
        opacity: Math.max(0, Math.min(1, q.op == null ? 1 : q.op)),
        blendMode: TO_PSD[q.blend] || 'normal',
        hidden: !!q.hidden,
        clipping: !!q.clip
      };
      var mc = maskCanvas(X, q);
      if (mc) layer.mask = { canvas: mc, left: 0, top: 0, defaultColor: 255 };
      children.push(layer);
    }
    /* الصورة المجمّعة كما تظهر على الشاشة */
    var comp = canvasOfDots(X, 0, 0, W, H, 1, { hq: true });
    var psd = {
      width: W, height: H, children: children,
      imageData: comp.getContext('2d').getImageData(0, 0, W, H)
    };
    var buf = agPsd.writePsd(psd, { generateThumbnail: false });
    return { buffer: buf, layers: children.length, skipped: skipped, width: W, height: H };
  }

  function saveBuffer(buffer, name, type) {
    var blob = new Blob([buffer], { type: type || 'application/octet-stream' });
    try {
      if (window.hatoomiAndroid && window.hatoomiAndroid.save) { /* جسر التطبيق إن وُجد */ }
    } catch (e) { }
    var a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 6000);
    return blob;
  }

  function exportPsd(opts) {
    opts = opts || {};
    var X = state.X;
    if (!X) return Promise.reject(new Error('المحرّر لم يجهز بعد.'));
    if (state.busy) return Promise.reject(new Error('عملية PSD جارية.'));
    state.busy = true;
    return new Promise(function (res, rej) {
      setTimeout(function () {
        try {
          var out = buildPsd(X);
          var name = safeName(opts.name || (X.project.name || 'hatoomi')) + '.psd';
          saveBuffer(out.buffer, name, 'image/vnd.adobe.photoshop');
          toast('صُدّر PSD: ' + out.layers + ' طبقة' + (out.skipped.length ? ' (تخطّيت ' + out.skipped.length + ' طبقة تعديل)' : ''));
          res({ name: name, layers: out.layers, skipped: out.skipped, bytes: out.buffer.byteLength, width: out.width, height: out.height, buffer: out.buffer });
        } catch (e) { rej(e); } finally { state.busy = false; }
      }, 30);
    });
  }

  /* ---------- استيراد ---------- */
  function psdToProject(psd, fileName) {
    var now = new Date().toISOString(), assets = [], items = [], uid = 0;
    function addLayer(L) {
      if (!L) return;
      if (L.children && L.children.length) { for (var i = 0; i < L.children.length; i++) addLayer(L.children[i]); return; }
      var cv = L.canvas;
      if (!cv) return;
      var id = 'a' + (++uid) + Math.random().toString(36).slice(2, 6);
      assets.push({ id: id, name: L.name || 'طبقة', dataUrl: cv.toDataURL('image/png') });
      var maskId = null;
      if (L.mask && L.mask.canvas) {
        maskId = 'm' + (++uid) + Math.random().toString(36).slice(2, 6);
        assets.push({ id: maskId, name: (L.name || 'طبقة') + ' — قناع', dataUrl: L.mask.canvas.toDataURL('image/png') });
      }
      items.push({
        id: 'l' + (++uid) + Math.random().toString(36).slice(2, 6),
        kind: 'image',
        name: String(L.name || 'طبقة').slice(0, 60),
        hidden: !!L.hidden,
        locked: false,
        op: typeof L.opacity === 'number' ? Math.max(0, Math.min(1, L.opacity)) : 1,
        blend: FROM_PSD[L.blendMode] || 'normal',
        clip: !!L.clipping,
        x: (L.left || 0) + cv.width / 2,
        y: (L.top || 0) + cv.height / 2,
        sx: 1, sy: 1, rot: 0,
        w: cv.width, h: cv.height,
        mask: maskId, moff: false, mf: 0,
        asset: id
      });
    }
    var ch = psd.children || [];
    for (var i = 0; i < ch.length; i++) addLayer(ch[i]);
    return {
      format: 'hatimage', version: 1,
      id: 'p' + Math.random().toString(36).slice(2, 10),
      name: String(fileName || 'PSD').replace(/\.psd$/i, '').slice(0, 80) || 'PSD',
      createdAt: now, updatedAt: now,
      w: psd.width, h: psd.height, bg: '#ffffff',
      items: items, history: [], assets: assets
    };
  }

  function importPsd(file) {
    var X = state.X, agPsd = window.agPsd;
    if (!X) return Promise.reject(new Error('المحرّر لم يجهز بعد.'));
    if (!agPsd) return Promise.reject(new Error('ag-psd غير محمّل.'));
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onerror = function () { rej(r.error); };
      r.onload = function () {
        setTimeout(function () {
          try {
            var psd = agPsd.readPsd(r.result, { useImageData: false });
            var proj = psdToProject(psd, file.name);
            if (!proj.items.length) throw new Error('ملف PSD بلا طبقات قابلة للقراءة.');
            Promise.resolve(window.HatImageLab.importText(JSON.stringify(proj))).then(function (ok) {
              toast('فُتح PSD: ' + proj.items.length + ' طبقة');
              res({ layers: proj.items.length, width: proj.width, height: proj.height, replaced: ok !== false });
            }, rej);
          } catch (e) { rej(e); }
        }, 30);
      };
      r.readAsArrayBuffer(file);
    });
  }

  function pickPsd() {
    var inp = el('input', { type: 'file', accept: '.psd,image/vnd.adobe.photoshop' });
    inp.style.position = 'fixed'; inp.style.left = '-9999px';
    document.body.append(inp);
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      inp.remove();
      if (f) importPsd(f).catch(function (e) { toast('تعذر فتح PSD: ' + e.message); });
    };
    inp.click();
  }

  /* ---------- الواجهة: عنصران في قائمة الملف ---------- */
  function install(X, H, spec) {
    state.X = X; state.H = H; state.spec = spec;
    try {
      var menus = spec && spec.menus;
      if (menus && menus.length) {
        var fileMenu = menus[0];
        fileMenu.items = fileMenu.items || [];
        fileMenu.items.push('-',
          { t: 'تصدير PSD (طبقات)', run: function () { exportPsd().catch(function (e) { toast('تعذر التصدير: ' + e.message); }); } },
          { t: 'فتح ملف PSD…', run: pickPsd }
        );
      }
      if (spec) {
        spec.api = spec.api || {};
        spec.api.psd = {
          export: exportPsd,
          import: importPsd,
          open: pickPsd,
          blendToPsd: TO_PSD,
          blendFromPsd: FROM_PSD
        };
      }
    } catch (e) { console.warn('[hat-psd] install', e); }
  }

  window.HatPsd = {
    version: '1.0',
    get engine() { return state.X; },
    get ready() { return !!state.X; },
    export: exportPsd,
    import: importPsd,
    open: pickPsd,
    build: function () { return buildPsd(state.X); },
    _install: install,
    blendToPsd: TO_PSD,
    blendFromPsd: FROM_PSD
  };

  /* نلتف على تسجيل المختبر: نضيف القائمتين بعد أن يبني المختبر مواصفته */
  try {
    if (window.HatPro && typeof window.HatPro.lab === 'function') {
      var origLab = window.HatPro.lab.bind(window.HatPro);
      window.HatPro.lab = function (key, factory) {
        return origLab(key, function (X, H) {
          var spec = factory(X, H);
          if (key === 'images') { try { install(X, H, spec); } catch (e) { console.warn('[hat-psd]', e); } }
          return spec;
        });
      };
      window.HatPsd.hooked = true;
    } else {
      window.HatPsd.hooked = false;
    }
  } catch (e) { console.warn('[hat-psd] hook', e); }
})();
