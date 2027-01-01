// Storage adapters: MemoryAdapter (tests + fault injection) and a real IndexedDB adapter.
import { E, HdsError, fail } from '../hds/errors.js';
import { STORES, DB_NAME, DB_VERSION } from './schema.js';

const sclone = v => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));

export class MemoryAdapter {
  constructor() {
    this.data = Object.fromEntries(Object.keys(STORES).map(s => [s, new Map()]));
    this.failNextPut = null; // (store, key) => boolean
  }
  async get(store, key) {
    const v = this.data[store] && this.data[store].get(key);
    return v === undefined ? undefined : sclone(v);
  }
  async put(store, key, value) {
    if (!STORES[store]) fail(E.STORAGE, 'unknown store ' + store);
    if (this.failNextPut && this.failNextPut(store, key)) {
      this.failNextPut = null;
      throw new HdsError(E.STORAGE, `injected write failure on ${store}/${key}`);
    }
    this.data[store].set(key, sclone(value));
    return true;
  }
  async delete(store, key) { if (this.data[store]) this.data[store].delete(key); }
  async keys(store) { return [...(this.data[store] || new Map()).keys()]; }
  async entries(store) { return [...(this.data[store] || new Map()).entries()].map(([k, v]) => [k, sclone(v)]); }
  async clear(store) { if (this.data[store]) this.data[store].clear(); }
}

// Real IndexedDB adapter with the identical contract (used in browsers only).
export function openIDB(indexedDBImpl, name = DB_NAME, version = DB_VERSION) {
  return new Promise((resolve, reject) => {
    let req;
    try { req = indexedDBImpl.open(name, version); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const [storeName, spec] of Object.entries(STORES)) {
        if (!db.objectStoreNames.contains(storeName)) {
          const os = db.createObjectStore(storeName, { keyPath: spec.keyPath });
          for (const ix of spec.indexes || []) os.createIndex(ix, ix);
        }
      }
    };
    req.onerror = () => reject(req.error || new Error('indexedDB open failed'));
    req.onsuccess = () => {
      const db = req.result;
      const run = (store, mode, fn) => new Promise((res, rej) => {
        let tx;
        try { tx = db.transaction(store, mode); } catch (e) { rej(e); return; }
        let out;
        try { out = fn(tx.objectStore(store)); } catch (e) { rej(e); return; }
        tx.oncomplete = () => {
          if (out && typeof out === 'object' && 'result' in out) res(out.result);
          else res(out);
        };
        tx.onerror = () => rej(tx.error || (out && out.error) || new Error('tx error'));
        tx.onabort = () => rej(tx.error || new Error('tx aborted'));
      });
      const adapter = {
        name,
        db,
        close() { try { db.close(); } catch (e) { /* closed */ } },
        get: (store, key) => run(store, 'readonly', os => os.get(key)),
        put: (store, key, value) => {
          const spec = STORES[store];
          if (!spec) return Promise.reject(new HdsError(E.STORAGE, 'unknown store ' + store));
          const rec = value && typeof value === 'object' ? { ...value } : value;
          if (rec && typeof rec === 'object' && rec[spec.keyPath] === undefined) rec[spec.keyPath] = key;
          return run(store, 'readwrite', os => os.put(rec));
        },
        delete: (store, key) => run(store, 'readwrite', os => os.delete(key)),
        keys: (store) => run(store, 'readonly', os => os.getAllKeys()),
        entries: (store) => new Promise((res, rej) => {
          let tx;
          try { tx = db.transaction(store, 'readonly'); } catch (e) { rej(e); return; }
          const os = tx.objectStore(store);
          let kr, vr;
          try { kr = os.getAllKeys(); vr = os.getAll(); } catch (e) { rej(e); return; }
          tx.oncomplete = () => {
            const k = kr.result || [], v = vr.result || [];
            res(k.map((key, i) => [key, v[i]]));
          };
          tx.onerror = () => rej(tx.error || new Error('tx error'));
          tx.onabort = () => rej(tx.error || new Error('tx aborted'));
        }),
        clear: (store) => run(store, 'readwrite', os => os.clear())
      };
      resolve(adapter);
    };
  });
}
