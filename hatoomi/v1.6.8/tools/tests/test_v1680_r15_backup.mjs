// اختبارات v1.6.8-r15 — إصلاح فجوات النسخ الاحتياطي والاستعادة (دفعة ٣ · 27 ديسمبر 2026):
// (أ) التصدير يشمل مفاتيح hatoomi-german*/hatoomi-english* ومخازن IndexedDB الأربعة (السكرتير · daily-tasks · وسائط البطاقات · مختبر التصميم).
// (ب) الاستعادة بتحقق: غلاف {app, version, exportedAt, ls, idb} + قراءة النسخ القديمة بلا غلاف · رفض النوع/الشكل/الإصدار الخاطئ ·
//     منع hatoomi.sync والرموز السرية · لقطة قبلية + تراجع عند فشل وسط الحفظ · حذف المفاتيح الغائبة عند الاستبدال (ودمج للنسخ القديمة).
// (ج) لقطة تلقائية دوّارة (آخر ٣) لبيانات التطبيق الرئيسية في IDB hatoomi-backup + استعادتها وتراجع الاستيراد.
// (د) تنظيف الكاش القديم بعد ترقية الإصدار + store.migrate لا يحذف القديم إن فشل الحفظ + مسح hatoomi-german.v1 بعد الترحيل في german.html.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
let fails = 0, oks = 0;
const ck = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL:', m); } };

// ---------- استخراج الكود الحقيقي من index.html (بلا تعديل) ----------
const html = read('index.html');
const appVersion = (html.match(/const APP_VERSION = '([^']+)'/) || [])[1];
const storeBlock = (() => {
  const a = html.indexOf('const store = {');
  const b = html.indexOf('store.migrate();', a);
  if (a < 0 || b < 0) return '';
  return html.slice(a, b + 'store.migrate();'.length);
})();
const keyRuleBlock = (() => {
  const a = html.indexOf('/* v1.6.8-r15: backup key rules');
  const b = html.indexOf('const DATA = {', a);
  return a < 0 || b < 0 ? '' : html.slice(a, b);
})();
const hbBlock = (() => {
  const a = html.indexOf('var HB = (function(){');
  const b = html.indexOf('/* <<< HB-BLOCK */', a);
  return a < 0 || b < 0 ? '' : html.slice(a, b + '/* <<< HB-BLOCK */'.length);
})();
const cacheBlock = (() => {
  const a = html.indexOf('function hCacheGet(kind){');
  const b = html.indexOf('function hApplyWgStories(){', a);
  return a < 0 || b < 0 ? '' : html.slice(a, b);
})();

ck(!!appVersion, 'index.html: APP_VERSION readable');
ck(storeBlock.includes('migrate(){') && storeBlock.includes('exportAll(){'), 'index.html: store block extracted');
ck(keyRuleBlock.includes('function hbKeyAllowed(k)'), 'index.html: hbKeyAllowed rule block extracted');
ck(hbBlock.includes('var HB = (function(){') && hbBlock.includes('/* <<< HB-BLOCK */'), 'index.html: HB block extracted');
ck(cacheBlock.includes('function hCacheLoadIdb(){'), 'index.html: hCache block extracted');

// ---------- شيم localStorage + IndexedDB في Node ----------
function makeLS({ quota = 8 * 1024 * 1024 } = {}) {
  const m = new Map();
  const ls = {
    _quota: quota,
    _size(k, v) { let t = 0; for (const [kk, vv] of m) if (kk !== k) t += kk.length + vv.length; return t + k.length + v.length; },
    getItem(k) { k = String(k); return m.has(k) ? m.get(k) : null; },
    setItem(k, v) {
      k = String(k); v = String(v);
      if (this._size(k, v) > this._quota) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; }
      m.set(k, v);
    },
    removeItem(k) { m.delete(String(k)); },
    clear() { m.clear(); },
    key(i) { return [...m.keys()][i] ?? null; },
    get length() { return m.size; },
    _map: m,
  };
  return new Proxy(ls, {
    ownKeys() { return [...m.keys()]; },
    getOwnPropertyDescriptor(t, k) {
      if (m.has(k)) return { enumerable: true, configurable: true, value: m.get(k) };
      return Object.getOwnPropertyDescriptor(t, k);
    },
  });
}

function makeIDB({ failPut = false } = {}) {
  const dbs = new Map();
  const later = fn => setTimeout(fn, 0);
  const clone = v => (v === undefined ? undefined : structuredClone(v));
  const shim = {
    _dbs: dbs,
    open(name, ver) {
      const r = {};
      later(() => {
        let db = dbs.get(name);
        let upgraded = false;
        const want = ver === undefined ? 1 : ver;
        if (!db) { db = { ver: want, stores: new Map() }; dbs.set(name, db); upgraded = true; }
        else if (db.ver < want) { db.ver = want; upgraded = true; }
        const storeNames = {
          contains: n => db.stores.has(n),
          item: i => [...db.stores.keys()][i] ?? null,
          get length() { return db.stores.size; },
        };
        const dbObj = {
          name, version: db.ver,
          objectStoreNames: storeNames,
          createObjectStore(n, opts) {
            if (db.stores.has(n)) throw new Error('store exists ' + n);
            db.stores.set(n, { keyPath: opts && opts.keyPath ? opts.keyPath : null, data: new Map() });
            return {};
          },
          close() {},
          transaction(names, mode) {
            const list = [].concat(names);
            const work = {};
            let failed = false, failErr = null, finished = false;
            const tx = {
              oncomplete: null, onerror: null, onabort: null,
              abort() { failed = true; },
              objectStore(n) {
                if (!db.stores.has(n)) throw new Error('no store ' + n);
                const st = db.stores.get(n);
                if (mode === 'readwrite' && !work[n]) work[n] = new Map(st.data);
                const map = mode === 'readwrite' ? work[n] : st.data;
                return {
                  getAll() { const q = {}; later(() => { q.result = [...map.values()].map(clone); q.onsuccess && q.onsuccess(); }); return q; },
                  getAllKeys() { const q = {}; later(() => { q.result = [...map.keys()]; q.onsuccess && q.onsuccess(); }); return q; },
                  get(k) { const q = {}; later(() => { q.result = map.has(k) ? clone(map.get(k)) : undefined; q.onsuccess && q.onsuccess(); }); return q; },
                  put(val, k) {
                    if (mode !== 'readwrite') throw new Error('readonly');
                    if (failPut) { failed = true; failErr = new Error('QuotaExceededError'); failErr.name = 'QuotaExceededError'; throw failErr; }
                    let key = k;
                    if (st.keyPath) {
                      if (!val || typeof val !== 'object' || val[st.keyPath] === undefined || val[st.keyPath] === null) {
                        const e = new Error('DataError'); e.name = 'DataError'; failed = true; throw e;
                      }
                      key = val[st.keyPath];
                    }
                    if (key === undefined) throw new Error('DataError');
                    map.set(key, clone(val));
                    return {};
                  },
                  clear() { map.clear(); return {}; },
                  delete(k) { map.delete(k); return {}; },
                };
              },
            };
            // request callbacks are queued after this line; complete on the next turn so they run first (as in real IDB)
            later(() => later(() => {
              if (finished) return;
              finished = true;
              if (failed) { tx.onerror && tx.onerror({ target: tx, error: failErr }); tx.onabort && tx.onabort(); return; }
              if (mode === 'readwrite') for (const n in work) db.stores.get(n).data = work[n];
              tx.oncomplete && tx.oncomplete();
            }));
            return tx;
          },
        };
        r.result = dbObj;
        r.error = null;
        if (upgraded) { try { r.onupgradeneeded && r.onupgradeneeded(); } catch (e) { r.onerror && r.onerror(e); return; } }
        r.onsuccess && r.onsuccess();
      });
      return r;
    },
  };
  return shim;
}

function makeEnv({ quota, failPut, failIndexedDB = false, existingLS = null, existingIDB = null } = {}) {
  const localStorage = existingLS || makeLS({ quota });
  const indexedDB = failIndexedDB ? null : (existingIDB || makeIDB({ failPut }));
  const noop = () => 0;
  const ctx = vm.createContext({
    localStorage, indexedDB,
    window: { indexedDB, addEventListener() {} },
    document: { addEventListener() {}, visibilityState: 'visible' },
    console, Promise, JSON, Object, Array, String, Number, Math, Error, Date, Map, Set, Uint8Array,
    Blob, btoa, atob, isFinite, isNaN, parseInt, structuredClone,
    setTimeout: () => 0, setInterval: () => 0, clearTimeout: () => {}, clearInterval: () => {},
  });
  // script has a top-level function hbKeyAllowed used later; store block hoists fine within same vm script
  vm.runInContext(`const APP_VERSION = ${JSON.stringify(appVersion || 'v1.6.8')};`, ctx);
  vm.runInContext(storeBlock + '\n' + keyRuleBlock, ctx);
  vm.runInContext(hbBlock, ctx);
  vm.runInContext(cacheBlock, ctx);
  return ctx;
}
const run = (ctx, code) => vm.runInContext(code, ctx);

function seedLS(ctx, map) { for (const [k, v] of Object.entries(map)) ctx.localStorage.setItem(k, v); }
function dumpLS(ctx) { const o = {}; for (const k of Object.keys(ctx.localStorage)) o[k] = ctx.localStorage.getItem(k); return o; }
function seedStore(idb, dbName, storeName, keyPath, entries) {
  let db = idb._dbs.get(dbName);
  if (!db) { db = { ver: 0, stores: new Map() }; idb._dbs.set(dbName, db); } /* ver 0: the next open(name, 1) runs onupgradeneeded and fills the page's own schema, like a DB its page created */
  if (!db.stores.has(storeName)) db.stores.set(storeName, { keyPath: keyPath || null, data: new Map() });
  const m = db.stores.get(storeName).data;
  for (const [k, v] of entries) m.set(k, v);
}
function storeData(idb, dbName, storeName) {
  const db = idb._dbs.get(dbName);
  if (!db || !db.stores.has(storeName)) return null;
  return db.stores.get(storeName).data;
}

// ============================================================
// أ) التصدير الشامل
// ============================================================
{
  const ctx = makeEnv();
  const ls = {
    'hatoomi.tasks': JSON.stringify([{ text: 'مراجعة البقرة', done: false, at: '2026-12-27T10:00', id: 't1' }]),
    'hatoomi.page': '42',
    'hatoomi.srs': JSON.stringify({ 'q:2:255': { due: '2026-12-28', iv: 3, ef: 2.5 } }),
    'hatoomi.ayahNotes': JSON.stringify({ '2:255': 'آية الكرسي' }),
    'hatoomi.u9_theme': '"dark"',
    'hatoomi.pinhash': JSON.stringify({ salt: 's', hash: 'h' }),
    'hatoomi.bio': JSON.stringify({ cred: 'x' }),
    'hatoomi.nativeBioPriv': JSON.stringify({ key: 'k' }),
    'hatoomi.sync': JSON.stringify({ code: 'HAT-XYZ', key: 'secret' }),
    'hatoomi._modAt': '1700000000',
    'hatoomi.cache.deV1': JSON.stringify({ lessons: [1] }),
    'hatoomi.cache.dataV1V': '"v1.6.8"',
    'hatoomi.designlab.project': JSON.stringify({ pages: [] }),
    'hatoomi.designlab.autos': JSON.stringify([{ at: 1, s: '{}' }]),
    'hatoomi.designlab.ping': '1',
    'hatoomi-german.v1': JSON.stringify({ v: 1, level: 'a1', cards: {} }),
    'hatoomi-german.theme': 'dark',
    'hatoomi-german-trainer.v1': JSON.stringify({ seen: 5 }),
    'hatoomi-german-games.v1': JSON.stringify({ goal: 30 }),
    'hatoomi-german-b1b2.v1': JSON.stringify({ cards: { a: 1 } }),
    'hatoomi-english-trainer.v1': JSON.stringify({ units: {} }),
    'hatoomi-english-exam.v1': JSON.stringify({ runs: [] }),
    'hatoomi-english-games.v1': JSON.stringify({ days: {} }),
    'hatoomi-english-data.a1': JSON.stringify({ big: true }),
  };
  seedLS(ctx, ls);
  let blob = new Blob([new Uint8Array([1, 2, 3, 4, 250])], { type: 'audio/webm' });
  seedStore(ctx.indexedDB, 'hatoomi-secretary', 'inbox', 'id', [['i1', { id: 'i1', text: 'اتصل بالدكتور', at: '2026-12-27T09:00' }]]);
  seedStore(ctx.indexedDB, 'hatoomi-secretary', 'files', 'id', [['f1', { id: 'f1', owner: 'i1', name: 'تسجيل.webm', type: 'audio/webm', size: 5, blob }]]);
  seedStore(ctx.indexedDB, 'hatoomi-secretary', 'kv', null, [['settings', { version: 1, currency: 'ريال' }]]);
  seedStore(ctx.indexedDB, 'hatoomi-secretary', 'snaps', 'id', [['2026-12-26', { id: '2026-12-26', at: '2026-12-26T23:00', json: '{"a":1}' }]]);
  seedStore(ctx.indexedDB, 'hatoomi-daily-tasks', 'tasks', 'id', [['d1', { id: 'd1', title: 'دفع الفاتورة', date: '2026-12-28' }]]);
  seedStore(ctx.indexedDB, 'hatoomi-daily-tasks', 'files', 'id', [['df1', { id: 'df1', taskId: 'd1', name: 'صورة.jpg', type: 'image/jpeg', size: 3, blob: new Blob([new Uint8Array([9, 8, 7])], { type: 'image/jpeg' }) }]]);
  seedStore(ctx.indexedDB, 'hatoomi-cards-media', 'media', 'id', [['m1', { id: 'm1', name: 'a.png', type: 'image/png', blob: new Blob([new Uint8Array([5, 6])], { type: 'image/png' }) }]]);
  seedStore(ctx.indexedDB, 'hatoomi-designlab', 'kv', null, [['project', '{"pages":[],"name":"مشروعي"}'], ['fonts', []]]);

  const built = await run(ctx, 'HB.build()');
  const env = built.data;
  ck(env.app === 'hatoomi-backup', 'export: app marker hatoomi-backup');
  ck(env.version === (appVersion || 'v1.6.8'), 'export: version = APP_VERSION');
  ck(typeof env.exportedAt === 'string' && !isNaN(Date.parse(env.exportedAt)), 'export: exportedAt ISO');
  ck(!!env.ls && !!env.idb, 'export: has ls and idb sections');
  ck(env.ls['hatoomi-german.v1'] && env.ls['hatoomi-german-trainer.v1'] && env.ls['hatoomi-german-games.v1'] && env.ls['hatoomi-german-b1b2.v1'], 'export: German hyphen keys included');
  ck(env.ls['hatoomi-german.theme'] === 'dark', 'export: hatoomi-german.theme included as raw value');
  ck(env.ls['hatoomi-english-trainer.v1'] && env.ls['hatoomi-english-exam.v1'] && env.ls['hatoomi-english-games.v1'], 'export: English hyphen keys included');
  ck(!('hatoomi-english-data.a1' in env.ls), 'export: english-data cache excluded');
  ck(!('hatoomi.cache.deV1' in env.ls) && !('hatoomi.cache.dataV1V' in env.ls), 'export: cache keys excluded');
  ck(!('hatoomi.sync' in env.ls) && !('hatoomi.pinhash' in env.ls) && !('hatoomi.bio' in env.ls) && !('hatoomi.nativeBioPriv' in env.ls) && !('hatoomi._modAt' in env.ls), 'export: secrets excluded (sync/pinhash/bio/nativeBioPriv/_modAt)');
  ck(env.ls['hatoomi.tasks'] && env.ls['hatoomi.page'] === '42' && env.ls['hatoomi.srs'] && env.ls['hatoomi.ayahNotes'], 'export: main app keys included verbatim');
  ck('hatoomi.designlab.project' in env.ls, 'export: design lab project key included');
  ck(!('hatoomi.designlab.autos' in env.ls) && !('hatoomi.designlab.ping' in env.ls), 'export: design lab autos/ping excluded');
  ck(!!env.idb['hatoomi-secretary'] && !!env.idb['hatoomi-secretary'].inbox && !!env.idb['hatoomi-secretary'].files && !!env.idb['hatoomi-secretary'].kv && !!env.idb['hatoomi-secretary'].snaps, 'export: secretary IDB stores included');
  ck(!!env.idb['hatoomi-daily-tasks'] && env.idb['hatoomi-daily-tasks'].tasks.length === 1 && env.idb['hatoomi-daily-tasks'].files.length === 1, 'export: daily-tasks IDB stores included');
  ck(!!env.idb['hatoomi-cards-media'] && env.idb['hatoomi-cards-media'].media.length === 1, 'export: cards media IDB included');
  ck(!!env.idb['hatoomi-designlab'] && env.idb['hatoomi-designlab'].kv.length === 2, 'export: design lab IDB kv included');
  const secretEntry = env.idb['hatoomi-secretary'].files.find(e => e.k === 'f1');
  ck(secretEntry && secretEntry.v.blob && secretEntry.v.blob.__hbBlob === 1 && secretEntry.v.blob.t === 'audio/webm', 'export: Blob encoded as {__hbBlob,t,d}');
  ck(secretEntry.v.blob.d === Buffer.from([1, 2, 3, 4, 250]).toString('base64'), 'export: Blob bytes base64 exact');
  const text = JSON.stringify(env);
  ck(text.length > 0 && !/__proto__/.test(text), 'export: envelope is JSON-serializable');
  const kvEntry = env.idb['hatoomi-secretary'].kv.find(e => e.k === 'settings');
  ck(kvEntry && kvEntry.k === 'settings' && kvEntry.v.currency === 'ريال', 'export: out-of-line key (kv) preserved');
  // legacy store.exportAll still exists and returns the same ls scope
  const legacyLs = run(ctx, 'store.exportAll()');
  ck(legacyLs['hatoomi-german-trainer.v1'] && !legacyLs['hatoomi.sync'] && !legacyLs['hatoomi.pinhash'], 'store.exportAll: uses hbKeyAllowed scope (language keys in, secrets out)');
}

// ============================================================
// أ + ب) رحلة كاملة: تصدير ← نص ← استيراد على جهاز جديد
// ============================================================
{
  const ctxA = makeEnv();
  const seed = {
    'hatoomi.tasks': JSON.stringify([{ text: 'مهمة عربية — الفاتحة', done: false, at: '2026-12-27T10:00', id: 't1' }]),
    'hatoomi.page': '77',
    'hatoomi.srs': JSON.stringify({ 'q:2:255': { due: '2026-12-30', iv: 4, ef: 2.6 } }),
    'hatoomi.ayahNotes': JSON.stringify({ '2:255': 'ملاحظة على آية الكرسي' }),
    'hatoomi.bookmarks': JSON.stringify([{ page: 77, at: '2026-12-27', note: 'وقفة' }]),
    'hatoomi-german.v1': JSON.stringify({ v: 1, level: 'a2', cards: { 'a1.01.hallo': { ef: 2.5 } } }),
    'hatoomi-german.theme': 'light',
    'hatoomi-german-trainer.v1': JSON.stringify({ seen: 12, ok: 9 }),
    'hatoomi-english-exam.v1': JSON.stringify({ runs: [{ at: 1, score: 80 }] }),
  };
  seedLS(ctxA, seed);
  seedStore(ctxA.indexedDB, 'hatoomi-secretary', 'tasks', 'id', [['s1', { id: 's1', title: 'اجتماع بكرة ٧', at: '2026-12-27T08:00', done: false }]]);
  seedStore(ctxA.indexedDB, 'hatoomi-secretary', 'files', 'id', [['f1', { id: 'f1', owner: 's1', name: 'ملف.pdf', type: 'application/pdf', size: 4, blob: new Blob([new Uint8Array([10, 20, 30, 40])], { type: 'application/pdf' }) }]]);
  seedStore(ctxA.indexedDB, 'hatoomi-secretary', 'kv', null, [['settings', { version: 1, workStart: '10:00' }]]);
  seedStore(ctxA.indexedDB, 'hatoomi-daily-tasks', 'notes', 'id', [['n1', { id: 'n1', text: 'ملاحظة يومية', updatedAt: '2026-12-27' }]]);
  seedStore(ctxA.indexedDB, 'hatoomi-cards-media', 'media', 'id', [['m1', { id: 'm1', name: 'x.png', type: 'image/png', blob: new Blob([new Uint8Array([1, 1, 1])], { type: 'image/png' }) }]]);
  seedStore(ctxA.indexedDB, 'hatoomi-designlab', 'kv', null, [['project', '{"name":"غلاف","pages":[]}']]);

  const built = await run(ctxA, 'HB.build()');
  const text = JSON.stringify(built.data);

  // ctxB: device with other data and the wrong types of secrets
  const ctxB = makeEnv();
  seedLS(ctxB, {
    'hatoomi.page': '5',
    'hatoomi.oldKey': '"stale"',
    'hatoomi.pinhash': JSON.stringify({ keep: 'me' }),
    'hatoomi.sync': JSON.stringify({ keep: 'sync' }),
    'hatoomi.bio': JSON.stringify({ keep: 'bio' }),
  });
  seedStore(ctxB.indexedDB, 'hatoomi-secretary', 'inbox', 'id', [['old', { id: 'old', text: 'قديم' }]]);
  const parsed = run(ctxB, `HB.parse(${JSON.stringify(text)})`);
  ck(parsed.ok === true, 'roundtrip: parse accepts the exported envelope');
  ck(parsed.mode === 'replace', 'roundtrip: envelope uses replace mode');
  ck(parsed.counts.ls === Object.keys(built.data.ls).length, 'roundtrip: ls count matches export');
  ck(parsed.counts.idb > 4, 'roundtrip: idb record count > 4');
  const applied = await run(ctxB, `HB.apply(HB.parse(${JSON.stringify(text)}))`);
  ck(applied.ok === true && applied.nLs === Object.keys(built.data.ls).length, 'roundtrip: apply ok, all ls keys written');
  ck(applied.removed >= 1, 'roundtrip: keys absent from backup removed (hatoomi.oldKey)');
  ck(ctxB.localStorage.getItem('hatoomi.oldKey') === null, 'roundtrip: stale key gone after replace');
  ck(ctxB.localStorage.getItem('hatoomi.page') === '77', 'roundtrip: page restored (number)');
  ck(JSON.parse(ctxB.localStorage.getItem('hatoomi.tasks'))[0].text === 'مهمة عربية — الفاتحة', 'roundtrip: Arabic text intact');
  ck(ctxB.localStorage.getItem('hatoomi-german.theme') === 'light', 'roundtrip: german theme restored raw');
  ck(JSON.parse(ctxB.localStorage.getItem('hatoomi.srs'))['q:2:255'].due === '2026-12-30', 'roundtrip: srs relations/dates intact');
  ck(ctxB.localStorage.getItem('hatoomi.pinhash') === JSON.stringify({ keep: 'me' }), 'roundtrip: pinhash untouched');
  ck(ctxB.localStorage.getItem('hatoomi.sync') === JSON.stringify({ keep: 'sync' }), 'roundtrip: sync untouched');
  ck(ctxB.localStorage.getItem('hatoomi.bio') === JSON.stringify({ keep: 'bio' }), 'roundtrip: bio untouched');
  const secInbox = storeData(ctxB.indexedDB, 'hatoomi-secretary', 'inbox');
  ck(secInbox && secInbox.size === 0, 'roundtrip: secretary inbox replaced (old record gone)');
  const secTasks = storeData(ctxB.indexedDB, 'hatoomi-secretary', 'tasks');
  ck(secTasks && secTasks.get('s1').title === 'اجتماع بكرة ٧', 'roundtrip: secretary task restored');
  const secFiles = storeData(ctxB.indexedDB, 'hatoomi-secretary', 'files');
  const f = secFiles.get('f1');
  ck(f && f.blob instanceof Blob && f.blob.type === 'application/pdf', 'roundtrip: secretary attachment restored as Blob');
  const fBytes = new Uint8Array(await f.blob.arrayBuffer());
  ck(fBytes.length === 4 && fBytes[0] === 10 && fBytes[3] === 40, 'roundtrip: attachment bytes exact');
  ck(storeData(ctxB.indexedDB, 'hatoomi-secretary', 'kv').get('settings').workStart === '10:00', 'roundtrip: secretary kv restored');
  ck(storeData(ctxB.indexedDB, 'hatoomi-daily-tasks', 'notes').get('n1').text === 'ملاحظة يومية', 'roundtrip: daily-tasks note restored');
  const cards = storeData(ctxB.indexedDB, 'hatoomi-cards-media', 'media').get('m1');
  ck(cards && cards.blob instanceof Blob && cards.blob.size === 3, 'roundtrip: cards media Blob restored');
  ck(storeData(ctxB.indexedDB, 'hatoomi-designlab', 'kv').get('project') === '{"name":"غلاف","pages":[]}', 'roundtrip: lab project restored');
}

// ============================================================
// ب) رفض الملفات غير الصالحة / غير المتوافقة / الأنواع الخاطئة
// ============================================================
{
  const ctx = makeEnv();
  const good = ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00.000Z","ls":{"hatoomi.page":"9"},"idb":{}}'];
  const bads = [
    ['not json', 'ليس JSON'],
    ['[]', 'شكل غير متوقع'],
    ['{"app":"hatoomi-cards","v":1,"notes":[]}', 'ليس نسخة احتياطية'],
    ['{"app":"hatoomi-backup","exportedAt":"2026-12-27T12:00:00Z","ls":{},"idb":{}}', 'بلا رقم إصدار'],
    ['{"app":"hatoomi-backup","version":"1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{},"idb":{}}', 'بلا رقم إصدار'],
    ['{"app":"hatoomi-backup","version":"v2.0.0","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.page":"1"},"idb":{}}', 'غير متوافق'],
    ['{"app":"hatoomi-backup","version":"v1.9.0","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.page":"1"},"idb":{}}', 'أحدث'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","ls":{"hatoomi.page":"1"},"idb":{}}', 'بلا تاريخ'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","idb":{}}', 'بلا بيانات'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.tasks":"\\"مرحبا\\""},"idb":{}}', 'نوع المفتاح hatoomi.tasks'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.page":"\\"x\\""},"idb":{}}', 'نوع المفتاح hatoomi.page'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.srs":"[]"},"idb":{}}', 'نوع المفتاح hatoomi.srs'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi-german.theme":"blue"},"idb":{}}', 'ثيم الألمانية'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.u9_theme":"{broken"},"idb":{}}', 'JSON'],
    ['{"hatoomi.tasks":"\\"مرحبا\\""}', 'نوع المفتاح hatoomi.tasks'],
    ['{"hello":"world"}', 'لا يحتوي بيانات'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.page":"1"},"idb":{"hatoomi-secretary":{"inbox":"x"}}}', 'سجلات inbox'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.page":"1"},"idb":{"hatoomi-secretary":{"files":[{"k":"f","v":{"__hbBlob":1,"t":"image/png","d":"@@@"}}]}}}', 'تالف'],
    ['{"app":"hatoomi-backup","version":"v1.6.8","exportedAt":"2026-12-27T12:00:00Z","ls":{"hatoomi.page":"1"},"idb":{"hatoomi-secretary":{"tasks":[{"k":"t","v":{"text":"بلا معرف"}}]}}}', 'بلا معرف'],
  ];
  for (const [txt, why] of bads) {
    const p = run(ctx, `HB.parse(${JSON.stringify(txt)})`);
    ck(p.ok === false && typeof p.error === 'string' && p.error.includes(why), 'parse rejects ' + why + ' → ' + (p.error || 'accepted!'));
  }
  const pgood = run(ctx, `HB.parse(${JSON.stringify(good[0])})`);
  ck(pgood.ok === true, 'parse accepts minimal valid envelope');
  // older same-major version is accepted
  const pold = run(ctx, `HB.parse(${JSON.stringify(good[0].replace('v1.6.8', 'v1.6.7'))})`);
  ck(pold.ok === true && pold.version === 'v1.6.7', 'parse accepts an older v1.x envelope');
}

// ============================================================
// ب) منع hatoomi.sync / المفاتيح السرية في ملف مُعدَّل يدويًا + رفض الأنواع لا يغيّر شيئًا
// ============================================================
{
  const ctx = makeEnv();
  seedLS(ctx, { 'hatoomi.page': '3', 'hatoomi.tasks': '[]' });
  const forged = JSON.stringify({
    app: 'hatoomi-backup', version: 'v1.6.8', exportedAt: '2026-12-27T12:00:00Z',
    ls: {
      'hatoomi.page': '10',
      'hatoomi.sync': JSON.stringify({ code: 'HAT-EVIL', key: 'stolen' }),
      'hatoomi.pinhash': JSON.stringify({ salt: 'x', hash: 'y' }),
      'hatoomi.bio': '{"a":1}',
      'hatoomi._modAt': '1',
      'hatoomi.unknownJunk': '1',
      'nothatoomi.key': '"x"',
    }, idb: {},
  });
  const p = run(ctx, `HB.parse(${JSON.stringify(forged)})`);
  ck(p.ok === true, 'forged: file with secret keys still parses (1 valid key)');
  ck(p.counts.blocked === 4, 'forged: 4 secret keys blocked');
  ck(p.counts.skipped === 1, 'forged: 1 foreign key skipped');
  ck(p.counts.ls === 2, 'forged: 2 hatoomi keys accepted (page + unknown hatoomi.* key)');
  const before = dumpLS(ctx);
  const bad = JSON.stringify({ app: 'hatoomi-backup', version: 'v1.6.8', exportedAt: '2026-12-27T12:00:00Z', ls: { 'hatoomi.page': '"x"', 'hatoomi.tasks': '[]' }, idb: {} });
  const pb = run(ctx, `HB.parse(${JSON.stringify(bad)})`);
  ck(pb.ok === false, 'wrong type in envelope rejected before any write');
  ck(JSON.stringify(dumpLS(ctx)) === JSON.stringify(before), 'nothing changed after rejected parse');
  const r = await run(ctx, `HB.apply(HB.parse(${JSON.stringify(forged)}))`);
  ck(r.ok === true, 'forged: apply ok');
  ck(ctx.localStorage.getItem('hatoomi.page') === '10', 'forged: valid key applied');
  ck(ctx.localStorage.getItem('hatoomi.sync') === null, 'forged: hatoomi.sync NOT imported');
  ck(ctx.localStorage.getItem('hatoomi.pinhash') === null, 'forged: hatoomi.pinhash NOT imported');
  ck(ctx.localStorage.getItem('hatoomi._modAt') === null, 'forged: _modAt NOT imported');
  // store.importAll (legacy API) also blocks secrets and bad types
  const n1 = run(ctx, `store.importAll(${JSON.stringify({ 'hatoomi.sync': '{"x":1}', 'hatoomi.tasks': '"مرحبا"', 'hatoomi.page': '11' })})`);
  ck(n1 === 1, 'store.importAll: imports only the valid key (1)');
  ck(ctx.localStorage.getItem('hatoomi.sync') === null && ctx.localStorage.getItem('hatoomi.page') === '11', 'store.importAll: secret/wrong type skipped, valid written');
}

// ============================================================
// ب) النسخ القديمة (بلا غلاف): دمج فقط بلا حذف
// ============================================================
{
  const ctx = makeEnv();
  seedLS(ctx, { 'hatoomi.page': '7', 'hatoomi.tasks': JSON.stringify([{ text: 'قديمة', id: 'a1' }]), 'hatoomi.pinhash': '{"k":1}' });
  const legacy = JSON.stringify({ 'hatoomi.page': '20', 'hatoomi-german-trainer.v1': JSON.stringify({ seen: 3 }) });
  const p = run(ctx, `HB.parse(${JSON.stringify(legacy)})`);
  ck(p.ok === true && p.mode === 'merge' && p.legacy === true, 'legacy: parsed in merge mode');
  const r = await run(ctx, `HB.apply(HB.parse(${JSON.stringify(legacy)}))`);
  ck(r.ok === true && r.nLs === 2 && r.removed === 0, 'legacy: applied 2 keys, removed 0');
  ck(ctx.localStorage.getItem('hatoomi.page') === '20', 'legacy: page overwritten');
  ck(ctx.localStorage.getItem('hatoomi.tasks') === JSON.stringify([{ text: 'قديمة', id: 'a1' }]), 'legacy: keys absent from file kept (merge)');
  ck(ctx.localStorage.getItem('hatoomi.pinhash') === '{"k":1}', 'legacy: pinhash kept');
  ck(ctx.localStorage.getItem('hatoomi-german-trainer.v1') === JSON.stringify({ seen: 3 }), 'legacy: hyphen key imported');
}

// ============================================================
// ب) لقطة قبلية + تراجع عند فشل وسط الحفظ (localStorage ممتلئ)
// ============================================================
{
  const ls = makeLS({ quota: 4000 });
  const ctx = makeEnv({ existingLS: ls });
  seedLS(ctx, { 'hatoomi.page': '3', 'hatoomi.tasks': JSON.stringify([{ text: 'قائمة', id: 't1' }]) });
  const before = dumpLS(ctx);
  const big = 'x'.repeat(3000);
  const payload = JSON.stringify({
    app: 'hatoomi-backup', version: 'v1.6.8', exportedAt: '2026-12-27T12:00:00Z',
    ls: { 'hatoomi.page': '99', 'hatoomi.tasks': JSON.stringify([{ text: 'جديد', id: 't2' }]), 'hatoomi.bigOne': JSON.stringify({ s: big }), 'hatoomi.bigOneMore': JSON.stringify({ s: big }) },
    idb: {},
  });
  const r = await run(ctx, `HB.apply(HB.parse(${JSON.stringify(payload)}))`);
  ck(r.ok === false, 'quota fail: apply reports failure');
  ck(/رجعت البيانات كما كانت/.test(r.error || ''), 'quota fail: message says data rolled back → ' + r.error);
  const after = dumpLS(ctx);
  ck(after['hatoomi.page'] === '3' && after['hatoomi.tasks'] === before['hatoomi.tasks'], 'quota fail: localStorage identical to before (rollback)');
  ck(!('hatoomi.bigOne' in after) && !('hatoomi.bigOneMore' in after), 'quota fail: no partial keys left behind');
  const snap = await run(ctx, 'HB.lastImportSnap()');
  ck(!!snap && !!snap.ls && snap.ls['hatoomi.page'] === '3', 'quota fail: pre-import snapshot saved (page=3)');

  // تراجع عن استيراد ناجح
  const okPayload = JSON.stringify({ app: 'hatoomi-backup', version: 'v1.6.8', exportedAt: '2026-12-27T12:00:00Z', ls: { 'hatoomi.page': '55' }, idb: {} });
  const okRes = await run(ctx, `HB.apply(HB.parse(${JSON.stringify(okPayload)}))`);
  ck(okRes.ok === true && ctx.localStorage.getItem('hatoomi.page') === '55', 'undo: import applied (page=55)');
  const undone = await run(ctx, 'HB.undoImport()');
  ck(undone.ok === true, 'undo: undoImport ok');
  ck(ctx.localStorage.getItem('hatoomi.page') === '3', 'undo: page back to 3');
  ck(ctx.localStorage.getItem('hatoomi.tasks') === before['hatoomi.tasks'], 'undo: tasks back');
}

// ============================================================
// ب) فشل IndexedDB وسط الحفظ → تراجع للاثنين
// ============================================================
{
  const ctx = makeEnv();
  seedLS(ctx, { 'hatoomi.page': '8' });
  seedStore(ctx.indexedDB, 'hatoomi-secretary', 'inbox', 'id', [['keep', { id: 'keep', text: 'قبل' }]]);
  const beforeLs = dumpLS(ctx);
  // نجعل كتابة IDB تفشل: نستبدل open ليفشل فقط عند فتح السكرتير بعد اللقطة
  const goodExport = {
    app: 'hatoomi-backup', version: appVersion || 'v1.6.8', exportedAt: '2026-12-27T12:00:00Z',
    ls: { 'hatoomi.page': '88' },
    idb: { 'hatoomi-secretary': { inbox: [{ k: 'i2', v: { id: 'i2', text: 'جديد' } }] } },
  };
  // نُمرّر ملفًا يفتح مخزنًا غير موجود في مخططنا؟ لا: نُسبب فشلًا بحذف objectStore من الشيم مؤقتًا
  const db = ctx.indexedDB._dbs.get('hatoomi-backup');
  // نجعل الإعداد يفشل في كتابة IDB عبر جعل failPut على الشيم بعد اللقطة — نستخدم ctx2 بـ failPut
  const ctx2 = makeEnv({ failPut: true });
  seedLS(ctx2, { 'hatoomi.page': '8' });
  // مع failPut: حتى اللقطة (قراءة) تعمل، لكن الكتابة في المخازن تفشل
  seedStore(ctx2.indexedDB, 'hatoomi-secretary', 'inbox', 'id', [['keep', { id: 'keep', text: 'قبل' }]]);
  const r2 = await run(ctx2, `HB.apply(HB.parse(${JSON.stringify(JSON.stringify(goodExport))}))`);
  ck(r2.ok === false, 'idb fail: apply reports failure');
  ck(ctx2.localStorage.getItem('hatoomi.page') === '8', 'idb fail: localStorage rolled back to 8');
  const inbox2 = storeData(ctx2.indexedDB, 'hatoomi-secretary', 'inbox');
  ck(inbox2 && inbox2.has('keep') && inbox2.get('keep').text === 'قبل', 'idb fail: secretary store untouched (rollback)');
}

// ============================================================
// ج) اللقطة التلقائية الدوّارة
// ============================================================
{
  const ctx = makeEnv();
  seedLS(ctx, {
    'hatoomi.page': '1',
    'hatoomi.pinhash': '{"s":1}',
    'hatoomi.sync': '{"c":1}',
    'hatoomi.designlab.project': '{"big":1}',
    'hatoomi-german-trainer.v1': '{"seen":1}',
  });
  const s1 = await run(ctx, 'HB.snap()');
  ck(s1 === true, 'auto: first snapshot written');
  const s2 = await run(ctx, 'HB.snap()');
  ck(s2 === false, 'auto: same data → no duplicate snapshot');
  const list1 = storeData(ctx.indexedDB, 'hatoomi-backup', 'kv').get('auto');
  ck(Array.isArray(list1) && list1.length === 1, 'auto: one snapshot stored in hatoomi-backup/auto');
  const snapData = JSON.parse(list1[0].s);
  ck(snapData.ls['hatoomi.page'] === '1' && snapData.ls['hatoomi-german-trainer.v1'], 'auto: main data + language keys in snapshot');
  ck(!('hatoomi.pinhash' in snapData.ls) && !('hatoomi.sync' in snapData.ls), 'auto: secrets excluded');
  ck(!('hatoomi.designlab.project' in snapData.ls), 'auto: design lab project excluded (has own autos)');
  // rotate
  for (const p of ['2', '3', '4', '5']) {
    seedLS(ctx, { 'hatoomi.page': p });
    await run(ctx, 'HB.snap()');
  }
  const list2 = storeData(ctx.indexedDB, 'hatoomi-backup', 'kv').get('auto');
  ck(list2.length === 3, 'auto: ring keeps only last 3 snapshots');
  ck(JSON.parse(list2[2].s).ls['hatoomi.page'] === '5' && JSON.parse(list2[0].s).ls['hatoomi.page'] === '3', 'auto: oldest snapshots dropped (pages 3,4,5 kept)');
  const last = await run(ctx, 'HB.lastAuto()');
  ck(last && JSON.parse(last.s).ls['hatoomi.page'] === '5', 'auto: lastAuto returns the newest');
  // restore
  seedLS(ctx, { 'hatoomi.page': '999', 'hatoomi.extra': '"x"' });
  const r = await run(ctx, 'HB.restoreAuto()');
  ck(r.ok === true, 'auto: restoreAuto ok');
  ck(ctx.localStorage.getItem('hatoomi.page') === '5', 'auto: restored page 5');
  ck(ctx.localStorage.getItem('hatoomi.extra') === null, 'auto: replace semantics on restore (extra key removed)');
  // no idb → graceful
  const ctxNo = makeEnv({ failIndexedDB: true });
  const sNo = await run(ctxNo, 'HB.snap()');
  ck(sNo === false, 'auto: no IndexedDB → snap returns false without throwing');
  const rNo = await run(ctxNo, 'HB.restoreAuto()');
  ck(rNo.ok === false && /لا توجد/.test(rNo.error || ''), 'auto: restoreAuto without store → clean error');
}

// ============================================================
// د) تنظيف الكاش القديم بعد ترقية الإصدار
// ============================================================
{
  const ctx = makeEnv();
  seedLS(ctx, {
    'hatoomi.cache.deV1': JSON.stringify({ lessons: [1, 2, 3] }),
    'hatoomi.cache.deV1V': JSON.stringify('v1.6.7'),
    'hatoomi.cache.dataV1': JSON.stringify({ design: [], r: {} }),
    'hatoomi.cache.dataV1V': JSON.stringify('v1.6.7'),
  });
  const ok = await run(ctx, 'hCacheLoadIdb()');
  ck(ok === true, 'cache: hCacheLoadIdb resolves');
  ck(ctx.localStorage.getItem('hatoomi.cache.deV1') === null && ctx.localStorage.getItem('hatoomi.cache.deV1V') === null, 'cache: stale deV1 from older version removed from localStorage');
  ck(ctx.localStorage.getItem('hatoomi.cache.dataV1') === null && ctx.localStorage.getItem('hatoomi.cache.dataV1V') === null, 'cache: stale dataV1 removed from localStorage');
  ck(run(ctx, "hCacheGet('deV1')") === null, 'cache: stale deV1 not loaded into memory');
  // current version still migrates to IDB and removes the old copies after success
  seedLS(ctx, {
    'hatoomi.cache.deV1': JSON.stringify({ lessons: [4] }),
    'hatoomi.cache.deV1V': JSON.stringify(appVersion),
  });
  await run(ctx, 'hCacheLoadIdb()');
  ck(run(ctx, "hCacheGet('deV1') && hCacheGet('deV1').lessons[0] === 4"), 'cache: current-version localStorage cache migrates to IDB memory');
  ck(ctx.localStorage.getItem('hatoomi.cache.deV1') === null, 'cache: old localStorage copy removed after successful IDB put');
  const idbCached = (() => {
    const t = storeData(ctx.indexedDB, 'hatoomi-data-cache', 'kv');
    return t ? t.get('deV1') : null;
  })();
  ck(idbCached && idbCached.v === (appVersion || 'v1.6.8') && idbCached.d.lessons[0] === 4, 'cache: IDB record written with current version');
  // IDB record from an older version is ignored; stale LS removed
  seedLS(ctx, { 'hatoomi.cache.dataV1': JSON.stringify({ design: [], r: {} }), 'hatoomi.cache.dataV1V': JSON.stringify('v1.6.7') });
  const t = storeData(ctx.indexedDB, 'hatoomi-data-cache', 'kv');
  t.set('dataV1', { v: 'v1.6.7', d: { design: [1], r: {} } });
  await run(ctx, 'hCacheMem = {}; hCacheLoadIdb()');
  ck(run(ctx, "hCacheGet('dataV1')") === null, 'cache: IDB record from older version ignored');
  ck(ctx.localStorage.getItem('hatoomi.cache.dataV1') === null, 'cache: stale LS dataV1 cleared when IDB copy is old');
}

// ============================================================
// د) store.migrate: لا يحذف القديم إن فشل حفظ الجديد
// ============================================================
{
  const ls = makeLS({ quota: 180 });
  const ctx = makeEnv({ existingLS: ls });
  seedLS(ctx, { 'hat_mk3d': JSON.stringify(true), 'hatoomi.pad': '"' + 'x'.repeat(150) + '"' });
  run(ctx, 'store.migrate()');
  ck(ctx.localStorage.getItem('hat_mk3d') === JSON.stringify(true), 'migrate: old key kept when quota blocks the new value');
  ck(ctx.localStorage.getItem('hatoomi.mk3d') === null, 'migrate: new key not written (quota)');

  const ctx2 = makeEnv();
  seedLS(ctx2, { 'hat_mk3d': '1' });
  run(ctx2, 'store.migrate()');
  ck(ctx2.localStorage.getItem('hatoomi.mk3d') === 'true', 'migrate: value converted and written');
  ck(ctx2.localStorage.getItem('hat_mk3d') === null, 'migrate: old key removed after successful save');
}

// ============================================================
// د) german.html: مسح hatoomi-german.v1 بعد نجاح الترحيل
// ============================================================
{
  const g = read('german.html');
  ck(/localStorage\.setItem\(KEY, JSON\.stringify\(state\)\); storageOk = true;\s*\n\s*try \{ if \(localStorage\.getItem\(OLD_KEY\) !== null\) localStorage\.removeItem\(OLD_KEY\); \}/.test(g), 'german.html: old key removed only inside save() after setItem succeeds');
  ck(/if \(localStorage\.getItem\(KEY\) === null && localStorage\.getItem\(OLD_KEY\) !== null && clean\(stored\(OLD_KEY\)\)\?\.state\) save\(\);/.test(g), 'german.html: boot migrates old key via save()');
  ck(!/localStorage\.removeItem\(OLD_KEY\)/.test(g.slice(g.indexOf('function save()') + 400, g.indexOf('function save()') + 1400)), 'german.html: no stray OLD_KEY removal outside save');
}

// ============================================================
// واجهة: نصوص واضحة + المعالجات الجديدة
// ============================================================
{
  ck(/HB\.build\(\)/.test(html.slice(html.indexOf('exportData(){'), html.indexOf('exportData(){') + 800)), 'ui: exportData uses HB.build envelope');
  ck(html.includes('onclick="H.hbRestoreAuto()"') && html.includes('onclick="H.hbUndoImport()"'), 'ui: settings has restore-autos and undo-import buttons');
  ck(!html.includes('ملف JSON بكل ما يحفظه التطبيق على جهازك'), 'ui: misleading old export description removed');
  ck(/تصدير نسخة احتياطية<\/b><span>[^<]*السكرتير والمهام اليومية والبطاقات ومشروع المختبر/.test(html), 'ui: export description names IDB data');
  const ui = html.slice(html.indexOf('H.uiImportFile = function(inp){'), html.indexOf('H.uiClear = function(kind'));
  ck(/HB\.parse\(/.test(ui) && /HB\.apply\(p\)/.test(ui) && /HatDlg\.confirm\(/.test(ui), 'ui: import validates, confirms, then applies');
  ck(/H\.hbRestoreAuto = function\(\)/.test(ui) && /H\.hbUndoImport = function\(\)/.test(ui), 'ui: restore/undo handlers defined');
  ck(/HB\.lastAuto\(\)/.test(ui) && /HB\.undoImport\(\)/.test(ui), 'ui: handlers call HB');
}

console.log(fails ? `❌ test_v1680_r15_backup: ${oks} ok, ${fails} fail` : `✅ test_v1680_r15_backup: ${oks} ok, 0 fail`);
process.exit(fails ? 1 : 0);
