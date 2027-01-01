/* ============================================================
   The shell of Hatoomi: where you are, what belongs here, and the way to every other place.
   Needs tokens.css and desktop.css. index.html carries a copy of this file inside
   <script id="desktopjs-inline">, written by tools/shell-sync.mjs. Edit this file, never the copy.

   One list of worlds (WORLDS) feeds every kind of navigation:
     rail     from 768px: the worlds, the Quran and the map, at the side where Arabic starts
     margin   from 1024px: the places of the world you stand in, and its own "carry on" line
     strip    below 1024px: the same places in one row under the top bar
     map      every world and place on one sheet, opened by the ring in the top bar

   The app tells the shell where it is: HDesk.at(view, sub), on every render, before the page is
   written. The shell puts the world on <html data-world> and the tokens give it its ink.

   Also here: the order of the tabs inside the sections, the cards that are due today, and the
   colours of the pages that open in a frame (their own files stay as they are).
   ============================================================ */
(function () {
  'use strict';
  if (window.HDesk) return;
  var root = document.documentElement;
  var wide = window.matchMedia('(min-width:1024px)'), mid = window.matchMedia('(min-width:768px)');
  root.dataset.desk = 'b'; /* read by the labs, which ask the app which design it wears */

  function read(key, fallback) { try { var v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; }
  function num(n) { return Number(n).toLocaleString('ar-EG'); }

  /* ---------- The worlds ----------
     A place is [id, name, what a press does]. The id is the view, or the view's letter and its part:
     q: the Quran, r: research, d: design, g: games, s: settings. A place whose id starts with ! opens a tool
     over the page and is never "the current page" */
  var ICON = {
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    quran: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M10 8h5',
    learn: 'M12 6c-2-1.6-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.4 12 6zM12 6v13.5',
    create: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
    play: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
    day: 'M4 6h16M4 12h10M4 18h13M18 12h2',
    settings: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c.5-4 3.5-6 8-6s7.5 2 8 6',
    map: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14',
    back: 'M9 5l7 7-7 7', shut: 'M6 6l12 12M18 6 6 18'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON[n] + '"/></svg>'; }
  function go(v) { return function (H) { H.go(v); }; }
  function nav(q) { return function (H) { H.nav('q:' + q); }; }
  function res(t) { return function (H) { if (here.view !== 'research') H.go('research'); H.rTab(t); }; }
  function lab(t) { return function (H) { if (here.view !== 'design') H.go('design'); H.secSub('design', t); }; }
  function english(t) { return function (H) { H.w2LearnOpen('en', t); }; }
  function set(s) { return function (H) { if (here.view !== 'settings') H.go('settings'); H.uiSet(s); }; }
  var WORLDS = [
    { id: 'home', name: 'الرئيسية', go: go('home'), parts: [] },
    { id: 'learn', name: 'تعلّم', go: go('learning'), parts: [
      ['', [['learning', 'كل المجالات', go('learning')]]],
      ['اللغات', [['german', 'الألمانية', go('german')], ['english', 'الإنجليزية', english('trainer')]]],
      ['المناهج', [['d:course', 'منهج التصميم', function (H) { H.courseGo('design'); }], ['r:course', 'منهج البحث العلمي', function (H) { H.courseGo('research'); }], ['r:learn', 'مستويات البحث', res('learn')], ['r:papers', 'اقرأ معي', res('papers')], ['r:plan', 'خطة ١٢ أسبوع', res('plan')]]],
      ['تثبيت', [['cards', 'البطاقات', go('cards')]]]] },
    { id: 'create', name: 'أبدع', go: lab('lessons'), parts: [
      ['', [['d:lessons', 'الاستوديو والدروس', lab('lessons')]]],
      ['المعامل', [['d:images', 'محرر الصور', lab('images')], ['d:vector', 'المتجهات', lab('vector')], ['d:layout', 'التخطيط والنشر', lab('layout')], ['d:motion', 'الموشن', lab('motion')], ['d:video', 'الفيديو', lab('video')], ['d:3d', 'ثلاثي الأبعاد', lab('3d')], ['d:lab', 'مختبر التصميم', lab('lab')]]],
      ['مساعدة', [['d:colors', 'مختبر الألوان', lab('colors')], ['d:type', 'مقياس الخطوط', lab('type')]]]] },
    { id: 'play', name: 'العب', go: go('play'), parts: [
      ['', [['play', 'كل الألعاب', go('play')]]],
      ['حسب اللغة', [['g:en', 'ألعاب الإنجليزية', english('games')], ['g:de', 'ألعاب الألمانية', function (H) { H.deBack('/german-games.html#games'); }]]]] },
    { id: 'day', name: 'نظّم', go: go('taskscenter'), parts: [
      ['اليوم', [['taskscenter', 'مركز المهام', go('taskscenter')], ['tasks', 'قائمة اليوم', go('tasks')], ['secretary', 'السكرتير', go('secretary')]]],
      ['بحثك', [['r:pico', 'سؤال البحث', res('pico')], ['r:lit', 'الأدبيات', res('lit')], ['r:tools', 'أدوات البحث', res('tools')], ['r:library', 'مكتبة البحث', res('library')]]],
      ['متابعة', [['progresscenter', 'التقدّم والأهداف', go('progresscenter')], ['usage', 'استخدام الهاتف', go('usage')]]]] },
    { id: 'quran', name: 'القرآن', go: nav('hub'), parts: [
      ['', [['q:hub', 'كل الأبواب', nav('hub')]]],
      ['قراءة', [['q:mushaf', 'المصحف', nav('mushaf')], ['!color', 'المصحف الملوّن', function (H) { H.openColoredMushaf(); }], ['q:tafsir', 'التفسير', nav('tafsir')], ['!find', 'البحث في الآيات', function (H) { H.qSearchOpen(); }], ['!notes', 'ملاحظات الآيات', function (H) { H.qNotesOpen(); }]]],
      ['حفظ وإتقان', [['q:tashmi', 'التسميع', nav('tashmi')], ['q:hifz', 'الحفظ', nav('hifz')], ['q:course', 'منهج التجويد', function (H) { H.courseGo('tajweed'); }], ['q:manhaj', 'التجويد والمتون', nav('manhaj')]]],
      ['متابعة', [['q:khatma', 'الختمات', nav('khatma')], ['q:progress', 'تقدّمي', nav('progress')], ['adhkar', 'الأذكار', go('adhkar')]]]] },
    { id: 'settings', name: 'الإعدادات', go: function (H) { if (here.view !== 'settings') H.go('settings'); H.uiSet(null); }, parts: [
      ['', [['s:', 'كل الإعدادات', set(null)]]],
      ['العرض', [['s:appearance', 'المظهر', set('appearance')], ['s:reading', 'القراءة', set('reading')], ['s:audio', 'الصوت', set('audio')], ['s:notify', 'الإشعارات', set('notify')]]],
      ['بياناتك', [['s:privacy', 'الخصوصية والقفل', set('privacy')], ['s:data', 'الذاكرة والبيانات', set('data')], ['s:storage', 'التخزين دون اتصال', set('storage')], ['s:sync', 'المزامنة', set('sync')]]],
      ['التطبيق', [['s:rules', 'القواعد', set('rules')], ['s:about', 'عن التطبيق', set('about')]]]] }
  ];
  var RAIL = ['home', 'quran', 'learn', 'create', 'play', 'day'], TABS = RAIL;
  /* Alt and a number, as they were before the worlds were put in this order. 4 still opens research */
  var ALT = ['home', 'quran', 'learn', 'research', 'create', 'day', 'settings', 'play'];
  function altOf(id) { return ALT.indexOf(id) + 1; }
  var LETTER = { quran: 'q', research: 'r', design: 'd', settings: 's' };
  var WORLD_OF = { home: 'home', sections: 'home', quran: 'quran', adhkar: 'quran', learning: 'learn', german: 'learn', english: 'learn', cards: 'learn', research: 'learn', design: 'create', play: 'play', taskscenter: 'day', tasks: 'day', secretary: 'day', progresscenter: 'day', usage: 'day', settings: 'settings' };
  function places(w) { return w.parts.reduce(function (all, p) { return all.concat(p[1]); }, []); }
  /* r74: the strip under the top bar holds the main tabs only (fewer, no duplicates); the rest stays in the map and the hub */
  var STRIP_PLACES = { quran: ['q:hub', 'q:mushaf', 'q:tashmi', 'q:hifz', 'q:manhaj', 'q:progress'] };
  function stripPlaces(w) {
    var ids = STRIP_PLACES[w.id]; if (!ids) return places(w);
    var all = places(w), out = [];
    ids.forEach(function (id) { var f = all.filter(function (p) { return p[0] === id; })[0]; if (f) out.push(f); });
    return out;
  }
  function world(id) { return WORLDS.filter(function (w) { return w.id === id; })[0] || WORLDS[0]; }
  /* A view can hold places of two worlds: research and design are learnt in one and used in another, and so are the languages and their games */
  function locate(view, sub) {
    var key = LETTER[view] ? LETTER[view] + ':' + (sub || '') : sub === 'games' ? (view === 'german' ? 'g:de' : 'g:en') : view, found = null;
    WORLDS.some(function (w) { return places(w).some(function (p) { if (p[0] === key) found = { view: view, world: w, place: p }; return !!found; }); });
    return found || { view: view, world: world(WORLD_OF[view]), place: null };
  }

  /* ---------- Where the app is ---------- */
  var here = locate('home', '');
  function at(view, sub) {
    here = locate(view, sub);
    if (root.dataset.world !== here.world.id) root.dataset.world = here.world.id;
  }
  /* For the top bar: the world, and the place inside it when that is not the world's own first page */
  function crumbs(view, sub) {
    var h = locate(view, sub), first = places(h.world)[0], inside = h.place && h.place !== first;
    return { world: h.world.name, id: h.world.id, place: view === 'sections' ? 'كل الأقسام' : inside ? h.place[1] : '' };
  }
  /* The first page of a world, where its band stands behind the heading */
  function landing() { return !!here.world.parts.length && here.place === places(here.world)[0]; }

  /* ---------- Rail, margin, map ---------- */
  var side = null, margin, map, veil, back = null, painted = '';
  function placeBtn(p) { return '<li><button type="button" class="desk-item" data-place="' + p[0] + '">' + esc(p[1]) + '</button></li>'; }
  function partsHtml(w) {
    return w.parts.map(function (p) { return '<li class="desk-part">' + (p[0] ? '<p class="desk-count">' + p[0] + '</p>' : '') + '<ul>' + p[1].map(placeBtn).join('') + '</ul></li>'; }).join('');
  }
  function build() {
    side = el('<div class="desk-side" hidden><a class="desk-skip" href="#app">تخطَّ إلى المحتوى</a>' +
      '<nav class="desk-rail" aria-label="العوالم"><ul>' +
      RAIL.map(function (id) { var w = world(id), n = altOf(id); return '<li><button type="button" class="desk-world" data-world-go="' + id + '" aria-keyshortcuts="Alt+' + n + '" title="' + w.name + ' (Alt+' + n + ')">' + svg(id) + '<span>' + w.name + '</span></button></li>'; }).join('') +
      '<li class="desk-end"><button type="button" class="desk-world" data-map="1" aria-haspopup="dialog">' + svg('map') + '<span>الخريطة</span></button></li></ul></nav><nav class="desk-margin" aria-label="محتويات العالم"></nav></div>');
    margin = side.querySelector('.desk-margin');
    veil = el('<div class="desk-veil" hidden></div>');
    map = el('<div class="desk-map" role="dialog" aria-modal="true" aria-label="خريطة حتومي" hidden></div>');
    document.body.insertBefore(side, document.body.firstChild); document.body.appendChild(veil); document.body.appendChild(map);
    veil.addEventListener('click', function () { shut(); });
    [side, map].forEach(function (box) { box.addEventListener('click', click); box.addEventListener('keydown', keys); });
  }
  function press(fn) { var H = window.H; if (!H || !root.classList.contains('desk')) return; shut(1); fn(H); }
  function click(e) {
    var b = e.target.closest('button,a'); if (!b) return;
    if (b.classList.contains('desk-skip')) { e.preventDefault(); var app = document.getElementById('app'); app.tabIndex = -1; app.focus(); return; }
    if (b.classList.contains('desk-shut')) return shut();
    if (b.dataset.map) return openMap();
    if (b.dataset.worldGo) return press(world(b.dataset.worldGo).go);
    if (b.dataset.note) return; /* its own onclick */
    var id = b.dataset.place; if (id === undefined) return;
    WORLDS.some(function (w) { return places(w).some(function (p) { if (p[0] !== id) return false; press(p[2]); return true; }); });
  }
  /* The app turns the page of the mushaf on left and right, wherever the focus is. Keys pressed in the shell stay in it */
  function keys(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    if (e.key === 'Escape') return shut();
    var box = e.currentTarget, all = [].filter.call(box.querySelectorAll('button'), function (b) { return b.offsetParent; }), i = all.indexOf(document.activeElement);
    if (e.key === 'Tab' && box === map) { /* round and round inside the map */
      if (e.shiftKey && i === 0) { e.preventDefault(); all[all.length - 1].focus(); } else if (!e.shiftKey && i === all.length - 1) { e.preventDefault(); all[0].focus(); }
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    i += e.key === 'ArrowDown' ? 1 : -1; if (all[i]) { e.preventDefault(); all[i].focus(); }
  }
  /* Alt and a number open a world. Ctrl+K belongs to the command center; a page in a frame passes it on */
  function shortcut(e) {
    if (e.defaultPrevented || !root.classList.contains('desk') || e.shiftKey || document.querySelector('.sheet-bg,dialog[open],[aria-modal="true"]:not([hidden])')) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyK' && e.view !== window && window.W1) { e.preventDefault(); window.focus(); window.W1.open(); return; }
    var n = e.altKey && !e.ctrlKey && !e.metaKey && /^Digit([1-9])$/.exec(e.code), id = n && ALT[n[1] - 1];
    if (id) { e.preventDefault(); press(id === 'research' ? go('research') : world(id).go); }
  }
  window.addEventListener('keydown', shortcut, true);

  function openMap() {
    if (!map || !map.hidden || !root.classList.contains('desk')) return;
    back = document.activeElement;
    map.innerHTML = '<div class="desk-map-head"><h2>خريطة حتومي</h2><button type="button" class="desk-shut" aria-label="إغلاق">' + svg('shut') + '</button></div>' +
      WORLDS.map(function (w) {
        return '<section class="desk-map-w" data-w="' + w.id + '"><button type="button" class="desk-map-t" data-world-go="' + w.id + '">' + svg(w.id) + '<span>' + (w.full || w.name) + '</span></button>' +
          (w.parts.length ? '<ul>' + places(w).map(placeBtn).join('') + '</ul>' : '') + '</section>';
      }).join('');
    mark(map); map.hidden = veil.hidden = false; root.classList.add('desk-open'); map.scrollTop = 0;
    document.getElementById('app').inert = true; map.querySelector('.desk-shut').focus();
    try { window.__hatDlgSync && window.__hatDlgSync(); } catch (e) {}
  }
  function shut(quiet) {
    if (!root.classList.contains('desk-open')) return;
    root.classList.remove('desk-open'); map.hidden = veil.hidden = true; document.getElementById('app').inert = false;
    if (back && back.isConnected) back.focus({ preventScroll: true }); back = null;
    if (!quiet) { try { window.__hatDlgSync && window.__hatDlgSync(); } catch (e) {} }
  }
  function mark(box) {
    box.querySelectorAll('[data-place]').forEach(function (b) { if (here.place && b.dataset.place === here.place[0]) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    box.querySelectorAll('[data-world-go]').forEach(function (b) { if (b.dataset.worldGo === here.world.id) b.setAttribute('aria-current', here.place && here.world.parts.length ? 'true' : 'page'); else b.removeAttribute('aria-current'); });
  }
  /* The margin is written again only when the world or its "carry on" line changes, so focus stays put */
  function paintMargin() {
    var w = here.world, note = null; try { note = window.HDesk.note ? window.HDesk.note(w.id) : null; } catch (e) {}
    var html = '<h2 class="desk-title">' + (w.full || w.name) + '</h2><ul class="desk-menu">' + partsHtml(w) + '</ul>' +
      (note ? '<button type="button" class="desk-note" data-note="1" onclick="' + esc(note.act) + '"><span class="desk-count">' + esc(note.k) + '</span><b>' + esc(note.t) + '</b>' + (note.pct == null ? '' : bar(note.pct)) + '</button>' : '');
    if (html !== painted) { painted = html; margin.innerHTML = html; }
  }
  function bar(p) { return '<span class="desk-bar" aria-hidden="true"><i style="width:' + Math.min(100, Math.max(0, p)).toFixed(1) + '%"></i></span>'; }

  /* ---------- What the shell adds to a page: the strip of places, and the map button of a framed page ---------- */
  function dressPage() {
    var small = !wide.matches, w = here.world, old = document.querySelector('#app .desk-strip'), top = document.querySelector('#app .topbar');
    var want = small && top && w.parts.length && w.id !== 'settings' && !document.body.classList.contains('reader');
    if (old && !want) old.remove();
    if (want && !old) {
      var strip = el('<nav class="desk-strip" aria-label="' + (w.full || w.name) + '"><ul>' + stripPlaces(w).map(placeBtn).join('') + '</ul></nav>');
      strip.addEventListener('click', click); mark(strip); top.after(strip);
      var on = strip.querySelector('[aria-current]'); if (on) { var r = on.getBoundingClientRect(), s = strip.getBoundingClientRect(); strip.scrollLeft += r.left + r.width / 2 - s.left - s.width / 2; }
      /* a side with more names behind it fades out */
      var edge = function () { var x = Math.abs(strip.scrollLeft), m = strip.scrollWidth - strip.clientWidth, v = (x > 4 ? 'a' : '') + (x < m - 4 ? 'z' : ''); if (v) strip.dataset.more = v; else delete strip.dataset.more; };
      strip.addEventListener('scroll', edge, { passive: true }); if (window.ResizeObserver) new ResizeObserver(edge).observe(strip); edge();
    }
    document.querySelectorAll('#app :is(.hscr-bar,.dlab-bar,.dtrain-bar)').forEach(function (b) {
      var had = b.querySelector('.desk-open-btn'); if (mid.matches) { if (had) { had.remove(); var hq = b.querySelector('.desk-quran-btn'); if (hq) hq.remove(); } return; } if (had) return;
      var n = el('<button type="button" class="desk-open-btn iconbtn" aria-label="خريطة حتومي" aria-haspopup="dialog">' + svg('map') + '</button>'); n.addEventListener('click', openMap);
      if (!b.matches('.dlab-bar')) { var q = el('<button type="button" class="desk-quran-btn iconbtn" aria-label="المصحف">' + svg('quran') + '</button>'); q.addEventListener('click', function () { press(nav('mushaf')); }); b.appendChild(q); }
      b.appendChild(n);
    });
  }

  /* ---------- Following the app ---------- */
  function sync() {
    if (!side) return;
    /* The lock screen has no bottom bar, so it gets no shell either */
    var ready = !!document.querySelector('#app .bottomnav'), on = ready && wide.matches, rail = ready && mid.matches;
    if (!ready) shut();
    if (!ready) delete root.dataset.world;
    var whole = !here.world.parts.length || (here.view === 'design' && document.body.classList.contains('dlab'));
    root.classList.toggle('desk', ready); root.classList.toggle('desk-on', on); root.classList.toggle('desk-phone', ready && !on); root.classList.toggle('desk-tab', rail && !on); root.classList.toggle('desk-whole', whole);
    side.hidden = !rail; margin.hidden = !on || whole;
    if (ready) { if (!margin.hidden) paintMargin(); mark(side); dressPage(); arrange(); }
    frames();
    if (window.HDesk.after) window.HDesk.after();
  }
  /* The app adds new tabs at the end of a row. Here each row starts with what is studied, then practice,
     then plans and references. The buttons themselves are moved, so the keyboard follows the same order.
     A button this list does not know stays, after the others. */
  var ORDER = [
    ['.mh-tabs', 'setMstage', ['tuhfat', 'jaz', 'usul', 'sha', 'ahkam', 'makharij', 'colors', 'cards', 'path', 'plan', 'audit', 'refs']],
    ['.tabs', "secSub('design'", ['lessons', 'colors', 'type', 'lab', 'layout', 'images', 'video', 'motion', '3d', 'vector']]
  ];
  function arrange() {
    ORDER.forEach(function (o) {
      document.querySelectorAll('#app ' + o[0]).forEach(function (row) {
        var all = [].slice.call(row.children); if (!all.length || (all[0].getAttribute('onclick') || '').indexOf(o[1]) < 0) return;
        var rank = function (b) { var id = /'([^']+)'\)$/.exec(b.getAttribute('onclick') || ''), i = id ? o[2].indexOf(id[1]) : -1; return i < 0 ? 99 : i; };
        var want = all.slice().sort(function (a, b) { return rank(a) - rank(b) || all.indexOf(a) - all.indexOf(b); });
        if (want.some(function (b, i) { return b !== all[i]; })) { var f = document.activeElement; want.forEach(function (b) { row.appendChild(b); }); if (f && row.contains(f)) f.focus({ preventScroll: true }); }
      });
    });
    /* Synchronising belongs with the data and storage rows of the settings */
    var item = function (id) { return [].slice.call(document.querySelectorAll('#app .v9-set-item')).filter(function (b) { return (b.getAttribute('onclick') || '').indexOf("'" + id + "'") > 0; })[0]; }, st = item('storage'), sy = item('sync');
    if (st && sy && st.nextElementSibling !== sy) st.after(sy);
    /* The plans page repeats its title, and its number fields show no name */
    var t = document.querySelector('#app .qhub-title');
    if (t) document.querySelectorAll('#app .shell .sec-title').forEach(function (s) { if (s.textContent.trim() === t.textContent.trim()) s.hidden = true; });
    document.querySelectorAll('#app .kh-row>input').forEach(function (i) { var l = document.createElement('label'); l.className = 'desk-field'; l.textContent = i.getAttribute('aria-label'); i.before(l); l.appendChild(i); });
  }

  /* ---------- Due today ----------
     Cards already studied once and due by today. Each engine keeps its own record; this only reads them */
  function dayText() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function dayNumber() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
  function values(o) { return o && typeof o === 'object' ? Object.keys(o).map(function (k) { return o[k]; }) : []; }
  function count(n) { return n === 1 ? 'بطاقة واحدة' : n === 2 ? 'بطاقتان' : num(n) + (n % 100 > 2 && n % 100 < 11 ? ' بطاقات' : ' بطاقة'); }
  function due() {
    var day = dayText(), dn = dayNumber(), now = Date.now(), srs = read('hatoomi.srs', {}) || {};
    var inPage = function (key) { return values((read(key, null) || {}).cards).filter(function (c) { return c && typeof c.due === 'number' && c.due <= dn; }).length; };
    var inApp = function (deck) { return Object.keys(srs).filter(function (id) { return id.indexOf(deck + ':') === 0 && srs[id] && srs[id].due && srs[id].due <= now; }).length; };
    /* One record for all of German. Before the page is first opened its cards are still in the two older records */
    var german = function () { var k = read('hatoomi.german.v1', null) ? 'hatoomi.german.v1' : (read('hatoomi-german.v1', null) ? 'hatoomi-german.v1' : ''); return k ? inPage(k) : inPage('hatoomi-german-trainer.v1') + inPage('hatoomi-german-b1b2.v1'); };
    var hifz = ((read('hatoomi.hifz', null) || {}).halaqat || []).filter(function (h) { return h && h.memorized && h.due && h.due <= day; }).length;
    var own = values((read('hatoomi.cardsEngine.v1', null) || {}).cards).filter(function (c) { return c && c.last > 0 && typeof c.due === 'string' && c.due <= day; }).length;
    var course = function (id) { return values((((read('hatoomi.course.v1', null) || {}).s || {})[id] || {}).l).filter(function (l) { return l && l.q && l.q.ok && l.m && l.m.due <= dn; }).length; };
    var lessons = function (n) { return n === 1 ? 'درس واحد' : n === 2 ? 'درسان' : num(n) + (n < 11 ? ' دروس' : ' درساً'); };
    return [
      ['quran', 'مراجعة الحفظ', hifz, "H.nav('q:hifz')", hifz === 1 ? 'حلقة واحدة' : hifz === 2 ? 'حلقتان' : num(hifz) + (hifz < 11 ? ' حلقات' : ' حلقة')],
      ['quran', 'بطاقات التجويد', inApp('tj'), "H.nav('q:manhaj');H.srsOpen('tj')"],
      ['learn', 'بطاقاتي', own, "H.go('cards')"],
      ['learn', 'دروس التصميم', course('design'), "H.courseGo('design/review')", lessons(course('design'))],
      ['learn', 'دروس البحث العلمي', course('research'), "H.courseGo('research/review')", lessons(course('research'))],
      ['quran', 'دروس التجويد', course('tajweed'), "H.courseGo('tajweed/review')", lessons(course('tajweed'))],
      ['learn', 'بطاقات الألمانية', german(), "H.go('german')"],
      ['learn', 'كلمات الإنجليزية', inPage('hatoomi-english-trainer.v1') + inPage('hatoomi-english-exam.v1'), "H.go('english')"]
    ].filter(function (r) { return r[2] > 0; }).map(function (r) { return { world: r[0], name: r[1], n: r[2], act: r[3], text: r[4] || count(r[2]) }; });
  }

  /* ---------- Pages in a frame ----------
     Each carries the tokens in its own ink (style ds-paper), so all it has to be told is day or night.
     A page where the reader chose a theme says so in data-theme, and that choice stays */
  function dress(f) {
    var r; try { r = f.contentDocument && f.contentDocument.documentElement; } catch (e) { return; } if (!r) return;
    var now = root.classList.contains('light') ? 'light' : 'dark'; f.deskDoc = f.contentDocument;
    if (r.dataset.app !== now) r.dataset.app = now;
  }
  /* Dress a page as soon as it has a head, so that it is not first seen in its own colours */
  function follow(f) {
    var old = f.deskDoc, n = 0;
    (function look() { var doc; try { doc = f.contentDocument; } catch (e) { return; } if (doc && doc !== old && doc.body) { dress(f); return; } if (f.isConnected && n++ < 300) requestAnimationFrame(look); })();
  }
  /* The learner can walk from the lessons to the games inside a frame. The rail follows */
  function moved() { var H = window.H; if (!H || !H.shellAt) return; var was = here.place; H.shellAt(); if (here.place !== was) { mark(side); if (!margin.hidden) paintMargin(); } }
  function frames() {
    document.querySelectorAll('#app iframe').forEach(function (f) {
      if (!f.deskSeen) { f.deskSeen = true; f.addEventListener('load', function () { dress(f); try { f.contentWindow.addEventListener('keydown', shortcut); var place = function () { setTimeout(function () { if (window.W1 && window.W1.frame) window.W1.frame(f.contentWindow); moved(); }, 600); }; f.contentWindow.addEventListener('hashchange', place); place(); f.contentWindow.addEventListener('pagehide', function () { setTimeout(function () { follow(f); }, 0); }); } catch (e) { /* not ours */ } }); follow(f); }
      dress(f);
    });
  }

  function start() {
    var app = document.getElementById('app'); if (!app) return;
    build(); sync();
    /* Every render of the app replaces the children of #app. This runs before the next paint */
    new MutationObserver(sync).observe(app, { childList: true });
    /* Day and night are a class of <html>, and may change without a render */
    new MutationObserver(frames).observe(root, { attributes: true, attributeFilter: ['class'] });
    [wide, mid].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', sync); else m.addListener(sync); });
    /* A slow computer can report the change above late, so the window's own events are heard too */
    window.addEventListener('resize', function () { if (wide.matches !== root.classList.contains('desk-on')) sync(); });
    window.addEventListener('load', sync);
    window.addEventListener('popstate', function () { if (!(window.__hatSelfPop && window.__hatSelfPop())) shut(); }); /* a window that closed steps back by itself, and must not take the map with it */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.HDesk = { at: at, crumbs: crumbs, menu: openMap, go: function (id) { press(world(id).go); }, due: due, worlds: WORLDS, world: function () { return here.world.id; }, landing: landing, tabs: function () { return TABS.map(function (id) { return [id, world(id).name]; }); }, icon: svg, note: null, after: null };
})();
