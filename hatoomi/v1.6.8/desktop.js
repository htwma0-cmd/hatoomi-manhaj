/* ============================================================
   The three designs of Hatoomi on phone and desktop. Needs tokens.css and desktop.css. Load it in
   <head>, without defer: the design is then on <html> before the first paint.

   What it does
   - Reads the design the person chose, "b" (default), "a" or "c", from the app's own settings
     (u9_desk, stored as hatoomi.u9_desk) and writes it to <html data-desk>.
   - Once the app is unlocked, builds one menu with every section. From 1024px it stands beside the
     page (html.desk-on). Below that it is a drawer (html.desk-phone), opened by a button that is
     added to the bar at the top of each page.
   - Changes one screen of the app, the home page: what to do today and a door to every section
     take the place of the long list. Everything else stands beside #app and calls the app's own
     H.go and H.nav.
   - Gives the pages that open in a frame (cards, tasks, German, English, adhkar, secretary) the
     colours, corners and font of the app around them. Their own files stay as they are.

   From outside: HDesk.theme() reads the design, HDesk.set('a') changes and saves it,
   HDesk.menu() opens the drawer on a phone.
   ============================================================ */
(function () {
  'use strict';
  if (window.HDesk) return;
  var KEY = 'hatoomi.u9_desk', THEMES = ['b', 'a', 'c'];
  var root = document.documentElement, wide = window.matchMedia('(min-width:1024px)');

  function read(key, fallback) { try { var v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } }
  function theme() { var t = read(KEY, 'b'); return THEMES.indexOf(t) < 0 ? 'b' : t; }
  function paint() { var t = theme(); if (root.dataset.desk !== t) root.dataset.desk = t; }
  paint();

  /* ---------- Places ----------
     id: how the place is recognised, view or view:quran tab. go: what a press calls */
  var P = {
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', book: 'M4 5.2A2.2 2.2 0 0 1 6.2 3H20v18H6.2A2.2 2.2 0 0 1 4 18.8zM8 3v18M12 8h4M12 12h4',
    grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z', pen: 'M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4',
    cards: 'M4 7h12v14H4zM8 7V3h12v14h-4', check: 'M4 4h16v16H4zM8 12l3 3 5-6', gear: 'M4 7h8M16 7h4M4 17h4M12 17h8M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM12 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    talk: 'M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5', letter: 'M5 19 11 5h2l6 14M7.5 14h9', flask: 'M9 3h6M10 3v6L4.5 19a1.4 1.4 0 0 0 1.2 2h12.6a1.4 1.4 0 0 0 1.2-2L14 9V3M7.5 15h9',
    beads: 'M12 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM12 18v3M9.5 21h5', agenda: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h3M8 17h6', menu: 'M4 6h16M4 12h16M4 18h16', shut: 'M6 6l12 12M18 6 6 18',
    find: 'M16.5 16.5 21 21M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[n] + '"/></svg>'; }
  function go(v) { return function (H) { H.go(v); }; }
  function nav(q) { return function (H) { H.nav('q:' + q); }; }
  function set(sec) { return function (H) { H.go('settings'); H.uiSet(sec); }; }
  /* Every section. The doors of the Quran stand under it */
  var MENU = [
    ['home', 'الرئيسية', 'home', go('home')], ['quran', 'القرآن', 'book', nav('hub')],
    ['german', 'الألمانية', 'letter', go('german')], ['english', 'الإنجليزية', 'talk', go('english')], ['research', 'البحث العلمي', 'flask', go('research')], ['design', 'التصميم', 'pen', go('design')],
    ['cards', 'البطاقات', 'cards', go('cards')], ['tasks', 'المهام', 'check', go('tasks')], ['adhkar', 'الأذكار', 'beads', go('adhkar')], ['secretary', 'السكرتير', 'agenda', go('secretary')]
  ];
  var QURAN = [['q:mushaf', 'المصحف', nav('mushaf')], ['q:tashmi', 'التسميع', nav('tashmi')], ['q:hifz', 'الحفظ', nav('hifz')], ['q:manhaj', 'التجويد', nav('manhaj')], ['q:tafsir', 'التفسير', nav('tafsir')], ['q:progress', 'تقدّمي', nav('progress')]];
  var SETTINGS = ['settings', 'الإعدادات', 'gear', go('settings')];
  /* Everything the search box can open: [label, where it lives, more words to match, call] */
  var FIND = [
    ['الرئيسية', '', 'البداية', go('home')], ['مركز القرآن', 'القرآن', '', nav('hub')], ['المصحف', 'القرآن', 'قراءة صفحة ورد', nav('mushaf')],
    ['التسميع', 'القرآن', 'ميكروفون صوت', nav('tashmi')], ['الحفظ', 'القرآن', 'مراجعة حلقات', nav('hifz')],
    ['التجويد والمتون', 'القرآن', 'منهج تحفة جزرية شاطبية مخارج احكام', nav('manhaj')], ['التفسير', 'القرآن', 'ترجمة ميسر ابن كثير', nav('tafsir')],
    ['الختمات', 'القرآن', 'خطة ختمة', nav('khatma')], ['تقدّمي', 'القرآن', 'احصائيات علامات', nav('progress')],
    ['البحث في الآيات', 'القرآن', 'اية سورة', function (H) { H.qSearchOpen(); }], ['الآية الملوّنة', 'القرآن', 'الوان تجويد', function (H) { H.openColoredMushaf(); }],
    ['كل الأقسام', '', '', go('sections')], ['الألمانية', 'الأقسام', 'الماني german deutsch a1 a2 b1 b2 fsp', go('german')], ['البحث العلمي', 'الأقسام', 'pubmed اوراق احصاء', go('research')],
    ['التصميم', 'الأقسام', 'الوان خطوط مختبر', go('design')],
    ['البطاقات', 'الأقسام', 'مراجعة كلمات', go('cards')], ['مهامي اليومية', 'الأقسام', 'مهام تقويم', go('tasks')],
    ['الإعدادات', '', '', go('settings')], ['المظهر', 'الإعدادات', 'ليلي فاتح داكن لون خط تخطيط الكمبيوتر', set('appearance')], ['القراءة', 'الإعدادات', 'خط تجويد', set('reading')],
    ['الصوت', 'الإعدادات', 'قارئ سرعة تكرار', set('audio')], ['الإشعارات', 'الإعدادات', 'تنبيه تذكير', set('notify')], ['الخصوصية والقفل', 'الإعدادات', 'رمز سري بصمة', set('privacy')],
    ['الذاكرة والبيانات', 'الإعدادات', 'نسخة احتياطية تصدير استيراد مسح', set('data')], ['التخزين والأوفلاين', 'الإعدادات', 'تنزيل', set('storage')], ['القواعد', 'الإعدادات', 'شاشة البداية', set('rules')], ['عن التطبيق', 'الإعدادات', 'اصدار تحديث', set('about')]
  ];
  /* Screens that came with version 1.3. An older copy of the app has no page for them, so they stay out of its search */
  /* The English pages share one screen of the app. Until v1.6.2 the app chose the page; now the frame is sent there */
  function english3(page) {
    var H = window.H; if (!H) return; H.go('english'); if (H.v130EngTab) { H.v130EngTab(page); return; }
    var f = document.querySelector('#app iframe[src*="/english-"]'), to = '/english-' + page + '.html';
    if (f && f.getAttribute('src') !== to) f.src = to;
  }
  var FIND13 = [
    ['الإنجليزية', 'الأقسام', 'كورس انجليزي انقليزي english a1 a2 b1 b2 c1 ielts toefl ايلتس توفل', function () { english3('trainer'); }],
    ['ألعاب الإنجليزية', 'الإنجليزية', 'لعبة انجليزي english games', function () { english3('games'); }],
    ['السكرتير', 'الأقسام', 'سكرتيرك مواعيد تخطيط عادات ملاحظات تقارير secretary', go('secretary')],
    ['المزامنة', 'الإعدادات', 'اقتران ربط جهاز كود sync', set('sync')],
    ['الأذكار', 'الأقسام', 'اذكار مسبحة صباح مساء', go('adhkar')],
    ['امتحانات الإنجليزية', 'الإنجليزية', 'ielts toefl awl امتحان english', function () { english3('exam'); }]
  ];
  function places() { return window.H && window.H.v130DeskPreview ? FIND.concat(FIND13) : FIND; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  /* One spelling for every way of typing the same word */
  function plain(s) { return String(s).toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(); }

  /* ---------- The menu ---------- */
  var side = null, box, menu, hits, found = [], veil, back = null;
  function item(m, i) {
    return '<li><button type="button" class="desk-item" data-place="' + m[0] + '"' + (i && i < 10 ? ' aria-keyshortcuts="Alt+' + i + '"' : '') + '>' + svg(m[2]) + '<span>' + m[1] + '</span>' + (i && i < 10 ? '<kbd aria-hidden="true">Alt ' + i + '</kbd>' : '') + '</button>' +
      (m[0] === 'quran' ? '<ul class="desk-sub">' + QURAN.map(function (q) { return '<li><button type="button" class="desk-item" data-place="' + q[0] + '"><span>' + q[1] + '</span></button></li>'; }).join('') + '</ul>' : '') + '</li>';
  }
  function build() {
    side = document.createElement('div'); side.className = 'desk-side'; side.hidden = true;
    veil = document.createElement('div'); veil.className = 'desk-veil'; veil.hidden = true; veil.addEventListener('click', shut);
    side.innerHTML = '<a class="desk-skip" href="#app">تخطَّ إلى المحتوى</a>' +
      '<button type="button" class="desk-brand" aria-label="حتومي، الرئيسية">حتومي</button>' +
      '<button type="button" class="desk-shut" aria-label="إغلاق القائمة">' + svg('shut') + '</button>' +
      '<div class="desk-find" role="search">' + svg('find') + '<input type="text" aria-label="ابحث عن باب أو قسم أو مهمة" aria-keyshortcuts="Control+K" placeholder="ابحث" autocomplete="off" spellcheck="false" enterkeyhint="go"><kbd aria-hidden="true">Ctrl K</kbd></div>' +
      '<div class="desk-hits"><p class="desk-count" role="status"></p><ul></ul></div>' +
      '<nav class="desk-menu" aria-label="القائمة"><ul>' + MENU.map(function (m, i) { return item(m, i + 1); }).join('') + '</ul><ul class="desk-end">' + item(SETTINGS, 0) + '</ul></nav>';
    document.body.insertBefore(side, document.body.firstChild); document.body.insertBefore(veil, side);
    box = side.querySelector('input'); menu = side.querySelector('nav'); hits = side.querySelector('.desk-hits'); hits.hidden = true;
    side.addEventListener('click', click);
    side.addEventListener('keydown', keys);
    box.addEventListener('input', search);
  }
  function open(fn) { var H = window.H; if (!H || !root.classList.contains('desk')) return; shut(1); box.value = ''; search(); fn(H); sync(); }
  /* The drawer of the phone. It is a window over the page: the page behind cannot be reached until it closes */
  function phone() { return root.classList.contains('desk-phone'); }
  function drawer() {
    if (!side || !phone() || !side.hidden) return;
    back = document.activeElement; side.hidden = veil.hidden = false; root.classList.add('desk-open');
    side.setAttribute('role', 'dialog'); side.setAttribute('aria-modal', 'true'); side.setAttribute('aria-label', 'القائمة');
    document.getElementById('app').inert = true; mark(); side.scrollTop = 0; side.querySelector('.desk-shut').focus();
    try { window.__hatDlgSync && window.__hatDlgSync(); } catch (e) {}
  }
  function shut(quiet) {
    if (!root.classList.contains('desk-open')) return;
    root.classList.remove('desk-open'); veil.hidden = true; side.hidden = phone(); document.getElementById('app').inert = false;
    ['role', 'aria-modal', 'aria-label'].forEach(function (n) { side.removeAttribute(n); });
    if (back && back.isConnected) back.focus({ preventScroll: true }); back = null;
    if (!quiet) { try { window.__hatDlgSync && window.__hatDlgSync(); } catch (e) {} }
  }
  /* The app draws its bars anew on every render, so the button is put back each time */
  function bars() {
    document.querySelectorAll('#app :is(.topbar,.hscr-bar,.dlab-bar,.dtrain-bar)').forEach(function (b) {
      var had = b.querySelector('.desk-open-btn'); if (!phone()) { if (had) had.remove(); return; } if (had) return;
      var n = el('<button type="button" class="desk-open-btn iconbtn" aria-label="القائمة" aria-haspopup="dialog">' + svg('menu') + '</button>'); n.addEventListener('click', drawer); b.insertBefore(n, b.firstChild);
    });
  }
  function click(e) {
    var b = e.target.closest('button,a'); if (!b) return;
    if (b.classList.contains('desk-skip')) { e.preventDefault(); var app = document.getElementById('app'); app.tabIndex = -1; app.focus(); return; }
    if (b.classList.contains('desk-shut')) return shut();
    if (b.classList.contains('desk-brand')) return open(MENU[0][3]);
    if (b.dataset.hit) return open(found[+b.dataset.hit][3]);
    var q = QURAN.filter(function (x) { return x[0] === b.dataset.place; })[0]; if (q) return open(q[2]);
    var m = MENU.concat([SETTINGS]).filter(function (x) { return x[0] === b.dataset.place; })[0]; if (m) open(m[3]);
  }
  function search() {
    var q = plain(box.value), words = q.split(' ');
    menu.hidden = !!q; hits.hidden = !q; found = [];
    if (!q) return;
    var tasks = read('hatoomi.tasks', []);
    found = places().concat((Array.isArray(tasks) ? tasks : []).map(function (t) { return [String(t && t.text || ''), t && t.done ? 'مهمة منجزة' : 'مهمة', '', go('home')]; }))
      .map(function (f) { var name = plain(f[0]), all = name + ' ' + plain(f[1]) + ' ' + plain(f[2]); return { f: f, ok: name && words.every(function (w) { return all.indexOf(w) >= 0; }), first: name.indexOf(q) === 0 ? 0 : name.indexOf(q) > 0 ? 1 : 2 }; })
      .filter(function (x) { return x.ok; }).sort(function (a, b) { return a.first - b.first; }).slice(0, 8).map(function (x) { return x.f; });
    hits.querySelector('p').textContent = found.length ? 'النتائج: ' + found.length.toLocaleString('ar-EG') : 'لا توجد نتيجة';
    hits.querySelector('ul').innerHTML = found.map(function (f, i) { return '<li><button type="button" class="desk-item" data-hit="' + i + '"><span>' + esc(f[0]) + (f[1] ? '<small>' + esc(f[1]) + '</small>' : '') + '</span></button></li>'; }).join('');
  }
  /* The app turns the page of the mushaf on left and right, wherever the focus is. Keys pressed in the menu stay in it */
  function keys(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    if (e.key === 'Escape' && box.value) { box.value = ''; search(); box.focus(); return; }
    if (e.key === 'Escape') return shut();
    if (e.key === 'Tab' && phone()) { /* round and round inside the drawer */
      var stops = [].filter.call(side.querySelectorAll('.desk-brand,.desk-shut,input,.desk-item'), function (x) { return x.offsetParent; }), first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.key === 'Enter' && e.target === box) { if (found.length) { e.preventDefault(); open(found[0][3]); } return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var all = [box].concat([].filter.call(side.querySelectorAll('.desk-item'), function (b) { return b.offsetParent; }));
    var i = all.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
    if (i >= 0 && i < all.length) { e.preventDefault(); all[i].focus(); }
  }
  function shortcut(e) {
    if (e.defaultPrevented || !root.classList.contains('desk-on') || side.hidden || e.shiftKey || document.querySelector('.sheet-bg,dialog[open],[aria-modal="true"]')) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyK') { e.preventDefault(); window.focus(); box.focus(); box.select(); return; }
    var n = e.altKey && !e.ctrlKey && !e.metaKey && /^Digit([1-9])$/.exec(e.code);
    if (n) { e.preventDefault(); open(MENU[n[1] - 1][3]); }
  }
  window.addEventListener('keydown', shortcut, true);

  /* ---------- Following the app ---------- */
  function place() { var s = window.history.state && window.history.state.s; return s ? s.v : ''; }
  function sync() {
    paint();
    if (!side) return;
    /* The lock screen has no bottom bar, so it gets no menu either */
    var ready = !!document.querySelector('#app .bottomnav'), on = ready && wide.matches;
    if (!ready || on) shut();
    root.classList.toggle('desk', ready); root.classList.toggle('desk-on', on); root.classList.toggle('desk-phone', ready && !on);
    side.hidden = !on && !root.classList.contains('desk-open'); frames(); bars();
    if (!ready) return;
    today(); arrange(); mark();
  }
  /* ---------- The order inside the sections ----------
     The app adds new tabs at the end of a row. Here each row starts with what is studied, then practice,
     then plans and references. The buttons themselves are moved, so the keyboard follows the same order.
     A button this list does not know stays, after the others. */
  var ORDER = [
    ['.mh-tabs', 'setMstage', ['tuhfat', 'jaz', 'usul', 'sha', 'ahkam', 'makharij', 'colors', 'cards', 'path', 'plan', 'audit', 'refs']],
    ['.tabs', "secSub('design'", ['lessons', 'colors', 'type', 'lab', 'layout', 'images', 'video', 'motion', '3d']]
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
  function mark() {
    if (['home', 'quran', 'sections', ''].indexOf(place()) < 0) document.querySelectorAll('#app .bottomnav .navbtn').forEach(function (b) { b.classList.toggle('on', /'sections'/.test(b.getAttribute('onclick'))); });
    var s = window.history.state && window.history.state.s, now = place(), tab = now === 'quran' && s ? 'q:' + s.q : '';
    if (now === 'deskprev') now = 'settings'; /* the preview of a desktop sample, opened from the settings */
    side.querySelectorAll('[data-place]').forEach(function (b) {
      var p = b.dataset.place; if (p === tab) b.setAttribute('aria-current', 'page'); else if (p === now) b.setAttribute('aria-current', QURAN.some(function (q) { return q[0] === tab; }) ? 'true' : 'page'); else b.removeAttribute('aria-current');
    });
  }
  /* ---------- Home: today ----------
     The app writes its home as text on every render, so what is added here goes with the old page
     and sync() adds it again. The app's own list of sections and its "carry on" rows stay in the
     page, hidden by desktop.css. */
  function num(n) { return n.toLocaleString('ar-EG'); }
  function count(n) { return n === 1 ? 'بطاقة واحدة' : n === 2 ? 'بطاقتان' : num(n) + (n % 100 > 2 && n % 100 < 11 ? ' بطاقات' : ' بطاقة'); }
  function dayText() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function dayNumber() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
  function values(o) { return o && typeof o === 'object' ? Object.keys(o).map(function (k) { return o[k]; }) : []; }
  /* Cards already studied once and due by today. Each engine keeps its own record; this only reads them */
  function due() {
    var day = dayText(), dn = dayNumber(), now = Date.now(), srs = read('hatoomi.srs', {}) || {};
    var inPage = function (key) { return values((read(key, null) || {}).cards).filter(function (c) { return c && typeof c.due === 'number' && c.due <= dn; }).length; };
    var inApp = function (deck) { return Object.keys(srs).filter(function (id) { return id.indexOf(deck + ':') === 0 && srs[id] && srs[id].due && srs[id].due <= now; }).length; };
    /* One record for all of German. Before the page is first opened its cards are still in the two older records */
    var german = function () { var k = read('hatoomi.german.v1', null) ? 'hatoomi.german.v1' : (read('hatoomi-german.v1', null) ? 'hatoomi-german.v1' : ''); return k ? inPage(k) : inPage('hatoomi-german-trainer.v1') + inPage('hatoomi-german-b1b2.v1'); };
    var hifz = ((read('hatoomi.hifz', null) || {}).halaqat || []).filter(function (h) { return h && h.memorized && h.due && h.due <= day; }).length;
    var own = values((read('hatoomi.cardsEngine.v1', null) || {}).cards).filter(function (c) { return c && c.last > 0 && typeof c.due === 'string' && c.due <= day; }).length;
    return [
      ['مراجعة الحفظ', hifz, "H.nav('q:hifz')", 'book', hifz === 1 ? 'حلقة واحدة' : hifz === 2 ? 'حلقتان' : num(hifz) + (hifz < 11 ? ' حلقات' : ' حلقة')],
      ['بطاقات التجويد', inApp('tj'), "H.nav('q:manhaj');H.srsOpen('tj')", 'cards'],
      ['بطاقاتي', own, "H.go('cards')", 'cards'],
      ['بطاقات الألمانية', german(), "H.go('german')", 'cards'],
      ['كلمات الإنجليزية', inPage('hatoomi-english-trainer.v1') + inPage('hatoomi-english-exam.v1'), "H.go('english')", 'cards']
    ].filter(function (r) { return r[1] > 0; });
  }
  /* The next English lesson, by the course's own rule: the first unfinished one from the chosen level up */
  var LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'ex'], course = {};
  function english(done) {
    var s = read('hatoomi-english-trainer.v1', null), units = s && s.units || {}, cards = s && s.cards || {}, from = Math.max(0, LEVELS.indexOf(s && s.level));
    if (!s || !(Object.keys(units).length || Object.keys(cards).length)) return done('ابدأ الكورس من مستوى A1', 0);
    (function level(i) {
      if (i >= LEVELS.length) return done('أكملت دروس الكورس', 100);
      var L = LEVELS[i], use = function (data) {
        course[L] = data;
        for (var k = 0; k < data.length; k++) {
          var u = units[data[k].id] || {};
          if (!(u.g && u.l && u.r && u.s && u.p && u.q >= 75 && data[k].words.every(function (w) { return cards[w[0]]; }))) return done('التالي: ' + data[k].ar + ' (' + (L === 'ex' ? 'IELTS/TOEFL' : L.toUpperCase()) + ') · الدرس ' + num(k + 1) + ' من ' + num(data.length), k / data.length * 100);
        }
        level(i + 1);
      };
      if (course[L]) return use(course[L]);
      fetch('/english-data-' + L + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { use(j.units); }).catch(function () { done('كمّل من مكانك في الكورس', 0); });
    })(from);
  }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; }
  function bar(p) { return '<span class="desk-bar" aria-hidden="true"><i style="width:' + Math.min(100, Math.max(0, p)).toFixed(1) + '%"></i></span>'; }
  function card(cls, act, ico, name, text, p) { return el('<button type="button" class="s7-hcard desk-today ' + cls + '" onclick="' + esc(act) + '"><span class="ico">' + ico + '</span><h3>' + esc(name) + '</h3><p>' + esc(text) + '</p>' + bar(p) + '</button>'); }
  function row(act, ico, name, text) { return el('<button type="button" class="s7-cont desk-today" onclick="' + esc(act) + '"><span class="ico">' + svg(ico) + '</span><span class="txt"><b>' + esc(name) + '</b><span class="sub">' + esc(text) + '</span></span></button>'); }
  function title(text) { return el('<h2 class="sec-title desk-today">' + text + '</h2>'); }
  function today() {
    var home = document.querySelector('#app .shell'), grid = home && home.querySelector(':scope > .hello-row ~ .s7-home-grid'); if (!grid || home.querySelector('.desk-today')) return;
    var conts = home.querySelectorAll(':scope > .s7-cont'), H = window.H; if (!conts.length) return;
    var page = Math.min(604, Math.max(1, parseInt(read('hatoomi.page', 1), 10) || 1)), put = document.createDocumentFragment();
    put.appendChild(card('desk-now', "H.nav('q:mushaf')", svg('book'), page > 1 ? 'نكمل من صفحة ' + num(page) : 'نبدأ القراءة', 'المصحف · ' + num(page) + ' من ' + num(604), page / 6.04));
    /* Next lessons: the app has worked them out for its own rows */
    [].forEach.call(conts, function (c, i) {
      var b = c.querySelector('b'), sub = c.querySelector('.sub'), fill = c.querySelector('.pbar [style*="width"]'), ico = c.querySelector('.ico');
      put.appendChild(card('desk-next', c.getAttribute('onclick'), ico ? ico.innerHTML : '', b ? b.textContent : '', sub ? sub.textContent : '', fill ? parseFloat(fill.style.width) || 0 : 0));
      if (i || !H || !H.v130DeskPreview) return;
      var en = card('desk-next', "H.go('english')", ico ? ico.innerHTML : '', 'الإنجليزية', '…', 0); put.appendChild(en);
      english(function (text, p) { en.querySelector('p').textContent = text; en.querySelector('.desk-bar i').style.width = p.toFixed(1) + '%'; });
    });
    /* Sections that neither the menu nor the lesson cards open. Phone usage works in the Android app only */
    /* A door to every section */
    var doors = el('<nav class="desk-doors desk-today" aria-label="الأقسام"></nav>');
    [["H.nav('q:hub')", MENU[1]]].concat(MENU.slice(2).map(function (m) { return ["H.go('" + m[0] + "')", m]; }), [["H.go('settings')", SETTINGS]]).forEach(function (x) { doors.appendChild(el('<button type="button" onclick="' + esc(x[0]) + '">' + svg(x[1][2]) + '<span>' + x[1][1] + '</span></button>')); });
    put.insertBefore(doors, put.children[1] || null);
    home.insertBefore(title('نكمل من هنا'), grid); grid.insertBefore(put, grid.firstChild);
    /* Due cards stand where the app's "carry on" rows were */
    var list = due(), at = conts[0].previousElementSibling, side = document.createDocumentFragment();
    side.appendChild(title('مراجعة اليوم'));
    list.forEach(function (r) { side.appendChild(row(r[2], r[3], r[0], r[4] || count(r[1]))); });
    if (!list.length) side.appendChild(row("H.go('cards')", 'check', 'لا مراجعة مستحقة اليوم', 'افتح البطاقات لمراجعة إضافية'));
    home.insertBefore(side, at);
  }
  /* ---------- Pages in a frame ----------
     Each keeps its colours in variables on :root. Those are set to what the app shows now, whatever the
     design, accent, paper, day or night.
     The secretary has a theme and an accent of its own, and German a day and night button: one chosen there stays */
  var FRAMED = /\/(cards-engine|daily-tasks|english-(trainer|exam|games)|german(-games)?|adhkar|secretary)\.html$/, NASKH = null;
  function soft(v, n) { return 'color-mix(in srgb,' + v + ' ' + n + '%,' + this.panel + ')'; }
  function palette(own) {
    var s = getComputedStyle(root), g = function (n) { return s.getPropertyValue(n).trim(); };
    var night = !root.classList.contains('light'), paper = root.dataset.paper; if (paper) night = paper === 'night';
    var solid = g('--panel-solid'), panel = /^rgba/.test(g('--panel')) ? solid : g('--panel'), mix = soft.bind({ panel: solid });
    var a = g('--accent'), gold = g('--gold'), bad = g('--danger'), ok = g('--ok'), easy = night ? '#8cc0f0' : '#1c5d99';
    var v = {
      '--bg': g('--bg'), '--bg2': g('--bg2'), '--panel': panel, '--panel2': g('--panel2'), '--panel-2': g('--panel2'), '--text': g('--text'), '--muted': g('--muted'),
      '--line': g('--line'), '--line2': g('--line2'), '--line-strong': g('--line-strong'),
      '--gold': gold, '--gold-soft': mix(gold, 14), '--gold-tint': mix(gold, 14), '--hard': gold, '--hard-tint': mix(gold, 14), '--easy': easy, '--easy-tint': mix(easy, 14),
      '--danger': bad, '--danger-soft': mix(bad, 12), '--danger-tint': mix(bad, 12), '--bad': bad, '--bad-soft': mix(bad, 12), '--ok': ok, '--ok-soft': mix(ok, 8),
      '--r-sm': g('--r-sm'), '--r-md': g('--r-md'), '--r-lg': g('--r-lg'), '--r-pill': g('--r-pill'), '--r1': g('--r-sm'), '--r2': g('--r-lg'), '--font': g('--font-ui')
    };
    if (!own) { v['--accent'] = a; v['--accent2'] = v['--accent-dark'] = night ? a : g('--accent2'); v['--on-accent'] = g('--on-accent'); v['--accent-soft'] = v['--tint'] = mix(a, 12); v['--hero'] = v['--on-hero-btn'] = v['--accent-dark']; v['--on-hero'] = v['--hero-btn'] = v['--on-accent']; }
    /* der, die, das: the German page's own day and night colours */
    v['--der'] = night ? '#8db8ff' : '#1f55a5'; v['--die'] = night ? '#ff9db4' : '#b02a4c'; v['--das'] = night ? '#e6c069' : '#7a5600';
    /* In the cards "good" wears the accent. Where that is red it would look like "again", so it is green everywhere */
    var good = '.rates .r4{background:' + mix(ok, 8) + ';color:' + ok + '}.stats .ok b{color:' + ok + '}';
    return { vars: v, scheme: night ? 'dark' : 'light', ink: good + (theme() === 'b' && !own ? '.btn.primary,.primary,.btn.pri{background:' + g('--primary') + ';border-color:' + g('--primary') + ';color:' + g('--on-primary') + '}' : '') };
  }
  /* The serif of design B is a font rule of the app's own style sheets, and a frame has to be given it */
  function naskh() {
    if (NASKH !== null) return NASKH; NASKH = '';
    [].forEach.call(document.styleSheets, function (s) { try { [].forEach.call(s.cssRules, function (r) { if (r.type === 5 && /Hatoomi Naskh/.test(r.cssText)) NASKH += r.cssText; }); } catch (e) { /* a sheet from another site */ } });
    return NASKH;
  }
  function raw(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function dress(f) {
    var doc; try { doc = f.contentDocument; if (!doc || !FRAMED.test(f.contentWindow.location.pathname)) return; } catch (e) { return; }
    var r = doc.documentElement, st = doc.getElementById('desk-look'); if (!r || !doc.head) return;
    /* The German pages always name a theme, so there only a stored one counts as chosen */
    var chosen = /german/.test(doc.location.pathname) ? !!raw('hatoomi-german.theme') : r.dataset.theme === 'light' || r.dataset.theme === 'dark', on = root.classList.contains('desk') && !chosen;
    (f.deskVars || []).forEach(function (n) { r.style.removeProperty(n); }); f.deskVars = null; r.style.removeProperty('color-scheme');
    if (!on) { if (st) st.remove(); return; }
    var p = palette(r.dataset.accent && r.dataset.accent !== 'emerald'); f.deskVars = Object.keys(p.vars).filter(function (n) { return p.vars[n]; });
    f.deskVars.forEach(function (n) { r.style.setProperty(n, p.vars[n]); }); r.style.colorScheme = p.scheme;
    if (!st) { st = doc.createElement('style'); st.id = 'desk-look'; doc.head.appendChild(st); }
    if (st.textContent !== naskh() + p.ink) st.textContent = naskh() + p.ink;
    if (f.deskDoc !== doc) { f.deskDoc = doc; new MutationObserver(function () { dress(f); }).observe(r, { attributes: true, attributeFilter: ['data-theme', 'data-accent'] }); }
  }
  /* Dress a page as soon as it has a head, so that it is not first seen in its own colours */
  function follow(f) {
    var old = f.deskDoc, n = 0;
    (function look() { var doc; try { doc = f.contentDocument; } catch (e) { return; } if (doc && doc !== old && doc.body && FRAMED.test(doc.location.pathname)) { dress(f); return; } if (f.isConnected && n++ < 300) requestAnimationFrame(look); })();
  }
  function frames() {
    document.querySelectorAll('#app iframe').forEach(function (f) {
      if (!f.deskSeen) { f.deskSeen = true; f.addEventListener('load', function () { dress(f); try { f.contentWindow.addEventListener('keydown', shortcut); f.contentWindow.addEventListener('pagehide', function () { setTimeout(function () { follow(f); }, 0); }); } catch (e) { /* not ours */ } }); follow(f); }
      dress(f);
    });
  }
  function start() {
    var app = document.getElementById('app'); if (!app) return;
    build(); sync();
    /* Every render of the app replaces the children of #app. This runs before the next paint */
    new MutationObserver(sync).observe(app, { childList: true });
    /* Day, night, accent, paper and design are attributes of <html>, and some change without a render */
    new MutationObserver(frames).observe(root, { attributes: true, attributeFilter: ['class', 'data-desk', 'data-accent', 'data-paper'] });
    if (wide.addEventListener) wide.addEventListener('change', sync); else wide.addListener(sync);
    /* A slow computer can report the change above late, so the window's own events are heard too */
    window.addEventListener('resize', function () { if (wide.matches !== root.classList.contains('desk-on')) sync(); });
    window.addEventListener('load', sync);
    window.addEventListener('popstate', function () { shut(); setTimeout(sync, 0); });
    window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) sync(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.HDesk = {
    theme: theme, menu: drawer,
    set: function (t) { if (THEMES.indexOf(t) < 0) return false; try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) { return false; } sync(); return true; }
  };
})();
