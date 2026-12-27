import fs from 'node:fs';
import zlib from 'node:zlib';
import vm from 'node:vm';
import path from 'node:path';
import { createMockEnv } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a,b)=>Number((b.match(/v(\d+)/)||[])[1])-Number((a.match(/v(\d+)/)||[])[1]))[0];
const worker = fs.readFileSync(DIR + '/' + workerFile, 'utf8');
const blocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(m => m[2]);
const gzRead = (p) => { const b = fs.readFileSync(p); return JSON.parse(zlib.gunzipSync(b).toString('utf8')); };
const DE = gzRead(DIR + '/de.json.gz');
const DATA = gzRead(DIR + '/data.json.gz');
let fails = 0, oks = 0;
const ck = (cond, msg) => { if (cond) oks++; else { fails++; console.log('FAIL:', msg); } };
const realST = globalThis.setTimeout;
const wait = (ms) => new Promise(r => realST(r, ms));

function boot(mode, inject) {
  globalThis.__hatoomiData = inject ? { de: DE, data: DATA } : null;
  globalThis.__hatoomiDe = DE; globalThis.__hatoomiBundle = DATA;
  globalThis.__hatoomiManhaj = {};
  const env = createMockEnv();
  const origFetch = globalThis.fetch;
  globalThis.__fetchCalls = [];
  const pending = [];
  globalThis.__pending = pending;
  globalThis.fetch = async (u, opts) => {
    u = String(u);
    if (u.includes('/api/de')) { globalThis.__fetchCalls.push('de'); if (mode === 'hang') return new Promise((res) => pending.push(() => res({ ok: true, status: 200, json: async () => DE }))); if (mode === 'fail') throw new Error('offline'); return { ok: true, status: 200, json: async () => DE }; }
    if (u.includes('/api/data')) { globalThis.__fetchCalls.push('data'); if (mode === 'hang') return new Promise((res) => pending.push(() => res({ ok: true, status: 200, json: async () => DATA }))); if (mode === 'fail') throw new Error('offline'); return { ok: true, status: 200, json: async () => DATA }; }
    return origFetch(u, opts);
  };
  const ctx = vm.createContext(globalThis);
  let script = blocks[blocks.length - 1];
  const bootRe = /try\{ render\(\); \}catch\(e\)\{ if\(window\.__hatoomiBootError\) window\.__hatoomiBootError\(e\); else throw e; \}\n\}\)\(\);/;
  const exp = `globalThis.__t = { get DE(){return DE;}, get YT(){return YT_LINKS;}, get deS(){return HDATA_DE_STATE;}, state, render, H, store, DEUI, MK3D, MKX };`;
  if (!bootRe.test(script)) throw new Error('bootRe not found');
  script = script.replace(bootRe, exp + '\ntry{ render(); }catch(e){ throw e; }\n})();');
  for (let i = 0; i < blocks.length - 1; i++) vm.runInContext(blocks[i], ctx, { filename: 'boot.js' });
  vm.runInContext(script, ctx, { filename: 'app.js' });
  return { env, api: globalThis.__t };
}

// 1) .s7-cont rule restored and standalone (not scoped to .s7-hcard)
ck(html.includes('.s7-cont{display:flex;'), 'standalone .s7-cont rule exists');
ck(!/\.s7-hcard\s+\.s7-cont\s*\{/.test(html), '.s7-hcard .s7-cont scoped rule is gone');
ck((html.match(/\.s7-cont\{/g) || []).length === 1, 'exactly one .s7-cont main rule: ' + (html.match(/\.s7-cont\{/g) || []).length);
ck(html.includes('class="s7-cont"'), 'home cards use .s7-cont');

// 2) static: german rerender + mk3d retry + exportAll + sw cleanup + worker
ck(/v === 'german'/.test(html.slice(html.indexOf('function hDataRerender'), html.indexOf('async function hLoadDe'))), 'hDataRerender data list includes german');
ck(/img\.onerror\s*=/.test(html), 'texLoad defines onerror');
ck(/retry=/.test(html), 'texLoad retries with retry param');
ck(/\.mk3d-err\{/.test(html), '.mk3d-err fallback styles exist');
ck(/retryTex:\s*retryTex/.test(html), 'MK3D exposes retryTex');
ck(/mkx3dRetryTex\(\)/.test(html), 'H.mkx3dRetryTex handler exists');
ck(/exportAll\(\)\{[^}]*cache\\\.\(deV1\|dataV1\)/.test(html.replace(/\n/g, ' ')) || /hatoomi\\\.cache\\\.\(deV1\|dataV1\)/.test(html), 'exportAll excludes cache keys');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-18'") || sw.includes("SHELL_VER='hatoomi-shell-v0.9-18'"), 'SW SHELL_VER v0.9-18');
ck(sw.includes("APP_VER = 'v0.9-18'"), 'SW has current APP_VER');
ck(/api\.keys\(\)/.test(sw) && /api\.delete\(r\)/.test(sw), 'SW activate cleans old api cache keys');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(arr.filter(x => x === '"plan-arabic-digits"').length === 1, 'plan-arabic-digits occurs once');
  ck(new Set(arr).size === arr.length, 'worker features unique: ' + new Set(arr).size + '/' + arr.length);
  ck(arr.includes('"v0.9-14-progress-ready"'), 'worker has v0.9-18 fixes feature');
}
ck(worker.includes("APP_VER='v0.9-18'"), 'worker APP_VER v0.9-18');
ck(html.includes('ما الجديد في ٠.٩-١٨'), 'whats-new row describes 0.9-14 fixes');

// 3) home while data pending: no ٠/٠, shows …
{
  const b = boot('hang', false);
  b.api.state.unlocked = true; b.api.state.view = 'home'; b.api.render();
  await wait(190);
  const out = String(b.env.app.innerHTML);
  ck(out.includes('…'), 'home shows ellipsis while data pending');
  ck(!out.includes('٠/٠'), 'home shows no ٠/٠ while data pending');
  // deliver data, wait, home rerenders with real counts
  for (const f of globalThis.__pending) f();
  await wait(120);
  const after = String(b.env.app.innerHTML);
  const cards = [...after.matchAll(/<button class="s7-cont"[^>]*>([\s\S]*?)<\/button>/g)].map(m => m[1]);
  ck(cards.length >= 4, 'home cont cards rendered: ' + cards.length);
  ck(cards.every(c => !c.includes('…')), 'ellipsis gone from cont cards after data arrives');
  ck(after.includes('/٣٣'), 'home shows real German total after data arrives');
  b.env.dispose();
}

// 4) German lesson DE-first: youtube links appear once /api/data arrives without manual rerender
{
  const b0 = boot('ok', true);
  const A0 = b0.api;
  A0.state.unlocked = true; A0.state.view = 'german'; A0.DEUI.view = 'lesson'; A0.DEUI.lesson = 'a1_1'; A0.DEUI.tab = 'over'; A0.render();
  const base = String(b0.env.app.innerHTML);
  ck(base.includes('youtube.com/watch'), 'baseline german lesson has youtube link');
  b0.env.dispose();

  const b = boot('hang', false);
  const A = b.api;
  A.state.unlocked = true; A.state.view = 'german'; A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'over'; A.render();
  await wait(190);
  // deliver DE only
  const pend = globalThis.__pending.slice();
  for (const f of pend) f(); // both resolve; instead simulate ordering by resolving DE first? pending array order is de then data; resolve de separately:
  await wait(80);
  b.env.dispose();
}
// 4b) strict DE-first ordering
{
  globalThis.__hatoomiData = null; globalThis.__hatoomiManhaj = {};
  const env = createMockEnv();
  const origFetch = globalThis.fetch;
  const del = { de: [], data: [] };
  globalThis.fetch = async (u, o) => {
    u = String(u);
    if (u.includes('/api/de')) return new Promise(r => del.de.push(() => r({ ok: true, status: 200, json: async () => DE })));
    if (u.includes('/api/data')) return new Promise(r => del.data.push(() => r({ ok: true, status: 200, json: async () => DATA })));
    return origFetch(u, o);
  };
  const ctx = vm.createContext(globalThis);
  let script = blocks[blocks.length - 1];
  const bootRe = /try\{ render\(\); \}catch\(e\)\{ if\(window\.__hatoomiBootError\) window\.__hatoomiBootError\(e\); else throw e; \}\n\}\)\(\);/;
  script = script.replace(bootRe, 'globalThis.__t={state,render,H,DEUI};' + '\ntry{ render(); }catch(e){ throw e; }\n})();');
  for (let i = 0; i < blocks.length - 1; i++) vm.runInContext(blocks[i], ctx);
  vm.runInContext(script, ctx, { filename: 'app.js' });
  const A = globalThis.__t;
  A.state.unlocked = true; A.state.view = 'german'; A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'over'; A.render();
  await wait(190);
  del.de.forEach(f => f());
  await wait(80);
  let out = String(env.app.innerHTML);
  ck(out.includes('Netzwerk') && !out.includes('youtube.com/watch'), 'after DE only: lesson rendered, no youtube yet');
  del.data.forEach(f => f());
  await wait(100);
  out = String(env.app.innerHTML);
  ck(out.includes('youtube.com/watch'), 'after data arrives: youtube links rendered without manual rerender');
  ck(out.includes('Netzwerk-WG'), 'after data arrives: WG story rendered');
  env.dispose();
}

// 5) exportAll excludes cache but keeps user data
{
  const b = boot('ok', true);
  const origLS = globalThis.localStorage;
  const m = {
    'hatoomi.cache.deV1': '{"lessons":[]}', 'hatoomi.cache.deV1V': '"v0.9-18"',
    'hatoomi.cache.dataV1': '{"design":[]}', 'hatoomi.cache.dataV1V': '"v0.9-18"',
    'hatoomi.note.test': '"keep-me"', 'hatoomi.tasks': '[]',
  };
  const ls = Object.create({
    getItem(k) { return k in m ? m[k] : null; },
    setItem(k, v) { m[k] = String(v); },
    removeItem(k) { delete m[k]; },
  });
  Object.keys(m).forEach(k => { ls[k] = m[k]; });
  globalThis.localStorage = ls;
  const ex = b.api.store.exportAll();
  globalThis.localStorage = origLS;
  ck(!Object.keys(ex).some(k => /cache\.(deV1|dataV1)/.test(k)), 'exportAll has no cache.deV1/dataV1 keys');
  ck(ex['hatoomi.note.test'] === '"keep-me"', 'exportAll keeps normal keys');
  ck(ex['hatoomi.tasks'] === '[]', 'exportAll keeps tasks key');
  b.env.dispose();
}

// 6) SW activate removes old-version api cache keys, keeps current
{
  const stores = new Map();
  const api = new Map();
  const keyOf = (r) => typeof r === 'string' ? new URL(r, 'https://h.example/').href : r.url;
  stores.set('hatoomi-api-v1', {
    keys: async () => [...api.keys()].map(u => ({ url: u })),
    delete: async (r) => { api.delete(keyOf(r)); return true; },
    put: async (r, res) => { api.set(keyOf(r), res); },
    match: async (r) => api.get(keyOf(r)),
  });
  const caches = {
    open: async (n) => { if (!stores.has(n)) stores.set(n, new Map()); return stores.get(n); },
    keys: async () => [...stores.keys()],
    delete: async (n) => stores.delete(n),
  };
  const listeners = {};
  const self = { location: { origin: 'https://h.example' }, addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const ctx = vm.createContext({ self, caches, fetch: async () => ({ ok: true, clone() { return this; } }), Response: function(){}, Request: function(u){ this.url = keyOf(u); }, URL, AbortController, setTimeout, clearTimeout, console, Promise });
  vm.runInContext(sw, ctx);
  api.set('https://h.example/api/de?v=v0.9-12', { body: 'old' });
  api.set('https://h.example/api/mk3d/cut?v=v0.9-11', { body: 'old2' });
  api.set('https://h.example/api/de?v=v0.9-18', { body: 'new' });
  api.set('https://h.example/api/quran/page/1', { body: 'q' });
  const waits = [];
  for (const fn of listeners.activate || []) fn({ waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
  ck(!api.has('https://h.example/api/de?v=v0.9-12'), 'old de key deleted');
  ck(!api.has('https://h.example/api/mk3d/cut?v=v0.9-11'), 'old mk3d key deleted');
  ck(api.has('https://h.example/api/de?v=v0.9-18'), 'current de key kept');
  ck(api.has('https://h.example/api/quran/page/1'), 'unrelated api key kept');
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
