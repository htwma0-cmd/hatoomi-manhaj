// اختبارات v1.6.8-r16 — الدفعة ٥ (إصلاحات الأداء المثبتة في تقرير results/hatoomi-batch4-cls-lcp-diagnosis.md):
// ١) رسالة الأصوات voice-note: شريط ثابت بلا دفع + تحديث مكاني بلا replaceWith وبلا render() عند voiceschanged (٧ صفحات).
// ٢) الخطوط: size-adjust 106.9% لـPlex AR Fallback + preload لوزن 600 واللاتيني المستخدم.
// ٣) صفحات الألمانية: فهرس مصغّر مضمّن يرسم الرئيسية قبل JSON + جلب مبكر في الـhead + getFile يستهلكه.
// ٤) design-lab: أول رسم ينتظر loadSaved() لمشروع IndexedDB + badge التدقيق والـ#oname بلا دفع.
// ٥) sw.js: install متوازٍ أخف (نافذة ٦ + عدم إعادة تنزيل الموجود) + JSON كاش أولاً بتحديث خلفي.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

const PAGES = ['german-trainer.html', 'english-exam.html', 'german.html', 'german-b1b2.html', 'german-games.html', 'english-trainer.html', 'english-games.html'];

// ── ١) رسالة الأصوات: شريط ثابت بلا دفع + بلا إعادة رسم ─────────────────
for (const f of PAGES) {
  const s = read(f);
  ck(s.includes('#voice-note{position:fixed;inset-inline:0;'), `${f}: voice-note is a fixed bar outside the flow`);
  ck(s.includes('body.vn-open{padding-bottom:'), `${f}: body reserves bottom padding when the bar is shown (no shift)`);
  ck(s.includes('pointer-events:none}') && s.match(/#voice-note\{[^\n]*pointer-events:none\}/), `${f}: the fixed bar never blocks taps or content under it`);
  ck(s.includes('function paintVoiceNote()'), `${f}: paintVoiceNote helper`);
  ck(/if \(n\.textContent !== text\) n\.textContent = text;\s*\n\s*n\.hidden = !text;/.test(s), `${f}: paintVoiceNote patches text/hidden in place`);
  ck(s.includes("const n = document.getElementById('voice-note');"), `${f}: paintVoiceNote looks up the existing element, never inserts one`);
  ck(!s.includes("$('voice-note')?.replaceWith(voiceNotice())"), `${f}: old 3s replaceWith removed`);
  ck(/setTimeout\(\(\) => \{ waited = true; (refreshVoice|refresh)\(\); paintVoiceNote\(\); \}, 3000\);/.test(s), `${f}: 3s timer only fills the fixed bar in place`);
  ck(/\.replaceChildren\([^\n]*\); paintVoiceNote\(\);/.test(s), `${f}: each screen draw syncs the bar class after replaceChildren`);
  // no full render() inside the voice-state handlers
  const h = (s.match(/function refreshVoice\(\) \{[\s\S]*?\n\}/) || s.match(/function watchVoices\([\s\S]*?\n\}/) || [''])[0];
  ck(h.length > 0 && !/\brender\(\)/.test(h) && !/\bredraw\(\)/.test(h), `${f}: voiceschanged handler never redraws the page`);
  ck(h.includes('paintVoiceNote()'), `${f}: voiceschanged handler patches the notice only`);
  ck(s.includes('function voiceNotice() {\n  const text = voiceNoteText();'), `${f}: voiceNotice keeps the single source of its text`);
}

// behaviour check: the voice-note functions run against a minimal fake DOM (no element is ever inserted, only patched)
for (const f of PAGES) {
  const src = read(f);
  const m = src.match(/function voiceNoteText\(\) \{[\s\S]*?\n\}\nfunction voiceNotice\(\) \{[\s\S]*?\n\}\n[\s\S]*?function paintVoiceNote\(\) \{[\s\S]*?\n\}/);
  ck(!!m, `${f}: voice note functions extracted`);
  if (!m) continue;
  const el = { textContent: '', hidden: true };
  const cls = new Set();
  let inserted = false;
  const sandbox = {
    voiceState: 'unknown', waited: false,
    noVoice: () => sandbox.voiceState === 'none',
    h: (tag, props, ...kids) => ({ tag, props, kids }),
    document: {
      getElementById: id => id === 'voice-note' ? el : null,
      body: { classList: { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); } } },
      createElement: () => { inserted = true; return {}; }, appendChild: () => { inserted = true; },
    },
  };
  const api = vm.runInNewContext(m[0] + '; ({ voiceNoteText, voiceNotice, paintVoiceNote })', sandbox, { filename: f });
  api.paintVoiceNote();
  ck(el.hidden === true && el.textContent === '' && !cls.has('vn-open'), `${f}: nothing shown while the voice list is unknown`);
  sandbox.waited = true; api.paintVoiceNote();
  ck(el.hidden === false && /لم نجد قائمة أصوات/.test(el.textContent) && cls.has('vn-open'), `${f}: after 3s the fixed bar is filled in place`);
  sandbox.voiceState = 'ok'; sandbox.waited = false; api.paintVoiceNote();
  ck(el.hidden === true && el.textContent === '' && !cls.has('vn-open'), `${f}: voices arriving later clear the bar without redrawing`);
  sandbox.voiceState = 'none'; api.paintVoiceNote();
  ck(el.hidden === false && /لا يوجد صوت/.test(el.textContent), `${f}: no-voice message shown in the same bar`);
  ck(!inserted, `${f}: the notice is never inserted as a new node`);
  sandbox.voiceState = 'unknown'; sandbox.waited = false;
  const note = api.voiceNotice();
  ck(note.tag === 'p' && note.props.id === 'voice-note' && note.props.hidden === true, `${f}: voiceNotice still renders the hidden placeholder`);
}

// ── ٢) الخطوط: size-adjust + preload 600 واللاتيني ─────────────────────
const fc = read('fonts.css');
const fbLine = (fc.match(/@font-face\{font-family:'Plex AR Fallback';[^\n]*\}/) || [''])[0];
ck(fbLine.includes('size-adjust:106.9%'), 'fonts.css: Plex AR Fallback size-adjust 106.9%');
ck(fbLine.includes('ascent-override:108.5%;descent-override:41.5%'), 'fonts.css: fallback ascent/descent kept');
ck(/size-adjust 106\.9% = average Arabic letter advance in Plex AR 400 \(0\.637em/.test(fc), 'fonts.css: the 106.9% figure is documented with its measurement');
const PRE_PAGES = ['design-lab.html', 'design-lab-images.html', 'german.html', 'german-trainer.html', 'german-games.html', 'german-b1b2.html', 'english-exam.html', 'english-trainer.html', 'english-games.html'];
for (const f of PRE_PAGES) {
  const s = read(f);
  const link = s.indexOf('<link rel="stylesheet" href="/fonts.css">');
  for (const w of ['plex-ar-400', 'plex-ar-600', 'plex-ar-700', 'plex-lat-400', 'plex-lat-600', 'plex-lat-700']) {
    const tag = `<link rel="preload" href="/assets/fonts/${w}.woff2" as="font" type="font/woff2" crossorigin>`;
    const at = s.indexOf(tag);
    ck(at > link && link >= 0, `${f}: preloads ${w} after fonts.css`);
    ck(fs.existsSync(path.join(DIR, 'assets/fonts', w + '.woff2')), `asset exists: ${w}.woff2`);
  }
}

// ── ٣) صفحات الألمانية: فهرس مضمّن + جلب مبكر ──────────────────────────
const bare = s => s.normalize('NFC').match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) || [];
const wc = s => bare(s).length;
const jread = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const ruleMinutes = (g, L) => { const t = [...g.intro, ...g.head, ...g.rows.flat(), ...g.examples.flatMap(e => [e.de, e.ar]), ...g.mistakes.flatMap(m => [m.bad, m.good, m.why])].join(' '); const n = re => (t.match(re) || []).length; return n(/[\u0600-\u06ff]+/g) / 100 + n(/[A-Za-zÄÖÜäöüß]+/g) / (L[0] === 'b' ? 90 : 60) + Math.min(7, g.quiz.length + g.type.length) * 25 / 60; };

const G = read('german.html');
const gm = G.match(/const HOME_INDEX = (\{[\s\S]*?\});\n/);
ck(!!gm, 'german.html: HOME_INDEX embedded');
const HOME_INDEX = gm ? JSON.parse(gm[1]) : {};
ck(['a1', 'a2', 'b1', 'b2'].every(L => Array.isArray(HOME_INDEX[L]) && HOME_INDEX[L].length === 24), 'german.html: HOME_INDEX 24 lessons for each of the 4 levels');
// verify the embedded minutes against the JSON with the same formula as lessonMinutes()
for (const L of ['a1', 'b1']) {
  const les = jread(`german-lessons-${L}.json`).lessons;
  let gfile = null, pfile = null, decks = null;
  if (L[0] === 'b') { gfile = jread(`german-${L}-grammar.json`); pfile = jread(`german-${L}-practice.json`); decks = new Map(jread(`german-${L}-words.json`).decks.map(d => [d.id, d])); }
  for (const x of [les[0], les[5]]) {
    let coreLen, g, read, write;
    if (L[0] === 'a') { coreLen = x.core ? Math.min(x.core, x.words.length) : x.words.length; g = x.g; read = x.read; write = x.write; }
    else { const words = x.words.map(n => decks.get(x.deck).words.find(y => y.w === n)); coreLen = x.core === undefined ? words.length : Math.min(x.core, words.length); g = gfile.lessons.find(y => y.id === x.id); read = typeof x.read === 'string' ? pfile.reading.find(y => y.id === x.read) : x.read; write = typeof x.write === 'number' ? pfile.decks[x.deck].writing[x.write] : x.write; }
    const pace = L[0] === 'b' ? 60 : 40;
    const want = Math.round(3 + coreLen * .5 + ruleMinutes(g, L) + wc(read.text.join(' ')) / pace + 1.5 + wc(x.dlg.lines.map(y => y[1]).join(' ')) / pace + 3 + 5 + 2 + write.min / 12 + 4);
    const row = HOME_INDEX[L].find(r => r[0] === x.id);
    ck(row && row[1] === x.ar && row[2] === x.de && row[3] === want, `german.html: index row ${x.id} matches JSON (minutes ${want})`);
  }
}
ck(/if \(a === '' && HOME_INDEX\[L\]\) show\(homeFromIndex\(HOME_INDEX\[L\]\), '', false\);/.test(G), 'german.html: render draws the home from the index while DB is missing');
ck(G.includes("const mins = m => `نحو ${m} ${m <= 10 ? 'دقائق' : 'دقيقة'}`;"), 'german.html: skeleton formats minutes like minText()');
ck(G.includes("h('h2', {}, 'القسمان')") && G.includes('function homeFromIndex(rows)'), 'german.html: homeFromIndex mirrors homeScreen markup');
ck(G.includes('window.__pre') && /const pre = window\.__pre && window\.__pre\[name\];/.test(G), 'german.html: early fetch promises consumed by getFile');
ck(/<script>\/\* v1\.6\.8-r16: start fetching this level's JSON files/.test(G), 'german.html: early fetch script in head');

const B = read('german-b1b2.html');
const bm = B.match(/const HOME_DECKS = (\{[\s\S]*?\});\n/);
ck(!!bm, 'german-b1b2.html: HOME_DECKS embedded');
const HOME_DECKS = bm ? JSON.parse(bm[1]) : {};
for (const L of ['b1', 'b2']) {
  const w = jread(`german-${L}-words.json`);
  const rows = HOME_DECKS[L] || [];
  ck(rows.length === w.decks.length && rows.every((r, i) => r[0] === w.decks[i].id && r[1] === w.decks[i].ar && r[2] === w.decks[i].de && r[3] === w.decks[i].words.length), `${L}: HOME_DECKS matches words JSON`);
}
ck(/if \(a === '' && HOME_DECKS\[L\]\) show\(homeFromDecks\(HOME_DECKS\[L\]\), tab, false\);/.test(B), 'german-b1b2.html: render draws the home from the deck index');
ck(B.includes('function homeFromDecks(rows)') && /const pre = window\.__pre && window\.__pre\[name\];/.test(B), 'german-b1b2.html: skeleton + early fetch wired');

const GG = read('german-games.html');
const um = GG.match(/const HOME_UNITS = (\{[\s\S]*?\});\n/);
ck(!!um, 'german-games.html: HOME_UNITS embedded');
const HOME_UNITS = um ? JSON.parse(um[1]) : {};
const gamesJson = jread('german-games.json');
for (const L of ['a1', 'b1', 'b2']) {
  const w = L === 'a1' ? jread('german-a1a2-words.json') : jread(`german-${L}-words.json`);
  const stories = new Set((gamesJson.stories[L] || []).map(s => s.deck));
  const rows = HOME_UNITS[L] || [];
  ck(rows.length === w.decks.length && rows.every((r, i) => r[0] === w.decks[i].id && r[3] === w.decks[i].words.length && !!r[4] === stories.has(w.decks[i].id)), `${L}: HOME_UNITS matches words JSON and stories`);
}
ck(/if \(a === '' && HOME_UNITS\[L\]\) show\(homeFromUnits\(HOME_UNITS\[L\]\), tab, false\);/.test(GG), 'german-games.html: render draws the home from the unit index');
ck(GG.includes('function homeFromUnits(rows)') && /const pre = window\.__pre && window\.__pre\[name\];/.test(GG), 'german-games.html: skeleton + early fetch wired');
ck(GG.includes('Math.min(STEP, n - i)') && GG.includes('STEP = 10'), 'german-games.html: stub stations use the same STEP size');

// ── ٤) design-lab: أول رسم بعد loadSaved + badge بلا دفع ────────────────
const DL = read('design-lab.html');
ck(DL.includes('.pro .badge{position:absolute;top:2px;inset-inline-end:3px;'), 'design-lab: audit badge overlays the tab (no reflow in pro mode)');
ck(DL.includes('#obar.empty #oname{visibility:hidden}'), 'design-lab: empty tool name keeps its slot (visibility, not display)');
ck(DL.includes('let savedWait=false;'), 'design-lab: savedWait flag declared');
ck(DL.includes("const savedInIdb=(()=>{try{return localStorage.getItem(WHERE)==='idb';}catch(e){return false;}})();"), 'design-lab: detects an IndexedDB project synchronously');
ck(DL.includes('if(savedInIdb)savedWait=true;else bootDraw();'), 'design-lab: waits for loadSaved() before the first draw when the project is in IndexedDB');
ck(/function finishBoot\(\)\{ if\(!savedWait\)return; savedWait=false;[^\n]*render\(\);/.test(DL), 'design-lab: finishBoot draws once loadSaved() settles');
ck((DL.match(/finishBoot\(\);/g) || []).length >= 3, 'design-lab: finishBoot called on every loadSaved exit path');
ck(DL.includes("Promise.race([idb('readonly', st=>st.get('project')), new Promise(r=>setTimeout(()=>r(null), 2000))])"), 'design-lab: a hung IndexedDB read times out to the default draw (no blank stage)');
ck(DL.includes('ready:loadSaved().then(takeInbox)'), 'design-lab: ready still resolves after loadSaved()');

// ── ٥) sw.js: install متوازٍ أخف + JSON كاش أولاً ──────────────────────
const sw = read('sw.js');
new vm.Script(sw, { filename: 'sw.js' }); oks++; // syntax
ck(sw.includes('const INSTALL_POOL = 6;'), 'sw.js: install pool of 6');
ck(/await Promise\.all\(Array\.from\(\{ length: INSTALL_POOL \}, worker\)\);/.test(sw), 'sw.js: shell fetched by a pool of workers');
ck(/if \(await \(isFont\(u\) \? fc : c\)\.match\(u\)\) continue;/.test(sw), 'sw.js: assets already in this version cache are not downloaded again');
ck(sw.includes('await (isFont(u) ? fc : c).put(u, r.clone())'), 'sw.js: fonts still land in the fingerprinted cache');
ck(/const INSTALL_POOL = 6;/.test(sw) && !/for \(const u of SHELL\) \{/.test(sw), 'sw.js: old serial loop replaced');
const jsonBlock = (sw.match(/english-data-\(a1\|a2\|b1\|b2\|c1\|ex\)[\s\S]*?\n  \}\n/) || [''])[0];
ck(jsonBlock.includes('if (hit) return hit;') && jsonBlock.includes('const fresh = (async () => {'), 'sw.js: JSON served from cache first with a background refresh');
ck(sw.includes("FRAME_PAGES[url.pathname] && !/\\.json$/.test(url.pathname)"), 'sw.js: German JSON files bypass the frame-page handler and reach the cache-first JSON handler');
ck(jsonBlock.indexOf('if (hit) return hit;') > jsonBlock.indexOf('const fresh ='), 'sw.js: background refresh starts before the cached hit is returned');
const hash = crypto.createHash('sha256');
hash.update(fs.readFileSync(path.join(DIR, 'fonts.css')));
for (const f of fs.readdirSync(path.join(DIR, 'assets/fonts')).sort()) { hash.update(f); hash.update(fs.readFileSync(path.join(DIR, 'assets/fonts', f))); }
const wantVer = 'hatoomi-fonts-' + hash.digest('hex').slice(0, 16);
ck(sw.includes(`const FONTS_VER = '${wantVer}';`), `sw.js: FONTS_VER follows the new fonts.css (${wantVer})`);

// behaviour check: sw.js install runs a pool, skips what is already cached, and JSON is served from cache with a background refresh
{
  const listeners = {}; const store = {}; let fetched = [];
  const mkCache = n => { store[n] = store[n] || new Map(); return { match: async k => store[n].get(String(k)), put: async (k, v) => { store[n].set(String(k), v); } }; };
  const self = { location: { origin: 'https://x' }, addEventListener: (t, f) => { listeners[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const caches = { open: async n => mkCache(n), keys: async () => Object.keys(store), delete: async n => { delete store[n]; } };
  class Req { constructor(u) { this.url = typeof u === 'string' ? u : u.url; this.method = 'GET'; this.mode = 'cors'; } }
  let fakeFetchThrow = false;
  const fakeFetch = async req => { if (fakeFetchThrow) throw new Error('offline'); fetched.push(req.url || req); return { ok: true, status: 200, clone() { return this; }, text: async () => '{"v":1}', arrayBuffer: async () => new Uint8Array([1]).buffer }; };
  class Res { constructor(b, o) { this.body = b; this.status = (o && o.status) || 200; this.ok = this.status < 400; this.headers = o && o.headers; } clone() { return this; } text() { return String(this.body); } }
  const info = vm.runInNewContext(sw + ';({SHELL, SHELL_VER, FONTS_VER})', { self, caches, fetch: fakeFetch, Request: Req, Response: Res, URL, AbortController, setTimeout, clearTimeout, console, Promise });
  const ev = { waitUntil: p => { ev.p = p; } };
  listeners.install(ev);
  await ev.p;
  const cachedAll = info.SHELL.every(u => (store[info.SHELL_VER].has(u) || store[info.FONTS_VER].has(u)));
  ck(cachedAll && fetched.length === info.SHELL.length, 'sw.js behaviour: first install caches every shell asset');
  fetched = [];
  listeners.install(ev); await ev.p;
  ck(fetched.length === 0, 'sw.js behaviour: next install downloads nothing already cached');
  fetched = [];
  const req = new Req('https://x/german-lessons-a1.json'); let respP = null;
  listeners.fetch({ request: req, respondWith: p => { respP = p; } });
  const resp = await respP;
  ck(resp.status === 200 && store[info.SHELL_VER].has('/german-lessons-a1.json'), 'sw.js behaviour: JSON served from cache');
  await new Promise(r => setTimeout(r, 20));
  ck(fetched.length === 1, 'sw.js behaviour: one background refresh for the cached JSON');
  // first visit of a JSON never seen before: network response, then cached
  const req2 = new Req('https://x/german-lessons-b2.json'); let respP2 = null;
  listeners.fetch({ request: req2, respondWith: p => { respP2 = p; } });
  const resp2 = await respP2;
  ck(resp2.status === 200 && store[info.SHELL_VER].has('/german-lessons-b2.json'), 'sw.js behaviour: first visit stores the JSON in the cache');
  // offline with nothing cached: a JSON 503, not a crash
  store[info.SHELL_VER].delete('/german-lessons-med.json');
  const req3 = new Req('https://x/german-lessons-med.json'); let respP3 = null;
  fakeFetchThrow = true;
  listeners.fetch({ request: req3, respondWith: p => { respP3 = p; } });
  const resp3 = await respP3;
  ck(resp3.status === 503 && /OFFLINE/.test(resp3.body), 'sw.js behaviour: offline with no cached JSON returns the 503 JSON');
  fakeFetchThrow = false;
}

console.log(fails ? `❌ test_v1680_r16_perf: ${oks} ok, ${fails} fail` : `✅ test_v1680_r16_perf: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
