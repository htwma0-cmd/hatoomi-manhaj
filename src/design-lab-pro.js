/* The professional desktop shell shared by the six design labs: menu bar, options bar, docked panels, status bar,
   right-click menu, command search and shortcuts. Every lab works without this file; with it, wide screens get the full workspace
   and phones get the command search. Each lab file design-lab-<name>-pro.js calls HatPro.lab(key, X => spec).
   X holds the lab's own functions and state. */
(() => {
'use strict';
const labs = {}, $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', UI = 'hatoomi.designlab.ui', wide = matchMedia('(min-width:900px)'), root = document.documentElement;
const el = (t, o, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
function icon(d) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'i'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (/^[a-z][\w-]*$/.test(d)) { const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#i-' + d); s.append(u); } else { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); } return s; }
let ui = {}; try { ui = JSON.parse(localStorage.getItem(UI)) || {}; } catch (e) { /* nothing saved */ }
const keep = o => { Object.assign(ui, o); try { localStorage.setItem(UI, JSON.stringify(ui)); } catch (e) { /* storage blocked */ } };

/* === the design chosen in the app's settings: tokens.css reads these attributes. The lab's own day/night button wins over the app's === */
const got = (k, d) => { try { const v = localStorage.getItem('hatoomi.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, nightNow = matchMedia('(prefers-color-scheme:dark)');
function dress() {
  let own = null; try { own = localStorage.getItem('hatoomi.designlab.theme'); } catch (e) { /* storage blocked */ } own = own === 'dark' || own === 'light' ? own : null; const app = got('light', null), day = own ? own === 'light' : app === null ? !nightNow.matches : !!app, desk = got('u9_desk', 'b'), acc = got('u9_accent', 'emerald'), pap = got('paper', 'auto');
  const put = (k, v) => { if (v === null) { if (k in root.dataset) delete root.dataset[k]; } else if (root.dataset[k] !== v) root.dataset[k] = v; }; root.classList.toggle('light', day); put('theme', day ? 'light' : 'dark'); put('desk', ['a', 'b', 'c'].includes(desk) ? desk : 'b'); put('accent', ['gold', 'blue', 'violet'].includes(acc) ? acc : null); put('paper', !own && ['paper', 'beige', 'night'].includes(pap) ? pap : null);
}
dress(); addEventListener('storage', e => { if (e.key === null || /^hatoomi\.(u9_|light|paper|designlab\.theme)/.test(e.key)) { dress(); dispatchEvent(new Event('resize')); } }); nightNow.addEventListener('change', dress);
new MutationObserver(() => { const t = root.dataset.theme; if (t) { const day = t === 'light'; if (root.classList.contains('light') !== day) { root.classList.toggle('light', day); delete root.dataset.paper; } } }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

/* === shortcuts. Letters are matched by their place on the keyboard, so an Arabic layout works too === */
const CODE = { '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', '/': 'Slash', '+': 'Equal', '-': 'Minus', ',': 'Comma', '.': 'Period', ';': 'Semicolon', "'": 'Quote', '`': 'Backquote' };
const codeOf = k => /^[A-Z]$/.test(k) ? 'Key' + k : /^\d$/.test(k) ? 'Digit' + k : CODE[k] || k;
function hits(k, e) { const P = k.split(/\+(?=.)/), last = P.pop(), has = m => P.includes(m); return e.code === codeOf(last) && (e.ctrlKey || e.metaKey) === has('Ctrl') && e.shiftKey === has('Shift') && e.altKey === has('Alt'); }
const typing = e => e.matches && (e.matches('textarea,select,[contenteditable=true]') || (e.matches('input') && !['range', 'color', 'checkbox', 'file', 'button'].includes(e.type)));

/* === menus === */
let S = null, X = null, openM = null, back = null;
const list = () => S.menus.flatMap(m => flat(m.items, m.t)), flat = (L, at) => L.flatMap(i => i === '-' || !i ? [] : i.sub ? flat(i.sub, at + ' ‹ ' + i.t) : [{ ...i, at, it: i }]);
const okay = i => { try { return !i.can || !!i.can(); } catch (e) { return false; } }, isOn = i => { try { return !!(i.on && i.on()); } catch (e) { return false; } };
function act(i) { if (!okay(i)) return; if (i.el) { const b = document.querySelector(i.el); if (b && !b.disabled) b.click(); } else i.run(); sync(); }
function closeMenu(focus) { if (!openM) return; for (const m of openM.L) m.remove(); if (openM.b) { openM.b.setAttribute('aria-expanded', 'false'); if (focus) openM.b.focus(); } else if (focus && back) back.focus(); openM = null; }
function drop(items, x, y, level = 0, by = null) {
  if (!level) closeMenu(); else { for (const m of openM.L.splice(level)) m.remove(); }
  const m = el('div', { className: 'pm', role: 'menu' });
  for (const i of items) {
    if (!i) continue; if (i === '-') { m.append(el('hr')); continue; }
    const on = i.on ? isOn(i) : null, b = el('button', { type: 'button', className: 'pi', disabled: !okay(i) }, el('span', { className: 'pc', textContent: on ? '✓' : '' }), el('span', { className: 'pt', textContent: i.t }), el('kbd', { textContent: i.sub ? '‹' : i.k || '' }));
    b.setAttribute('role', on === null ? 'menuitem' : 'menuitemcheckbox'); if (on !== null) b.setAttribute('aria-checked', on);
    if (i.sub) { b.setAttribute('aria-haspopup', 'menu'); const go = () => { const r = b.getBoundingClientRect(); drop(i.sub, r.left + 4, r.top - 5, level + 1, r); }; b.onclick = go; b.onpointerenter = e => { if (e.pointerType === 'mouse') go(); }; b._sub = go; }
    else { b.onclick = () => { closeMenu(); act(i); }; b.onpointerenter = e => { if (e.pointerType === 'mouse') for (const q of openM.L.splice(level + 1)) q.remove(); }; }
    m.append(b);
  }
  document.body.append(m); const w = m.offsetWidth, h = m.offsetHeight; let l = x - w; if (l < 4) l = by ? Math.min(by.right - 4, innerWidth - w - 4) : 4; m.style.left = Math.min(l, innerWidth - w - 4) + 'px'; m.style.top = Math.max(4, Math.min(y, innerHeight - h - 4)) + 'px';
  if (!level) openM = { L: [m], b: null }; else openM.L.push(m); const f = m.querySelector('.pi:not(:disabled)'); if (f) f.focus({ preventScroll: true }); return m;
}
function openBar(b) { const m = S.menus[+b.dataset.m], r = b.getBoundingClientRect(); drop(m.items, r.right, r.bottom + 2); openM.b = b; b.setAttribute('aria-expanded', 'true'); }
addEventListener('pointerdown', e => { if (openM && !e.target.closest('.pm,.mb')) closeMenu(); }, true); addEventListener('blur', () => closeMenu()); addEventListener('resize', () => closeMenu());
function menuKeys(e) {
  const m = openM.L.at(-1), B = [...m.querySelectorAll('.pi:not(:disabled)')], i = B.indexOf(document.activeElement), to = n => B.length && B[(n + B.length) % B.length].focus(); let ok = true;
  if (e.key === 'ArrowDown') to(i + 1); else if (e.key === 'ArrowUp') to(i - 1); else if (e.key === 'Home') to(0); else if (e.key === 'End') to(-1);
  else if (e.key === 'Escape') { if (openM.L.length > 1) { openM.L.pop().remove(); const q = [...openM.L.at(-1).querySelectorAll('[aria-haspopup]')][0]; if (q) q.focus(); } else closeMenu(true); }
  else if (e.key === 'ArrowLeft') { if (B[i] && B[i]._sub) B[i]._sub(); else turnBar(1); } else if (e.key === 'ArrowRight') { if (openM.L.length > 1) { openM.L.pop().remove(); const q = openM.L.at(-1).querySelector('[aria-haspopup]'); if (q) q.focus(); } else turnBar(-1); }
  else if (e.key === 'Tab') closeMenu(); else ok = e.key === 'Enter' || e.key === ' ' ? null : e.key.length === 1; if (ok) e.preventDefault(); e.stopPropagation(); if (ok === true) e.stopImmediatePropagation();
}
function turnBar(d) { if (!openM.b) return; const B = [...document.querySelectorAll('.mb')], n = B[(B.indexOf(openM.b) + d + B.length) % B.length]; closeMenu(); openBar(n); }

/* === command search: every command, tool and panel of the lab === */
let dF = null, found = [], pickI = 0;
const plain = s => s.replace(/[\u064b-\u065f\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
function buildFind() {
  const q = el('input', { className: 'in', type: 'search', autocomplete: 'off', placeholder: 'اكتب اسم الأداة أو الأمر' }); q.setAttribute('aria-label', 'بحث عن أمر أو أداة'); q.setAttribute('role', 'combobox'); q.setAttribute('aria-expanded', 'true'); q.setAttribute('aria-controls', 'pfList');
  const ul = el('div', { id: 'pfList', role: 'listbox' }); ul.setAttribute('aria-label', 'الأوامر'); dF = el('dialog', { id: 'pFind' }, el('div', { className: 'pfh' }, q, el('button', { type: 'button', className: 'btn', textContent: 'إغلاق', onclick: () => dF.close() })), ul); dF.setAttribute('aria-label', 'كل الأوامر'); document.body.append(dF);
  const show = () => { const w = plain(q.value.trim()).split(/\s+/).filter(Boolean), all = commands(); found = all.map(c => { const n = plain(c.t), a = plain(c.at + ' ' + (c.en || '')); let p = 0; for (const x of w) { if (n.startsWith(x)) p += 4; else if (n.includes(' ' + x)) p += 3; else if (n.includes(x)) p += 2; else if (a.includes(x)) p += 1; else return null; } return [p, c]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(a => a[1]).slice(0, 200); pickI = 0; ul.replaceChildren(...(found.length ? found.map((c, i) => { const b = el('button', { type: 'button', className: 'pf', disabled: !okay(c), tabIndex: -1, onclick: () => { dF.close(); act(c); } }, el('span', { textContent: c.t }), el('small', { textContent: c.at }), el('kbd', { textContent: c.k || '' })); b.setAttribute('role', 'option'); b.id = 'pf' + i; return b; }) : [el('p', { className: 'note', textContent: 'لا أمر بهذا الاسم. جرّب كلمة أخرى.' })])); mark(); };
  const mark = () => { [...ul.children].forEach((b, i) => b.setAttribute('aria-selected', i === pickI)); const b = ul.children[pickI]; if (b && found.length) { b.scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', b.id); } };
  q.oninput = show; q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pickI = Math.max(0, Math.min(found.length - 1, pickI + (e.key === 'ArrowDown' ? 1 : -1))); mark(); } else if (e.key === 'Enter' && found[pickI] && okay(found[pickI])) { e.preventDefault(); dF.close(); act(found[pickI]); } }; dF._show = () => { q.value = ''; show(); dF.showModal(); q.focus(); };
}
function commands() {
  const L = list(), seen = new Set(L.map(c => c.t)), T = [...document.querySelectorAll('#tools button')].map(b => ({ t: b.getAttribute('aria-label'), k: (b.title.match(/\(([^)]+)\)$/) || [])[1], at: 'أداة', run: () => b.click(), can: () => !b.disabled }));
  const P = [...document.querySelectorAll('#tabs [data-tab]')].map(b => ({ t: 'لوح ' + b.firstChild.textContent.trim(), at: 'لوح', run: () => X.openTab(b.dataset.tab) }));
  return [...T.filter(c => !seen.has(c.t)), ...L, ...P];
}
function find() { closeMenu(); if (!dF) buildFind(); dF._show(); }
function keysDialog() {
  const L = commands().filter(c => c.k), G = new Map(); for (const c of [...L, ...(S.keys || []).map(([k, t]) => ({ k, t, at: 'أخرى' }))]) { const a = c.at.split(' ‹ ')[0]; if (!G.has(a)) G.set(a, []); G.get(a).push(c); }
  const d = el('dialog', { id: 'pKeys' }, el('h2', { textContent: 'اختصارات لوحة المفاتيح' }), el('div', { className: 'pkg' }, ...[...G].map(([n, Q]) => el('section', {}, el('h3', { textContent: n }), ...Q.map(c => el('p', {}, el('span', { textContent: c.t }), el('kbd', { textContent: c.k })))))), el('button', { type: 'button', className: 'btn main', textContent: 'إغلاق', onclick: () => d.close() })); d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}

/* links to the app's design section: lessons and all six labs (no separate hub page is served) */
function labsGo(sub, file) {
  try { if (parent !== window && parent.H && typeof parent.H.secSub === 'function') { parent.H.secSub('design', sub); return; } } catch (e) {}
  location.href = file || '/';
}
const LABS_LIST = [['lab', 'مختبر المتجهات', 'design-lab.html'], ['images', 'محرر الصور', 'design-lab-images.html'], ['layout', 'التخطيط والنشر', 'design-lab-layout.html'], ['video', 'الفيديو', 'design-lab-video.html'], ['motion', 'الموشن', 'design-lab-motion.html'], ['3d', 'ثلاثي الأبعاد', 'design-lab-3d.html']];
function labsDialog() {
  const rows = LABS_LIST.map(([sub, t, file]) => {
    const a = el('a', { href: file, textContent: t });
    a.onclick = e => { e.preventDefault(); d.close(); labsGo(sub, file); };
    return el('p', {}, a);
  });
  const closeBtn = el('button', { type: 'button', className: 'btn main', textContent: 'إغلاق', onclick: () => d.close() });
  const d = el('dialog', { id: 'pLabs', 'aria-label': 'كل المعامل' }, el('h2', { textContent: 'كل المعامل' }), el('div', { className: 'pkg' }, el('section', {}, ...rows)), closeBtn);
  d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}


/* === the workspace: parts of the lab move into their places on a wide screen, and go back on a narrow one === */
let isWide = false, dock = null, pinB = null; const homes = new Map();
const move = (e, to, before = null) => { if (!e) return; if (!homes.has(e)) homes.set(e, [e.parentNode, e.nextSibling]); to.insertBefore(e, before); }, home = () => { for (const [e, [p, n]] of [...homes].reverse()) p.insertBefore(e, n && n.parentNode === p ? n : null); homes.clear(); };
function size(name, v, lo, hi) { v = Math.round(Math.max(lo, Math.min(hi, v))); root.style.setProperty('--' + name, v + 'px'); keep({ [name]: v }); }
/* a bar between two areas: drag it, use the arrows, or double-click for the usual size */
function grip(cls, label, name, dir, base, lo, hi) {
  const g = el('div', { className: 'pg ' + cls, tabIndex: 0, role: 'separator' }); g.setAttribute('aria-label', label); g.setAttribute('aria-orientation', dir[0] === 'x' ? 'vertical' : 'horizontal'); const now = () => ui[name] || base, s = dir[1] === '-' ? -1 : 1; let a = null;
  const lim = () => typeof hi === 'function' ? hi() : hi, set = v => { size(name, v, lo, lim()); g.setAttribute('aria-valuenow', now()); }; g.setAttribute('aria-valuenow', now());
  g.onpointerdown = e => { g.setPointerCapture(e.pointerId); a = [dir[0] === 'x' ? e.clientX : e.clientY, now()]; e.preventDefault(); }; g.onpointermove = e => { if (a) set(a[1] + ((dir[0] === 'x' ? e.clientX : e.clientY) - a[0]) * s * (dir[0] === 'x' && ui.flip ? -1 : 1)); }; g.onpointerup = g.onpointercancel = () => { a = null; }; g.ondblclick = () => set(base);
  g.onkeydown = e => { const k = { ArrowLeft: -12, ArrowRight: 12, ArrowUp: -12, ArrowDown: 12 }[e.key]; if (k) { set(now() + k * s); e.preventDefault(); e.stopPropagation(); } }; if (ui[name]) size(name, ui[name], lo, lim()); return g;
}
function layout() {
  const w = wide.matches; if (w === isWide) return; closeMenu(); isWide = w; root.classList.toggle('pro', w); const app = $('app');
  if (w) {
    root.dataset.lab = S.key; root.dataset.pin = S.pinAt || 'below'; root.dataset.tl = $('tlBox') ? (S.wideTl ? 'wide' : 'in') : 'no'; if (ui.flip) root.dataset.flip = 1;
    if (S.pin) { pinB = $('t-' + S.pin); move(pinB, dock); pinB.hidden = false; const b = document.querySelector(`#tabs [data-tab=${S.pin}]`); b.classList.add('pinned'); }
    move($('ctx'), $('obar')); move($('zoom'), $('sbar')); move($('chip'), $('sbar'), $('sbar').firstChild); move($('turn'), $('sbar'), $('zoom')); if (X.tab === S.pin || !X.tab) X.openTab(S.first); app.dataset.pro = 1; if (S.enter) S.enter();
  } else { home(); document.querySelector('.pinned')?.classList.remove('pinned'); if (pinB) pinB.hidden = X.tab !== S.pin; pinB = null; delete root.dataset.flip; X.openTab(X.tab); if (S.leave) S.leave(); }
  sync(); dispatchEvent(new Event('resize'));
}
let last = 0;
function sync() {
  if (!S) return; cancelAnimationFrame(last); last = requestAnimationFrame(() => {
    for (const t of S.tools || []) if (t.b) { if (t.on) t.b.setAttribute('aria-pressed', isOn(t)); t.b.disabled = !okay(t); }
    if (!isWide) return; if (pinB) { pinB.hidden = false; X.TABS[S.pin](); } if (S.sync) S.sync(); const T = $('pstat'), v = S.status ? S.status().filter(Boolean).join('   ·   ') : ''; if (T.textContent !== v) T.textContent = v; const o = $('obar'), n = $('oname'); const name = S.toolName ? S.toolName() : ''; if (n.textContent !== name) n.textContent = name; o.classList.toggle('empty', !name);
  });
}
function boot(key, x) {
  if (!labs[key]) return; X = x; const top = $('top'), app = $('app');
  const bar = $('menus') || el('nav', { id: 'menus' }); bar.setAttribute('aria-label', 'القوائم'); const obar = $('obar') || el('div', { id: 'obar', role: 'toolbar' }, el('b', { id: 'oname' })); obar.setAttribute('aria-label', 'خيارات الأداة والمحدد'); const sbar = $('sbar') || el('footer', { id: 'sbar' }, el('span', { id: 'pstat' }), el('span', { id: 'ppos' })); dock = el('section', { id: 'dock' }); if (!obar.isConnected || !sbar.isConnected) app.append(obar, sbar);
  S = labs[key](X, HatPro); S.key = key; dock.setAttribute('aria-label', S.pinTitle || 'لوح ثابت'); if (S.pin) { dock.append(el('h2', { className: 'dh', textContent: S.pinTitle })); if (S.pinAt === 'left') app.append(dock); else if (S.pinAt === 'above') $('panel').prepend(dock); else $('panel').append(dock); }
  const std = [{ t: 'كل الأوامر…', k: 'Ctrl+K', run: find, bind: 1 }, { t: 'اختصارات لوحة المفاتيح', k: 'Shift+/', run: keysDialog, bind: 1 }, '-', { t: 'المكتبة والدروس', run: () => labsGo('lessons') }, { t: 'كل المعامل', run: labsDialog }];
  const view = [{ t: 'إخفاء الألواح', k: 'Tab', run: () => { root.classList.toggle('clean'); dispatchEvent(new Event('resize')); }, on: () => root.classList.contains('clean') }, { t: 'ملء الشاشة', k: 'Ctrl+Shift+F', bind: 1, run: () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(() => {}); }, on: () => !!document.fullscreenElement }, { t: 'الأدوات يميناً والألواح يساراً', run: () => { keep({ flip: !ui.flip }); if (ui.flip) root.dataset.flip = 1; else delete root.dataset.flip; }, on: () => !!ui.flip }, { t: 'أزرار أكبر للمس', run: () => { keep({ big: !ui.big }); root.classList.toggle('big', !!ui.big); dispatchEvent(new Event('resize')); }, on: () => !!ui.big }, { t: 'الوضع الداكن أو الفاتح', el: '#bTheme' }, { t: 'أعد مقاسات الألواح', run: () => { for (const n of ['pw', 'dw', 'dkh', 'tlh']) { delete ui[n]; root.style.removeProperty('--' + n); } keep({}); dispatchEvent(new Event('resize')); } }];
  const v = S.menus.find(m => m.view); if (v) v.items.push('-', ...view); else S.menus.push({ t: 'عرض', items: view }); S.menus.push({ t: 'مساعدة', items: std }); root.classList.toggle('big', !!ui.big);
  let mbs = [...bar.querySelectorAll('.mb')]; if (mbs.length !== S.menus.length) { bar.textContent = ''; mbs = []; } S.menus.forEach((m, i) => { const b = mbs[i] || el('button', { type: 'button', className: 'mb' }); b.textContent = m.t; b.dataset.m = i; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.onclick = () => { if (openM && openM.b === b) closeMenu(); else openBar(b); }; b.onpointerenter = e => { if (openM && openM.b && openM.b !== b && e.pointerType === 'mouse') { closeMenu(); openBar(b); } }; b.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); openBar(b); } }; if (!b.isConnected) bar.append(b); });
  const homeL = $('phome') || el('a', { id: 'phome', className: 'ib', href: '#', title: 'كل المعامل' }, icon('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')); homeL.setAttribute('aria-label', 'كل المعامل'); homeL.onclick = e => { e.preventDefault(); labsDialog(); }; const fb = $('bFind') || el('button', { type: 'button', id: 'bFind', className: 'ib', title: 'كل الأوامر (Ctrl+K)' }, icon('M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20.500 20.500')); fb.setAttribute('aria-label', 'كل الأوامر والأدوات'); fb.onclick = find; if (!homeL.isConnected || !bar.isConnected) top.prepend(homeL, bar); if (!fb.isConnected) top.insertBefore(fb, $('bUndo')); if (!$('bMenu').querySelector('.xl')) $('bMenu').append(el('span', { className: 'xl', textContent: 'تصدير' }));
  /* extra tools; {after: id} puts one next to a tool of the lab, "gap" draws a line */
  const tools = $('tools'); for (const t of S.tools || []) { const b = (t.id && $(t.id)) || el('button', { type: 'button', className: 'ib px', id: t.id || '', title: t.t + (t.k ? ' (' + t.k + ')' : '') }, icon(t.icon)); b.title = t.t + (t.k ? ' (' + t.k + ')' : ''); b.setAttribute('aria-label', t.t); b.onclick = () => { t.run(); sync(); }; if (t.on) b.setAttribute('aria-pressed', 'false'); t.b = b; if (!b.isConnected) { const a = t.after && document.querySelector(t.after); if (a) a.after(b); else if (t.before) document.querySelector(t.before).before(b); else tools.append(b); } } for (const q of S.gaps || []) document.querySelector(q)?.classList.add('gap');
  if ($('panel')) app.append(grip('gp', 'عرض الألواح', 'pw', 'x-', 296, 240, 560)); if (S.pinAt === 'left') app.append(grip('gl', 'عرض اللوح الثابت', 'dw', 'x', 230, 170, 460)); if (S.pin && S.pinAt !== 'left') { const g = grip('gk', 'ارتفاع اللوح الثابت', 'dkh', S.pinAt === 'above' ? 'y' : 'y-', 270, 90, () => $('panel').clientHeight - 160); if (S.pinAt === 'above') dock.after(g); else dock.before(g); } if ($('tlBox')) app.append(grip('gt', 'ارتفاع خط الزمن', 'tlh', 'y-', S.tl || 290, 110, () => innerHeight * .65));
  if (S.bar) S.bar(obar); const r0 = X.render; X.render = (...a) => { const v = r0(...a); sync(); return v; }; if (X.live) { const l0 = X.live; X.live = (...a) => { const v = l0(...a); sync(); return v; }; }
  const o0 = X.openTab; X.openTab = t => { if (isWide && t === S.pin) { pinB.hidden = false; X.TABS[S.pin](); return; } const v = o0(isWide && !t ? S.first : t); if (isWide && pinB) pinB.hidden = false; sync(); return v; };
  /* keys: the shell takes only the ones marked "bind"; the rest belong to the lab */
  addEventListener('keydown', e => {
    if (openM) return menuKeys(e); if (document.querySelector('dialog[open]')) return; const t = e.target; if (hits('Ctrl+K', e)) { e.preventDefault(); e.stopImmediatePropagation(); return find(); } if (typing(t)) return;
    if (e.key === 'Tab' && isWide && !e.ctrlKey && !e.altKey && !e.shiftKey && (t === document.body || t.id === 'stage') && !(S.tabKey && S.tabKey())) { e.preventDefault(); e.stopImmediatePropagation(); view[0].run(); return; }
    if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) { if (S.context) { e.preventDefault(); const r = $('stageWrap').getBoundingClientRect(); back = t; drop(S.context(), r.left + r.width / 2, r.top + r.height / 3); } return; }
    for (const c of [...list(), ...(S.tools || [])]) if (c.bind && c.k && c.k.split(' / ').some(k => hits(k, e))) { if (!okay(c) && !e.ctrlKey && !e.metaKey) continue; e.preventDefault(); e.stopImmediatePropagation(); if (c.b) c.b.click(); else act(c.it || c); return; }
  }, true);
  /* right click: a menu when the mouse stayed in place */
  let rd = null; addEventListener('pointerdown', e => { if (e.button === 2) rd = [e.clientX, e.clientY]; }, true); const ctx = e => { if (!S.context) return; e.preventDefault(); if (rd && Math.hypot(e.clientX - rd[0], e.clientY - rd[1]) > 5) return; if (S.under) S.under(e); back = document.activeElement; drop(S.context(e), e.clientX, e.clientY); }; $('stageWrap').addEventListener('contextmenu', ctx); if (S.pin) dock.addEventListener('contextmenu', ctx);
  if (S.pointer) $('stageWrap').addEventListener('pointermove', e => { if (isWide && e.pointerType !== 'touch') $('ppos').textContent = S.pointer(e) || ''; });
  /* the lab draws itself first, then its parts move into place */
  HatPro.ready = true; wide.addEventListener('change', layout); queueMicrotask(() => { layout(); sync(); root.classList.add('booted'); });
}
const HatPro = window.HatPro = { lab(k, fn) { labs[k] = fn; }, boot, el, icon, sync, find, act, get commands() { return commands(); }, get spec() { return S; }, get wide() { return isWide; }, drop, closeMenu, ui, keep, run(t) { const c = commands().find(q => q.t === t); if (!c) throw new Error('no command ' + t); if (!okay(c)) return false; act(c); return true; } };
})();
