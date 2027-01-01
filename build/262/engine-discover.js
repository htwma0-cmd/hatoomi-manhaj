/* v247 — البحث عن محرّك اللابتوب: عنوان واحد معروف الأول، وبعدها شبكة الجهاز نفسها بس، بسقف زمني وإلغاء */
(function (g) {
  var PORT = 8765;
  var PROBE_MS = 800;      /* مهلة كل عنوان */
  var CONCURRENCY = 32;    /* بالتوازي */
  var HARD_CAP_MS = 7000;  /* سقف كلي: بعد كده بنقول مش لاقيه */

  function withTimeout(url, ms) {
    var ctl = null, timer = null;
    try { ctl = new AbortController(); } catch (e) {}
    var opts = { method: 'GET', cache: 'no-store' };
    if (ctl) opts.signal = ctl.signal;
    var p = fetch(url, opts).then(function (r) { return (r && (r.ok || r.status === 401)) ? url : null; })
      .catch(function () { return null; });
    var t = new Promise(function (res) { timer = setTimeout(function () { try { ctl && ctl.abort(); } catch (e) {} res(null); }, ms); });
    return Promise.race([p, t]).then(function (v) { clearTimeout(timer); return v; });
  }

  /* آخر عنوان اتربط بيه الجهاز — بيتجرب قبل أي مسح */
  function lastKnown() {
    var out = [];
    try {
      var raw = g.localStorage.getItem('hatoomi-engine-v1');
      var m = raw ? JSON.parse(raw) : null;
      if (m && m.base) out.push(String(m.base).replace(/\/+$/, ''));
      var b = g.localStorage.getItem('hatoomi-engine-base');
      if (b) out.push(String(b).replace(/\/+$/, ''));
    } catch (e) {}
    return out;
  }

  /* عنوان الجهاز نفسه على الشبكة المحلية → منه نستنتج /24 واحدة بس */
  function deviceIp() {
    return new Promise(function (resolve) {
      var done = false, pc = null;
      function fin(ip) { if (done) return; done = true; try { pc && pc.close(); } catch (e) {} resolve(ip); }
      try {
        if (!g.RTCPeerConnection) return fin(null);
        pc = new g.RTCPeerConnection({ iceServers: [] });
        pc.createDataChannel('hat');
        pc.onicecandidate = function (e) {
          if (!e.candidate) return;
          var m = /(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/.exec(e.candidate.candidate || '');
          if (m && !/^0\./.test(m[1]) && m[1] !== '127.0.0.1') fin(m[1]);
        };
        pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).catch(function () { fin(null); });
        setTimeout(function () { fin(null); }, 1200);
      } catch (e) { fin(null); }
    });
  }

  function subnetOf(ip) { var p = String(ip).split('.'); return p.length === 4 ? p.slice(0, 3).join('.') : null; }
  function hosts(sub) { var out = []; for (var i = 1; i < 255; i++) out.push('http://' + sub + '.' + i + ':' + PORT); return out; }

  function buildList(ip) {
    var list = [];
    function add(b) { if (b && list.indexOf(b) < 0) list.push(b); }
    add('http://127.0.0.1:' + PORT);
    lastKnown().forEach(function (b) { add(/^https?:\/\//.test(b) ? b : 'http://' + b); });
    var sub = ip ? subnetOf(ip) : null;
    if (!sub) { var lk = lastKnown()[0]; if (lk) sub = subnetOf(lk.replace(/^https?:\/\//, '').split(':')[0]); }
    if (sub) hosts(sub).forEach(add);
    else { hosts('192.168.1').forEach(add); hosts('192.168.0').forEach(add); }
    return list;
  }

  var current = null;

  function run(onP) {
    cancel();
    var token = { stopped: false, found: null, canceled: false };
    current = token;
    var started = Date.now();
    function stop(v) { token.stopped = true; token.found = v; if (current === token) current = null; return v; }
    return deviceIp().then(function (ip) {
      if (token.canceled) return null;
      var list = buildList(ip);
      var i = 0, tried = 0, found = null;
      var phase = ip ? 'شبكة الجهاز ' + subnetOf(ip) + '.x' : 'الشبكات المعتادة';
      if (onP) onP(0, list.length, phase + ' · ' + list.length + ' عنوان');
      return new Promise(function (resolve) {
        var capTimer = setTimeout(function () { resolve(stop(null)); }, HARD_CAP_MS);
        function worker() {
          if (token.stopped || found || i >= list.length) return Promise.resolve();
          var b = list[i++]; tried++;
          if (onP && (tried % 16 === 0 || tried === list.length)) onP(tried, list.length, phase + ' · ' + tried + ' من ' + list.length);
          return withTimeout(b + '/v1/info', PROBE_MS).then(function (hit) {
            if (hit && !found) { found = b; if (onP) onP(tried, list.length, 'لقيت المحرّك'); }
            return worker();
          });
        }
        var ws = [];
        for (var k = 0; k < CONCURRENCY; k++) ws.push(worker());
        Promise.all(ws).then(function () { clearTimeout(capTimer); resolve(stop(found)); });
        token.cancel = function () { clearTimeout(capTimer); resolve(stop(null)); };
        token.elapsed = function () { return Date.now() - started; };
      });
    });
  }

  function cancel() {
    var t = current; current = null;
    if (!t) return;
    t.canceled = true; t.stopped = true;
    if (t.cancel) { try { t.cancel(); } catch (e) {} }
  }

  g.HatoomiDiscover = { run: run, cancel: cancel, enhance: function () {}, stop: function () {}, _buildList: buildList };
})(window);
