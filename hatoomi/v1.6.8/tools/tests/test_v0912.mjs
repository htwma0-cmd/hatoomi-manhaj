import fs from 'node:fs';
import zlib from 'node:zlib';
import vm from 'node:vm';
import path from 'node:path';
import { createMockEnv } from '../harness/dom.mjs';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const html = fs.readFileSync(DIR + '/index.html', 'utf8');
const blocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(m => m[2]);
const gzRead = (p) => { const b = fs.readFileSync(p); return JSON.parse(zlib.gunzipSync(b).toString('utf8')); };
const DE = gzRead(DIR + '/de.json.gz');
const DATA = gzRead(DIR + '/data.json.gz');
let fails = 0, oks = 0;
const ck = (cond, msg) => { if (cond) { oks++; } else { fails++; console.log('FAIL:', msg); } };
const realST = globalThis.setTimeout;
const wait = (ms) => new Promise(r => realST(r, ms));

function boot(mode) {
  globalThis.__hatoomiData = null;
  globalThis.__hatoomiDe = DE; globalThis.__hatoomiBundle = DATA;
  globalThis.__hatoomiManhaj = {};
  const env = createMockEnv();
  const origFetch = globalThis.fetch;
  globalThis.__fetchCalls = [];
  globalThis.fetch = async (u, opts) => {
    u = String(u);
    if (u.includes('/api/de')) { globalThis.__fetchCalls.push('de'); if (globalThis.__mode === 'fail') throw new Error('offline'); if (globalThis.__mode === 'http') return { ok: false, status: 500, json: async () => ({}) }; return { ok: true, status: 200, json: async () => DE }; }
    if (u.includes('/api/data')) { globalThis.__fetchCalls.push('data'); if (globalThis.__mode === 'fail') throw new Error('offline'); if (globalThis.__mode === 'http') return { ok: false, status: 500, json: async () => ({}) }; return { ok: true, status: 200, json: async () => DATA }; }
    return origFetch(u, opts);
  };
  const ctx = vm.createContext(globalThis);
  let script = blocks[blocks.length - 1];
  const bootRe = /try\{ render\(\); \}catch\(e\)\{ if\(window\.__hatoomiBootError\) window\.__hatoomiBootError\(e\); else throw e; \}\n\}\)\(\);/;
  const exp = `globalThis.__t = { get DE(){return DE;}, get YT(){return YT_LINKS;}, get DL(){return DESIGN_LESSONS;}, get RL(){return R_LEVELS;}, get RS(){return R_STAGES;}, get WG(){return WG_STORIES;}, get deS(){return HDATA_DE_STATE;}, get st(){return HDATA_DE_STATE;}, get daS(){return HDATA_D_STATE;}, get deE(){return HDATA_DE_ERR;}, get daE(){return HDATA_D_ERR;}, state, render, H, store, DEUI, deDictAll: (typeof deDictAll==='function'? deDictAll : null), renderGerman, renderResearch, DE_STORIES };`;
  if (bootRe.test(script)) script = script.replace(bootRe, exp + '\ntry{ render(); }catch(e){ throw e; }\n})();');
  else throw new Error('bootRe not found');
  try {
    for (let i = 0; i < blocks.length - 1; i++) vm.runInContext(blocks[i], ctx, { filename: 'boot.js' });
    vm.runInContext(script, ctx, { filename: 'app.js' });
  } catch (e) { console.log('EVAL ERR', e); fails++; return null; }
  return { env, api: globalThis.__t };
}

// 1) no injected data: starts with no DE, loading state, kicks fetch after first paint
globalThis.__mode = 'ok';
let b = boot('ok');
ck(b.api.DE === null, 'DE should be null at boot without injected data');
ck(b.api.DL === null, 'DESIGN_LESSONS null at boot');
ck(b.api.st === 'idle', 'de state idle at boot (got ' + b.api.st + ')');
b.api.state.unlocked = true; b.api.state.view = 'german';
b.api.render();
let appEl = b.env.app;
ck(String(appEl.innerHTML).includes('جارٍ تحميل'), 'german loading placeholder shown');
ck(String(appEl.innerHTML).includes('إعادة المحاولة') === false, 'no retry button while loading');
await wait(300);
ck(globalThis.__fetchCalls.includes('de') && globalThis.__fetchCalls.includes('data'), 'fetched de+data after paint: ' + JSON.stringify(globalThis.__fetchCalls));
ck(b.api.DE && b.api.DE.lessons.length === 33, 'DE loaded 33 lessons');
ck(b.api.st === 'ok' && b.api.daS === 'ok', 'states ok: ' + b.api.st + '/' + b.api.daE);
ck(b.api.DE.lessons[0].foto && b.api.DE.lessons[0].foto.scenes && b.api.DE.lessons[0].foto.scenes.length > 0, 'WG stories merged into DE lessons');
ck(b.api.DE_STORIES && Object.keys(b.api.DE_STORIES).length >= 24, 'DE_STORIES merged: ' + Object.keys(b.api.DE_STORIES || {}).length);
ck(b.api.DL && b.api.DL.length === 8 && !!b.api.DL[0].quiz, 'DESIGN_LESSONS loaded+quiz merged');
ck(b.api.YT && Object.keys(b.api.YT).length === 104, 'YT_LINKS loaded 104 keys: ' + Object.keys(b.api.YT || {}).length);
ck(b.api.RL && b.api.RL.length === 8 && b.api.RS.length === 7, 'research data loaded');
ck(typeof b.api.deDictAll === 'function' && b.api.deDictAll().length > 1000, 'DE_DICT built lazily: ' + (b.api.deDictAll ? b.api.deDictAll().length : 'n/a'));
ck(b.api.store.get('cache.deV1V', '') === 'v0.9-18', 'de cache version saved');
ck(b.api.store.get('cache.dataV1V', '') === 'v0.9-18', 'data cache version saved');
ck(b.api.store.get('cache.deV1', null) && b.api.store.get('cache.deV1', null).lessons.length === 33, 'de cached in localStorage');
ck(b.api.store.get('cache.dataV1', null) && b.api.store.get('cache.dataV1', null).design.length === 8, 'data cached in localStorage');
// german render now full
b.api.state.view = 'german'; b.api.render();
ck(String(appEl.innerHTML).includes('Netzwerk neu') && !String(appEl.innerHTML).includes('جارٍ تحميل'), 'german renders after load');
b.api.state.view = 'research'; b.api.render();
ck(String(appEl.innerHTML).includes('البحث العلمي') && String(appEl.innerHTML).includes('مسار الباحث'), 'research renders after load');
b.api.state.view = 'design'; b.api.render();
ck(String(appEl.innerHTML).includes('بيئة التصميم'), 'design renders after load');
b.env.dispose();

// 2) fetch failure -> error placeholder + retry works
globalThis.__mode = 'fail';
b = boot('fail');
b.api.state.unlocked = true; b.api.state.view = 'german'; b.api.render();
await wait(300);
ck(b.api.st === 'err', 'de state err on fetch failure: ' + b.api.st);
ck(b.api.deE.length > 0, 'de err message set: ' + b.api.deE);
appEl = b.env.app;
ck(String(appEl.innerHTML).includes('تعذّر تحميل'), 'german error placeholder shown');
ck(String(appEl.innerHTML).includes('إعادة المحاولة') && String(appEl.innerHTML).includes('H.reloadData()'), 'retry button shown');
globalThis.__mode = 'ok';
b.api.H.reloadData();
await wait(300);
ck(b.api.DE && b.api.DE.lessons.length === 33, 'retry loads DE');
ck(b.api.st === 'ok', 'state ok after retry');
ck(!String(b.env.app.innerHTML).includes('تعذّر تحميل'), 'error placeholder gone after retry');
b.env.dispose();

// 3) localStorage cache used first (no network wait): boot with cache present and fail mode
globalThis.__mode = 'fail';
b = boot('fail');
b.api.state.unlocked = true; b.api.state.view = 'german'; b.api.render();
await wait(300);
const callsBefore = globalThis.__fetchCalls.length;
b.api.store.set('cache.deV1V', 'v0.9-18'); b.api.store.set('cache.deV1', DE);
b.api.store.set('cache.dataV1V', 'v0.9-18'); b.api.store.set('cache.dataV1', DATA);
b.api.H.reloadData();
await wait(120);
ck(b.api.DE && b.api.DE.lessons.length === 33, 'cached DE loaded without network');
ck(globalThis.__fetchCalls.length === callsBefore, 'no extra fetch when cache is valid: ' + (globalThis.__fetchCalls.length - callsBefore));
ck(b.api.st === 'ok', 'state ok from cache: ' + b.api.st);
b.env.dispose();

// 4) static checks on assets/index
ck(!html.includes('data:image/webp;base64'), 'no base64 webp left in index.html');
for (const nm of ['cut','skin','ghost','fcut','fclose','fface','fopen','fghost','ffa','fwaw']) {
  ck(html.includes("'/api/mk3d/" + nm + "?v=v0.9-18'"), 'mk3d url referenced: ' + nm);
  const buf = fs.readFileSync(DIR + '/mk3d-' + nm + '.webp');
  ck(buf.slice(0,4).toString() === 'RIFF' && buf.slice(8,12).toString() === 'WEBP', 'valid webp ' + nm + ' (' + buf.length + ')');
}
ck(!html.includes('const DE = {'), 'inline DE literal removed');
ck(html.includes('let DE = null'), 'DE declared lazy');
ck(!html.includes('const R_LEVELS = ['), 'inline R_LEVELS removed');
ck(html.includes('/api/de?v=') && html.includes('/api/data?v='), 'DATA routes present');
ck((html.match(/<style\b/g) || []).length === 2, 'exactly 2 style blocks');

console.log('\nRESULT: ok=' + oks + ' fails=' + fails);
process.exit(fails ? 1 : 0);
