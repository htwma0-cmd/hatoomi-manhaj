
/* ===== لصق موحّد لمختبرات حتومي — يُدمج داخل سكربت الصفحة نفسها =====
   يستخرج الصورة من كل أشكال الحافظة (ملف، عنصر blob، HTML فيه <img>، data URL نصي)
   ويفكّ data: محلياً بلا fetch (CSP الصفحة يمنع fetch على data:).
   ويضيف زر «لصق» الذي يعمل داخل WebView حين لا يصل حدث paste. */
(function () {
  'use strict';
  var ADDER = function () {
    if (window.HatImageLab && window.HatImageLab.addFiles) return function (f) { return window.HatImageLab.addFiles(f); };
    if (window.HatDesignLab && window.HatDesignLab.addImages) return function (f) { return window.HatDesignLab.addImages(f); };
    if (typeof addFiles === 'function') return addFiles;
    if (typeof addImages === 'function') return addImages;
    var inp = document.querySelector('input[type=file]');
    return function (files) {
      if (!inp) return false;
      var dt = new DataTransfer();
      for (var i = 0; i < files.length; i++) dt.items.add(files[i]);
      inp.files = dt.files;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    };
  };

  function blobFromDataUrl(url) {
    var m = /^data:([^;,]*)(;base64)?,([\s\S]*)$/i.exec(url);
    if (!m) return null;
    var type = m[1] || 'image/png', bin;
    try {
      if (m[2]) {
        var raw = atob(m[3].replace(/\s+/g, ''));
        bin = new Uint8Array(raw.length);
        for (var i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
      } else {
        var dec = decodeURIComponent(m[3]);
        bin = new Uint8Array(dec.length);
        for (var j = 0; j < dec.length; j++) bin[j] = dec.charCodeAt(j);
      }
    } catch (e) { return null; }
    return new Blob([bin], { type: type });
  }

  function fileFromUrl(url, name) {
    if (!url) return Promise.resolve(null);
    if (/^data:/i.test(url)) {
      var b = blobFromDataUrl(url);
      if (!b) return Promise.resolve(null);
      var t = (b.type || 'image/png').split(';')[0], x = (t.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('svg+xml', 'svg');
      return Promise.resolve(new File([b], (name || 'لصق') + '.' + x, { type: t }));
    }
    return fetch(url, { mode: 'cors' }).then(function (r) { return r.blob(); })
      .then(function (b2) {
        var t2 = (b2.type || 'image/png').split(';')[0], x2 = (t2.split('/')[1] || 'png').replace('jpeg', 'jpg');
        return new File([b2], (name || 'لصق') + '.' + x2, { type: t2 });
      }).catch(function () { return null; });
  }

  function htmlImg(html) {
    try {
      var d = new DOMParser().parseFromString(html, 'text/html');
      var im = d.querySelector('img[src]');
      return im ? im.getAttribute('src') : null;
    } catch (e) { return null; }
  }

  /* ‏files ← items ← text/html ← text/plain(data:) */
  function collect(dt) {
    var out = [], i;
    if (dt && dt.files) for (i = 0; i < dt.files.length; i++) if (/^image\//.test(dt.files[i].type)) out.push(dt.files[i]);
    if (!out.length && dt && dt.items) {
      for (i = 0; i < dt.items.length; i++) {
        var it = dt.items[i];
        if (it.kind === 'file' && /^image\//.test(it.type)) { var f = it.getAsFile(); if (f) out.push(f); }
      }
    }
    if (out.length) return Promise.resolve(out);
    var html = dt && dt.getData ? dt.getData('text/html') || '' : '';
    var src = htmlImg(html);
    var plain = dt && dt.getData ? (dt.getData('text/plain') || '').trim() : '';
    if (!src && /^data:image\//i.test(plain)) src = plain;
    return fileFromUrl(src, 'لصق').then(function (file) {
      if (file) return [file];
      if (plain && plain !== src && /^data:image\//i.test(plain)) {
        return fileFromUrl(plain, 'لصق').then(function (f2) { return f2 ? [f2] : []; });
      }
      return [];
    });
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (t) { t.textContent = msg; t.classList.add('on'); setTimeout(function () { t.classList.remove('on'); }, 3000); }
  }

  function deliver(dt) {
    return collect(dt).then(function (files) {
      if (files.length) {
        ADDER()(files);
        toast('أُضيفت الصورة الملصوقة.');
        return true;
      }
      return false;
    }).catch(function () { return false; });
  }

  function typing(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    var t = (el.tagName || '').toUpperCase();
    if (t === 'TEXTAREA' || t === 'SELECT') return true;
    return t === 'INPUT' && ['range', 'color', 'checkbox', 'file', 'button'].indexOf((el.type || '').toLowerCase()) < 0;
  }

  /* قبل مستمعات الصفحة: نلتقط ونوقف الانتشار حتى لا تُضاف الصورة مرتين */
  window.addEventListener('paste', function (e) {
    try {
      if (typing(e.target) || document.querySelector('dialog[open]')) return;
      var dt = e.clipboardData;
      if (!dt) return;
      var looksImage = (dt.files && dt.files.length && /^image\//.test(dt.files[0].type)) ||
        (dt.items && Array.prototype.some.call(dt.items, function (i) { return i.kind === 'file' && /^image\//.test(i.type); })) ||
        /<img[\s>]/i.test(dt.getData ? dt.getData('text/html') || '' : '') ||
        /^data:image\//i.test((dt.getData ? dt.getData('text/plain') || '' : '').trim());
      if (!looksImage) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      deliver(dt);
    } catch (err) { /* لا نكسر المحرّر */ }
  }, true);

  /* زر «لصق»: المسار الذي يعمل داخل WebView */
  function button() {
    if (document.getElementById('hatPasteBtn')) return;
    var b = document.createElement('button');
    b.id = 'hatPasteBtn'; b.type = 'button'; b.textContent = 'لصق';
    b.setAttribute('aria-label', 'لصق من الحافظة');
    b.style.cssText = 'position:fixed;inset-inline-start:12px;bottom:56px;z-index:9998;padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:#0f6b53;color:#fff;font:600 14px/1 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer';
    document.body.append(b);

    var dlg = document.createElement('dialog');
    dlg.id = 'hatPasteDlg';
    dlg.style.cssText = 'border:0;border-radius:14px;padding:0;max-width:min(92vw,420px);background:#151F35;color:#EAF0FF';
    dlg.innerHTML = '<form method="dialog" style="margin:0;padding:16px">' +
      '<div style="font:700 15px/1.6 system-ui;margin-bottom:8px">الصق هنا</div>' +
      '<div style="font:400 13px/1.7 system-ui;opacity:.8;margin-bottom:10px">اضغط داخل المربع ثم الصق الصورة (Ctrl+V أو زر اللصق في لوحة المفاتيح).</div>' +
      '<div id="hatPasteBox" contenteditable="true" style="min-height:96px;border:1px dashed #4a5c80;border-radius:10px;padding:10px;background:#1C2942;font:14px/1.6 system-ui;outline:none"></div>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:12px">' +
      '<button value="close" style="padding:8px 12px;border-radius:8px;border:1px solid #4a5c80;background:transparent;color:inherit;font:600 13px system-ui">إغلاق</button></div></form>';
    document.body.append(dlg);
    var box = dlg.querySelector('#hatPasteBox');
    box.addEventListener('paste', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      deliver(e.clipboardData).then(function (ok) { if (ok) { try { dlg.close(); } catch (x) { } } });
    }, true);

    b.onclick = function () {
      if (navigator.clipboard && navigator.clipboard.read) {
        navigator.clipboard.read().then(function (items) {
          var tasks = [];
          for (var i = 0; i < items.length; i++) {
            (function (item) {
              for (var j = 0; j < (item.types || []).length; j++) {
                if (/^image\//.test(item.types[j])) tasks.push(item.getType(item.types[j]).then(function (bl) {
                  return new File([bl], 'لصق.png', { type: bl.type || 'image/png' });
                }));
              }
            })(items[i]);
          }
          if (!tasks.length) throw new Error('empty');
          return Promise.all(tasks).then(function (files) { ADDER()(files); toast('أُضيفت الصورة الملصوقة.'); });
        }).catch(function () { try { dlg.showModal(); box.focus(); } catch (e) { } });
        return;
      }
      try { dlg.showModal(); box.focus(); } catch (e) { }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', button);
  else setTimeout(button, 800);
})();

