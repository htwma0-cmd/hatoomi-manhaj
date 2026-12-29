/* The 3D lab's professional tools, part 2: the viewport. Mouse and keys as in Blender, moving with G, R and S (axis locks, typed numbers, snapping),
   box, circle and lasso choosing, the 3D cursor, the axis ball, and the lines and dots drawn over the picture with the graphics card. */
globalThis.HatView3 = P => {
'use strict';
const { X, H, K } = P, $ = id => document.getElementById(id), { r3, clamp, add3, sub3, dot3, len3, nor3, cross, col3, mul, inv, app } = X, RAD = Math.PI / 180, wrap = $('stageWrap'), over = $('over'), f2 = v => String(Math.round(v * 1000) / 1000);
const O = P.opt = Object.assign({ pivot: 'median', orient: 'global', snapTo: 'inc', step: .25, deg: 5, xray: false, prop: false, propR: 1, propF: 'smooth', wireAll: false, stats: true, ball: true, curs: true, auto: false, faceO: false, near: false }, H.ui.v3 || {}); O.xray = O.prop = O.near = false;
P.keepOpt = () => { const o = { ...O }; H.keep({ v3: o }); };
P.appMouse = () => H.wide && H.ui.keysMode !== 'hat';
P.tool = 'select'; P.modal = null;
const at2 = e => { const r = wrap.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
P.mouse = [0, 0]; P.at2 = at2;

/* === rays into the scene === */
const trees = new WeakMap(); P.tree = g => { let t = trees.get(g); if (!t) trees.set(g, t = K.bvh(g.v, g.i)); return t; };
P.cast = (r, skip = null) => { let best = null; X.index(); for (const q of X.project.items) { if (q.kind !== 'mesh' || X.shy(q) || (skip && skip(q))) continue; const g = X.geoOf(q); if (!g || !g.i.length) continue; for (const W of X.copiesOf(q, X.worldM(q))) { const m = inv(W), o = app(m, r.o), d = app(m, r.d, 0), l = len3(d); if (!l) continue; const h = K.shootRay(P.tree(g), o, d.map(v => v / l), best ? best.t * l : Infinity); if (h) { const t = h.t / l; if (!best || t < best.t) best = { t, q, g, W, tri: h.tri, p: add3(r.o, r.d, t) }; } } } if (best) { const { g, tri, W } = best, c = [0, 1, 2].map(k => app(W, [0, 1, 2].map(a => g.v[g.i[tri * 3 + k] * 8 + a]))); best.n = nor3(cross(sub3(c[1], c[0]), sub3(c[2], c[0]))); if (dot3(best.n, r.d) > 0) best.n = best.n.map(v => -v); best.c = c; } return best; };
/* the place the pointer sticks to: a corner, the middle of an edge, or a face */
function stick(x, y, skip) { const L = O.snapTo; const h = P.cast(X.rayAt(x, y), skip); if (L === 'face') return h && { p: h.p, n: h.n }; let best = null, d = 22; if (h) { const pts = L === 'edge' ? h.c.flatMap((a, i) => { const b = h.c[(i + 1) % 3], A = X.toPx(a), B = X.toPx(b); if (!A || !B) return []; const w = [B[0] - A[0], B[1] - A[1]], t = clamp(((x - A[0]) * w[0] + (y - A[1]) * w[1]) / (w[0] ** 2 + w[1] ** 2 || 1), 0, 1); return [add3(a, sub3(b, a), t)]; }) : h.c; for (const p of pts) { const s = X.toPx(p); if (s) { const n = Math.hypot(s[0] - x, s[1] - y); if (n < d) { d = n; best = { p, n: h.n }; } } } } if (!best && L === 'vertex') for (const q of X.project.items) { if (q.kind !== 'mesh' || X.shy(q) || (skip && skip(q))) continue; const g = X.geoOf(q); if (!g || g.v.length > 4e5) continue; const W = X.worldM(q); for (let k = 0; k < g.v.length; k += 8) { const p = app(W, [g.v[k], g.v[k + 1], g.v[k + 2]]), s = X.toPx(p); if (!s) continue; const n = Math.hypot(s[0] - x, s[1] - y); if (n < d) { d = n; best = { p }; } } } return best; }
P.stick = stick;

/* === one modal tool at a time: it follows the pointer until a click or Enter accepts it, and Esc or the right button brings everything back === */
/* m: {name, move(x, y, e), key(e) → true when used, done(), cancel(), hint, drag} */
P.start = m => { if (P.modal) P.end(false); if (X.playing) X.stop(); X.look(); X.index(); P.modal = m; m.x0 = m.x ?? P.mouse[0]; m.y0 = m.y ?? P.mouse[1]; m.vx = m.x0; m.vy = m.y0; m.lx = m.x0; m.ly = m.y0; X.D = { O: [], modal: true }; over.style.cursor = m.cursor || 'move'; H.sync(); return m; };
P.end = ok => { const m = P.modal; if (!m) return; P.modal = null; X.D = null; over.style.cursor = ''; X.say(''); if (ok) m.done(); else m.cancel(); X.render(); H.sync(); };
const follow = (m, x, y, e) => { const k = m.still ? 1 : e.shiftKey ? .1 : 1; m.vx += (x - m.lx) * k; m.vy += (y - m.ly) * k; m.lx = x; m.ly = y; m.ctrl = e.ctrlKey || e.metaKey; m.moved = m.moved || Math.hypot(x - m.x0, y - m.y0) > 2; m.move(m.vx, m.vy, e); };
/* numbers typed while a tool runs: "2", "-.5", Tab goes to the next one */
P.typed = (n = 1) => ({ L: Array(n).fill(''), i: 0, n, on: false, key(e) { const c = e.code, ch = /^(Digit|Numpad)\d$/.test(c) ? c.slice(-1) : c === 'Period' || c === 'NumpadDecimal' ? '.' : null; if (ch !== null) { this.L[this.i] += ch; this.on = true; return true; } if (c === 'Minus' || c === 'NumpadSubtract') { const s = this.L[this.i]; this.L[this.i] = s[0] === '-' ? s.slice(1) : '-' + s; this.on = true; return true; } if (c === 'Backspace') { if (!this.on) return false; this.L[this.i] = this.L[this.i].slice(0, -1); if (this.L.every(s => !s)) this.on = false; return true; } if (c === 'Tab' && this.n > 1) { this.i = (this.i + 1) % this.n; return true; } return false; }, get(i = 0) { return parseFloat(this.L[i]) || 0; }, text(i = 0) { return (this.L[i] || '0') + (this.i === i ? '|' : ''); } });

/* === moving, turning and sizing === */
const matAt = (p, m) => mul(mul([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...p, 1], m), X.shift(p)), turnM = (a, w) => X.turnM(a, w), scaleM = (A, k) => { const m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; A.forEach((a, s) => { for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 4 + r] += (k[s] - 1) * a[r] * a[c]; }); return m; };
P.matAt = matAt; P.scaleM = scaleM;
const pivotOf = (pts, active) => { const o = O.pivot; if (o === 'cursor') return [...P.cursor]; if (o === 'active' && active) return [...active]; if (o === 'box') { const lo = [0, 1, 2].map(a => Math.min(...pts.map(p => p[a]))), hi = [0, 1, 2].map(a => Math.max(...pts.map(p => p[a]))); return lo.map((v, a) => (v + hi[a]) / 2); } return pts.reduce((a, p) => add3(a, p), [0, 0, 0]).map(v => v / (pts.length || 1)); }; P.pivotOf = pivotOf;
/* the three shown axes of the chosen way: global, the thing's own, or the view's */
P.frame = (own = O.orient, W = null) => { if (own === 'view') { X.look(); return [col3(X.Q.c.m, 0), col3(X.Q.c.m, 1), col3(X.Q.c.m, 2)].map(nor3); } if (own === 'cursor' || own === 'global' || !W) return P.axes(); const n = [0, 1, 2].map(i => nor3(col3(W, i))); return P.zup ? [n[0], n[2].map(v => -v), n[1]] : n; };
P.nFrame = n => { const x = nor3(cross(Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], n)); return [x, cross(n, x), n]; };
/* what the chosen things offer to a move. In edit mode P.ed gives the same offer for corners */
function things() {
  const L = X.roots(X.freeAll()).filter(q => !X.shy(q)); if (!L.length) { if (X.sel.length) X.locked(); else X.none(); return null; } const S = L.map(q => ({ q, keep: X.clone({ ...Object.fromEntries(X.TRS.map(k => [k, q[k]])), keys: q.keys }), W: [...X.worldM(q)] })), back = () => { for (const o of S) Object.assign(o.q, X.clone(o.keep)); X.forget(); };
  return { W: S[0].W, p: pivotOf(S.map(o => col3(o.W, 3)), col3(S[0].W, 3)), skip: q => L.includes(q), reset: back, many: S.length > 1,
    put(kind, M, i) { back(); for (const o of S) { const c = col3(o.W, 3), own = O.pivot === 'each', m = own && kind !== 'move' ? matAt(c, M(c)) : kind === 'move' ? M(c) : matAt(this.p, M(this.p)), q = o.q; if (O.near === false && false) return; if (kind === 'move') X.setWorld(q, mul(m, o.W), X.POS); else if (kind === 'rotate') X.setTurn(o, mul(m, o.W), i.deg, i.a, !own || S.length > 1); else { const A = [0, 1, 2].map(z => { const x = nor3(col3(o.W, z)); return len3(app(M(c), x, 0)); }), s = i.k.map(Math.sign), neg = s[0] * s[1] * s[2] < 0; X.SIZE.forEach((k, z) => { let f = A[z]; if (i.uniform) f = i.k[0]; else if (neg && i.at !== undefined && Math.abs(dot3(nor3(col3(o.W, z)), i.ax[i.at])) > .7) f = -f; X.setVal(q, k, r3(clamp(X.val(q, k, X.T) * f, ...X.PROPS[k])), X.T); }); if (!own && S.length > 1 || O.pivot === 'cursor') { X.forget(); const W = [...X.worldM(q)], n = app(m, c); [W[12], W[13], W[14]] = n; X.setWorld(q, W, X.POS); } } } X.forget(); },
    live() { X.live(); }, done() { if (O.auto && !X.playing) for (const o of S) { const ks = X.TRS.filter(k => Math.abs(X.val(o.q, k, X.T) - (o.keep.keys[k] ? NaN : o.keep[k])) > 1e-6 && !o.q.keys[k]); for (const k of ks) X.toggleKey(o.q, k, r3(X.T)); } X.commit(); }, cancel() { back(); }
  };
}
const NAMES = { move: 'تحريك', rotate: 'تدوير', scale: 'تغيير الحجم' };
/* mode: move, rotate, scale. o: {axis: shown axis 0..2, plane, drag, x, y, src} */
P.xform = (mode, o = {}) => {
  X.look(); X.index(); const S = o.src || (P.ed ? P.ed.offer(mode) : things()); if (!S) return null; const Q0 = X.Q, p = S.p, c = X.toPx(p) || [Q0.W / 2, Q0.H / 2], N = P.typed(mode === 'rotate' ? 1 : 3); let ax = o.axis ?? null, plane = !!o.plane, own = o.own || (O.orient !== 'global' ? O.orient : 'global'), turns = 0, lastA = null, round = 0; const start = () => [m.x0, m.y0], fwd = Q0.fwd;
  const free = (x, y) => { const n = fwd.map(v => -v), a = X.onPlane(X.rayAt(...start()), p, n), b = X.onPlane(X.rayAt(x, y), p, n); return a && b ? sub3(b, a) : [0, 0, 0]; };
  const text = (F, d) => { const s = ['X', 'Y', 'Z'], u = mode === 'rotate' ? '°' : ''; return d.map((v, i) => (plane ? i !== ax : ax === null || i === ax) ? s[i] + ' ' + (N.on ? N.text(ax !== null && !plane ? 0 : i) : f2(v)) + u : '').filter(Boolean).join('   '); };
  const m = {
    name: NAMES[mode], x: o.x, y: o.y, drag: o.drag, mode, cursor: mode === 'move' ? 'move' : 'crosshair', get hint() { return 'X Y Z محور · Shift+محور مستوى · اكتب رقماً · Ctrl التصاق · Shift دقة · Enter قبول · Esc رجوع'; },
    move(x, y) {
      const F = own === 'normal' ? P.nFrame(S.normal) : P.frame(own, S.W), snap = X.snapOn !== !!m.ctrl; m.F = F; m.ax = ax; m.plane = plane; m.p = p; m.snapAt = null;
      if (mode === 'move') {
        let d; if (N.on) { d = [0, 0, 0]; F.forEach((a, i) => { const v = ax !== null && !plane ? (i === ax ? N.get(0) : 0) : plane && i === ax ? 0 : N.get(i); d = add3(d, a, v); }); if (!plane && ax === null && false) return; }
        else {
          if (ax === null) d = free(x, y); else if (plane) { const n = F[ax]; if (Math.abs(dot3(n, fwd)) > .06) { const a = X.onPlane(X.rayAt(...start()), p, n), b = X.onPlane(X.rayAt(x, y), p, n); d = a && b && dot3(sub3(b, Q0.eye), fwd) > 0 ? sub3(b, a) : [0, 0, 0]; } else { d = free(x, y); d = add3(d, n, -dot3(d, n)); } }
          else { const a = F[ax], u = X.onLine(X.rayAt(...start()), p, a), v = X.onLine(X.rayAt(x, y), p, a); if (u !== null && v !== null && Math.abs(dot3(a, fwd)) < .995) d = a.map(z => z * (v - u)); else d = a.map(z => z * dot3(free(x, y), a)); }
          if (len3(d) > Q0.c.dist * 60) d = [0, 0, 0];
          if (snap && O.snapTo !== 'inc' && O.snapTo !== 'grid') { const t = stick(x, y, S.skip); if (t) { m.snapAt = t.p; const z = sub3(t.p, S.near ? S.near(t.p, d) : p); d = ax === null ? z : plane ? add3(z, F[ax], -dot3(z, F[ax])) : F[ax].map(v => v * dot3(z, F[ax])); } }
          else if (snap) { const st = O.step; if (O.snapTo === 'grid') { const w = F.map(a => dot3(add3(p, d), a)), w0 = F.map(a => dot3(p, a)); d = [0, 0, 0]; F.forEach((a, i) => { if (plane ? i !== ax : ax === null || i === ax) d = add3(d, a, Math.round(w[i] / st) * st - w0[i]); }); } else { const e = d; d = [0, 0, 0]; F.forEach((a, i) => { d = add3(d, a, Math.round(dot3(e, a) / st) * st); }); } }
        }
        S.put('move', () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...d, 1], { d }); X.say('D  ' + text(F, F.map(a => dot3(d, a)))); m.val = d;
      } else if (mode === 'rotate') {
        if (m.ball && !N.on) { const a = (x - m.x0) * .01, b = (y - m.y0) * .01, R = mul(turnM(col3(Q0.c.m, 1), a), turnM(col3(Q0.c.m, 0), b)); S.put('rotate', () => R, { deg: 0, a: [0, 0, 0], free: true }); X.say('حر'); S.live(); return; }
        const a = ax === null ? fwd.map(v => -v) : F[ax]; let w; if (N.on) w = N.get(0) * RAD; else { const g = Math.atan2(y - c[1], x - c[0]); if (lastA === null) lastA = Math.atan2(m.y0 - c[1], m.x0 - c[0]); let s = g - lastA; if (s > Math.PI) s -= 2 * Math.PI; if (s < -Math.PI) s += 2 * Math.PI; round += s; lastA = g; const see = dot3(a, X.Q.c.ortho ? fwd : nor3(sub3(p, Q0.eye))) > 0 ? 1 : -1; w = round * see; if (snap) w = Math.round(w / RAD / O.deg) * O.deg * RAD; } void turns;
        S.put('rotate', () => turnM(a, w), { deg: w / RAD, a }); X.say((ax === null ? '' : 'XYZ'[ax] + '  ') + (N.on ? N.text(0) : f2(w / RAD)) + '°'); m.val = w / RAD;
      } else {
        let k; if (N.on) k = ax === null ? (N.i === 0 && !N.L[1] && !N.L[2] ? [N.get(0), N.get(0), N.get(0)] : [0, 1, 2].map(i => N.L[i] ? N.get(i) : 1)) : [0, 1, 2].map(i => (plane ? i !== ax : i === ax) ? N.get(0) : 1);
        else { const sx = m.x0 - c[0], sy = m.y0 - c[1], l = Math.hypot(sx, sy); let f = l < 26 ? 1 + (x - m.x0 - (y - m.y0)) / 110 : Math.hypot(x - c[0], y - c[1]) / l * (sx * (x - c[0]) + sy * (y - c[1]) < 0 ? -1 : 1); if (snap) f = Math.round(f * 10) / 10; if (Math.abs(f) < .001) f = .001; k = [0, 1, 2].map(i => ax === null || (plane ? i !== ax : i === ax) ? f : 1); }
        const same = k.every(v => v === k[0]); S.put('scale', () => same ? [k[0], 0, 0, 0, 0, k[0], 0, 0, 0, 0, k[0], 0, 0, 0, 0, 1] : scaleM(F, k), { k, uniform: same, at: ax ?? undefined, ax: F }); X.say('×  ' + (same && !N.on ? f2(k[0]) : text(F, k))); m.val = k;
      }
      S.live(m);
    },
    key(e) {
      if (['KeyX', 'KeyY', 'KeyZ'].includes(e.code) && !e.ctrlKey) { const i = 'XYZ'.indexOf(e.code[3]); if (own === 'normal') { ax = i; plane = e.shiftKey; own = O.orient; } else if (ax === i && plane === e.shiftKey) { if (own === 'global' && S.W) own = O.orient === 'global' ? 'local' : 'global'; else if (own !== 'global' && O.orient === 'global') { ax = null; own = 'global'; } else { ax = null; own = O.orient; } } else { ax = i; plane = e.shiftKey; own = O.orient; } round = 0; lastA = null; m.ball = false; if (mode === 'rotate') { m.x0 = m.vx; m.y0 = m.vy; } return true; }
      if (mode === 'rotate' && e.code === 'KeyR') { m.ball = !m.ball; m.x0 = m.vx; m.y0 = m.vy; return true; } if (!o.src && ['KeyG', 'KeyR', 'KeyS'].includes(e.code) && !e.ctrlKey && !e.shiftKey) { const n = { KeyG: 'move', KeyR: 'rotate', KeyS: 'scale' }[e.code]; if (n !== mode) { P.modal = null; S.cancel(); P.xform(n); return true; } if (n === 'move' && P.ed && P.ed.slide) { P.modal = null; S.cancel(); P.ed.slide(); return true; } return true; }
      if (N.key(e)) return true; return false;
    },
    done() { S.done(m); }, cancel() { S.cancel(m); }
  }; return P.start(m);
};
const refresh = e => { const m = P.modal; if (m && m.move) m.move(m.vx, m.vy, e || {}); };
/* proportional pull: how much a corner at distance d follows, r = reach */
P.fall = (d, r) => { const t = clamp(1 - d / r, 0, 1); return { smooth: t * t * (3 - 2 * t), sphere: Math.sqrt(2 * t - t * t), root: Math.sqrt(t), sharp: t * t, linear: t, const: t > 0 ? 1 : 0, random: t * Math.random() }[O.propF]; };

/* === looking around === */
const nav = (e, how) => { let [lx, ly] = at2(e); const id = e.pointerId; over.setPointerCapture(id); X.pts.set(id, [lx, ly]); const go = v => { if (v.pointerId !== id) return; const [x, y] = at2(v), dx = x - lx, dy = y - ly; lx = x; ly = y; if (how === 'pan') X.pan(dx, dy); else if (how === 'zoom') X.zoomBy(Math.exp(dy * .006)); else X.orbit(dx, dy); X.view2(); v.stopImmediatePropagation(); }, end = v => { if (v.pointerId !== id) return; removeEventListener('pointermove', go, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); X.pts.delete(id); X.touch(); v.stopImmediatePropagation(); }; addEventListener('pointermove', go, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true); };
P.turnView = (dy, dx) => { X.leaveCam(false); X.view.yaw += dy; X.view.pitch = clamp(X.view.pitch + dx, -90, 90); X.render(); };
P.side = k => { const s = X.SIDES[k]; X.leaveCam(false); [, X.view.yaw, X.view.pitch] = s; X.view.ortho = k !== 'free'; X.render(); };
P.focus = () => { if (P.ed) { const V = [...P.ed.S.V]; if (V.length) { const W = X.worldM(P.ed.q), L = V.map(i => app(W, P.ed.M.P[i])), lo = [0, 1, 2].map(a => Math.min(...L.map(p => p[a]))), hi = [0, 1, 2].map(a => Math.max(...L.map(p => p[a]))); X.leaveCam(false);[X.view.tx, X.view.ty, X.view.tz] = lo.map((v, a) => (v + hi[a]) / 2); X.view.dist = Math.max(.3, len3(sub3(hi, lo)) * 1.7); X.render(); return; } } X.lookAll(); };
P.frameAll = () => { const s = X.sel; X.sel = []; X.lookAll(); X.sel = s; X.render(); };
/* only the chosen things stay visible, until pressed again */
let alone = null; P.isolate = () => { if (alone) { for (const [id, h] of alone) { const q = X.itemOf(id); if (q) q.hidden = h; } alone = null; X.commit(); return; } if (!X.sel.length) return X.none(); const S = new Set(X.sel); for (const id of X.sel) for (const k of X.childrenOf(id)) S.add(k); alone = X.project.items.filter(q => q.kind === 'mesh' || q.kind === 'group').map(q => [q.id, q.hidden]); for (const q of X.project.items) if (q.kind === 'mesh' && !S.has(q.id)) q.hidden = true; X.commit(); }; P.isAlone = () => !!alone;

/* === choosing on the picture === */
const extend = e => e.shiftKey, minus = e => e.ctrlKey || e.metaKey;
function clickAt(x, y, e) {
  if (P.ed) return P.ed.click(x, y, e); let hit = null, d = 14; X.renderOver(); for (const h of X.hits) { const n = Math.hypot(h.x - x, h.y - y); if (n < d) { d = n; hit = h.q; } } if (!hit) hit = X.pickAt(X.eyeNow(), x, y, X.Q.W, X.Q.H, 3); X.select(hit && hit.id, extend(e) || X.multi);
}
P.clickAt = clickAt;
/* inside(x, y): is a dot of the screen chosen. Things are chosen by their corners and middle */
function region(inside, how) {
  if (P.ed) return P.ed.region(inside, how); X.look(); X.index(); const S = new Set(); for (const q of X.project.items) { if (X.shy(q) || q.locked) continue; const W = X.worldM(q), c = X.toPx(col3(W, 3)); let on = !!c && (q.kind !== 'mesh') && inside(...c); if (q.kind === 'mesh') { const g = X.geoOf(q); if (g) { const n = g.v.length / 8, st = Math.max(1, Math.floor(n / 4000)); for (const M of X.copiesOf(q, W).slice(0, 200)) { for (let k = 0; k < n && !on; k += st) { const s = X.toPx(app(M, [g.v[k * 8], g.v[k * 8 + 1], g.v[k * 8 + 2]])); on = !!s && inside(...s); } if (on) break; } } } if (on) S.add(q.id); }
  X.sel = how === 'add' ? [...new Set([...X.sel, ...S])] : how === 'sub' ? X.sel.filter(id => !S.has(id)) : [...S]; X.render();
}
P.region = region;
const inPoly = (L, x, y) => { let r = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > y) !== (L[j][1] > y) && x < (L[j][0] - L[i][0]) * (y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) r = !r; return r; };
let mark = null; /* what is drawn while choosing: {box} | {line} | {ring} */
function drag(e, kind) {
  const id = e.pointerId, [x0, y0] = at2(e), L = [[x0, y0]]; let on = false; over.setPointerCapture(id); const how = () => e.shiftKey ? 'add' : minus(e) ? 'sub' : 'set';
  const go = v => { if (v.pointerId !== id) return; v.stopImmediatePropagation(); const [x, y] = at2(v); if (!on && Math.hypot(x - x0, y - y0) < 4) return; on = true; if (kind === 'lasso') { L.push([x, y]); mark = { line: L }; } else mark = { box: [Math.min(x0, x), Math.min(y0, y), Math.max(x0, x), Math.max(y0, y)] }; X.renderOver(); };
  const end = v => { if (v.pointerId !== id) return; v.stopImmediatePropagation(); removeEventListener('pointermove', go, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); const m = mark; mark = null; if (v.type === 'pointercancel') return X.renderOver(); if (!on) return clickAt(x0, y0, e); if (m.box) { const [a, b, c, d] = m.box; region((x, y) => x >= a && x <= c && y >= b && y <= d, how()); } else region((x, y) => inPoly(m.line, x, y), how()); };
  addEventListener('pointermove', go, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
}
/* B draws one box; C paints with a circle until Esc */
P.boxSelect = () => { P.once = 'box'; over.style.cursor = 'crosshair'; H.sync(); };
let ringR = 28; P.circleSelect = () => { P.start({ name: 'تحديد بدائرة', hint: 'ارسم فوق ما تريد · Shift أو الزر الأوسط يزيل · العجلة تغيّر الحجم · Enter أو Esc ينهي', still: true, circle: true, cursor: 'none', move(x, y, e) { mark = { ring: [x, y, ringR] }; if (e.buttons & 5) { const sub = e.shiftKey || (e.buttons & 4); region((a, b) => Math.hypot(a - x, b - y) <= ringR, sub ? 'sub' : 'add'); X.D = { O: [], modal: true }; } X.renderOver(); }, key: () => false, done() { mark = null; }, cancel() { mark = null; } }); };
/* the 3D cursor */
P.cursorTo = (x, y) => { X.look(); const h = P.cast(X.rayAt(x, y)); if (h) P.cursor = h.p.map(r3); else { const r = X.rayAt(x, y), n = Math.abs(X.Q.fwd[1]) > .15 ? [0, 1, 0] : X.Q.fwd, p = X.onPlane(r, n[1] === 1 && Math.abs(r.d[1]) > .05 ? [0, 0, 0] : P.cursor, n); if (p) P.cursor = p.map(r3); } X.renderOver(); H.sync(); };
/* distance between two places, shown until another tool is taken */
P.ruler = null;

wrap.addEventListener('pointerdown', e => {
  if (e.target !== over || X.busy) return; const [x, y] = at2(e), mouse = e.pointerType === 'mouse', stop = () => { e.stopImmediatePropagation(); e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }; P.mouse = [x, y]; X.look(); X.index();
  const m = P.modal; if (m) { stop(); if (m.circle) { if (e.button === 2) P.end(true); else m.move(x, y, e); return; } if (m.down && m.down(x, y, e)) return; if (e.button === 1) return nav(e, 'orbit'); if (e.button === 2) return P.end(false); if (!mouse) follow(m, x, y, e); return P.end(true); }
  if (P.ballAt && e.button === 0) { const b = P.ballAt(x, y); if (b) { stop(); return P.ballDown(e, b); } }
  if (X.pts.size) return; /* a second finger: the page zooms */
  if (e.button === 0 && !e.altKey) { if (X.gizmo()) X.renderOver(); const h = e.shiftKey ? null : X.handleAt(x, y, !mouse); if (h !== null) { stop(); const t = X.tool, i = typeof h === 'number' ? (P.zup ? [0, 2, 1][h] : h) : null; const z = P.xform(t, { axis: h === 'floor' ? (P.zup ? 2 : 1) : i, plane: h === 'floor', own: undefined, drag: true, x, y }); if (z) { over.setPointerCapture(e.pointerId); z.id = e.pointerId; } return; } }
  if (P.toolDown && P.toolDown(x, y, e)) return stop();
  if (P.tool === 'cursor' && e.button === 0 && !e.altKey) { stop(); P.cursorTo(x, y); const go = v => P.cursorTo(...at2(v)), end = () => { removeEventListener('pointermove', go, true); removeEventListener('pointerup', end, true); }; addEventListener('pointermove', go, true); addEventListener('pointerup', end, true); return; }
  if (P.tool === 'measure' && e.button === 0 && !e.altKey) { stop(); const at = (a, b) => { const s = O.snapTo; O.snapTo = 'vertex'; const t = stick(a, b); O.snapTo = s; if (t) return t.p; const h = P.cast(X.rayAt(a, b)); return h ? h.p : X.onPlane(X.rayAt(a, b), [X.view.tx, X.view.ty, X.view.tz], X.Q.fwd); }, a = at(x, y); P.ruler = [a, a]; const go = v => { P.ruler[1] = at(...at2(v)) || a; X.renderOver(); }, end = () => { removeEventListener('pointermove', go, true); removeEventListener('pointerup', end, true); }; addEventListener('pointermove', go, true); addEventListener('pointerup', end, true); return; }
  if (!mouse) return; if (e.button === 1 || (e.button === 0 && e.altKey && !(P.ed && P.ed.loopAt && P.ed.loopAt(x, y)))) { stop(); return nav(e, e.shiftKey ? 'pan' : e.ctrlKey ? 'zoom' : 'orbit'); }
  if (e.button === 0 && e.shiftKey && P.once !== 'box' && !P.appMouse()) return; if (e.button === 0 && (P.appMouse() || P.once)) { stop(); const k = P.once ? 'box' : P.tool === 'lasso' ? 'lasso' : 'box'; P.once = null; over.style.cursor = ''; return drag(e, k); }
}, true);
addEventListener('pointermove', e => { const p = at2(e); P.mouse = p; const m = P.modal; if (!m || (m.id !== undefined && e.pointerId !== m.id)) { if (!m && P.hover && e.target === over) P.hover(...p, e); return; } if (X.pts.size) return; e.stopImmediatePropagation(); X.look(); X.index(); follow(m, ...p, e); X.renderOver(); }, true);
addEventListener('pointerup', e => { const m = P.modal; if (m && m.drag && e.pointerId === m.id) { e.stopImmediatePropagation(); P.end(m.moved); } }, true); addEventListener('pointercancel', e => { const m = P.modal; if (m && m.drag && e.pointerId === m.id) { e.stopImmediatePropagation(); P.end(false); } }, true);
wrap.addEventListener('auxclick', e => { if (e.button === 1) e.preventDefault(); }); wrap.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
wrap.addEventListener('wheel', e => { const m = P.modal; if (!m) return; const d = Math.sign(e.deltaY); if (m.circle) { ringR = clamp(ringR * (d > 0 ? .9 : 1.11), 4, 400); m.move(m.lx, m.ly, e); } else if (m.wheel) m.wheel(-d); else if (O.prop && P.ed) { O.propR = clamp(O.propR * (d > 0 ? .9 : 1.11), .001, 1e4); refresh(e); } else return; e.preventDefault(); e.stopImmediatePropagation(); X.renderOver(); }, { capture: true, passive: false });
addEventListener('keydown', e => { const m = P.modal; if (!m) return; if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.key === 'Escape') return P.end(m.circle ? true : false); if (e.key === 'Enter' || (e.code === 'Space')) return P.end(true); const was = P.modal; if (m.key && m.key(e) && P.modal === was) { X.look(); refresh(e); } X.renderOver(); }, true);
/* a tap of a finger chooses corners too while editing */
const sel0 = X.select; X.select = (id, add) => { if (P.ed) { P.ed.click(...P.mouse, { shiftKey: !!add }); return; } sel0(id, add); };

/* === lines drawn over the picture === */
const giz0 = X.gizmo; X.gizmo = () => {
  if (P.modal || X.playing || !X.tool) return null; if (P.ed) { const V = [...P.ed.S.V]; if (!V.length || P.ed.sculpt) return null; const W = X.worldM(P.ed.q), p = P.ed.pivot(W), c = X.toPx(p); return c ? { L: [P.ed.q], p, ax: labAx(P.frame(O.orient, W)), u: X.pxAt(p) * 74, c } : null; }
  const g = giz0(); if (!g) return null; const W = g.L.map(q => X.worldM(q)); g.p = pivotOf(W.map(m => col3(m, 3)), col3(W[0], 3)); g.c = X.toPx(g.p); if (!g.c) return null; g.u = X.pxAt(g.p) * 74; g.ax = labAx(P.frame(X.tool === 'scale' && O.orient === 'global' && g.L.length === 1 ? 'local' : O.orient, W[0])); return g;
};
const labAx = F => P.zup ? [F[0], F[2], F[1]] : F, say2 = (t, x, y, cls = 'v3t') => { const e = X.svg('text', { class: cls, x: r3(x), y: r3(y) }, over); e.textContent = t; return e; };
let ball = null; const ro0 = X.renderOver; X.renderOver = () => {
  document.documentElement.toggleAttribute('data-zup', P.zup); ro0(); if (X.playing) return; const Q = X.Q, m = P.modal;
  if (m && m.p && m.F && m.ax !== null && m.ax !== undefined) m.F.forEach((a, i) => { if (m.plane ? i !== m.ax : i === m.ax) X.svg('path', { class: 'v3l a' + (P.zup ? [0, 2, 1][i] : i), d: X.lineD(add3(m.p, a, -Q.c.dist * 30), add3(m.p, a, Q.c.dist * 30)) }, over); });
  if (m && m.snapAt) { const s = X.toPx(m.snapAt); if (s) X.svg('circle', { class: 'v3s', cx: s[0], cy: s[1], r: 7 }, over); } if (m && m.draw) m.draw(over);
  if (m && P.ed && O.prop && m.p) { const s = X.toPx(m.p); if (s) X.svg('circle', { class: 'v3r', cx: s[0], cy: s[1], r: O.propR / X.pxAt(m.p) }, over); }
  if (mark) { if (mark.box) { const [a, b, c, d] = mark.box; X.svg('rect', { class: 'v3b', x: a, y: b, width: c - a, height: d - b }, over); } else if (mark.line) X.svg('path', { class: 'v3b', d: 'M' + mark.line.map(p => p.map(r3).join(' ')).join('L') + 'Z' }, over); else X.svg('circle', { class: 'v3r', cx: mark.ring[0], cy: mark.ring[1], r: mark.ring[2] }, over); }
  if (!P.ed) for (const q of X.pickedAll()) if (q.kind === 'mesh' && !X.shy(q)) { const c = X.toPx(col3(X.worldM(q), 3)); if (c) X.svg('circle', { class: 'v3o', cx: r3(c[0]), cy: r3(c[1]), r: 3 }, over); }
  if (O.curs && H.wide) { const c = X.toPx(P.cursor); if (c) { const g = X.svg('g', { class: 'v3c', transform: `translate(${r3(c[0])} ${r3(c[1])})` }, over); X.svg('circle', { r: 8 }, g); X.svg('path', { d: 'M-14 0H-5M5 0H14M0-14V-5M0 5V14' }, g); } }
  if (P.ruler) { const [a, b] = P.ruler, d = X.lineD(a, b); if (d) { X.svg('path', { class: 'v3m', d }, over); const s = X.toPx(K.V3.mix(a, b, .5)); if (s) say2(f2(len3(sub3(b, a))) + ' m', s[0], s[1] - 8, 'v3t mid'); } }
  if (P.drawOver) P.drawOver(over); stats(); drawBall();
};
/* the axis ball in the corner: press an end to look along it, drag it to turn */
function drawBall() { ball = null; if (!O.ball || !H.wide) return; const R = 34, cx = X.Q.W - R - 26, cy = R + 24, g = X.svg('g', { class: 'v3a', transform: `translate(${cx} ${cy})` }, over), m = X.Q.c.m, F = P.axes(), E = F.flatMap((a, i) => [1, -1].map(s => { const v = a.map(q => q * s); return { i, s, x: dot3(v, col3(m, 0)) * R, y: -dot3(v, col3(m, 1)) * R, z: dot3(v, col3(m, 2)) }; })).sort((a, b) => a.z - b.z); X.svg('circle', { r: R + 14, class: 'bg' }, g); for (const e of E) { const c = 'a' + (P.zup ? [0, 2, 1][e.i] : e.i); if (e.s > 0) X.svg('path', { class: 'v3l ' + c, d: `M0 0L${r3(e.x)} ${r3(e.y)}` }, g); X.svg('circle', { class: (e.s > 0 ? 'full ' : 'half ') + c, cx: r3(e.x), cy: r3(e.y), r: 8.5 }, g); if (e.s > 0) { const t = X.svg('text', { x: r3(e.x), y: r3(e.y + 4) }, g); t.textContent = 'XYZ'[e.i]; } } ball = { cx, cy, R, E }; }
P.ballAt = (x, y) => { if (!ball || Math.hypot(x - ball.cx, y - ball.cy) > ball.R + 14) return null; const e = [...ball.E].reverse().find(q => Math.hypot(ball.cx + q.x - x, ball.cy + q.y - y) < 10); return { e }; };
P.ballDown = (e, b) => { const [x0, y0] = at2(e); let on = false; const go = v => { const [x, y] = at2(v); if (!on && Math.hypot(x - x0, y - y0) > 3) { on = true; } }, end = () => { removeEventListener('pointermove', go, true); removeEventListener('pointerup', end, true); if (!on && b.e) { const n = P.axes()[b.e.i].map(v => v * b.e.s), k = Math.abs(n[1]) > .5 ? (n[1] > 0 ? 'top' : 'under') : n[0] > .5 ? 'right' : n[0] < -.5 ? 'left' : n[2] > .5 ? 'front' : 'back'; P.side(k); } }; addEventListener('pointermove', go, true); addEventListener('pointerup', end, true); nav(e, 'orbit'); };
function stats() { if (!O.stats || !H.wide) return; const L = []; const s = X.view.cam ? 'من الكاميرا' : Object.entries(X.SIDES).filter(([k]) => k !== 'free').find(([, v]) => Math.abs(((X.view.yaw - v[1]) % 360 + 540) % 360 - 180) < .01 && Math.abs(X.view.pitch - v[2]) < .01); L.push((Array.isArray(s) ? s[1][0] : s || 'حر') + ' · ' + (X.Q.c.ortho ? 'متوازٍ' : 'منظوري')); if (P.ed) L.push(P.ed.count()); else { const M = X.pickedAll().filter(q => q.kind === 'mesh'); if (M.length) { let f = 0, t = 0; for (const q of M) { const g = X.geoOf(q); if (g) { t += g.i.length / 3 * q.nc * q.nr; f += (g.M ? g.M.F.length : g.i.length / 3) * q.nc * q.nr; } } L.push('أوجه ' + f.toLocaleString('en') + ' · مثلثات ' + t.toLocaleString('en')); } } L.forEach((t, i) => say2(t, 12, 20 + i * 17)); }

/* === lines and dots with the graphics card. They hide behind solid things unless x-ray is on === */
const LVS = `#version 300 es
precision highp float;layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 ca;layout(location=3) in vec4 cb;uniform mat4 VP;uniform vec2 sz;uniform float wd;out vec4 c;out float e;
void main(){vec4 p=VP*vec4(a,1),q=VP*vec4(b,1);float n=.0001;if(p.w<n&&q.w<n){gl_Position=vec4(2,2,2,1);return;}if(p.w<n)p=mix(p,q,(n-p.w)/(q.w-p.w));if(q.w<n)q=mix(q,p,(n-q.w)/(p.w-q.w));vec2 s=p.xy/p.w*sz,t=q.xy/q.w*sz,d=t-s;float l=length(d);d=l>1e-6?d/l:vec2(1,0);bool z=(gl_VertexID&1)==1;float k=(gl_VertexID&2)==2?1.:-1.;vec4 r=z?q:p;float w=wd*.5+1.;r.xy+=vec2(-d.y,d.x)*k*w*2./sz*.5*2.*r.w*.5;r.z-=.0002*r.w;gl_Position=r;c=z?cb:ca;e=k*w;}`;
const LFS = `#version 300 es
precision highp float;in vec4 c;in float e;uniform sampler2D dep;uniform float wd,ray;out vec4 o;void main(){float k=clamp(wd*.5+.5-abs(e),0.,1.)*c.a;if(gl_FragCoord.z>texelFetch(dep,ivec2(gl_FragCoord.xy),0).r)k*=ray;if(k<.004)discard;o=vec4(c.rgb*k,k);}`;
const DVS = `#version 300 es
precision highp float;layout(location=0) in vec3 a;layout(location=1) in vec4 k;uniform mat4 VP;uniform float r;out vec4 c;void main(){gl_Position=VP*vec4(a,1);gl_Position.z-=.0003*gl_Position.w;gl_PointSize=r+1.5;c=k;}`;
const DFS = `#version 300 es
precision highp float;in vec4 c;uniform sampler2D dep;uniform float r,ray;out vec4 o;void main(){vec2 p=(gl_PointCoord-.5)*(r+1.5);float k=clamp(r*.5+.5-length(p),0.,1.)*c.a;if(gl_FragCoord.z>texelFetch(dep,ivec2(gl_FragCoord.xy),0).r)k*=ray;if(k<.004)discard;o=vec4(c.rgb*k,k);}`;
const FVS = `#version 300 es
precision highp float;layout(location=0) in vec3 a;layout(location=1) in vec4 k;uniform mat4 VP;out vec4 c;void main(){gl_Position=VP*vec4(a,1);gl_Position.z-=.00002*gl_Position.w;c=k;}`;
const FFS = `#version 300 es
precision highp float;in vec4 c;uniform sampler2D dep;uniform float ray;out vec4 o;void main(){float k=c.a;if(gl_FragCoord.z>texelFetch(dep,ivec2(gl_FragCoord.xy),0).r)k*=ray;if(k<.004)discard;o=vec4(c.rgb*k,k);}`;
let R = null; const gl = X.gl;
function gpu() { if (R && R.of === X.GPU) return R; R = { of: X.GPU, line: X.prog(LVS, LFS), dot: X.prog(DVS, DFS), face: X.prog(FVS, FFS), w: 0, h: 0, sets: new Map() }; const vao = (st, inst, L) => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; L.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st * 4, o * 4); if (inst) gl.vertexAttribDivisor(i, 1); o += n; }); return { a, b, st, n: 0 }; }; R.make = { line: () => vao(14, true, [3, 3, 4, 4]), dot: () => vao(7, false, [3, 4]), face: () => vao(7, false, [3, 4]) }; return R; }
/* how deep the picture is at every dot */
function depth(tg, cam, t) { const g = gpu(); if (g.w !== tg.w || g.h !== tg.h) { if (g.tex) { gl.deleteTexture(g.tex); gl.deleteFramebuffer(g.fb); } g.tex = X.texOf(tg.w, tg.h, gl.NEAREST, gl.DEPTH_COMPONENT24); g.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, g.tex, 0); gl.drawBuffers([gl.NONE]); g.w = tg.w; g.h = tg.h; } const S = X.gather(X.project.items, t), p = X.GPU.shade; X.load(S); gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.viewport(0, 0, tg.w, tg.h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(p.p); gl.uniform1f(p.u.cut, .2); const vp = X.lens(cam, 0, tg.w, tg.h).vp; gl.uniformMatrix4fv(p.u.VP, false, vp); for (const b of [...S.full, ...S.clear]) X.draw(b); return vp; }
/* sets: [{kind: line | dot | face, id, key: changes with the data, data(): Float32Array, size, ray}] */
function paint(tg, cam, t, sets) {
  if (!sets.length) return; const g = gpu(), vp = depth(tg, cam, t); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tg.w, tg.h); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.tex); const live = new Set();
  for (const s of sets) { const k = s.kind + s.id; live.add(k); let o = g.sets.get(k); if (!o) g.sets.set(k, o = g.make[s.kind]()); if (o.key !== s.key) { const d = s.data(); o.key = s.key; o.n = d.length / o.st; gl.bindBuffer(gl.ARRAY_BUFFER, o.b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); } if (!o.n) continue; const p = g[s.kind], u = p.u; gl.useProgram(p.p); gl.uniformMatrix4fv(u.VP, false, vp); gl.uniform1i(u.dep, 0); gl.uniform1f(u.ray, s.ray ?? (O.xray ? .35 : 0)); gl.bindVertexArray(o.a); if (s.kind === 'line') { gl.uniform2f(u.sz, tg.w, tg.h); gl.uniform1f(u.wd, s.size * tg.dp); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.n); } else if (s.kind === 'dot') { gl.uniform1f(u.r, s.size * tg.dp); gl.drawArrays(gl.POINTS, 0, o.n); } else gl.drawArrays(gl.TRIANGLES, 0, o.n); }
  for (const [k, o] of g.sets) if (!live.has(k)) { gl.deleteVertexArray(o.a); gl.deleteBuffer(o.b); g.sets.delete(k); } gl.disable(gl.BLEND);
}
/* the real edges of every thing, for the wire look and the wire overlay */
const wires = new WeakMap(); P.edgesOf = g => { let w = wires.get(g); if (!w) { const M = g.M || K.fromGeo(g.v, g.i), S = new Set(M.W); for (const f of M.F) K.ring(f.v, (a, b) => S.add(K.ek(a, b))); w = new Float32Array(S.size * 6); let i = 0; for (const k of S) { w.set(M.P[K.ea(k)], i); w.set(M.P[K.eb(k)], i + 3); i += 6; } wires.set(g, w); } return w; };
function wireSet(L, id, col, size, t) { let key = id + col + O.wireAll; for (const q of L) { const g = X.geoOf(q); key += (g && g.k) + X.worldM(q, t).map(v => Math.round(v * 1e4)).join() + q.nc + '.' + q.nr + '.' + q.cx + '.' + q.cy + '.' + q.cz + '.' + q.cr + '.' + q.rd + ';'; } return { kind: 'line', id, key, size, data() { const T = []; let n = 0; for (const q of L) { const g = X.geoOf(q); if (!g) continue; const w = P.edgesOf(g); for (const W of X.copiesOf(q, X.worldM(q, t))) { if (n + w.length / 6 > 6e5) break; T.push([w, W]); n += w.length / 6; } } const d = new Float32Array(n * 14); let i = 0; for (const [w, W] of T) for (let k = 0; k < w.length; k += 6) { d.set(app(W, [w[k], w[k + 1], w[k + 2]]), i); d.set(app(W, [w[k + 3], w[k + 4], w[k + 5]]), i + 3); d.set(col, i + 6); d.set(col, i + 10); i += 14; } return d; } }; }
const show0 = X.show; X.show = (tg, o = {}) => {
  const mine = tg === X.tgV; if (mine && P.ed) o = { ...o, sel: [] }; if (mine && X.view.mode === 'full' && O.solid) o = { ...o }; show0(tg, o); if (!mine || X.playing || !X.GPU || !H.wide && !P.ed) return; const sets = [], vis = X.project.items.filter(q => q.kind === 'mesh' && !X.shy(q));
  if (O.wireAll && X.view.mode !== 'wire') sets.push(wireSet(vis.filter(q => !(P.ed && P.ed.q === q)), 'all', [.05, .06, .07, .55], 1, o.t)); const plain = vis.filter(q => P.isLine(q) && !P.pr(q).curve.depth && !P.pr(q).curve.extrude && !(P.ed && P.ed.q === q)); if (plain.length) sets.push(wireSet(plain, 'line', [.05, .06, .07, .9], 1.5, o.t)); const bone = X.pickedAll().filter(q => plain.includes(q)); if (bone.length) sets.push(wireSet(bone, 'lineon', [.98, .55, .1, 1], 2.2, o.t)); if (P.ed) sets.push(...P.ed.sets()); paint(tg, o.cam, o.t, sets);
};
return P;
};
