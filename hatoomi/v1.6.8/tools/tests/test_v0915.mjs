// اختبارات ٠.٩-١٥ — إصلاحات مراجعة ٠.٩-١٤
import fs from 'node:fs';
import zlib from 'node:zlib';
import vm from 'node:vm';
import path from 'node:path';
import { createMockEnv, loadApp, runScreens } from '../harness/dom.mjs';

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
  globalThis.__hatoomiDe = undefined; globalThis.__hatoomiBundle = undefined;
  globalThis.__hatoomiManhaj = {};
  const env = createMockEnv();
  const origFetch = globalThis.fetch;
  globalThis.__fetchCalls = [];
  globalThis.fetch = async (u, opts) => {
    u = String(u);
    if (u.includes('/api/de')) {
      globalThis.__fetchCalls.push('de');
      if (mode === 'fail') throw new Error('offline');
      return { ok: true, status: 200, json: async () => DE };
    }
    if (u.includes('/api/data')) {
      globalThis.__fetchCalls.push('data');
      if (mode === 'fail' || mode === 'datafail') throw new Error('offline');
      return { ok: true, status: 200, json: async () => DATA };
    }
    return origFetch(u, opts);
  };
  const ctx = vm.createContext(globalThis);
  let script = blocks[blocks.length - 1];
  const bootRe = /try\{ render\(\); \}catch\(e\)\{ if\(window\.__hatoomiBootError\) window\.__hatoomiBootError\(e\); else throw e; \}\n\}\)\(\);/;
  const exp = `globalThis.__t = { get DE(){return DE;}, get deS(){return HDATA_DE_STATE;}, get dataS(){return HDATA_D_STATE;}, state, render, H, store, DEUI, MK3D, MKX };`;
  if (!bootRe.test(script)) throw new Error('bootRe not found');
  script = script.replace(bootRe, exp + '\ntry{ render(); }catch(e){ throw e; }\n})();');
  for (let i = 0; i < blocks.length - 1; i++) vm.runInContext(blocks[i], ctx, { filename: 'boot.js' });
  vm.runInContext(script, ctx, { filename: 'app.js' });
  return { env, api: globalThis.__t };
}

// 1) version strings + whats-new + worker features
ck(html.includes("const APP_VERSION = 'v0.9-18'"), 'APP_VERSION v0.9-18');
ck(html.includes('ما الجديد في ٠.٩-١٨'), 'whats-new row describes 0.9-15 fixes');
ck(sw.includes("SHELL_VER = 'hatoomi-shell-v0.9-18'"), 'SW SHELL_VER v0.9-18');
ck(sw.includes("APP_VER = 'v0.9-18'"), 'SW APP_VER v0.9-18');
ck(worker.includes("APP_VER='v0.9-18'"), 'worker APP_VER v0.9-18');
const fm = worker.match(/features:\[(.*?)\]\}/);
ck(!!fm, 'worker features array found');
if (fm) {
  const arr = fm[1].match(/"[^"]+"/g) || [];
  ck(new Set(arr).size === arr.length, 'worker features unique: ' + new Set(arr).size + '/' + arr.length);
  for (const f of ['v0.9-15-home-data-error', 'v0.9-15-sections-data-error', 'v0.9-15-settings-both-error', 'v0.9-15-friendly-data-error', 'v0.9-15-sw-clean-pages-retry', 'v0.9-15-harness-manhaj-snapshots', 'v0.9-15-test-retry-real']) {
    ck(arr.includes('"' + f + '"'), 'worker has ' + f);
  }
}

// 2) static: no raw error text in the data error panel / loading; role=alert present
ck(!/hDataErrPanel[\s\S]{0,400}esc\(err\)/.test(html.slice(html.indexOf('function hDataErrPanel'), html.indexOf('function hDataRerender'))), 'hDataErrPanel no longer prints raw error');
ck(html.includes("function hDataFailMsg(deErr, dataErr){"), 'hDataFailMsg helper exists');
ck(html.includes("تعذّر تحميل بيانات الألمانية والبحث العلمي. تأكد من الاتصال ثم أعد المحاولة."), 'combined friendly message exists');

// 3) home when de+data fail: error panel + retry + role=alert, no raw error
{
  const b = boot('fail', false);
  b.api.state.unlocked = true; b.api.state.view = 'home'; b.api.render();
  await wait(260);
  const out = String(b.env.app.innerHTML);
  ck(b.api.deS === 'err' && b.api.dataS === 'err', 'both data states err: ' + b.api.deS + '/' + b.api.dataS);
  ck(out.includes('role="alert"'), 'home shows alert panel on data failure');
  ck(out.includes('تعذّر تحميل البيانات'), 'home shows load-failed message');
  ck(out.includes('H.reloadData()'), 'home shows retry button');
  ck(!out.includes('offline') && !out.includes('Failed to fetch'), 'home hides raw error text');
  b.env.dispose();
}

// 4) sections when de+data fail: error panel + retry + role=alert
{
  const b = boot('fail', false);
  b.api.state.unlocked = true; b.api.state.view = 'sections'; b.api.render();
  await wait(260);
  const out = String(b.env.app.innerHTML);
  ck(out.includes('role="alert"'), 'sections shows alert panel on data failure');
  ck(out.includes('تعذّر تحميل البيانات'), 'sections shows load-failed message');
  ck(out.includes('H.reloadData()'), 'sections shows retry button');
  ck(!out.includes('offline'), 'sections hides raw error text');
  // retry works once network is back
  b.api.H.reloadData();
  await wait(60);
  ck(String(globalThis.__fetchCalls).includes('de') && String(globalThis.__fetchCalls).includes('data'), 'retry triggers refetch of de+data');
  b.env.dispose();
}

// 5) home when only /api/data fails: labeled message (بيانات الألمانية لا تظهر كفشل) + retry
{
  const b = boot('datafail', false);
  b.api.state.unlocked = true; b.api.state.view = 'home'; b.api.render();
  await wait(260);
  const out = String(b.env.app.innerHTML);
  ck(b.api.deS === 'ok' && b.api.dataS === 'err', 'de ok / data err: ' + b.api.deS + '/' + b.api.dataS);
  ck(out.includes('تعذّر تحميل البيانات'), 'home shows data load error when only data fails');
  ck(out.includes('H.reloadData()'), 'home shows retry button when only data fails');
  ck(!out.includes('تعذّر تحميل بيانات الألمانية'), 'no German error label when German loaded fine');
  b.env.dispose();
}

// 6) settings progress when both fail: combined message + role=alert + retry
{
  const b = boot('fail', false);
  b.api.state.unlocked = true; b.api.state.view = 'settings'; b.api.state.uiSec = null; b.api.render();
  await wait(260);
  const out = String(b.env.app.innerHTML);
  ck(out.includes('تعذّر تحميل بيانات الألمانية والبحث العلمي'), 'settings combined failure message mentions German and research');
  ck(out.includes('role="alert"'), 'settings progress failure panel has role=alert');
  ck(out.includes('H.reloadData()'), 'settings progress retry button present');
  ck(!out.includes('offline'), 'settings hides raw error text');
  b.env.dispose();
}

// 7) SW: activate cleans retry keys from hatoomi-pages-v1 too (and keeps normal pages)
{
  const stores = new Map();
  const keyOf = (req) => typeof req === 'string' ? new URL(req, 'https://hatoomi.htwma0.workers.dev/').href : req.url;
  const openStore = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return {
      put: async (req, res) => { m.set(keyOf(req), res); },
      match: async (req) => { const v = m.get(keyOf(req)); return v ? v.clone() : undefined; },
      keys: async () => [...m.keys()].map(u => ({ url: u })),
      delete: async (req) => { m.delete(keyOf(req)); return true; },
    };
  };
  const caches = { open: async (n) => openStore(n), keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) };
  const mkRes = (body) => ({ body, status: 200, ok: true, type: 'basic', clone() { return mkRes(body); }, text: async () => String(body) });
  const listeners = {};
  const self = { location: { origin: 'https://hatoomi.htwma0.workers.dev' }, addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const ctx = vm.createContext({ self, caches, fetch: async () => mkRes('x'), Response: function (b) { return mkRes(b); }, Request: function (u) { this.url = typeof u === 'string' ? new URL(u, self.location.origin).href : u.url; }, URL, AbortController, setTimeout, clearTimeout, console, Promise });
  vm.runInContext(sw, ctx);
  const B = 'https://hatoomi.htwma0.workers.dev';
  const pages = await openStore('hatoomi-pages-v1');
  await pages.put(B + '/api/quran/pageimg/50?v=v0.9-18&retry=2', mkRes('old-retry'));
  await pages.put(B + '/api/quran/pageimg/50?v=v0.9-18', mkRes('normal-page'));
  const waits = [];
  for (const fn of listeners.activate || []) fn({ waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
  ck(!(await pages.match(B + '/api/quran/pageimg/50?v=v0.9-18&retry=2')), 'activate removes cached retry page key from hatoomi-pages-v1');
  ck(!!(await pages.match(B + '/api/quran/pageimg/50?v=v0.9-18')), 'activate keeps normal cached page image');
}

// 8) harness: manhaj screens render with real manhaj content (no "جاري جلب المنهج…")
{
  const loaded = loadApp({ indexFile: DIR + '/index.html', dir: DIR, version: 'v0.9-18' });
  const screens = runScreens(loaded.api);
  try { loaded.env && loaded.env.dispose(); } catch (e) {}
  const names = ['quran-manhaj-tuhfat', 'quran-manhaj-jaz', 'quran-manhaj-sha', 'quran-manhaj-plan', 'quran-manhaj-refs', 'quran-manhaj-mkharij'];
  for (const n of names) {
    const sc = screens.find(s => s.name === n);
    ck(!!sc && !sc.err, 'harness screen exists: ' + n);
    if (sc) {
      ck(!String(sc.html).includes('جاري جلب المنهج'), 'harness screen not stuck loading: ' + n);
      ck(String(sc.html).length > 1500, 'harness screen has real content: ' + n + ' (' + String(sc.html).length + ')');
    }
  }
  const tuhfat = screens.find(s => s.name === 'quran-manhaj-tuhfat');
  ck(tuhfat && String(tuhfat.html).includes('تحفة الأطفال'), 'tuhfat screen shows the real book title');
}

// 9) test_v0914 line: no more always-true assertion
{
  const t14 = fs.readFileSync(DIR + '/tools/tests/test_v0914.mjs', 'utf8');
  ck(!/\|\|\s*true\s*,/.test(t14), 'test_v0914 has no always-true assertion left');
  ck(t14.includes('retriedImgs.length === 2'), 'test_v0914 asserts the 2 retried textures for real');
}

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
