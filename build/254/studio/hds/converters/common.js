// Shared helpers for the Phase 2 Design/Image Legacy↔HDS converters.
// Rules (D04):
//  - IDs are kept verbatim. Missing/invalid ids get a deterministic id and an issue.
//  - Unknown fields are kept in ext objects at the level they appeared in (root unknowns → settings).
//  - Binaries (dataUrl) are extracted to the asset table by sha256; export restores the exact
//    dataUrl from the binaries map. Nothing else is dropped — losses are recorded in issues[].
//  - Relations are derived from reference fields and only declared when the target exists.
import { E, fail, HDS_VERSION as VERSION } from '../errors.js';
import { clone, docIdFor } from '../canonical.js';
import { sha256Bytes, base64ToBytes } from '../sha256.js';
import { ID_RE } from '../limits.js';

export const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export const arr = v => (Array.isArray(v) ? v : []);
export { clone };
export const extOf = obj => (obj && isObj(obj.ext) ? obj.ext : {});

const DATA_URL = /^data:([a-zA-Z0-9.+/-]+)?(;[a-zA-Z0-9=._-]+)*;base64,(.*)$/s;

export function parseDataUrl(s) {
  if (typeof s !== 'string') return null;
  const m = DATA_URL.exec(s);
  if (!m) return null;
  const mime = m[1] || 'application/octet-stream';
  const b64 = s.slice(s.indexOf(',') + 1);
  let bytes;
  try { bytes = base64ToBytes(b64); } catch (e) { return null; }
  return { mime, bytes: bytes.length, sha256: sha256Bytes(bytes) };
}

export function readLegacyHeader(raw, expectedFormat, maxVersion) {
  if (!isObj(raw)) fail(E.CORRUPT, 'legacy document is not an object');
  if (raw.format !== expectedFormat) fail(E.FORMAT, `expected format ${expectedFormat}, got ${JSON.stringify(raw.format)}`);
  const version = Number.isInteger(raw.version) ? raw.version : 1;
  if (version > maxVersion) fail(E.VERSION_NEWER, `${expectedFormat} version ${version} is newer than supported (${maxVersion})`);
  if (version < 1) fail(E.CORRUPT, `${expectedFormat} version ${version} is not valid`);
  return { format: expectedFormat, version };
}

export function newCtx() {
  return { issues: [], seq: 0, binaries: new Map() };
}

export function ensureId(id, prefix, where, ctx) {
  if (typeof id === 'string' && id && ID_RE.test(id)) return id;
  const made = `${prefix}_${ctx.seq++}`;
  ctx.issues.push({ code: 'ID_GENERATED', where, id: made });
  return made;
}

const ASSET_KNOWN = {
  design: ['id', 'type', 'name', 'dataUrl', 'w', 'h'],
  image: ['id', 'name', 'dataUrl']
};

// Legacy assets[] → HDS asset entries + binaries map (id → original dataUrl).
export function extractAssets(rawAssets, ctx, shape) {
  const assets = [];
  const bin = ctx.binaries || (ctx.binaries = new Map());
  const known = ASSET_KNOWN[shape] || ASSET_KNOWN.image;
  for (const a of arr(rawAssets)) {
    if (!isObj(a) || typeof a.id !== 'string' || !a.id) { ctx.issues.push({ code: 'ASSET_DROPPED', reason: 'asset without id' }); continue; }
    const info = parseDataUrl(a.dataUrl);
    if (!info) { ctx.issues.push({ code: 'ASSET_NO_BINARY', asset: a.id }); continue; }
    if (bin.has(a.id) && bin.get(a.id) !== a.dataUrl) ctx.issues.push({ code: 'ASSET_BINARY_CONFLICT', asset: a.id });
    bin.set(a.id, a.dataUrl);
    const rec = { id: a.id, kind: 'image', sha256: info.sha256, bytes: info.bytes, mime: info.mime };
    if (typeof a.w === 'number') rec.w = a.w;
    if (typeof a.h === 'number') rec.h = a.h;
    if (typeof a.name === 'string') rec.name = a.name;
    const rest = {};
    for (const [k, v] of Object.entries(a)) {
      if (k === 'dataUrl' || k === 'id' || k === 'w' || k === 'h' || k === 'name') continue;
      rest[k] = clone(v);
    }
    if (Object.keys(rest).length) rec.ext = { legacy: rest };
    assets.push(rec);
  }
  return assets;
}

// Accepts a Map/object keyed by asset id or by sha256.
export function resolveBinary(asset, binaries) {
  if (!binaries) return null;
  if (typeof binaries.get === 'function') {
    if (binaries.has(asset.id)) return binaries.get(asset.id);
    if (binaries.has(asset.sha256)) return binaries.get(asset.sha256);
    return null;
  }
  if (Object.prototype.hasOwnProperty.call(binaries, asset.id)) return binaries[asset.id];
  if (Object.prototype.hasOwnProperty.call(binaries, asset.sha256)) return binaries[asset.sha256];
  return null;
}

// HDS assets + binaries → legacy assets[] in the exact key order normProject writes.
export function rebuildAssets(assets, binaries, ctx, shape) {
  const out = [];
  for (const a of arr(assets)) {
    const legacy = isObj(a.ext) && isObj(a.ext.legacy) ? a.ext.legacy : {};
    const b64 = resolveBinary(a, binaries);
    if (b64 == null) ctx.issues.push({ code: E.ASSET_MISSING, asset: a.id, message: 'binary not supplied to exporter' });
    if (shape === 'design') {
      const rec = { id: a.id };
      const type = legacy.type !== undefined ? legacy.type : 'image';
      rec.type = type;
      if (a.name !== undefined || legacy.name !== undefined) rec.name = a.name !== undefined ? a.name : legacy.name;
      if (b64 != null) rec.dataUrl = b64;
      if (typeof a.w === 'number' || typeof legacy.w === 'number') rec.w = typeof a.w === 'number' ? a.w : legacy.w;
      if (typeof a.h === 'number' || typeof legacy.h === 'number') rec.h = typeof a.h === 'number' ? a.h : legacy.h;
      for (const [k, v] of Object.entries(legacy)) {
        if (!(k in rec)) rec[k] = clone(v);
      }
      out.push(rec);
    } else {
      const rec = { id: a.id };
      if (a.name !== undefined || legacy.name !== undefined) rec.name = a.name !== undefined ? a.name : legacy.name;
      if (b64 != null) rec.dataUrl = b64;
      for (const [k, v] of Object.entries(legacy)) {
        if (!(k in rec)) rec[k] = clone(v);
      }
      out.push(rec);
    }
  }
  return out;
}

export function baseDoc({ kind, raw, header, doc, assets, settings, activePage }) {
  const idSeed = `hds:${kind}:${typeof raw.id === 'string' && raw.id ? raw.id : JSON.stringify(raw)}`;
  const meta = {
    name: typeof raw.name === 'string' ? raw.name : '',
    locale: 'ar',
    dir: 'rtl',
    app: { name: 'hatoomi-studio', version: VERSION }
  };
  if (typeof raw.createdAt === 'string' && /^\d{4}-\d\d-\d\dT/.test(raw.createdAt)) meta.createdAt = raw.createdAt;
  if (typeof raw.updatedAt === 'string' && /^\d{4}-\d\d-\d\dT/.test(raw.updatedAt)) meta.updatedAt = raw.updatedAt;
  const env = {
    hds: '1.0',
    kind,
    id: docIdFor(idSeed),
    version: VERSION,
    meta,
    assets,
    relations: [],
    state: { selection: [], activePage: activePage || null, tool: null, view: { zoom: 1, x: 0, y: 0 } },
    history: { version: 1, limit: 50, snapshots: 5, cursor: 0 },
    origin: { format: header.format, version: header.version, converter: `${kind}-legacy-v${header.version}` },
    doc
  };
  if (settings && Object.keys(settings).length) env.settings = settings;
  return env;
}

export function unknownRoot(raw, known) {
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (known.includes(k)) continue;
    out[k] = clone(v);
  }
  return out;
}
