/* v239 — شاشة محرّك اللابتوب: حالة حقيقية من المحرّك نفسه، خطوات ربط، وفصل الجهاز */
(function (g) {
  var META = 'hatoomi-engine-meta', lastSeen = 0, timer = null, scanning = false;
  function meta() { try { return JSON.parse(localStorage.getItem(META) || '{}') || {}; } catch (e) { return {}; } }
  function setMeta(p) { try { var m = meta(); for (var k in p) m[k] = p[k]; localStorage.setItem(META, JSON.stringify(m)); } catch (e) {} }
  function ago(t) {
    if (!t) return 'لسه ما اتصلش';
    var m = Math.round((Date.now() - t) / 60000);
    return m < 1 ? 'الآن' : m < 60 ? 'من ' + m + ' دقيقة' : m < 1440 ? 'من ' + Math.round(m / 60) + ' ساعة' : 'من ' + Math.round(m / 1440) + ' يوم';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function dot(on) { return '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:' + (on ? '#2ec495' : '#c98a00') + ';margin-inline-end:6px"></span>'; }
  function steps(st) {
    var s = [
      { t: 'البحث عن اللابتوب', ok: !!st.cfg.base },
      { t: 'السماح بالاتصال باللابتوب', ok: !!st.info || !!st.cfg.token },
      { t: 'رمز الربط', ok: !!st.cfg.token },
      { t: 'مربوط وشغّال', ok: st.state === 'online' }
    ];
    var cur = 0; for (var i = 0; i < s.length; i++) { if (!s[i].ok) { cur = i; break; } if (i === s.length - 1) cur = s.length; }
    return s.map(function (x, i) {
      var on = x.ok, now = (i === cur);
      return '<div style="display:flex;gap:8px;align-items:center;padding:4px 0;font-size:13px;' + (now ? 'font-weight:700' : 'opacity:' + (on ? 1 : .6)) + '">' +
        '<span style="width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-size:11px;border:1px solid ' + (on ? '#2ec495' : (now ? '#c98a00' : 'rgba(127,127,127,.5)')) + ';color:' + (on ? '#2ec495' : 'inherit') + '">' + (on ? '✓' : (i + 1)) + '</span>' +
        '<span>' + x.t + '</span></div>';
    }).join('');
  }
  function render() {
    var host = document.getElementById('hEngineRow'); if (!host) return;
    var E = g.HatoomiEngine; if (!E) return;
    var st = E.status ? E.status() : { state: E.state, info: E.info, cfg: { base: '', token: false } };
    if (st.state === 'online') { lastSeen = Date.now(); setMeta({ lastOnlineAt: lastSeen }); }
    var m = meta();
    var online = st.state === 'online';
    var head = online ? '<span style="color:#2ec495">' + dot(1) + 'اللابتوب متصل وشغّال</span>'
      : (st.cfg.token ? '<span style="color:#c98a00">' + dot(0) + 'اللابتوب مش متاح دلوقتي — مش قادر أوصله</span>'
        : '<span style="opacity:.8">' + dot(0) + 'لسه مش مربوط بلابتوب</span>');
    var dev = '';
    if (st.cfg.token) {
      var saved = {}; try { saved = JSON.parse(localStorage.getItem('hatoomi-engine-v1') || '{}') || {}; } catch (e) {}
      if (st.info && st.info.name) setMeta({ name: st.info.name });
      if (st.info && st.info.version) setMeta({ version: st.info.version });
      var nm = (st.info && (st.info.name || st.info.host)) || saved.name || m.name || 'لابتوب';
      var plat = (st.info && (st.info.platform || st.info.os)) || '';
      dev = '<div class="set-row" style="display:block"><b>' + esc(nm) + '</b>' +
        '<span style="font-size:12px;opacity:.7;display:block">' + esc(plat) + (st.cfg.base ? ' · ' + esc(st.cfg.base) : '') + '</span>' +
        '<span style="font-size:12px;opacity:.7;display:block">إصدار المحرّك: ' + esc((st.info && st.info.version) || m.version || '—') + '</span>' +
        '<span style="font-size:12px;opacity:.7;display:block">آخر اتصال: ' + ago(m.lastOnlineAt || lastSeen) + '</span>' +
        '<span style="font-size:12px;opacity:.7;display:block">آخر مهمة: ' + (m.lastJob ? esc(m.lastJob.title) + ' · ' + ago(m.lastJob.at) : 'مفيش مهام لسه') + '</span>' +
        '<div style="margin-top:8px"><button class="btn sm" id="hatUnpair">افصل اللابتوب</button></div></div>';
    }
    var body = '';
    if (!st.cfg.token) {
      body = '<div class="set-row" style="display:block">' +
        '<button class="btn sm" id="hatFind">دوّر على اللابتوب</button>' +
        '<div id="hatFindSt" style="font-size:12px;opacity:.75;margin-top:6px">بنلف على الشبكة المحلية (البورت 8765) ونجيب اللابتوب لوحده. أول مرة هيطلع طلب إذن الوصول لأجهزة الشبكة المحلية — اضغط «سماح»، وبعدها مش هيتكرر.</div>' +
        (st.cfg.base ? '<div style="font-size:12px;opacity:.75;margin-top:6px">لقيت اللابتوب على ' + esc(st.cfg.base) + '</div>' : '') +
        (st.cfg.base && !st.cfg.token ? '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><input id="hatCode" dir="ltr" inputmode="numeric" maxlength="6" placeholder="482913" style="width:120px;padding:9px 11px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font-family:inherit;letter-spacing:.2em;text-align:center"><button class="btn sm" id="hatPair">اربط</button></div>' : '') +
        '<div id="hatPairMsg" style="font-size:12px;opacity:.75;margin-top:6px"></div></div>';
    }
    /* v247: لوحة الشغل من تنفيذ واحد في العميل، والشاشة دي هي اللي بترسمها — بلا مالك تاني للصف */
    var clientHtml = '';
    try { if (E.workPanelHtml) clientHtml = E.workPanelHtml(); } catch (e) {}
    var __html = '<div class="set-group">' +
      '<div class="set-row" style="display:block"><b>حالة المحرّك</b><span style="display:block;font-size:13px;margin-top:4px">' + head + '</span>' +
      '<span style="display:block;font-size:12px;opacity:.7;margin-top:4px">الحالة بتتقري من المحرّك نفسه كل ١٥ ثانية، مش من علامة محفوظة.</span></div>' +
      dev + body +
      '<div class="set-row" style="display:block"><b style="font-size:13px">خطوات الربط</b>' + steps(st) + '</div>' +
      '</div>' + clientHtml;
    if (host.__last === __html) return;
    var ae = document.activeElement;
    if (ae && host.contains(ae) && /^(INPUT|TEXTAREA)$/.test(ae.tagName)) return;
    host.__last = __html;
    host.innerHTML = __html;
    host.onclick = function (ev) {
      var t = ev.target;
      var job = t && t.closest ? t.closest('[data-hatjob]') : null;
      if (job) { ev.preventDefault(); try { E.pick(job.getAttribute('data-hatjob')); } catch (e) {} return; }
      var cx = t && t.closest ? t.closest('[data-hatcancel]') : null;
      if (cx) { ev.preventDefault(); try { E.cancel(cx.getAttribute('data-hatcancel')); } catch (e) {} render(); }
    };
    var f = document.getElementById('hatFind');
    if (f) {
      if (scanning) f.textContent = 'إلغاء البحث';
      f.onclick = function () {
        var s = document.getElementById('hatFindSt');
        if (scanning) {
          try { g.HatoomiDiscover && g.HatoomiDiscover.cancel(); } catch (e) {}
          scanning = false;
          if (s) s.textContent = 'وقفت البحث.';
          render();
          return;
        }
        scanning = true;
        if (s) s.textContent = 'بجرّب عناوين الشبكة…';
        f.textContent = 'إلغاء البحث';
        var started = Date.now();
        (g.HatoomiDiscover ? g.HatoomiDiscover.run(function (tried, total, msg) {
          var q = document.getElementById('hatFindSt');
          if (q) q.textContent = (msg || ('بجرّب ' + tried + ' من ' + total)) + ' · ' + Math.round((Date.now() - started) / 1000) + ' ث';
        }) : Promise.resolve(null))
          .then(function (found) {
            scanning = false;
            if (found) { setMeta({ base: found }); try { localStorage.setItem('hatoomi-engine-base', found); } catch (e) {} }
            var s2 = document.getElementById('hatFindSt');
            if (s2) s2.textContent = found ? 'لقيت اللابتوب — اكتب الرمز الـ٦ أرقام اللي على شاشته.' : 'مش لاقي اللابتوب. اتأكد إنه شغال على نفس الواي فاي، أو اكتب العنوان من الإعداد المتقدم.';
            render();
          });
      };
    }
    var pr = document.getElementById('hatPair');
    if (pr) pr.onclick = function () {
      var c = (document.getElementById('hatCode') || {}).value || '';
      var msg = document.getElementById('hatPairMsg');
      var base = (g.HatoomiEngine.status().cfg.base) || meta().base || '';
      g.HatoomiEngine.pair(base, c).then(function () { if (msg) msg.textContent = 'اتربط ✓'; render(); })
        .catch(function (e) { if (msg) msg.textContent = (e && e.message) || 'مش قادر أربط'; });
    };
    var un = document.getElementById('hatUnpair');
    if (un) un.onclick = function () {
      if (!confirm('أفصل اللابتوب؟ هتحتاج تكتب رمز الربط تاني.')) return;
      try { g.HatoomiEngine.forget(); } catch (e) { }
      setMeta({ lastOnlineAt: 0, base: '' });
      render();
    };
  }
  function start() {
    if (timer) return;
    try { document.addEventListener('hatoomi-engine', render); } catch (e) {}
    timer = setInterval(render, 2000);
    render();
  }
  g.HatoomiPanel = { render: render, start: start };
})(window);
