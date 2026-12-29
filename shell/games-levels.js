/* The ladder of the games: every lesson has its own games, and every game has three levels in every lesson.
   Shared by english-games.html and german-games.html; tools/shell-sync.mjs copies it there. It uses h, btn, svg and go of the page.
   Kept in a record of its own (hatoomi-…-games.levels.v1), so a level never touches the lessons or the older games record.
   record: { v:1, calm, last:{ l lesson, g game, n level }, s:{ lesson:{ game:{ s:[stars of each level], f:[rounds lost in a row], n rounds, t day } } } } */
const Ladder = (() => {
  const NAMES = ['تعرّف', 'تذكّر', 'أتقن'], LOCK = 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z', STAR = ['بلا نجوم', 'نجمة', 'نجمتان', 'ثلاث نجوم'];
  let key = '', data = null, gamesOf = () => [];
  const blank = () => ({ v:1, calm:false, last:null, s:{} }), num = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
  const okLesson = x => typeof x === 'string' && /^[a-z0-9]{2,3}-\d{2}$/.test(x), okGame = x => typeof x === 'string' && /^[a-z]{3,10}$/.test(x);
  const three = (a, max) => [0, 1, 2].map(i => Array.isArray(a) && num(a[i], max) ? a[i] : 0);
  function clean(raw) {
    const out = blank(); if (!raw || typeof raw !== 'object' || raw.v !== 1) return out;
    out.calm = raw.calm === true;
    for (const [l, gs] of Object.entries(raw.s || {})) if (okLesson(l) && gs && typeof gs === 'object') for (const [g, e] of Object.entries(gs)) if (okGame(g) && e && typeof e === 'object') (out.s[l] ||= {})[g] = { s:three(e.s, 3), f:three(e.f, 99), n:num(e.n, 1e6) ? e.n : 0, t:num(e.t, 1e6) ? e.t : 0 };
    if (raw.last && okLesson(raw.last.l) && okGame(raw.last.g) && [1, 2, 3].includes(raw.last.n)) out.last = { l:raw.last.l, g:raw.last.g, n:raw.last.n };
    return out;
  }
  function read() { try { const t = localStorage.getItem(key); if (t !== null || !data) data = clean(JSON.parse(t)); } catch { data ||= blank(); } return data; }
  const write = () => { try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* kept until the page is closed */ } };
  const entry = (l, g) => data.s[l]?.[g], stars = (l, g, n) => entry(l, g)?.s[n - 1] || 0;
  const open = (l, g, n) => n === 1 || stars(l, g, n - 1) > 0 || stars(l, g, n) > 0;
  const hash = (l, g, n) => `level/${l}/${g}/${n}`;
  const total = l => { const gs = gamesOf(l); return { done:gs.reduce((a, g) => a + (entry(l, g)?.s.filter(Boolean).length || 0), 0), of:gs.length * 3 }; };
  const totalOf = (g, ls) => ({ done:ls.reduce((a, l) => a + (entry(l, g)?.s.filter(Boolean).length || 0), 0), of:ls.length * 3 });
  // Where a game goes on: after the lesson played last, from its first level without a star, else from the lesson given
  function next(g, ls, from) {
    const played = ls.filter(l => entry(l, g)).sort((a, b) => entry(b, g).t - entry(a, g).t || ls.indexOf(b) - ls.indexOf(a))[0], at = Math.max(0, ls.indexOf(played || from));
    for (const l of [...ls.slice(at), ...ls.slice(0, at)]) for (const n of [1, 2, 3]) if (!stars(l, g, n)) return { l, g, n };
    return ls.length ? { l:ls[at], g, n:3 } : null;
  }
  // The next step inside one lesson: the first level of a game not passed yet, then the second levels, then the third
  function nextIn(l, after) {
    const gs = gamesOf(l), i = gs.indexOf(after) + 1, order = [...gs.slice(i), ...gs.slice(0, i)];
    for (const n of [1, 2, 3]) for (const g of order) if (!stars(l, g, n)) return { l, g, n };
    return null;
  }
  const row3 = n => h('span', { cls:'lv-stars', 'aria-hidden':'true' }, [0, 1, 2].map(i => h('span', { cls:i < n && 'on' }, '★')));
  function levelButtons(l, g, name, now) {
    return h('div', { cls:'lv-three' }, [1, 2, 3].map(n => {
      const s = stars(l, g, n), ok = open(l, g, n), isNow = !!now && now.l === l && now.g === g && now.n === n;
      const b = btn(`${name}، المستوى ${n} ${NAMES[n - 1]}، ${s ? STAR[s] : ok ? 'لم تجتزه بعد' : 'مقفل حتى تجتاز المستوى السابق'}`, () => go(hash(l, g, n)), 'lv' + (s ? ' past' : '') + (isNow ? ' now' : ''), h('b', {}, String(n)), ok ? row3(s) : svg(LOCK));
      b.disabled = !ok; return b;
    }));
  }
  // rows: [{ id, title, sub }], one for each lesson
  const lessonList = (g, rows, now) => h('ol', { cls:'lv-list' }, rows.map((r, i) => h('li', {}, h('div', { cls:'lv-name' }, h('strong', {}, `${i + 1}. ${r.title}`), r.sub && h('span', { cls:'small muted' }, r.sub)), gamesOf(r.id).includes(g) ? levelButtons(r.id, g, r.title, now) : h('span', { cls:'small muted lv-none' }, 'كلمات هذا الدرس لا تناسب اللعبة'))));
  // games: [{ id, title, sub }], one for each game of the lesson
  const gameList = (l, games, now) => h('ul', { cls:'lv-list' }, games.filter(g => gamesOf(l).includes(g.id)).map(g => h('li', {}, h('div', { cls:'lv-name' }, h('strong', {}, g.title), g.sub && h('span', { cls:'small muted' }, g.sub)), levelButtons(l, g.id, g.title, now))));
  return {
    NAMES, stars, open, hash, total, totalOf, next, nextIn, lessonList, gameList, read,
    init(o) { key = o.key; gamesOf = o.gamesOf; read(); addEventListener('storage', e => { if (e.key === key) read(); }); },
    last:() => data.last, remember(l, g, n) { read(); data.last = { l, g, n }; write(); },
    calm:() => data.calm, setCalm(on) { read(); data.calm = !!on; write(); },
    // Two lost rounds in a row on one level: the next round of that level comes with help
    help:(l, g, n) => (entry(l, g)?.f[n - 1] || 0) >= 2,
    finish(l, g, n, got, day) {
      read(); const e = (data.s[l] ||= {})[g] ||= { s:[0, 0, 0], f:[0, 0, 0], n:0, t:0 }, old = e.s[n - 1];
      e.n++; e.t = day; e.s[n - 1] = Math.max(old, got); e.f[n - 1] = got ? 0 : Math.min(99, e.f[n - 1] + 1); data.last = { l, g, n }; write();
      return { old, better:got > old, opened:!old && got > 0 && n < 3, helpNext:e.f[n - 1] >= 2 };
    }
  };
})();
