// HDS canonical serialisation + hashes (D02 §8).
// canonicalJSON sorts object keys recursively and drops undefined values, so a
// document hash does not depend on key insertion order.
import { sha256Hex } from './sha256.js';

export function canonicalJSON(value) {
  const walk = v => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const out = {};
      for (const k of Object.keys(v).sort()) {
        if (v[k] === undefined) continue;
        out[k] = walk(v[k]);
      }
      return out;
    }
    return v;
  };
  return JSON.stringify(walk(value));
}

export function docIdFor(seed) {
  const s = typeof seed === 'string' ? seed : canonicalJSON(seed);
  return 'doc_' + sha256Hex(s).slice(0, 16);
}

// Full document hash (state and rev excluded: they are transient and never part of identity, D02 §6).
export function documentHash(doc) {
  if (!doc || typeof doc !== 'object') return sha256Hex(String(doc));
  const { state, rev, ...rest } = doc;
  return sha256Hex(canonicalJSON(rest));
}

// Content hash used for comparisons across saves: ignores state, rev and the
// navigation timestamp (meta.updatedAt), which changes on every legacy save.
export function contentHash(doc) {
  if (!doc || typeof doc !== 'object') return sha256Hex(String(doc));
  const { state, rev, ...rest } = doc;
  const meta = rest.meta && typeof rest.meta === 'object' ? { ...rest.meta } : rest.meta;
  if (meta && typeof meta === 'object') delete meta.updatedAt;
  return sha256Hex(canonicalJSON({ ...rest, meta }));
}

export function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return false;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i])) return false;
    return true;
  }
  if (typeof a === 'object') {
    if (Array.isArray(b)) return false;
    const ak = Object.keys(a).filter(k => a[k] !== undefined);
    const bk = Object.keys(b).filter(k => b[k] !== undefined);
    if (ak.length !== bk.length) return false;
    for (const k of ak) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
      if (!deepEqual(a[k], b[k])) return false;
    }
    return true;
  }
  return false;
}

export function clone(v) {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}
