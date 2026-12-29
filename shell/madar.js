/* ============================================================
   MADAR: the courtyard behind the app. index.html carries a copy inside <script id="madarjs-inline">,
   written by tools/shell-sync.mjs. Edit this file, never the copy.

   One place drawn on one canvas: four rings, one for each world, and the Quran in the middle.
     home      the whole courtyard, seen from above
     landing   the first page of a world: the same rings, nearer, so that the band of that world is the top of the page
     inside    any other page: only the edge of the band shows, under the top bar
   Moving between them moves the camera. A page that covers the window (a reader, a frame, the lock screen) hides it.

   The canvas stands at the top of the page and scrolls with it, so it is drawn only when something changes:
   a move, a new size, another time of day, more progress, a press, or the mouse. Nothing runs while the page rests.
   The numbers come from the page itself (data-p on each ring), which takes them from saved data.
   Needs HDesk (desktop.js) for the world. Colours of the worlds come from tokens.css.
   ============================================================ */
(function () {
  'use strict';
  if (window.Madar) return;
  var root = document.documentElement, TAU = Math.PI * 2;
  var E = [1, .79, .6, .42, .25];                                   /* outer edge of each ring, and of the centre, as a share of R */
  var RING = { learn: 0, create: 1, play: 2, day: 3, quran: 3, home: 0, settings: 0 };
  /* sky, outer ring, centre, colour and strength of the shadows, where the sun stands, how long the shadows are */
  var LIGHT = {
    dawn: { sky: [250, 232, 220], o: [255, 246, 238], i: [241, 208, 196], sh: [120, 56, 70], a: .3, sun: [.96, -.28], len: 1.5, rim: .7, glow: 0 },
    day: { sky: [226, 235, 252], o: [255, 255, 255], i: [205, 219, 247], sh: [38, 66, 150], a: .27, sun: [.5, -.86], len: .8, rim: .7, glow: 0 },
    dusk: { sky: [245, 216, 211], o: [254, 232, 224], i: [229, 182, 192], sh: [96, 30, 92], a: .34, sun: [-.95, -.3], len: 1.6, rim: .7, glow: 0 }
  };
  LIGHT.night = LIGHT.dusk;                                         /* the reader chose light: the last light of the day stays */
  /* The dark theme keeps the night. Only its sun and a breath of colour follow the hour */
  function night(sky, sun, len) { return { sky: sky, o: [24, 35, 62], i: [46, 68, 132], sh: [0, 3, 12], a: .62, sun: sun, len: len, rim: .13, glow: .24 }; }
  var DARK = { night: night([13, 20, 36], [-.6, -.8], 1), dawn: night([24, 22, 37], [.96, -.28], 1.3), day: night([13, 23, 43], [.5, -.86], .8), dusk: night([26, 19, 38], [-.95, -.3], 1.4) };

  var cv = null, g = null, W = 0, H = 0, from = null, cam = null, to = null, t0 = 0, dur = 0, raf = 0, press = -1, pressC = null, ptr = [0, 0], mode = '', shown = null, soft = 0, slow = 0, tone = {}, tw = 0;
  function calm() { return root.classList.contains('reduce-motion') || window.matchMedia('(prefers-reduced-motion:reduce)').matches; }
  /* A weak phone gets fewer pixels and fewer shadow steps. If a move still stutters, later moves are cuts */
  var nav = navigator; if ((nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || (nav.connection && nav.connection.saveData)) slow = 1;
  function hour() { var h = new Date().getHours(); return h < 5 || h >= 19 ? 'night' : h < 9 ? 'dawn' : h < 16 ? 'day' : 'dusk'; }
  function light() { return (root.classList.contains('light') ? LIGHT : DARK)[hour()]; }
  function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')'; }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function read(name) { var h = getComputedStyle(root).getPropertyValue(name).trim(); if (h.charAt(0) !== '#') return [128, 128, 128]; if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function tones() { tone = { learn: read('--w-learn'), create: read('--w-create'), play: read('--w-play'), day: read('--w-day'), quran: read('--text'), ink: read('--text') }; }
  function $(s) { return document.querySelector(s); }

  /* Where a part of the page stands on the canvas. Offsets, not rectangles: a page that is still coming in is measured where it will rest */
  function spot(n) { var x = 0, y = 0; for (var e = n; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x: x - cv.offsetLeft, y: y - cv.offsetTop, w: n.offsetWidth, h: n.offsetHeight }; }

  /* ---------- Where the camera should stand ---------- */
  function where() {
    var bar = $('#app .topbar'), court = $('#app .court'), b = document.body.classList;
    if (!bar || !bar.offsetHeight || b.contains('reader') || b.contains('chromeless')) return null;
    var L = light();
    if (court) {
      var c = spot(court), gr = court.querySelector('.greet'), wide = c.w >= 1000, x = c.x, y = c.y;
      var top = wide ? y + 4 : y + gr.offsetTop + gr.offsetHeight + 12, end = y + c.h;
      var R = wide ? Math.min((end - top) / 1.28, c.w * .44) : (end - top) / 1.12;
      return { mode: 'home', k: 0, cx: wide ? x + c.w * .31 : x + c.w / 2, R: R, y: top + R - E[1] * R, f: E.map(function (_, i) { return mix(L.o, L.i, i / 4); }), sky: L.sky, ed: [1, 1, 1, 1, 1], st: 1, L: L, need: end + 70, court: court };
    }
    var D = window.HDesk, w = D ? D.world() : 'home', own = RING[w] !== undefined && w !== 'home' && w !== 'settings' && w !== 'quran';
    var hd = own && D.landing && D.landing() ? $('#app .shell>:is(.v9-hello,.rhero,.qhead,.v4-hello)') : null, k = RING[w] || 0;
    var band = own ? read('--w-' + w + '-soft') : read('--panel2'), bg = read('--bg');
    var strip = $('#app .desk-strip'), base = (strip || bar).getBoundingClientRect().bottom + window.pageYOffset;
    var edge = hd ? spot(hd).y + hd.offsetHeight + 26 : base - 2, rho = (hd ? (W < 640 ? 1.6 : 3.2) : 7) * W;
    var drop = rho - Math.sqrt(rho * rho - W * W / 4);
    return { mode: hd ? 'landing' : 'inside', k: k, cx: W / 2, R: rho / E[k + 1], y: edge, f: E.map(function (_, i) { return i <= k ? band : bg; }), sky: band, ed: E.map(function (_, i) { return i === k + 1 ? (hd ? .8 : .35) : 0; }), st: 0, L: L, need: edge + drop + 40, hd: hd };
  }
  /* k is the ring the camera looks at, and y the height of its inner edge */
  function edgeY(c, k) { return c.y + (E[c.k + 1] - E[k + 1]) * c.R; }
  function between(a, b, t) {
    var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, k = b.st ? a.k : b.k, ya = edgeY(a, k), yb = edgeY(b, k), n = function (p, q) { return p + (q - p) * e; };
    return { k: k, cx: n(a.cx, b.cx), R: Math.exp(n(Math.log(a.R), Math.log(b.R))), y: n(ya, yb), f: a.f.map(function (c, i) { return mix(c, b.f[i], e); }), sky: mix(a.sky, b.sky, e), ed: a.ed.map(function (v, i) { return n(v, b.ed[i]); }), st: n(a.st, b.st),
      L: { sh: mix(a.L.sh, b.L.sh, e), a: n(a.L.a, b.L.a), sun: mix(a.L.sun, b.L.sun, e), len: n(a.L.len, b.L.len), rim: n(a.L.rim, b.L.rim), glow: n(a.L.glow, b.L.glow) } };
  }

  /* ---------- Drawing ---------- */
  function disc(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); }
  function hole(x, y, r) { g.beginPath(); g.rect(-9, -9, W + 18, H + 18); g.arc(x, y, r, 0, TAU); }
  function draw() {
    var c = cam, L = c.L, cy = c.y + E[c.k + 1] * c.R, steps = slow ? 2 : 5, i, n;
    var sx = L.sun[0] + ptr[0] * .18, sy = L.sun[1] + ptr[1] * .12, len = Math.min(c.R * .03, 24) * L.len;
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.fillStyle = rgb(c.sky); g.fillRect(0, 0, W, H);
    for (i = 0; i < 5; i++) {
      var r = E[i] * c.R; if (cy - r > H + 40) continue;
      g.save(); disc(c.cx, cy, r); g.fillStyle = rgb(press === i ? mix(c.f[i], pressC, .3) : c.f[i]); g.fill();
      if (c.ed[i] > .01) {
        g.clip();
        for (n = 1; n <= steps; n++) { var s = len * n * 5 / steps / 3.4; hole(c.cx - sx * s, cy - sy * s, r); g.fillStyle = rgb(L.sh, L.a * c.ed[i] / steps); g.fill('evenodd'); }
        hole(c.cx + sx * 3, cy + sy * 3, r); g.fillStyle = rgb([255, 255, 255], L.rim * c.ed[i]); g.fill('evenodd');
      }
      g.restore();
    }
    if (c.st <= .02) return;
    g.globalAlpha = c.st; g.lineCap = 'round';
    if (L.glow) { var q = g.createRadialGradient(c.cx, cy, 0, c.cx, cy, c.R * .5); q.addColorStop(0, 'rgba(255,214,150,' + L.glow + ')'); q.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    tiers().forEach(function (t, i) {
      if (i > 3) return; var a = arc(c, i), p = shown ? shown[i] : t.p;
      g.strokeStyle = rgb(tone.ink, .13); g.lineWidth = 4; g.beginPath(); g.arc(c.cx, cy, a.r, a.a0, a.a0 - 2 * a.am, true); g.stroke();
      if (p > 0) { g.strokeStyle = rgb(tone[t.w]); g.lineWidth = 5; g.beginPath(); g.arc(c.cx, cy, a.r, a.a0, a.a0 - 2 * a.am * p, true); g.stroke(); }
    });
    g.globalAlpha = 1;
  }
  /* The line of progress stands just outside the inner edge of its ring. It starts on the right and runs over the top */
  function arc(c, i) { var r = E[i + 1] * c.R + 11, half = Math.min(c.cx, W - c.cx) - 22, am = Math.min(1.25, Math.asin(Math.min(1, half / r))); return { r: r, am: am, a0: -Math.PI / 2 + am }; }
  function tiers() { return [].map.call(document.querySelectorAll('#app .court .tier'), function (b) { return { b: b, w: b.dataset.w, p: Math.max(0, Math.min(1, parseFloat(b.dataset.p) || 0)) }; }); }

  /* The names of the rings are real buttons. They and the end of each line are placed over the drawing */
  function place(c) {
    if (!c.court) return;
    var box = spot(c.court), dx = box.x, dy = box.y, cy = c.y + E[1] * c.R, dots = c.court.querySelectorAll('.mad-dot');
    c.court.classList.toggle('tight', c.R * .17 < (window.innerWidth < 768 ? 52 : 74));
    tiers().forEach(function (t, i) {
      var a = E[i] * c.R, d = i < 4 ? E[i + 1] * c.R : 0, s = t.b.style;
      s.left = c.cx - dx + 'px'; s.top = (i < 4 ? cy - (a + d) / 2 - 6 : cy) - dy + 'px'; s.height = (i < 4 ? a - d - 14 : a * 1.5) + 'px'; s.width = (i < 4 ? Math.min(280, a * 1.25) : a * 1.6) + 'px';
      if (i > 3 || !dots[i]) return;
      var k = arc(c, i), p = shown ? shown[i] : t.p, an = k.a0 - 2 * k.am * p; dots[i].hidden = !(p > 0);
      dots[i].style.transform = 'translate(' + (c.cx - dx + k.r * Math.cos(an)).toFixed(1) + 'px,' + (cy - dy + k.r * Math.sin(an)).toFixed(1) + 'px)';
    });
  }
  function size(h) {
    var w = cv.clientWidth, d = Math.min(window.devicePixelRatio || 1, slow ? 1 : 2); h = Math.max(80, Math.ceil(h));
    if (w === W && h === H && cv.width === Math.round(w * d)) return; W = w; H = h; cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  }
  function rest() { root.classList.remove('mad-fly'); if (cam) { size(cam.need); draw(); paintBar(); } }
  function paintBar() { var m = $('meta[name=theme-color]'); if (m && cam) m.setAttribute('content', '#' + cam.sky.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join('')); }

  var frames = 0;
  function tick(now) {
    raf = 0; if (!cam) return;
    if (to) {
      var t = Math.min(1, Math.max(0, (now - t0) / dur)); frames++;
      if (t < 1) { cam = between(from, to, t); draw(); raf = requestAnimationFrame(tick); return; }
      if (dur > 700) { var per = dur / frames; if (per > 40) slow = Math.min(2, slow + 1); } /* fewer than 25 pictures a second */
      cam = to; to = null; rest(); return;
    }
    if (tw) { var goal = tiers().map(function (x) { return x.p; }), left = false; if (!shown || shown.length !== goal.length) shown = goal; shown = shown.map(function (v, i) { var n = v + (goal[i] - v) * .16; if (Math.abs(goal[i] - n) < .002) return goal[i]; left = true; return n; }); if (!left) tw = 0; place(cam); }
    draw(); if (tw) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  function go(next, ms) {
    if (!cam || !ms || calm() || slow > 1 || document.hidden) { cam = next; to = null; shown = null; rest(); place(cam); return; }
    from = cam; to = next; t0 = performance.now(); dur = ms; frames = 0; size(Math.max(cam.need || 0, next.need, Math.min(window.innerHeight, 1200))); place(next); cam = from; draw(); wake();
  }

  /* ---------- Following the page ---------- */
  var key = '', watch = null, seen = [];
  function sync(why) {
    if (!cv || !document.getElementById('app')) return;
    var was = mode, wasKey = key; cv.hidden = false; if (cv.clientWidth !== W || !W) size(H || 200);
    var next = where();
    root.classList.toggle('mad-on', !!next); root.classList.toggle('mad-top', !!next && next.mode === 'landing'); cv.hidden = !next;
    if (!next) { mode = ''; key = ''; cam = to = null; root.classList.remove('mad-fly'); return; }
    if (next.hd) next = where(); /* the page makes room under its heading once mad-top is on */
    tones(); mode = next.mode; key = mode + (mode === 'home' ? '' : window.HDesk.world());
    if (watch) { /* a new observation always reports once, so the same parts are not observed again */
      var parts = [next.court, next.court && next.court.querySelector('.greet'), next.hd];
      if (parts.some(function (n, i) { return n !== seen[i]; })) { watch.disconnect(); seen = parts; parts.forEach(function (n) { if (n) watch.observe(n); }); }
    }
    if (key === wasKey && cam) {
      if (to) { to = next; place(next); return; } /* the page was written again on the way */
      if (mode === 'home' && why !== 'size') { var now = tiers().map(function (t) { return t.p; }); if (shown && now.some(function (p, i) { return p !== shown[i]; }) && !calm()) tw = 1; else shown = now; cam = next; size(next.need); place(next); draw(); paintBar(); if (tw) wake(); return; }
      go(next, why === 'light' ? 600 : 0); if (mode === 'home') shown = tiers().map(function (t) { return t.p; }); return;
    }
    var far = was && (was === 'home' || mode === 'home' || mode === 'landing') && why !== 'size';
    if (mode === 'home') shown = tiers().map(function (t) { return t.p; });
    if (far && !calm() && slow < 2) { root.classList.add('mad-fly'); go(next, 850); } else go(next, 0);
  }
  function start() {
    cv = document.createElement('canvas'); cv.id = 'madar'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true; g = cv.getContext('2d'); document.body.insertBefore(cv, document.body.firstChild);
    if (window.ResizeObserver) watch = new ResizeObserver(function () { if (!to) requestAnimationFrame(function () { if (!to) sync('size'); }); });
    window.addEventListener('resize', function () { to = null; sync('size'); });
    window.addEventListener('scroll', scrolled, { passive: true }); scrolled();
    var lastTheme = root.classList.contains('light'); new MutationObserver(function () { var n = root.classList.contains('light'); if (n !== lastTheme) { lastTheme = n; to = null; sync('light'); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
    var lastHour = hour(); function clock() { if (!document.hidden && hour() !== lastHour) { lastHour = hour(); sync('light'); } } setInterval(clock, 60000); document.addEventListener('visibilitychange', clock);
    document.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('.tier'); if (!b || !cam || to) return; press = [].indexOf.call(b.parentNode.querySelectorAll('.tier'), b); pressC = tone[b.dataset.w] || tone.ink; draw(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (press < 0) return; setTimeout(function () { press = -1; if (cam && !to) draw(); }, 180); }); });
    window.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || mode !== 'home' || to || slow || calm()) return; ptr = [e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1]; wake(); }, { passive: true });
    if (window.HDesk) window.HDesk.after = sync; sync();
  }
  var wasDown = null;
  function scrolled() { var d = window.pageYOffset > 8; if (d !== wasDown) { wasDown = d; root.classList.toggle('mad-down', d); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.Madar = { sync: sync, hour: hour, state: function () { return { mode: mode, slow: slow, moving: !!to, dpr: cv && W ? cv.width / W : 0 }; } };
})();