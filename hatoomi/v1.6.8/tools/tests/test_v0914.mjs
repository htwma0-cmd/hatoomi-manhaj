// اختبارات ٠.٩-١٥ — ٨١ رابطاً
import fs from 'node:fs';
import zlib from 'node:zlib';
import vm from 'node:vm';
import path from 'node:path';
import { createMockEnv } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const sw = fs.readFileSync(DIR + '/sw.js', 'utf8');
const workerFile = fs.readdirSync(DIR).filter(f => /^worker.*\.m?js$/.test(f)).sort((a, b) => Number((b.match(/v(\d+)/) || [])[1]) - Number((a.match(/v(\d+)/) || [])[1]))[0];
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
  globalThis.__hatoomiManhaj = {};
  const env = createMockEnv();
  const origFetch = globalThis.fetch;
  globalThis.__fetchCalls = [];
  const pending = [];
  globalThis.__pending = pending;
  globalThis.fetch = async (u, opts) => {
    u = String(u);
    if (u.includes('/api/de')) {
      globalThis.__fetchCalls.push('de');
      if (mode === 'hang') return new Promise((res) => pending.push(() => res({ ok: true, status: 200, json: async () => DE })));
      if (mode === 'fail') throw new Error('offline');
      return { ok: true, status: 200, json: async () => DE };
    }
    if (u.includes('/api/data')) {
      globalThis.__fetchCalls.push('data');
      if (mode === 'hang') return new Promise((res) => pending.push(() => res({ ok: true, status: 200, json: async () => DATA })));
      if (mode === 'fail' || mode === 'datafail') throw new Error('offline');
      return { ok: true, status: 200, json: async () => DATA };
    }
    return origFetch(u, opts);
  };
  const ctx = vm.createContext(globalThis);
  let script = blocks[blocks.length - 1];
  const bootRe = /try\{ render\(\); \}catch\(e\)\{ if\(window\.__hatoomiBootError\) window\.__hatoomiBootError\(e\); else throw e; \}\n\}\)\(\);/;
  const exp = `globalThis.__t = { get DE(){return DE;}, get YT(){return YT_LINKS;}, get deS(){return HDATA_DE_STATE;}, get dataS(){return HDATA_D_STATE;}, state, render, H, store, DEUI, MK3D, MKX };`;
  if (!bootRe.test(script)) throw new Error('bootRe not found');
  script = script.replace(bootRe, exp + '\ntry{ render(); }catch(e){ throw e; }\n})();');
  for (let i = 0; i < blocks.length - 1; i++) vm.runInContext(blocks[i], ctx, { filename: 'boot.js' });
  vm.runInContext(script, ctx, { filename: 'app.js' });
  return { env, api: globalThis.__t };
}

// 1) version strings + whats-new + worker features
ck(html.includes("const APP_VERSION = 'v0.9-18'"), 'APP_VERSION v0.9-18');
ck(html.includes('ما الجديد في ٠.٩-١٨'), 'whats-new row describes 0.9-14 fixes');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-18'"), 'SW SHELL_VER v0.9-18');
ck(sw.includes("APP_VER = 'v0.9-18'"), 'SW APP_VER v0.9-18');
ck(worker.includes("APP_VER='v0.9-18'"), 'worker APP_VER v0.9-18');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique: ' + new Set(arr).size + '/' + arr.length);
  ck(arr.includes('"v0.9-14-progress-ready"'), 'worker has progress-ready feature');
  ck(arr.includes('"v0.9-14-de-data-error"'), 'worker has de-data-error feature');
  ck(arr.includes('"v0.9-14-retry-failed-tex"'), 'worker has retry-failed-tex feature');
  ck(arr.includes('"v0.9-14-sw-no-retry-cache"'), 'worker has sw-no-retry-cache feature');
  ck(arr.includes('"v0.9-15-home-data-error"'), 'worker has home-data-error feature');
  ck(arr.includes('"v0.9-15-sw-clean-pages-retry"'), 'worker has sw-clean-pages-retry feature');
}

// 2) retryTex: only failed textures retried (static + dynamic)
ck(/if \(!old \|\| old\.failed\)\{/.test(html), 'retryTex condition is failed-only');
ck(!/if \(!old \|\| old\.failed \|\| !old\.ok\)\{/.test(html), 'old retryTex condition removed');

// 3) settings progress: … while pending, no ٠/٠; retry on fail
{
  const b = boot('hang', false);
  b.api.state.unlocked = true; b.api.state.view = 'settings'; b.api.state.uiSec = null; b.api.render();
  await wait(190);
  const out = String(b.env.app.innerHTML);
  ck(out.includes('تقدّم الأقسام'), 'settings shows progress group');
  ck(out.includes('…'), 'settings progress shows ellipsis while data pending');
  ck(!out.includes('٠/٠'), 'settings progress shows no ٠/٠ while data pending');
  ck(!out.includes('تعذّر تحميل'), 'no error text while still loading');
  // resolve data -> real numbers
  for (const f of globalThis.__pending.slice()) f();
  await wait(120);
  const after = String(b.env.app.innerHTML);
  ck(!after.includes('…'), 'settings progress ellipsis gone after data arrives');
  ck(after.includes('/٣٣'), 'settings shows real German total after data arrives');
  b.env.dispose();
}
{
  const b = boot('fail', false);
  b.api.state.unlocked = true; b.api.state.view = 'settings'; b.api.state.uiSec = null; b.api.render();
  await wait(150);
  const out = String(b.env.app.innerHTML);
  ck(out.includes('تعذّر تحميل'), 'settings shows load-failed message on error');
  ck(out.includes('H.reloadData()'), 'settings shows retry button on error');
  ck(!out.includes('٠/٠'), 'settings shows no ٠/٠ on error');
  b.env.dispose();
}

// 4) German lesson when /api/data fails alone (DE loaded): error + retry
{
  const b = boot('datafail', false);
  const A = b.api;
  A.state.unlocked = true; A.state.view = 'german'; A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'over'; A.render();
  await wait(220);
  const out = String(b.env.app.innerHTML);
  ck(A.dataS === 'err', 'data state err when /api/data fails alone: ' + A.dataS);
  ck(out.includes('تعذّر تحميل البيانات'), 'german lesson shows data load error');
  ck(out.includes('H.reloadData()'), 'german lesson shows retry button');
  ck(out.includes('Netzwerk') || out.includes('درس'), 'german lesson still rendered from DE');
  b.env.dispose();
}
{
  const b = boot('ok', true);
  const A = b.api;
  A.state.unlocked = true; A.state.view = 'german'; A.DEUI.view = 'lesson'; A.DEUI.lesson = 'a1_1'; A.DEUI.tab = 'over'; A.render();
  const out = String(b.env.app.innerHTML);
  ck(!out.includes('تعذّر تحميل البيانات'), 'no data error in german lesson when data loaded');
  b.env.dispose();
}

// 5) retryTex dynamic: only failed texture reloaded
{
  const env = createMockEnv();
  globalThis.__hatoomiData = { de: DE, data: DATA }; globalThis.__hatoomiManhaj = {};
  const imgs = [];
  class FakeImg { constructor() { this._src = ''; this.onload = null; this.onerror = null; imgs.push(this); } set src(v) { this._src = String(v); } get src() { return this._src; } }
  globalThis.Image = FakeImg;
  const elems = {};
  const wrap = { id: 'mk3dWrap', children: [], appendChild(c) { this.children.push(c); elems[c.id] = c; }, innerHTML: '' };
  elems['mk3dWrap'] = wrap;
  const ctx = vm.createContext(globalThis);
  let script = blocks[blocks.length - 1];
  const bootRe = /try\{ render\(\); \}catch\(e\)\{ if\(window\.__hatoomiBootError\) window\.__hatoomiBootError\(e\); else throw e; \}\n\}\)\(\);/;
  script = script.replace(bootRe, 'globalThis.__t = { state, render, H, MK3D, MKX, store };' + '\ntry{ render(); }catch(e){ throw e; }\n})();');
  for (let i = 0; i < blocks.length - 1; i++) vm.runInContext(blocks[i], ctx, { filename: 'boot.js' });
  vm.runInContext(script, ctx, { filename: 'app.js' });
  const A = globalThis.__t;
  document.getElementById = (id) => (id === 'mk3dWrap' || elems[id]) ? elems[id] : null;
  document.createElement = (tag) => {
    const el = { tag, id: '', className: '', innerHTML: '', style: {}, children: [], appendChild(c) { elems[c.id] = c; this.children.push(c); } };
    if (tag === 'img') return new FakeImg();
    return el;
  };
  const gl = new Proxy({}, { get(t, k) {
    if (k === 'getShaderParameter' || k === 'getProgramParameter') return () => true;
    if (k === 'getProgramInfoLog' || k === 'getShaderInfoLog') return () => '';
    if (k === 'getUniformLocation') return () => ({});
    if (k === 'getAttribLocation') return () => 0;
    if (k === 'createShader' || k === 'createProgram' || k === 'createBuffer' || k === 'createTexture') return () => ({});
    if (k === 'getExtension') return () => null;
    if (k === 'isContextLost') return () => false;
    if (k === 'canvas') return { width: 800, height: 900, clientWidth: 360, clientHeight: 400 };
    if (k === 'getParameter') return () => 1;
    return (...a) => {};
  } });
  const canvas = { id: 'mkCanvas', getContext: () => gl, addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 400 }), width: 360, height: 400, style: {}, focus() {} };
  const okInit = A.MK3D.init(canvas, null);
  ck(okInit, 'MK3D.init ok with fake GL');
  ck(imgs.length === 10, '10 texture images created: ' + imgs.length);
  // load 8 textures successfully, fail 2
  imgs.forEach((im, i) => { if (i !== 1 && i !== 4 && im.onload) im.onload(); });
  const f1 = imgs[1], f2 = imgs[4];
  for (let k = 0; k < 3; k++) {
    if (f1.onerror) f1.onerror();
    if (f2.onerror) f2.onerror();
    await wait(400);
  }
  const retriedImgs = imgs.filter(im => /[?&]retry=/.test(im.src));
  ck(retriedImgs.length === 2, 'failures attempted retries: exactly the 2 failed textures got retry= src (' + retriedImgs.length + ')');
  const before = imgs.length;
  A.H.mkx3dRetryTex();
  ck(imgs.length === before + 2, 'retryTex reloads only the 2 failed textures (before=' + before + ', after=' + imgs.length + ')');
  env.dispose();
}

// 6) SW: never caches &retry= URLs; normal API/pageimg still cached
{
  const stores = new Map();
  const keyOf = (req) => typeof req === 'string' ? new URL(req, 'https://hatoomi.htwma0.workers.dev/').href : req.url;
  const openStore = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return { put: async (req, res) => { m.set(keyOf(req), res); }, match: async (req) => { const v = m.get(keyOf(req)); return v ? v.clone() : undefined; }, keys: async () => [...m.keys()].map(u => ({ url: u })), delete: async (req) => { m.delete(keyOf(req)); return true; } };
  };
  const caches = { open: async (n) => openStore(n), keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) };
  const mkRes = (body, init) => ({ body, status: (init && init.status) || 200, ok: ((init && init.status) || 200) < 400, type: 'basic',
    clone() { return mkRes(body, { status: this.status }); }, text: async () => String(body), json: async () => JSON.parse(body) });
  let netMode = 'online';
  const net = async (req) => { const u = keyOf(req); if (netMode === 'offline') throw new Error('offline'); return mkRes('DATA:' + u, { status: 200 }); };
  const listeners = {};
  const self = { location: { origin: 'https://hatoomi.htwma0.workers.dev' }, addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const ctx = vm.createContext({ self, caches, fetch: net, Response: function (body, init) { return mkRes(body, init); }, Request: function (u) { this.url = typeof u === 'string' ? new URL(u, self.location.origin).href : u.url; }, URL, AbortController, setTimeout, clearTimeout, console, Promise });
  vm.runInContext(sw, ctx);
  const B = 'https://hatoomi.htwma0.workers.dev';
  async function fireFetch(url) {
    const req = { url, method: 'GET', mode: 'cors' };
    let responded = null;
    const ev = { request: req, respondWith: (p) => { responded = p; }, waitUntil: (p) => {} };
    for (const fn of listeners.fetch || []) fn(ev);
    if (!responded) return { passthrough: true };
    const res = await responded;
    return { status: res.status, ok: res.ok, body: res.body };
  }
  // online retry texture → not cached
  let r = await fireFetch(B + '/api/mk3d/cut?v=v0.9-18&retry=1');
  ck(r.status === 200, 'online retry texture fetched');
  const apiStore = await openStore('hatoomi-api-v1');
  ck(!(await apiStore.match(B + '/api/mk3d/cut?v=v0.9-18&retry=1')), 'retry texture URL is NOT cached');
  // normal texture IS cached
  r = await fireFetch(B + '/api/mk3d/cut?v=v0.9-18');
  ck(!!(await apiStore.match(B + '/api/mk3d/cut?v=v0.9-18')), 'normal texture URL is cached');
  // offline retry URL isn't served from cache
  netMode = 'offline';
  r = await fireFetch(B + '/api/mk3d/cut?v=v0.9-18&retry=1');
  ck(r.status === 503, 'offline retry URL gets 503 (not cached): ' + r.status);
  netMode = 'online';
  // page image with retry param not cached
  const pagesStore = await openStore('hatoomi-pages-v1');
  r = await fireFetch(B + '/api/quran/pageimg/50?v=v0.9-18&retry=1');
  ck(!(await pagesStore.match(B + '/api/quran/pageimg/50?v=v0.9-18&retry=1')), 'retry page image URL is NOT cached');
  r = await fireFetch(B + '/api/quran/pageimg/50?v=v0.9-18');
  ck(!!(await pagesStore.match(B + '/api/quran/pageimg/50?v=v0.9-18')), 'normal page image cached');
  // activate removes existing retry keys
  apiStore.put && await apiStore.put(B + '/api/mk3d/skin?v=v0.9-18&retry=2', mkRes('old'));
  const waits = [];
  for (const fn of listeners.activate || []) fn({ waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
  ck(!(await apiStore.match(B + '/api/mk3d/skin?v=v0.9-18&retry=2')), 'activate removes cached retry URL');
  ck(!!(await apiStore.match(B + '/api/mk3d/cut?v=v0.9-18')), 'activate keeps normal current texture key');
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
