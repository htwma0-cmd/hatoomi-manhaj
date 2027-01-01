/* محرّك حتومي — عميل الواجهة
 * ملف واحد، بدون أي مكتبات. بيتحمّل في التطبيق بـ:
 *   <script src="/engine-client.js" defer></script>
 *
 * اللي بيعمله:
 *   HatoomiEngine.start()                 يبدأ الفحص الدوري (١٥ ثانية، والتطبيق في المقدمة بس)
 *   HatoomiEngine.state                   online | offline | unpaired | missing | unknown
 *   HatoomiEngine.settingsRows()          صفوف شاشة «محرّك اللابتوب» في الإعدادات
 *   HatoomiEngine.badgeHtml()             شارة صغيرة جاهزة
 *   HatoomiEngine.canDo('print.pdf')      هل اللابتوب موجود ويقدر يعمل العملية
 *   HatoomiEngine.needsLaptop('CMYK')     بانر «ده محتاج اللابتوب» في نفس الشاشة
 *   HatoomiEngine.run(op, params, files, onProgress)   رفع + مهمة + متابعة + روابط تنزيل
 */
(function (global) {
  'use strict';

  var KEY = 'hatoomi-engine-v1';
  var DEFAULT_PORT = 8765;
  var CHECK_MS = 15000;

  var cfg = read();
  var state = 'unknown';
  var info = null;
  var lastError = '';
  var timer = null;
  var banner = null;

  function read() {
    try { return JSON.parse(global.localStorage.getItem(KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function write(patch) {
    cfg = Object.assign({}, cfg, patch || {});
    try { global.localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  function normBase(v) {
    v = String(v || '').trim();
    if (!v) return '';
    if (!/^https?:\/\//i.test(v)) v = 'http://' + v;
    if (!/:\d+$/.test(v.replace(/\/$/, ''))) v = v.replace(/\/$/, '') + ':' + DEFAULT_PORT;
    return v.replace(/\/$/, '');
  }
  function candidates() {
    var out = [];
    if (cfg.base) out.push(cfg.base);
    out.push('http://localhost:' + DEFAULT_PORT);
    out.push('http://127.0.0.1:' + DEFAULT_PORT);
    return out.filter(function (v, i) { return out.indexOf(v) === i; });
  }
  function withTimeout(ms) {
    if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) return AbortSignal.timeout(ms);
    var c = new AbortController();
    setTimeout(function () { c.abort(); }, ms);
    return c.signal;
  }

  function request(base, path, opts) {
    opts = opts || {};
    var headers = opts.headers || {};
    if (cfg.token) headers['X-Engine-Token'] = cfg.token;
    return fetch(base + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body,
      cache: 'no-store',
      signal: withTimeout(opts.timeout || 8000)
    }).then(function (r) {
      return r.text().then(function (t) {
        var data = null;
        try { data = JSON.parse(t); } catch (e) { data = null; }
        return { status: r.status, data: data, text: t };
      });
    });
  }

  /* ---------------- الفحص ---------------- */
  function refresh() {
    var list = candidates();
    var i = 0;
    function next() {
      if (i >= list.length) {
        state = cfg.token ? 'offline' : 'unpaired';
        return Promise.resolve(state);
      }
      var base = list[i++];
      return request(base, '/v1/info', { timeout: 4000 }).then(function (res) {
        if (res.status === 200 && res.data && res.data.ok) {
          write({ base: base });
          info = res.data;
          state = (res.data.missing && res.data.missing.length) ? 'missing' : 'online';
          lastError = '';
          return state;
        }
        if (res.status === 401) {
          write({ base: base });
          state = 'unpaired';
          return state;
        }
        return next();
      }).catch(function () { return next(); });
    }
    return next();
  }

  function start() {
    if (timer) return;
    refresh().then(notify);
    timer = setInterval(function () {
      if (global.document && global.document.visibilityState === 'hidden') return;
      refresh().then(notify);
    }, CHECK_MS);
    if (global.document) {
      global.document.addEventListener('visibilitychange', function () {
        if (global.document.visibilityState === 'visible') refresh().then(notify);
      });
    }
  }

  function notify() {
    try { global.dispatchEvent(new CustomEvent('hatoomi-engine', { detail: status() })); } catch (e) {}
    /* v247: العميل ما بيكتبش في الـDOM خالص — الشاشة (engine-panel) هي المالك الوحيد */
  }

  /* ---------------- الربط ---------------- */
  function deviceName() {
    if (global.HatoomiDeviceName) return String(global.HatoomiDeviceName).slice(0, 40);
    var ua = (global.navigator && global.navigator.userAgent) || '';
    if (/Android/i.test(ua)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iPhone';
    if (/Windows/i.test(ua)) return 'Windows';
    if (/Mac OS X/i.test(ua)) return 'Mac';
    return 'جهاز';
  }

  function pair(base, code) {
    base = normBase(base);
    code = String(code || '').replace(/[^0-9]/g, '');
    if (!base) return Promise.reject(new Error('اكتب عنوان اللابتوب'));
    if (code.length !== 6) return Promise.reject(new Error('الرمز ٦ أرقام'));
    return request(base, '/v1/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code, device: deviceName() })
    }).then(function (res) {
      if (res.status !== 200 || !res.data || !res.data.ok) {
        throw new Error((res.data && res.data.error) || 'الرمز غلط');
      }
      write({ base: base, token: res.data.token, name: res.data.name, pairedAt: Date.now() });
      return refresh().then(function () { notify(); return status(); });
    });
  }

  function forget() {
    write({ token: '', base: '' });
    info = null;
    state = 'unpaired';
    notify();
  }

  /* ---------------- العمل ---------------- */
  function upload(file, base, onProgress) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('PUT', base + '/v1/uploads/' + encodeURIComponent(file.name));
      if (cfg.token) xhr.setRequestHeader('X-Engine-Token', cfg.token);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.upload.onprogress = function (e) {
        if (onProgress && e.lengthComputable) onProgress(e.loaded / e.total);
      };
      xhr.onload = function () {
        var data = null;
        try { data = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status === 200 && data && data.ok) resolve(data.upload_id);
        else reject(new Error((data && data.error) || ('فشل الرفع ' + xhr.status)));
      };
      xhr.onerror = function () { reject(new Error('الرفع اتقطع')); };
      xhr.send(file);
    });
  }

  function waitJob(base, id, onProgress, timeoutMs) {
    var started = Date.now();
    return new Promise(function (resolve, reject) {
      function tick() {
        request(base, '/v1/jobs/' + id, { timeout: 8000 }).then(function (res) {
          var job = res.data && res.data.job;
          if (!job) return reject(new Error('المهمة ضاعت'));
          if (onProgress) onProgress(job);
          if (job.state === 'done') return resolve(job);
          if (job.state === 'error' || job.state === 'canceled') {
            return reject(new Error(job.error || job.message || 'فشلت المهمة'));
          }
          if (Date.now() - started > (timeoutMs || 3600000)) return reject(new Error('المهمة خدت وقت طويل'));
          setTimeout(tick, 700);
        }).catch(reject);
      }
      tick();
    });
  }

  /* ---------------- طابور الشغل ----------------
     أي مهمة بتتحط في الطابور الأول. لو اللابتوب مش مربوط أو مش متصل، المهمة بتستنى
     وبتتعاد لوحدها بدل ما ترفض. الحالة والطابور بيتنشروا بالحدث — الرسم على الشاشة بس. */
  var Q = [], busy = false, waitTimer = null, MAX_TRIES = 60;

  function jobId() { return 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function jobs() { return Q.slice(); }
  function findJob(id) { for (var i = 0; i < Q.length; i++) if (Q[i].id === id) return Q[i]; return null; }
  function titleOf(op, n) {
    var t = op === 'print.pdf' ? 'PDF للمطبعة' : op === 'image.print' ? 'صور ← CMYK' : 'دفعة';
    return n ? t + ' · ' + n + ' ملف' : t;
  }
  function canRunNow() { return state === 'online' || state === 'missing'; }

  function enqueue(op, params, files) {
    var arr = files ? (files.length !== undefined ? Array.prototype.slice.call(files) : [files]) : [];
    var job = {
      id: jobId(), op: op, params: params || {}, files: arr, title: titleOf(op, arr.length),
      state: 'waiting', progress: 0, message: 'في الانتظار', retries: 0, outputs: [], error: null, at: Date.now()
    };
    Q.push(job);
    pump();
    notify();
    return job;
  }

  function cancel(id) {
    var j = findJob(id);
    if (!j) return;
    j.state = 'canceled'; j.message = 'اتلغت';
    notify(); pump();
  }

  function retryLater(job, msg) {
    job.state = 'waiting';
    job.retries++;
    job.message = 'في الانتظار — ' + msg + ' (محاولة ' + job.retries + ')';
    if (job.retries > MAX_TRIES) {
      job.state = 'error'; job.error = 'اللابتوب ما ظهرش'; job.message = 'وقفت المحاولة';
      notify();
      return;
    }
    notify();
    if (!waitTimer) {
      waitTimer = setTimeout(function () {
        waitTimer = null;
        refresh().then(function () { notify(); pump(); }).catch(function () { pump(); });
      }, 4000);
    }
  }

  function pump() {
    if (busy) return;
    var job = null;
    for (var i = 0; i < Q.length; i++) if (Q[i].state === 'waiting') { job = Q[i]; break; }
    if (!job) return;
    if (!canRunNow()) {
      retryLater(job, cfg.token ? 'اللابتوب مش متصل' : 'اللابتوب مش مربوط');
      return;
    }
    busy = true;
    job.state = 'running'; job.message = 'بيرفع'; job.progress = 0;
    notify();
    runJob(job).then(function (res) {
      busy = false;
      if (job.state === 'canceled') { notify(); pump(); return; }
      job.state = 'done'; job.progress = 1;
      job.message = 'خلص في ' + ((res && res.job && res.job.elapsed_s) || 0) + ' ثانية';
      job.outputs = (res && res.outputs) || [];
      notify(); pump();
    }).catch(function (e) {
      busy = false;
      var msg = (e && e.message) || String(e);
      if (/مش متصل|مش مربوط|مش قادر|Failed to fetch|NetworkError|اتقطع|Load failed/i.test(msg)) {
        retryLater(job, msg);
      } else {
        job.state = 'error'; job.error = msg; job.message = 'فشل: ' + msg;
        notify();
      }
      pump();
    });
  }

  function runJob(job) {
    var base = cfg.base || candidates()[0];
    var filesArr = job.files || [];
    var total = filesArr.length || 1;
    var done = 0;
    function report(phase, pct, message) {
      job.progress = pct; job.message = message || job.message; notify();
    }
    return refresh().then(function (st) {
      if (st !== 'online' && st !== 'missing') {
        throw new Error(st === 'unpaired' ? 'اللابتوب مش مربوط' : 'اللابتوب مش متصل');
      }
      var chain = Promise.resolve([]);
      filesArr.forEach(function (f) {
        chain = chain.then(function (ids) {
          return upload(f, base, function (p) {
            report('upload', (done + p) / total * 0.6, 'برفع ' + f.name);
          }).then(function (id) {
            done++;
            report('upload', done / total * 0.6, 'رفعت ' + f.name);
            ids.push({ upload: id, name: f.name });
            return ids;
          });
        });
      });
      return chain.then(function (inputs) {
        report('queue', 0.62, 'بيبدأ على اللابتوب');
        return request(base, '/v1/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ op: job.op, params: job.params || {}, inputs: inputs }),
          timeout: 20000
        });
      }).then(function (res) {
        if (res.status !== 201 || !res.data || !res.data.ok) {
          throw new Error((res.data && res.data.error) || 'مش قادر أبدأ المهمة');
        }
        var j = res.data.job;
        return waitJob(base, j.id, function (jj) {
          report('run', 0.62 + (jj.progress || 0) * 0.38, jj.message || 'بيشتغل');
        }).then(function (fin) {
          report('done', 1, 'خلص');
          return {
            job: fin,
            outputs: (fin.outputs || []).map(function (o) {
              return { name: o.name, size: o.size, url: base + o.url + '?t=' + encodeURIComponent(cfg.token || '') };
            })
          };
        });
      });
    });
  }

  /* واجهة متوافقة: نفس الدالة القديمة، بس بقت بتحط في الطابور وبتستنى */
  function run(op, params, files, onProgress) {
    var job = enqueue(op, params, files);
    return new Promise(function (resolve, reject) {
      var t = setInterval(function () {
        var cur = findJob(job.id) || job;
        if (onProgress) onProgress({ phase: cur.state, progress: cur.progress, message: cur.message });
        if (cur.state === 'done') { clearInterval(t); resolve({ job: cur, outputs: cur.outputs || [] }); }
        else if (cur.state === 'error' || cur.state === 'canceled') {
          clearInterval(t); reject(new Error(cur.error || cur.message || 'فشلت المهمة'));
        }
      }, 400);
    });
  }

  function canDo(op) {
    if (state !== 'online' && state !== 'missing') return false;
    if (!op) return true;
    if (info && info.ready && info.ready[op] === false) return false;
    return true;
  }

  /* ---------------- الواجهة ---------------- */
  function labels() {
    if (state === 'online') return { dot: '#2fd08a', text: 'محرّك اللابتوب متصل', sub: (info && info.host ? info.host + ':' + info.port : 'جاهز') };
    if (state === 'missing') return { dot: '#e0a800', text: 'المحرّك متصل بس ناقص أدوات', sub: 'شغّل التثبيت تاني على اللابتوب' };
    if (state === 'unpaired') return { dot: '#e0a800', text: 'محتاج رمز الربط', sub: 'الرمز ظاهر على شاشة اللابتوب' };
    if (state === 'offline') return { dot: '#9aa4b2', text: 'مش لاقي اللابتوب', sub: 'شغّل «محرك حتومي» على اللابتوب' };
    return { dot: '#9aa4b2', text: 'بيتحقق…', sub: '' };
  }

  function badgeHtml() {
    var l = labels();
    return '<span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;' +
      'padding:4px 10px;border-radius:999px;background:rgba(127,127,127,.12)">' +
      '<i style="width:8px;height:8px;border-radius:50%;background:' + l.dot + ';display:inline-block"></i>' +
      l.text + '</span>';
  }

  function settingsRows() {
    var l = labels();
    var row = function (title, sub, control) {
      return '<div class="set-row"><div class="grow"><b>' + title + '</b>' +
        (sub ? '<span>' + sub + '</span>' : '') + '</div>' + control + '</div>';
    };
    var h = row('حالة المحرّك', l.sub || '', badgeHtml());
    if (state === 'unpaired' || state === 'offline') {
      h += '<div class="set-row" style="display:block">' +
        '<div class="grow" style="margin-bottom:8px"><b>ربط اللابتوب</b>' +
        '<span>العنوان والرمز اللي على شاشة اللابتوب</span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<input id="hEngineBase" dir="ltr" placeholder="192.168.1.5:8765" value="' + (cfg.base || '') + '" ' +
        'style="flex:1;min-width:130px;padding:9px 11px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font-family:inherit">' +
        '<input id="hEngineCode" dir="ltr" inputmode="numeric" maxlength="6" placeholder="482913" ' +
        'style="width:110px;padding:9px 11px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font-family:inherit;letter-spacing:.2em;text-align:center">' +
        '<button class="btn sm" onclick="HatoomiEngine.pairUi()">اربط</button></div>' +
        '<div id="hEngineMsg" style="font-size:12px;opacity:.7;margin-top:6px"></div></div>';
    }
    h += row('بيشتغل إيه', 'اللي محتاج قوة اللابتوب',
      '<span style="font-size:12px;opacity:.7">CMYK · دفعات · مهام طويلة</span>');
    if (state === 'online' || state === 'missing') {
      h += row('اختبار سريع', 'بيتأكد إن الأدوات شغالة فعلًا',
        '<button class="btn sm" onclick="HatoomiEngine.selfTest(this)">اختبر</button>');
      h += row('افصل اللابتوب', '', '<button class="btn sm" onclick="HatoomiEngine.forget()">افصل</button>');
    }
    h += row('التثبيت', 'ملف واحد على اللابتوب، مرة واحدة',
      '<button class="btn sm" onclick="HatoomiEngine.help()">إزاي؟</button>');
    return h;
  }

  var PICK = { kind: null };

  function chipFor(job) {
    var map = { waiting: ['في الانتظار', '#c98a00'], running: ['بيشتغل', '#3559d8'], done: ['خلص', '#2ec495'], error: ['فشل', '#c0392b'], canceled: ['اتلغت', '#7d8dae'] };
    var m = map[job.state] || ['—', '#7d8dae'];
    return '<span style="font-size:11px;padding:2px 8px;border-radius:999px;background:' + m[1] + '22;color:' + m[1] + '">' + m[0] + '</span>';
  }

  function jobRowsHtml() {
    if (!Q.length) return '<div style="font-size:12px;opacity:.6;margin-top:8px">مفيش مهام في الطابور.</div>';
    return Q.map(function (job) {
      var pct = Math.round((job.progress || 0) * 100);
      var bar = '<div style="height:6px;border-radius:99px;background:rgba(127,127,127,.22);margin-top:6px;overflow:hidden">' +
        '<div style="height:100%;width:' + pct + '%;background:#3559d8"></div></div>';
      var links = (job.outputs || []).map(function (o) {
        return '<a href="' + o.url + '" download style="display:block;font-size:12px;margin-top:4px">⤓ ' + o.name + ' · ' +
          Math.max(1, Math.round((o.size || 0) / 1024)) + ' كيلو</a>';
      }).join('');
      var canCancel = job.state === 'waiting' || job.state === 'running';
      return '<div style="border-top:1px solid rgba(127,127,127,.18);padding:8px 0">' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
        '<b style="font-size:13px">' + job.title + '</b>' + chipFor(job) +
        (job.retries ? '<span style="font-size:11px;opacity:.7">محاولات: ' + job.retries + '</span>' : '') +
        (canCancel ? '<button class="btn sm" data-hatcancel="' + job.id + '" style="margin-inline-start:auto">إلغاء</button>' : '') +
        '</div>' +
        '<div style="font-size:12px;opacity:.75;margin-top:3px">' + job.message + '</div>' + bar + links + '</div>';
    }).join('');
  }

  function workPanelHtml() {
    var why = !cfg.token ? 'اللابتوب مش مربوط — الشغل هيتستنى لحد ما تربط' :
      (canRunNow() ? '' : 'اللابتوب مش متصل — الشغل هيتستنى وبيتعاد لوحده');
    var dis = why ? ' disabled' : '';
    return '<div class="set-row" style="display:block">' +
      '<div class="grow" style="margin-bottom:8px"><b>شغّل شغل على اللابتوب</b>' +
      '<span>' + (why || 'اختار ملفات PDF أو صور، والمحرّك يجهّزها للمطبعة') + '</span></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn sm primary" data-hatjob="print"' + dis + '>PDF للمطبعة</button>' +
      '<button class="btn sm" data-hatjob="images"' + dis + '>صور ← CMYK</button>' +
      '<button class="btn sm" data-hatjob="batch"' + dis + '>دفعة</button>' +
      '</div>' + jobRowsHtml() + '</div>';
  }

  function pick(kind) {
    PICK.kind = kind;
    var inp = global.document.getElementById('hEngineFile');
    if (!inp) {
      inp = global.document.createElement('input');
      inp.type = 'file';
      inp.id = 'hEngineFile';
      inp.multiple = true;
      inp.style.display = 'none';
      inp.addEventListener('change', function () { onPicked(inp); });
      global.document.body.appendChild(inp);
    }
    inp.accept = kind === 'print' ? '.pdf,application/pdf' : 'image/*,.pdf,.tif,.tiff';
    inp.value = '';
    inp.click();
  }

  function onPicked(inp) {
    var files = Array.prototype.slice.call(inp.files || []);
    if (!files.length) return;
    var kind = PICK.kind || 'batch';
    var op, params;
    if (kind === 'print') {
      op = 'print.pdf';
      params = { mode: 'cmyk', quality: 'prepress' };
    } else if (kind === 'images') {
      op = 'image.print';
      params = { format: 'pdf', colorspace: 'cmyk', dpi: 300 };
    } else {
      op = 'batch.run';
      params = { image: { format: 'tif', colorspace: 'cmyk', dpi: 300 },
                 pdf: { mode: 'cmyk', quality: 'prepress' }, concurrency: 2 };
    }
    runUi(op, params, files);
  }

  function runUi(op, params, files) {
    return run(op, params, files).catch(function () { return null; });
  }

  function pairUi() {
    var base = (global.document.getElementById('hEngineBase') || {}).value || '';
    var code = (global.document.getElementById('hEngineCode') || {}).value || '';
    var msg = global.document.getElementById('hEngineMsg');
    pair(base, code).then(function () {
      if (msg) msg.textContent = 'اتربط ✓';
      notify();
    }).catch(function (e) {
      if (msg) msg.textContent = e.message || 'مش قادر أربط';
    });
  }

  function selfTest(btn) {
    if (btn) btn.disabled = true;
    var base = cfg.base;
    request(base, '/v1/self-test', { method: 'POST', timeout: 240000 }).then(function (res) {
      if (btn) btn.disabled = false;
      var r = res.data || {};
      var lines = (r.results || []).map(function (x) {
        return (x.ok ? '✓ ' : '✗ ') + x.op + (x.ok ? ' ' + x.elapsed_s + 's' : ' ' + (x.error || ''));
      });
      alert(lines.join('\n') || 'مفيش نتيجة');
    }).catch(function () { if (btn) btn.disabled = false; alert('مش قادر أختبر — اللابتوب مش متصل'); });
  }

  function help() {
    var steps = [
      '١) على اللابتوب: فك ضغط ملف محرّك حتومي.',
      '٢) دوس مرتين على «تشغيل-المحرك.bat» (ويندوز) أو «تشغيل-المحرك.command» (ماك).',
      '٣) استنى التنزيل يخلص مرة واحدة، واضغط «نعم» لو ويندوز سأل.',
      '٤) هتفتح صفحة فيها العنوان ورمز ٦ أرقام. اكتبهم هنا.',
      '٥) سيب نافذة المحرّك مفتوحة، والموبايل على نفس الواي فاي.'
    ];
    alert(steps.join('\n'));
  }

  function needsLaptop(what) {
    if (canDo()) return false;
    if (banner) banner.remove();
    banner = global.document.createElement('div');
    banner.id = 'hEngineBanner';
    banner.setAttribute('role', 'alert');
    banner.style.cssText = 'position:fixed;left:12px;right:12px;bottom:16px;z-index:99999;' +
      'background:#16233a;color:#eaf1fb;border-radius:16px;padding:14px 16px;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:inherit;direction:rtl';
    banner.innerHTML =
      '<div style="display:flex;gap:10px;align-items:flex-start">' +
      '<div style="flex:1"><b style="font-size:15px">ده محتاج اللابتوب</b>' +
      '<div style="font-size:13px;opacity:.85;margin-top:3px">' +
      (what ? what + ' ' : '') + 'محتاج محرّك حتومي على اللابتوب. شغّله من سطح المكتب وجرّب تاني.</div></div>' +
      '<button onclick="HatoomiEngine.help()" style="border:0;border-radius:10px;padding:8px 12px;' +
      'background:#d9b45b;color:#1a1408;font-weight:700;font-family:inherit">إزاي؟</button>' +
      '<button onclick="this.parentNode.parentNode.remove()" aria-label="إغلاق" ' +
      'style="border:0;background:transparent;color:#9db0cc;font-size:20px;line-height:1">×</button>' +
      '</div>';
    global.document.body.appendChild(banner);
    return true;
  }

  function status() {
    return { state: state, info: info, cfg: { base: cfg.base, token: !!cfg.token }, error: lastError };
  }

  global.HatoomiEngine = {
    version: '1.1.0',
    get state() { return state; },
    get info() { return info; },
    start: start,
    refresh: refresh,
    pair: pair,
    pairUi: pairUi,
    forget: forget,
    run: run,
    upload: upload,
    canDo: canDo,
    needsLaptop: needsLaptop,
    pick: pick,
    runUi: runUi,
    jobs: jobs,
    enqueue: enqueue,
    cancel: cancel,
    workPanelHtml: workPanelHtml,
    settingsRows: settingsRows,
    badgeHtml: badgeHtml,
    selfTest: selfTest,
    help: help,
    status: status,
    OPS: { PRINT_PDF: 'print.pdf', IMAGE_PRINT: 'image.print', BATCH: 'batch.run' }
  };
})(window);
