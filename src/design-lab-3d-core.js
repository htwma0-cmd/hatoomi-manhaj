/* The 3D lab's professional tools, part 1: things that keep their history. A thing can be a ready shape with numbers, a line, a text or a
   polygon mesh, with a list of modifiers over it, several materials and a richer surface. Nothing here draws the panels (see design-lab-3d-pro.js).
   Old projects open unchanged: everything new lives in "pro" of a thing or of the sky. */
globalThis.HatCore3 = (X, H) => {
'use strict';
const K = globalThis.HatMesh, { V3 } = K, { r3, clamp } = X, NIL = Object.freeze({}), IDR = /^[\w-]{1,40}$/, HEX = /^#[0-9a-f]{6}$/i;
const P = { X, H, K, NIL, mode: 'object', ed: null, cursor: [0, 0, 0], warned: new Set() }, PR = q => q.pro || (q.pro = {}), pr = q => q && q.pro || NIL; Object.assign(P, { PR, pr });

/* === axes. What is kept is Y up; what is shown may be Z up, as Blender and its lessons show it: X, Y = away from you, Z = up === */
P.zup = H.ui.zup !== false;
P.axes = () => P.zup ? [[1, 0, 0], [0, 0, -1], [0, 1, 0]] : [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
P.toShown = v => P.zup ? [v[0], -v[2], v[1]] : [...v]; P.fromShown = v => P.zup ? [v[0], v[2], -v[1]] : [...v];
/* lab axis number → shown name, and the shown order */
P.axName = i => P.zup ? 'XZY'[i] : 'XYZ'[i]; P.order = () => P.zup ? [0, 2, 1] : [0, 1, 2]; P.axClass = i => i;
function nameAxes() { const { PD } = X, z = P.zup; for (const [a, t] of [['', 'المكان '], ['r', 'الدوران '], ['s', 'الحجم ']]) for (const k of ['x', 'y', 'z']) { const d = PD[a + k]; d[4] = t + P.axName('xyz'.indexOf(k)); if (a !== 's') d[3] = z && k === 'z' ? -1 : 1; } }
nameAxes(); P.nameAxes = nameAxes;

/* === polygon meshes inside the project. An entry never changes: every edit makes a new one, so undo only keeps ids === */
const MESH = new WeakMap(), SEEN = new WeakMap();
P.poly = m => { let M = MESH.get(m); if (!M) { M = m.p && K.unpack(m.p); if (!M) M = K.fromGeo(new Float32Array(X.unb64(m.v)), new Uint32Array(X.unb64(m.i))); MESH.set(m, M); } return M; };
P.entry = q => q.shape === 'obj' ? X.project.meshes.find(z => z.id === q.mesh) : null;
P.selOf = SEEN;
P.newMesh = (M, name) => {
  const m = { id: X.uid('g'), name: String(name || 'مجسم').slice(0, 120) }; let c = null; const plain = () => { if (!c) { let g = K.toGeo(M); if (!g.i.length) g = { v: new Float32Array(24).fill(0).map((_, i) => i % 8 === 4 ? 1 : 0), i: Uint32Array.of(0, 1, 2) }; c = { v: X.b64(g.v), i: X.b64(g.i), p: K.pack(M) }; } return c; };
  for (const k of ['v', 'i', 'p']) Object.defineProperty(m, k, { enumerable: true, get: () => plain()[k] }); MESH.set(m, M); X.project.meshes.push(m); if (X.project.meshes.length > 160) prune(); return m;
};
function prune() { const U = used(); for (const s of [X.last, ...X.undoS, ...X.redoS]) for (const m of s.matchAll(/"mesh":"([\w-]+)"/g)) U.add(m[1]); X.project.meshes = X.project.meshes.filter((m, i, L) => U.has(m.id) || i > L.length - 6); }
const used = () => new Set([...X.project.items, ...X.project.history.flatMap(h => h.data.items)].map(q => q.mesh).filter(Boolean));
X.serialize = () => { const U = used(); return JSON.stringify({ ...X.project, meshes: X.project.meshes.filter(m => U.has(m.id)), fonts: X.usedFonts() }); };
P.setMesh = (q, M, sel) => { const m = P.newMesh(M, q.name); if (sel) SEEN.set(m, sel); q.shape = 'obj'; q.mesh = m.id; if (q.pro) { delete q.pro.gen; delete q.pro.curve; delete q.pro.text; } return m; };

/* === what a thing looks like after its modifiers === */
let stamp = 0, curT = null, edKey = ''; const frame = new Map(), store = new Map(), busyIds = new Set(), gens = new Map(), geoB = X.geoOf, NUM = { n: 0 };
const f0 = X.forget; X.forget = () => { stamp++; frame.clear(); f0(); };
const timeNow = () => curT === null ? X.T : curT;
for (const k of ['gather', 'boxOf']) { const f = X[k]; X[k] = (a, t, ...r) => { const was = curT; if (typeof t === 'number') curT = t; try { return f(a, t, ...r); } finally { curT = was; } }; }
const listed = q => (P.ed && P.ed.q === q) || q.shape === 'gen' || (q.shape === 'obj' && (() => { const m = P.entry(q); return m && 'p' in m; })()) || (pr(q).mods || []).length > 0;
P.genOf = (type, p) => { const k = type + JSON.stringify(p); let M = gens.get(k); if (!M) { if (gens.size > 200) gens.clear(); gens.set(k, M = K.build(type, p)); } return M; };
/* the mesh before any modifier */
P.base = q => {
  if (P.ed && P.ed.q === q) return P.ed.show || P.ed.M; const o = pr(q);
  if (q.shape === 'gen') { if (o.curve) { const s = 'line' + JSON.stringify(o.curve); let M = gens.get(s); if (!M) { gens.set(s, M = K.lineMesh(o.curve)); M.auto = 40; } return M; } if (o.text && P.textMesh) return P.textMesh(q) || K.mesh(); return P.genOf(...(o.gen ? [o.gen.type, o.gen.p] : ['box', {}])); }
  if (q.shape === 'obj') { const m = P.entry(q); return m ? P.poly(m) : null; }
  const k = 'old' + X.geoKey(q); let M = gens.get(k); if (!M) { const g = geoB(q); gens.set(k, M = K.fromGeo(g.v, g.i)); M.auto = 180; } return M;
};
function sigOf(q, deep = 0) {
  const o = pr(q); let s = P.ed && P.ed.q === q ? 'ed' + P.ed.n : q.shape === 'gen' ? 'gen' + JSON.stringify(o.curve || (o.text ? [o.text, P.textReady] : o.gen)) : q.shape === 'obj' ? 'm' + q.mesh : 'old' + X.geoKey(q);
  for (const m of o.mods || []) { if (!m.on) continue; s += '|' + m.type + JSON.stringify(m.p) + (m.ren ? 1 : 0); if (K.modMoves(m)) s += '@' + timeNow(); if (m.p.ob && deep < 6) { const b = X.itemOf(m.p.ob); if (b && b !== q) s += '&' + X.mul(X.inv(X.worldM(q, timeNow())), X.worldM(b, timeNow())).map(v => Math.round(v * 1e5)).join() + sigOf(b, deep + 1); } } return s;
}
const ctxOf = q => ({
  t: timeNow(), render: X.busy, rel: id => { const b = X.itemOf(id); return b && b !== q ? X.mul(X.inv(X.worldM(q, timeNow())), X.worldM(b, timeNow())) : null; },
  mesh: (id, own) => { const b = X.itemOf(id); if (!b || b.kind !== 'mesh' || b === q || busyIds.has(id)) return null; const M = P.final(b); if (own || !M) { if (!M) return null; const s = X.SIZE.map(k => X.val(b, k, timeNow())); return s.every(v => v === 1) ? M : { ...M, P: M.P.map(p => p.map((v, i) => v * s[i])) }; } const R = K.mesh(); K.append(R, M, X.mul(X.inv(X.worldM(q, timeNow())), X.worldM(b, timeNow()))); return R; },
  line: id => { const b = X.itemOf(id), c = b && pr(b).curve; if (!c) return null; const m = X.mul(X.inv(X.worldM(q, timeNow())), X.worldM(b, timeNow())); return { P: K.linePts(c).P.map(p => X.app(m, p)), closed: c.closed }; },
  warn: (t, e) => { const k = q.id + t; if (P.warned.has(k)) return; P.warned.add(k); setTimeout(() => P.warned.delete(k), 4000); if (e) console.warn(e); X.toast(t); }
});
P.ctxOf = ctxOf;
P.final = q => { const g = X.geoOf(q); if (!g) return null; return g.M || (g.M = K.fromGeo(g.v, g.i)); };
function dropGeo(g) { const G = X.GPU, o = G && G.geo.get(g); if (!o) return; X.gl.deleteVertexArray(o.a); o.b.forEach(b => X.gl.deleteBuffer(b)); G.geo.delete(g); }
P.dropGeo = dropGeo;
X.geoOf = q => {
  if (P.ed && P.ed.geo && P.ed.q === q) return P.ed.geo; if (!listed(q)) return geoB(q); const tk = q.id + '@' + timeNow() + (X.busy ? 'r' : ''); let g = frame.get(tk); if (g) return g; if (busyIds.has(q.id)) return null;
  const s = sigOf(q) + (X.busy ? '|R' : ''); g = store.get(s); if (!g) { busyIds.add(q.id); try { const M0 = P.base(q); if (!M0) return null; const L = pr(q).mods || []; let M = L.length ? K.runMods(M0, L, ctxOf(q)) : M0; if (M.F.some(f => f.h)) M = { ...M, F: M.F.filter(f => !f.h) }; g = K.toGeo(M); g.k = 'p' + ++NUM.n; g.M = M; store.set(s, g); if (s.startsWith('ed')) { if (edKey && edKey !== s) { const z = store.get(edKey); if (z) { store.delete(edKey); dropGeo(z); } } edKey = s; } const max = Math.max(150, X.project.items.length * 2); if (store.size > max) for (const [k, z] of store) { if (store.size <= max * .7) break; if (![...frame.values()].includes(z)) { store.delete(k); dropGeo(z); } } } finally { busyIds.delete(q.id); } } else { store.delete(s); store.set(s, g); }
  frame.set(tk, g); return g;
};
/* the picture while a mesh is being pulled: only the last few versions stay */
P.tick = () => { if (P.ed) P.ed.n = ++NUM.n; X.forget(); };

/* === surfaces. Every number: [Arabic, English, least, most, start] === */
const MAT = { coat: ['طبقة لامعة', 'Coat Weight', 0, 1, 0], coatR: ['خشونة الطبقة', 'Coat Roughness', 0, 1, .03], trans: ['نفاذية الضوء (زجاج)', 'Transmission Weight', 0, 1, 0], ior: ['معامل الانكسار', 'IOR', 1, 3, 1.5], sheen: ['زغب القماش', 'Sheen Weight', 0, 1, 0], spec: ['شدة اللمعان', 'Specular', 0, 2, 1], nk: ['قوة خريطة البروز', 'Normal Strength', 0, 4, 1], bk: ['قوة البروز', 'Bump Strength', 0, 2, .4] };
const MAPS = { nmap: ['خريطة البروز', 'Normal Map'], rmap: ['خريطة الخشونة', 'Roughness Map'], mmap: ['خريطة المعدنية', 'Metallic Map'], emap: ['خريطة التوهج', 'Emission Map'] };
const PROC = [['', 'بلا', 'None'], ['noise', 'ضباب', 'Noise Texture'], ['cells', 'خلايا', 'Voronoi Texture'], ['wave', 'أمواج', 'Wave Texture'], ['wood', 'خشب', 'Wood'], ['marble', 'رخام', 'Marble'], ['brick', 'طوب', 'Brick Texture'], ['checker', 'مربعات', 'Checker Texture'], ['grad', 'تدرج', 'Gradient Texture'], ['dots', 'نقاط', 'Dots'], ['fabric', 'قماش', 'Fabric Weave'], ['scratch', 'خدوش', 'Scratches']];
const PN = { sc: ['التكرار', 'Scale', .01, 500, 4], dt: ['التفاصيل', 'Detail', 0, 8, 3], ds: ['التشويش', 'Distortion', 0, 10, 0], ck: ['ظهوره في اللون', 'Color Mix', 0, 1, 1], rk: ['ظهوره في الخشونة', 'Roughness Mix', -1, 1, 0], bk: ['ظهوره في البروز', 'Bump', -2, 2, 0], ct: ['التباين', 'Contrast', 0, 1, 0] };
Object.assign(P, { MAT, MAPS, PROC, PN });
P.mget = (s, k) => { const m = pr(s).m; return m && m[k] !== undefined ? m[k] : MAT[k][4]; };
const nums = (T, v) => { const o = {}; for (const k in T) if (typeof v[k] === 'number' && isFinite(v[k]) && v[k] !== T[k][4]) o[k] = clamp(v[k], T[k][2], T[k][3]); return o; };
function okMat(m, A) { if (!m || typeof m !== 'object') return null; const o = nums(MAT, m); for (const k in MAPS) if (A.has(m[k])) o[k] = m[k]; if (HEX.test(m.ecol)) o.ecol = m.ecol; const q = m.proc; if (q && PROC.some(z => z[0] && z[0] === q.type)) { o.proc = { type: q.type, c2: HEX.test(q.c2) ? q.c2 : '#3b2a1c', by: q.by === 'uv' ? 'uv' : 'obj' }; for (const k in PN) o.proc[k] = typeof q[k] === 'number' && isFinite(q[k]) ? clamp(q[k], PN[k][2], PN[k][3]) : PN[k][4]; } return Object.keys(o).length ? o : null; }
/* slot 0 is the thing itself; the others are kept in pro.mats */
const SLOT = { color: '#c9cdc9', op: 1, rough: .45, metal: 0, emit: 0, tex: '', tu: 1, tv: 1 };
P.newSlot = (o = {}) => ({ name: 'خامة', ...SLOT, ...o });
function okSlot(s, A) { if (!s || typeof s !== 'object') return P.newSlot(); const o = P.newSlot({ name: X.V.str(s.name, 'خامة', 60) }); if (HEX.test(s.color)) o.color = s.color; for (const k of ['op', 'rough', 'metal', 'emit']) o[k] = X.V.num(s[k], SLOT[k], X.PROPS[k][0], X.PROPS[k][1]); for (const k of ['tu', 'tv']) o[k] = X.V.num(s[k], 1, .01, 1000); o.tex = s.tex === 'checker' || A.has(s.tex) ? s.tex : ''; const m = okMat(V(s.pro).m, A); if (m) o.pro = { m }; return o; }
const V = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};

/* === reading saved things: only known values stay === */
const num = X.V.num, vec = (v, d) => Array.isArray(v) && v.length === 3 && v.every(q => typeof q === 'number' && isFinite(q)) ? v.map(q => clamp(q, -1e5, 1e5)) : d;
P.okCurve = c => { if (!c || !Array.isArray(c.pts)) return null; const pts = c.pts.slice(0, 5000).map(q => { const p = q && vec(q.p, null); if (!p) return null; const o = { p }, a = vec(q.a, null), b = vec(q.b, null); if (a && b) { o.a = a; o.b = b; } if (typeof q.r === 'number') o.r = num(q.r, 1, 0, 1000); if (typeof q.w === 'number') o.w = num(q.w, 0, -36000, 36000); if (q.free) o.free = true; return o; }).filter(Boolean); if (!pts.length) return null; return { pts, closed: !!c.closed, kind: ['bezier', 'poly', 'smooth'].includes(c.kind) ? c.kind : 'bezier', res: Math.round(num(c.res, 12, 1, 128)), depth: num(c.depth, 0, 0, 1000), extrude: num(c.extrude, 0, 0, 1000), n: Math.round(num(c.n, 4, 0, 32)), fill: !!c.fill, caps: c.caps !== false }; };
P.okText = t => t && typeof t.s === 'string' ? { s: t.s.replace(/[\x00-\x08\x0b-\x1f]/g, '').slice(0, 2000), font: X.fontKey(t.font, []), weight: [300, 400, 500, 600, 700, 800, 900].includes(t.weight) ? t.weight : 700, size: num(t.size, 1, .01, 1000), depth: num(t.depth, .2, 0, 1000), bevel: num(t.bevel, .01, 0, 100), seg: Math.round(num(t.seg, 2, 1, 12)), al: ['r', 'c', 'l'].includes(t.al) ? t.al : 'c', lh: num(t.lh, 1.3, .3, 5), ls: num(t.ls, 0, -1, 5), res: Math.round(num(t.res, 2, 1, 4)) } : null;
P.okGen = g => g && Object.hasOwn(K.SHAPES, g.type) ? { type: g.type, p: K.numsOf(g.type, g.p) } : null;
P.okSpot = s => s && s.on ? { on: true, size: num(s.size, 45, 1, 180), blend: num(s.blend, .15, 0, 1) } : null;
P.okEnv = (e, A) => { const p = V(e.pro), o = {}; if (A.has(p.img)) Object.assign(o, { img: p.img }); const s = V(p.sky); if (s.on) o.sky = { on: true, el: num(s.el, 35, -10, 90), az: num(s.az, 40, -360, 360), hz: num(s.hz, 2, 1, 10), sun: num(s.sun, 1, 0, 20), size: num(s.size, 1.5, .1, 20) }; if (p.rot) o.rot = num(p.rot, 0, -360, 360); if (typeof p.str === 'number' && p.str !== 1) o.str = num(p.str, 1, 0, 50); const f = V(p.fog); if (f.d > 0) o.fog = { d: num(f.d, 0, 0, 5), c: HEX.test(f.c) ? f.c : '#cfd8dc' }; return Object.keys(o).length ? o : null; };
X.SHAPE_AR.gen = 'شكل جاهز';
const spotK = s => 2 + Math.cos(s.size / 2 * Math.PI / 180);
X.ext = {
  mesh: m => { if (!m.p) return {}; const M = K.unpack(m.p); if (!M) return {}; return { p: m.p }; },
  item(it, q, A) {
    const p = V(q.pro), o = {}; if (it.kind === 'mesh') {
      if (it.shape === 'gen') { const g = P.okGen(p.gen), c = P.okCurve(p.curve), t = P.okText(p.text); if (c) o.curve = c; else if (t) o.text = t; else o.gen = g || { type: 'box', p: K.numsOf('box') }; }
      if (Array.isArray(p.mods)) { const L = p.mods.slice(0, 60).map(K.okMod).filter(Boolean); if (L.length) o.mods = L; } if (Array.isArray(p.mats)) { const L = p.mats.slice(0, 63).map(s => okSlot(s, A)); if (L.length) o.mats = L; } const m = okMat(p.m, A); if (m) o.m = m; if (['wire', 'box'].includes(p.as)) o.as = p.as; if (p.name0) o.name0 = X.V.str(p.name0, 'خامة', 60);
    } if (it.kind === 'light') { const s = P.okSpot(p.spot); if (s) o.spot = s; } if (Object.keys(o).length) it.pro = o;
  },
  links(L, old) { for (const q of L) for (const m of pr(q).mods || []) if (m.p.ob) m.p.ob = old.get(m.p.ob) || ''; },
  env: (e, A) => { const pro = P.okEnv(V(e), A); return pro ? { pro } : {}; },
  pictures: (items, cores) => [...items.flatMap(q => [pr(q).m, ...(pr(q).mats || []).flatMap(s => [s, pr(s).m])]).filter(Boolean).flatMap(m => [m.tex, ...Object.keys(MAPS).map(k => m[k])]), ...cores.map(c => pr(c.env).img)].filter(Boolean),
  slots(q, g) {
    const L = pr(q).mats; if (!g.parts || g.parts.length < 1 || (g.parts.length === 1 && !g.parts[0].m)) return [[q, null]]; if (!L) return [[q, null]];
    const by = new Map(); for (const p of g.parts) { const i = Math.min(p.m, L.length); by.set(i, by.has(i) && by.get(i).from + by.get(i).n === p.from ? { from: by.get(i).from, n: by.get(i).n + p.n } : { from: p.from, n: p.n }); }
    return [...by].map(([i, part]) => [i ? P.slotView(q, i) : q, part]);
  },
  key: s => { const m = pr(s).m; return m ? '|' + JSON.stringify(m) : ''; },
  spot: q => { const s = pr(q).spot; return s && q.type === 'point' ? spotK(s) : 0; },
  scene() {}, bind() {}, zc: P.zup ? [.18, .5, .05] : null
};
/* a slot that answers like the thing itself: shape and shadow from the thing, colours from the slot */
const views = new WeakMap(); P.slotView = (q, i) => { const s = pr(q).mats[i - 1]; let v = views.get(s); if (!v || v.q !== q) views.set(s, v = { q }); return Object.assign(v, s, { keys: NIL, loops: NIL, pro: s.pro, flat: q.flat, cast: q.cast, shape: q.shape, id: q.id, kind: 'mesh', slot: i }); };

/* === making things === */
const SHAPE_BOX = q => { const g = X.geoOf(q); return g || { lo: [0, 0, 0], hi: [0, 0, 0] }; };
/* new things stand on the place marked by the cursor */
P.put = (q, stand = true) => { const c = P.cursor; q.x = r3(c[0]); q.z = r3(c[2]); q.y = r3(c[1] - (stand && q.kind === 'mesh' ? SHAPE_BOX(q).lo[1] * q.sy : 0)); return q; };
P.addGen = (type, p) => { X.flush(); const q = X.mkItem('mesh', K.SHAPES[type][0], { shape: 'gen' }); q.pro = { gen: { type, p: K.numsOf(type, p) } }; P.put(q); X.insert(q); X.sel = [q.id]; X.commit(); return q; };
P.LINES = {
  bezier: ['منحنى', 'Bezier', () => ({ pts: [{ p: [-1, 0, 0], a: [-1.5, 0, .5], b: [-.5, 0, -.5] }, { p: [1, 0, 0], a: [.5, 0, 0], b: [1.5, 0, 0] }], kind: 'bezier', depth: .04 })],
  circle: ['دائرة منحنية', 'Circle', () => { const k = .5523; return { pts: [[1, 0], [0, -1], [-1, 0], [0, 1]].map(([x, z]) => ({ p: [x, 0, z], a: [x - k * z, 0, z + k * x], b: [x + k * z, 0, z - k * x] })), closed: true, kind: 'bezier', depth: .04 }; }],
  path: ['مسار', 'Path', () => ({ pts: [-2, -1, 0, 1, 2].map(x => ({ p: [x, 0, 0] })), kind: 'smooth', depth: 0 })],
  spiral: ['حلزون', 'Spiral', () => ({ pts: Array.from({ length: 33 }, (_, i) => { const a = i / 8 * 2 * Math.PI, r = .15 + i / 33; return { p: [r3(r * Math.sin(a)), r3(i * .02), r3(r * Math.cos(a))] }; }), kind: 'smooth', depth: .03 })],
  poly: ['خط مكسور', 'Polyline', () => ({ pts: [[-1, 0, 0], [0, 0, 0], [0, 0, -1], [1, 0, -1]].map(p => ({ p })), kind: 'poly', depth: .04 })]
};
P.addLine = k => { X.flush(); const q = X.mkItem('mesh', P.LINES[k][0], { shape: 'gen' }); q.pro = { curve: P.okCurve(P.LINES[k][2]()) }; P.put(q); X.insert(q); X.sel = [q.id]; X.commit(); return q; };
P.addText = (o = {}) => { X.flush(); const q = X.mkItem('mesh', 'نص', { shape: 'gen', rough: .35 }); q.pro = { text: P.okText({ s: 'نص', font: 'ui', ...o }) }; X.insert(q); P.put(q); q.y = r3(P.cursor[1]); X.sel = [q.id]; X.commit(); return q; };
P.addSpot = () => { X.addLight('point'); const q = X.picked(); X.flush(); q.name = X.uniq('ضوء مسرح'); Object.assign(q, { power: 800, soft: .08, pro: { spot: { on: true, size: 50, blend: .2 } } }); X.last = X.snap(); X.render(); return q; };
P.isLine = q => !!(q && pr(q).curve); P.isText = q => !!(q && pr(q).text);
/* turns whatever it is into a polygon mesh. apply: with its modifiers, or up to one of them */
P.toMesh = (q, apply = false, upto = -1) => { if (q.shape === 'obj' && !apply) { const m = P.entry(q); if (m && 'p' in m) return P.poly(m); } let M = P.base(q); const L = pr(q).mods || []; if (apply && L.length) { const go = upto < 0 ? L : L.slice(0, upto + 1); M = K.runMods(M, go, ctxOf(q)); q.pro.mods = upto < 0 ? [] : L.slice(upto + 1); if (!q.pro.mods.length) delete q.pro.mods; } M = K.copy(M); P.setMesh(q, M); X.forget(); return M; };
/* the thing's own numbers go into the mesh. what: place, turn, size */
P.applyTrs = (q, what) => { const M = K.copy(P.toMesh(q)), kids = X.project.items.filter(z => z.parent === q.id), keep = kids.map(z => [z, X.worldM(z)]), v = { x: q.x, y: q.y, z: q.z, rx: q.rx, ry: q.ry, rz: q.rz, sx: q.sx, sy: q.sy, sz: q.sz }, L = { ...v }, S = what.includes('size'), R = what.includes('turn'), O = what.includes('place'); const full = X.place(...X.TRS.map(k => v[k])); if (O) { L.x = L.y = L.z = 0; } if (R) { L.rx = L.ry = L.rz = 0; } if (S) { L.sx = L.sy = L.sz = 1; } const m = X.mul(X.inv(X.place(...X.TRS.map(k => L[k]))), full); M.P = M.P.map(p => X.app(m, p)); if (X.dot3(X.cross(X.col3(m, 0), X.col3(m, 1)), X.col3(m, 2)) < 0) K.flip(M, new Set(M.F.keys())); Object.assign(q, L); for (const k of X.TRS) if ((O && X.POS.includes(k)) || (R && X.ROT.includes(k)) || (S && X.SIZE.includes(k))) { delete q.keys[k]; delete q.loops[k]; } P.setMesh(q, M); X.forget(); for (const [z, W] of keep) X.setWorld(z, W); X.forget(); };
/* moves the point a thing turns around, without moving what is seen. at: place in the world */
P.setOrigin = (q, at) => { const W = X.worldM(q), l = X.app(X.inv(W), at), kids = X.project.items.filter(z => z.parent === q.id), keep = kids.map(z => [z, [...X.worldM(z)]]); const c = pr(q).curve; if (c) { for (const p of c.pts) for (const k of ['p', 'a', 'b']) if (p[k]) p[k] = X.sub3(p[k], l); } else { const M = K.copy(P.toMesh(q)); M.P = M.P.map(p => X.sub3(p, l)); P.setMesh(q, M); } const N = [...W]; [N[12], N[13], N[14]] = at; X.setWorld(q, N, X.POS); X.forget(); for (const [z, m] of keep) X.setWorld(z, m); X.forget(); };
P.join = L => { const q = L[0], A = K.copy(P.toMesh(q, true)), inv = X.inv(X.worldM(q)); for (const b of L.slice(1)) { const B = K.copy(P.toMesh(b, true)), nb = (pr(b).mats || []).length, have = pr(q).mats || (PR(q).mats = []); const map = [0, ...Array(nb)].map((_, i) => { const s = i ? pr(b).mats[i - 1] : P.newSlot({ ...Object.fromEntries(['color', 'op', 'rough', 'metal', 'emit', 'tex', 'tu', 'tv'].map(k => [k, b[k]])), name: b.name, ...(pr(b).m ? { pro: { m: X.clone(pr(b).m) } } : {}) }); have.push(X.clone(s)); return have.length; }); for (const f of B.F) f.m = map[Math.min(f.m, nb)]; K.append(A, B, X.mul(inv, X.worldM(b))); } if (A.auto === undefined || A.auto >= 180) A.auto = 180; P.setMesh(q, A); const S = new Set(L.slice(1).map(z => z.id)); for (const z of X.project.items) if (S.has(z.parent)) { X.setParent(z, null); } X.project.items = X.project.items.filter(z => !S.has(z.id)); X.sel = [q.id]; X.forget(); };
return P;
};
