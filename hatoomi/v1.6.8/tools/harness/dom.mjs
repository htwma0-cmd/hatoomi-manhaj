// محاكاة DOM بلا متصفح: تشغيل سكربت التطبيق في Node + رسم 60+ شاشة والتقاط HTML/نص.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import vm from 'node:vm';
import { appScriptIndex } from './util.mjs';

function makeEl(id) {
  const cls = {
    _s: {},
    add(c) { String(c).split(/\s+/).filter(Boolean).forEach(x => { this._s[x] = 1; }); },
    remove(c) { String(c).split(/\s+/).forEach(x => { delete this._s[x]; }); },
    toggle(c, v) {
      if (v === undefined) { if (this._s[c]) delete this._s[c]; else this._s[c] = 1; }
      else if (v) this._s[c] = 1; else delete this._s[c];
    },
    contains(c) { return !!this._s[c]; },
  };
  return {
    id, value: '', innerHTML: '', textContent: '', style: { setProperty() {}, removeProperty() {}, getPropertyValue() { return ''; } },
    classList: cls, className: '',
    setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
    querySelector() { return null; }, querySelectorAll() { return []; },
    addEventListener() {}, removeEventListener() {}, remove() {}, appendChild() {}, insertBefore() {},
    closest() { return null; }, focus() {}, blur() {}, scrollIntoView() {}, getBoundingClientRect() { return { width: 390, height: 844, top: 0, left: 0, bottom: 844, right: 390 }; },
    children: [], dataset: {}, parentNode: null, firstChild: null,
  };
}

// v0.9-15: thenable متزامن — طلب /api/manhaj يُحَلّ فورًا داخل استدعاء .then
// فيجهز MANHAJ قبل رسم شاشات المنهج في الحزمة (بدل التقاط «جاري جلب المنهج…»).
function syncThenable(v, isErr) {
  const t = {
    then(onF, onR) {
      if (isErr) return onR ? syncThenable(onR(v)) : t;
      try {
        const out = onF ? onF(v) : v;
        return (out && typeof out.then === 'function') ? out : syncThenable(out);
      } catch (e) {
        return syncThenable(e, true);
      }
    },
    catch(onR) { return isErr && onR ? syncThenable(onR(v)) : t; },
    finally(fn) { if (!isErr) { try { fn(); } catch (e) {} } return t; },
  };
  return t;
}

export function createMockEnv() {
  const timers = { ids: new Set() };
  const origSetTimeout = globalThis.setTimeout;
  const origSetInterval = globalThis.setInterval;
  const origClearTimeout = globalThis.clearTimeout;
  const origClearInterval = globalThis.clearInterval;
  globalThis.setTimeout = (fn, ms, ...a) => { const id = origSetTimeout(fn, Math.min(Number(ms) || 0, 120), ...a); id.unref && id.unref(); timers.ids.add(id); return id; };
  globalThis.setInterval = (fn, ms, ...a) => { const id = origSetInterval(fn, Math.max(Number(ms) || 1000, 60000), ...a); id.unref && id.unref(); timers.ids.add(id); return id; };
  globalThis.clearTimeout = (id) => { timers.ids.delete(id); return origClearTimeout(id); };
  globalThis.clearInterval = (id) => { timers.ids.delete(id); return origClearInterval(id); };
  const els = {};
  const app = makeEl('app');
  const body = makeEl('body');
  const docEl = makeEl('documentElement');
  globalThis.window = globalThis;
  globalThis.document = {
    documentElement: docEl,
    head: makeEl('head'),
    body,
    querySelector(sel) {
      if (sel === '#app') return app;
      if (sel === 'meta[name=theme-color]') return null;
      if (els[sel]) return els[sel];
      if (typeof sel === 'string' && sel.startsWith('#')) return els[sel.slice(1)] || null;
      return null;
    },
    querySelectorAll() { return []; },
    getElementById(id) { if (id === 'app') return app; return els[id] || makeEl(id); },
    createElement() { return makeEl('el'); },
    createDocumentFragment() { return makeEl('frag'); },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    visibilityState: 'visible',
  };
  globalThis.localStorage = {
    _m: {},
    getItem(k) { return k in this._m ? this._m[k] : null; },
    setItem(k, v) { this._m[k] = String(v); },
    removeItem(k) { delete this._m[k]; },
    key(i) { return Object.keys(this._m)[i]; },
    get length() { return Object.keys(this._m).length; },
    clear() { this._m = {}; },
  };
  Object.defineProperty(globalThis, 'navigator', {
    value: {
      onLine: true, userAgent: 'node-harness', vibrate() {}, language: 'ar',
      serviceWorker: undefined, storage: undefined, clipboard: { writeText: async () => {} },
      mediaDevices: undefined, credentials: undefined,
    },
    configurable: true, writable: true,
  });
  const fetchImpl = async (u) => {
    u = String(u);
    const J = (o) => ({ ok: true, status: 200, json: async () => o, text: async () => JSON.stringify(o), arrayBuffer: async () => new ArrayBuffer(8), blob: async () => ({}) });
    if (u.includes('/api/quran/surahp/')) { const n = +u.split('/').pop(); return J({ code: 200, page: n * 2 }); }
    if (u.includes('/api/quran/ayahpage/')) return J({ code: 200, page: 42 });
    if (u.includes('/api/quran/page/')) return J({ code: 200, data: { number: 1, ayahs: [
      { number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 },
      { number: 2, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 },
    ] } });
    if (u.includes('/api/quran/words/')) return J({ code: 200, page: 1, verses: [{ k: '1:1', n: 1, s: 1, p: 1, w: [{ p: 1, t: 'بِسْمِ', e: 0 }, { p: 2, t: 'اللَّهِ', e: 0 }, { p: 3, t: 'الرَّحْمَٰنِ', e: 0 }, { p: 4, t: 'الرَّحِيمِ', e: 1 }] }] });
    if (u.includes('/api/quran/chapters')) return J({ code: 200, chapters: [
      { id: 1, name_arabic: 'الفاتحة', pages: [1, 1], verses_count: 7, revelation_place: 'makkah' },
      { id: 2, name_arabic: 'البقرة', pages: [2, 49], verses_count: 286, revelation_place: 'madinah' },
    ] });
    if (u.includes('/api/quran/tafsir')) return J({ code: 200, data: { text: 'تفسير تجريبي للآية: ' + 'كلمة '.repeat(400) + ' — انتهى.' } });
    if (u.includes('/api/quran/timings')) return J({ code: 200, data: {} });
    if (u.includes('/api/de')) { if (!globalThis.__hatoomiDe) return { ok: false, status: 503, json: async () => ({ code: 503 }) }; return J(globalThis.__hatoomiDe); }
    if (u.includes('/api/data')) { if (!globalThis.__hatoomiBundle) return { ok: false, status: 503, json: async () => ({ code: 503 }) }; return J(globalThis.__hatoomiBundle); }
    if (u.includes('/api/mk3d/')) return { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(8), blob: async () => ({}), headers: new Map() };
    if (u.includes('/api/version')) return J({ code: 200, build: 'harness' });
    return J({ code: 200, data: { text: 'x', page: 1 }, chapters: [], result: { title: 'x', authors: ['A'], journal: 'J', year: '2024' }, results: [] });
  };
  globalThis.fetch = (u) => {
    const us = String(u);
    if (us.includes('/api/manhaj')) {
      const data = globalThis.__hatoomiManhaj || { code: 200, data: {}, chapters: [] };
      const res = { ok: true, status: 200, json: () => syncThenable(data), text: async () => JSON.stringify(data), clone() { return res; } };
      return syncThenable(res);
    }
    return fetchImpl(u);
  };
  globalThis.location = { hostname: 'hatoomi.htwma0.workers.dev', origin: 'https://hatoomi.htwma0.workers.dev', href: 'https://hatoomi.htwma0.workers.dev/', reload() {}, protocol: 'https:' };
  globalThis.scrollTo = () => {};
  globalThis.caches = undefined;
  globalThis.addEventListener = () => {};
  globalThis.removeEventListener = () => {};
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};
  globalThis.setInterval = globalThis.setInterval;
  globalThis.performance = { now: () => 0 };
  globalThis.Image = function () {};
  globalThis.Blob = Blob; globalThis.URL = URL;
  globalThis.speechSynthesis = undefined;
  globalThis.SpeechSynthesisUtterance = undefined;
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  globalThis.IntersectionObserver = class { constructor() {} observe() {} disconnect() {} unobserve() {} };
  globalThis.requestIdleCallback = (fn) => 1;
  globalThis.cancelIdleCallback = () => {};
  globalThis.alert = () => {};
  globalThis.confirm = () => false;
  globalThis.prompt = () => null;
  const dispose = () => {
    for (const id of timers.ids) { try { origClearTimeout(id); } catch (e) {} try { origClearInterval(id); } catch (e) {} }
    timers.ids.clear();
    globalThis.setTimeout = origSetTimeout; globalThis.setInterval = origSetInterval;
    globalThis.clearTimeout = origClearTimeout; globalThis.clearInterval = origClearInterval;
  };
  return { app, els, docEl, body, timers, dispose };
}

function exportSnippet() {
  const names = [
    'state', 'store', 'H', 'render', 'renderHome', 'renderQuran', 'renderSettings', 'renderGerman',
    'renderResearch', 'renderManhajTab', 'renderTashmiTab', 'renderTafsirTab', 'renderProgressTab',
    'renderPinScreen', 'overlayHtml', 'navHtml', 'topbar', 'DEUI', 'MKX', 'DE', 'SECTIONS', 'SECSTATE',
    'DESIGN_LESSONS', 'DECK_LESSONS', 'NUTRI_LESSONS', 'YT_LINKS', 'SURAHS', 'AYAH_COUNTS', 'RECITERS',
    'TAFSIRS', 'CHAPTERS', 'renderSoon', 'renderDesign', 'renderDeck', 'renderNutri', 'renderSrs', 'srsAllCards', 'MANHAJ', 'MANHAJ_RT',
    'WG_STORIES', 'R_STAGES', 'R_PROMPTS', 'R_TEMPLATES', 'R_IMRAD', 'R_LIB', 'R_LEVELS', 'R_PAPERS', 'R_PLAN12', 'R_CHECKLISTS',
  ];
  const obj = names.map(n => `${n}: (typeof ${n} !== 'undefined' ? ${n} : undefined)`).join(', ');
  return `globalThis.__api = { ${obj} };`;
}

// يحقن سطر التصدير قبل استدعاء الإقلاع (أو قبل آخر })();) ثم يشغّل السكربتات
export function loadApp(target) {
  const html = fs.readFileSync(target.indexFile, 'utf8');
  // Inject the real manhaj data (manhaj.json.gz next to index.html) so manhaj screens are tested with content.
  try {
    const mhPath = path.join(target.dir, 'manhaj.json.gz');
    if (fs.existsSync(mhPath)) {
      const buf = fs.readFileSync(mhPath);
      const txt = (buf[0] === 0x1f && buf[1] === 0x8b) ? zlib.gunzipSync(buf).toString('utf8') : buf.toString('utf8');
      globalThis.__hatoomiManhaj = JSON.parse(txt);
    } else globalThis.__hatoomiManhaj = null;
  } catch (e) { globalThis.__hatoomiManhaj = null; }
  // v0.9-12: inject the external data assets (de.json.gz + data.json.gz) so screens render with real data
  try {
    const gzRead = (p) => { const b = fs.readFileSync(p); const t = (b[0] === 0x1f && b[1] === 0x8b) ? zlib.gunzipSync(b) : b; return JSON.parse(t.toString('utf8')); };
    const deP = path.join(target.dir, 'de.json.gz');
    const daP = path.join(target.dir, 'data.json.gz');
    if (fs.existsSync(deP) && fs.existsSync(daP)) {
      globalThis.__hatoomiData = { de: gzRead(deP), data: gzRead(daP) };
      globalThis.__hatoomiDe = globalThis.__hatoomiData.de;
      globalThis.__hatoomiBundle = globalThis.__hatoomiData.data;
    } else { globalThis.__hatoomiData = null; }
  } catch (e) { globalThis.__hatoomiData = null; }
  // v0.9-36: inject the delivered tajweed-content.json so the «الأحكام العلمية» screen renders with real content
  try {
    const tp = path.join(target.dir, 'tajweed-content.json');
    globalThis.__hatoomiTajweed = fs.existsSync(tp) ? JSON.parse(fs.readFileSync(tp, 'utf8')) : null;
  } catch (e) { globalThis.__hatoomiTajweed = null; }
  // v1.1.0: inject the delivered reciter-path.json so the «مسار القارئ» screen renders with real content
  try {
    const rp = path.join(target.dir, 'reciter-path.json');
    globalThis.__hatoomiReciter = fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')) : null;
  } catch (e) { globalThis.__hatoomiReciter = null; }
  const blocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(m => !/\bsrc\s*=/.test(m[1]) && !/type\s*=\s*["'](?!text\/javascript|module)/i.test(m[1]))
    // v1.6.8 (P1): desktop.js صار مُدمجًا في index.html — يُتخطّى تشغيله في المحاكي كما كان يُتخطّى وهو خارجي (src)
    .filter(m => !/\bid\s*=\s*["']desktopjs-inline["']/.test(m[1]))
    .map(m => m[2]);
  if (!blocks.length) throw new Error('no inline scripts found');
  const ai = appScriptIndex(blocks);
  let script = blocks[ai];
  const bootRe = /try\{ render\(\); \}catch\(e\)\{ if\(window\.__hatoomiBootError\) window\.__hatoomiBootError\(e\); else throw e; \}\n\}\)\(\);/;
  delete globalThis.__api;
  if (bootRe.test(script)) {
    script = script.replace(bootRe, `${exportSnippet()}\ntry{ render(); }catch(e){ if(window.__hatoomiBootError) window.__hatoomiBootError(e); else throw e; }\n})();`);
  } else {
    const k = script.lastIndexOf('})();');
    if (k < 0) throw new Error('cannot find app IIFE end to inject exports');
    script = script.slice(0, k) + exportSnippet() + '\n' + script.slice(k);
  }
  const env = createMockEnv();
  const ctx = vm.createContext(globalThis);
  let evalError = null;
  try {
    for (let i = 0; i < blocks.length; i++) {
      if (i === ai) continue;
      try { vm.runInContext(blocks[i], ctx, { filename: `boot_${i}.js` }); } catch (e) { /* كتل مساعدة قد تحتاج متصفحاً */ }
    }
    vm.runInContext(script, ctx, { filename: 'app.js' });
  } catch (e) {
    evalError = e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n') : String(e);
  }
  return { api: globalThis.__api, env, evalError, html, blocks, script };
}

export const SCREEN_NAMES = [];

export function screenDefs(A) {
  const defs = [];
  const add = (name, fn) => defs.push({ name, setup: fn });
  const s = A.state;
  add('pin', () => { s.unlocked = false; });
  add('home', () => { s.view = 'home'; });
  add('home-light', () => { s.view = 'home'; s.light = true; });
  add('quran-page', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.qmode = 'page'; });
  add('quran-text', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.qmode = 'text'; });
  add('quran-scroll', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.qmode = 'scroll'; });
  add('quran-tashmi', () => { s.view = 'quran'; s.qtab = 'tashmi'; });
  add('quran-tashmi-word', () => { s.view = 'quran'; s.qtab = 'tashmi'; s.tshWord = true; if (s.tashmi) { s.tashmi.on = false; } });
  add('quran-hifz', () => { s.view = 'quran'; s.qtab = 'hifz'; });
  add('quran-tafsir', () => { s.view = 'quran'; s.qtab = 'tafsir'; s.taf = s.taf || {}; s.taf.text = 'تفسير تجريبي ' + ('كلمة '.repeat(400)); s.taf.key = '2:255'; s.taf.loading = false; });
  add('quran-tafsir-loading', () => { s.view = 'quran'; s.qtab = 'tafsir'; s.taf = s.taf || {}; s.taf.loading = true; });
  add('quran-tafsir-error', () => { s.view = 'quran'; s.qtab = 'tafsir'; s.taf = s.taf || {}; s.taf.loading = false; s.taf.err = 'تعذّر الجلب'; s.taf.text = ''; });
  for (const st of ['tuhfat', 'jaz', 'sha', 'makharij', 'colors', 'refs', 'cards', 'usul', 'plan', 'mkharij']) {
    add(`quran-manhaj-${st}`, () => { s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = st; });
  }
  add('quran-manhaj-ahkam', () => { s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'ahkam'; if (A.H && A.H.ahkApply && globalThis.__hatoomiTajweed) A.H.ahkApply(globalThis.__hatoomiTajweed); });
  add('quran-manhaj-path', () => { s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'path'; if (A.H && A.H.recPathApply && globalThis.__hatoomiReciter) A.H.recPathApply(globalThis.__hatoomiReciter); });
  add('quran-menu', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.menuOpen = true; });
  add('quran-go', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.goOpen = true; });
  add('quran-index', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.indexOpen = true; });
  add('quran-pagesheet', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.pageSheet = true; });
  add('quran-ayahsheet', () => {
    s.view = 'quran'; s.qtab = 'mushaf'; s.qmode = 'page';
    const ay = (s.curPage && s.curPage.ayahs && s.curPage.ayahs[0]) || { number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 };
    s.sheet = ay;
  });
  add('quran-chromeless', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.chromeless = true; });
  add('quran-tajweed', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.tajweed = true; });
  add('quran-light', () => { s.view = 'quran'; s.qtab = 'mushaf'; s.light = true; });
  add('quran-progress', () => { s.view = 'quran'; s.qtab = 'progress'; });
  add('quran-hub', () => { s.view = 'quran'; s.qtab = 'hub'; s.page = 50; });
  add('quran-khatma', () => { s.view = 'quran'; s.qtab = 'khatma'; });
  add('sections', () => { s.view = 'sections'; });
  add('german-plan', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'plan'; });
  add('german-lesson', () => { s.view = 'german'; if (A.DEUI) { A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'over'; } });
  add('german-dict', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'dict'; });
  add('german-verbs', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'verbs'; });
  add('german-cards', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'cards'; });
  add('german-exam', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'exam'; });
  add('german-plan12', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'plan12'; });
  add('german-glossar', () => { s.view = 'german'; if (A.DEUI) { A.DEUI.view = 'glossar'; A.DEUI.glossar = 'A1'; } });
  add('german-sources', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'sources'; });
  add('german-abc', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'abc'; });
  add('german-trainer', () => { s.view = 'german'; if (A.DEUI) A.DEUI.view = 'trainer'; });
  add('german-lesson-vocab', () => { s.view = 'german'; if (A.DEUI) { A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'vocab'; } });
  add('german-lesson-refs', () => { s.view = 'german'; if (A.DEUI) { A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'refs'; } });
  add('german-lesson-plan', () => { s.view = 'german'; if (A.DEUI) { A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'plan'; } });
  add('german-lesson-hw', () => { s.view = 'german'; if (A.DEUI) { A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'hw'; } });
  add('german-lesson-grammar', () => { s.view = 'german'; if (A.DEUI) { A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'grammar'; } });
  for (const rt of ['learn', 'papers', 'plan', 'pico', 'lit', 'tools', 'library']) {
    add(`research-${rt}`, () => { s.view = 'research'; s.rtab = rt; });
  }
  add('research-tools-imrad', () => { s.view = 'research'; s.rtab = 'tools'; s.rtool = 'imrad'; });
  add('research-tools-quote', () => { s.view = 'research'; s.rtab = 'tools'; s.rtool = 'quote'; });
  add('research-tools-check', () => { s.view = 'research'; s.rtab = 'tools'; s.rtool = 'check'; });
  add('design', () => { s.view = 'design'; });
  add('design-lab', () => { s.view = 'design'; if (A.SECSTATE) A.SECSTATE.design.sub = 'lab'; });
  add('design-layout', () => { s.view = 'design'; if (A.SECSTATE) A.SECSTATE.design.sub = 'layout'; });
  add('srs', () => { s.view = 'srs'; });
  for (const sec of [null, 'appearance', 'reading', 'audio', 'notify', 'privacy', 'data', 'storage', 'rules', 'about']) {
    add(`settings-${sec || 'general'}`, () => { s.view = 'settings'; s.uiSec = sec; });
  }
  add('settings-dark', () => { s.view = 'settings'; s.uiSec = null; s.light = false; });
  add('soon', () => { s.view = 'soon'; });
  add('listen', () => { s.view = 'home'; s.vc = { open: true, listening: false, heard: '', interim: '', err: '', result: null }; });
  for (const cat of ['mkh', 'letters', 'noon', 'madd', 'quiz']) {
    add(`mkx-${cat}`, () => { s.view = 'quran'; s.qtab = 'manhaj'; s.mstage = 'makharij'; if (A.MKX) A.MKX.cat = cat; });
  }
  return defs;
}

const DEFAULT_DEUI = { view: 'plan', level: 'A1', lesson: null, tab: 'vocab', dictQ: '', dictLevel: '', verbIdx: 0, cards: null, cardIdx: 0, cardSide: false, cardLevel: '', exIdx: 0, exAns: {}, orderPick: [], orderWords: null, writeVal: '', quizIdx: 0, quizAns: {}, quizWords: null, quizPick: [], quizPickIdx: [], quizQ: -1, listenAns: {}, gramAns: {}, gramVal: {}, examLevel: 'A1', examAns: {}, planLevel: 'A1' };

export function runScreens(A, opts = {}) {
  const out = [];
  if (!A || !A.state) return out;
  const s = A.state;
  function reset() {
    s.unlocked = true; s.view = 'home'; s.qtab = 'mushaf'; s.qmode = 'page'; s.page = 1;
    s.sheet = null; s.pageSheet = false; s.indexOpen = false; s.indexQuery = ''; s.goOpen = false; s.menuOpen = false;
    s.chromeless = false; s.light = false; s.mstage = 'tuhfat'; s.mchap = null; s.rtab = 'path'; s.rtool = 'calc';
    s.taf = { s: 2, a: 255, text: '', key: null, loading: false, err: '', cache: {} };
    s.tajweed = false; s.uiSec = null; s.tshWord = false; s.vc = { open: false };
    if (typeof s.tashmi !== 'object' || !s.tashmi) s.tashmi = { on: false, rec: null, transcript: '', result: null, err: '', target: null };
    else { s.tashmi.on = false; s.tashmi.result = null; s.tashmi.err = ''; }
    s.curPage = { number: 1, ayahs: [
      { number: 1, numberInSurah: 1, surah: { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah' }, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', page: 1 },
      { number: 2, numberInSurah: 2, surah: { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah' }, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', page: 1 },
    ] };
    s.curWordsMap = { '1:1': [{ p: 1, t: 'بِسْمِ' }], '1:2': [{ p: 1, t: 'الْحَمْدُ' }] };
    s.wordMode = false;
    s.data = s.data || {};
    if (A.DEUI) Object.assign(A.DEUI, JSON.parse(JSON.stringify(DEFAULT_DEUI)));
    if (A.MKX) { A.MKX.cat = 'mkh'; A.MKX.sub = 0; A.MKX.letter = 0; A.MKX.noon = 0; A.MKX.madd = 0; A.MKX.cmp = { on: false }; }
    if (A.SECSTATE) for (const k of Object.keys(A.SECSTATE)) { A.SECSTATE[k].sub = 'lessons'; A.SECSTATE[k].sel = 0; }
  }
  const defs = screenDefs(A);
  // أول شاشة قفل (لا تحتاج مقابض إضافية)
  for (const d of defs) {
    reset();
    try {
      d.setup && d.setup();
    } catch (e) {
      out.push({ name: d.name, err: 'setup: ' + (e && e.message || e), html: '', text: '', bodyClass: '' });
      continue;
    }
    try {
      A.render();
    } catch (e) {
      out.push({ name: d.name, err: 'render: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e), html: '', text: '', bodyClass: '' });
      continue;
    }
    const bodyClass = Object.keys(globalThis.document.body.classList._s || {}).join(' ');
    out.push({ name: d.name, err: null, html: opts.keepHtml === false ? '' : (globalThis.document.querySelector('#app').innerHTML || ''), bodyClass });
  }
  return out;
}
