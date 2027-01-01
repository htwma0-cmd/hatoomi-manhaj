// HDS 1.0 core — real implementation (Phase 2), browser + Node, no dependencies.
// Implements the D02 contract: envelope, identity, limits, validation (structural + semantic),
// hashing. Covers the design and image payloads that Phase 2 ships; the other four kinds
// keep their Phase 1 contracts untouched.
import { HDS_VERSION, E, HdsError, fail } from './errors.js';
import { canonicalJSON, documentHash, contentHash, docIdFor, deepEqual, clone } from './canonical.js';
import { sha256Hex, sha256Bytes } from './sha256.js';
import { ID_RE, ASSET_ID_RE, LIMITS } from './limits.js';

export { canonicalJSON, documentHash, contentHash, docIdFor, deepEqual, clone, sha256Hex, sha256Bytes, ID_RE, ASSET_ID_RE, LIMITS, HDS_VERSION, E, HdsError, fail };

const ENVELOPE_KEYS = ['hds', 'kind', 'id', 'version', 'meta', 'assets', 'relations', 'state', 'history', 'resources', 'origin', 'ext', 'doc', 'settings', 'rev'];
const KINDS = ['design', 'image', 'layout', 'motion', 'video', '3d'];
const ASSET_KINDS = ['image', 'video', 'audio', 'font', 'mesh', 'binary'];
const REL_TYPES = ['asset', 'mask', 'media', 'mesh', 'component', 'link', 'text-chain', 'parent', 'lut'];
const DOC_ID_RE = /^(doc|d)_[A-Za-z0-9_-]{1,64}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const SHA_RE = /^[0-9a-f]{64}$/;
const ISO_RE = /^\d{4}-\d\d-\d\dT/;

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = v => typeof v === 'number' && Number.isFinite(v);

// ---- validation ----

export function validateDocument(doc, { schema = true, semantic = true } = {}) {
  const out = [];
  if (!isObj(doc)) fail(E.CORRUPT, 'document is not an object');
  if (doc.hds !== '1.0') {
    const major = parseInt(String(doc.hds || '0').split('.')[0], 10);
    if (major > 1) fail(E.VERSION_NEWER, `HDS ${doc.hds} is newer than this build supports (1.x)`);
    fail(E.FORMAT, `unsupported HDS envelope ${JSON.stringify(doc.hds)}`);
  }
  if (schema) checkEnvelopeSchema(doc, out);
  if (semantic) checkSemantics(doc, out);
  return out;
}

export function assertValid(doc, opts) {
  const issues = validateDocument(doc, opts);
  if (issues.length) {
    throw new HdsError(E.SCHEMA, 'HDS validation failed: ' + issues.slice(0, 3).join(' | '), issues);
  }
  return true;
}

function checkEnvelopeSchema(doc, out) {
  for (const k of Object.keys(doc)) if (!ENVELOPE_KEYS.includes(k)) out.push(`$: unknown envelope key ${k}`);
  if (!KINDS.includes(doc.kind)) fail(E.FORMAT, `unknown document kind ${JSON.stringify(doc.kind)}`);
  if (typeof doc.id !== 'string' || !DOC_ID_RE.test(doc.id)) out.push('$.id: must match doc_<16 hex>');
  if (typeof doc.version !== 'string' || !SEMVER_RE.test(doc.version)) out.push('$.version: must be semver');
  checkMeta(doc.meta, out);
  if (!Array.isArray(doc.assets)) out.push('$.assets: must be an array');
  else {
    if (doc.assets.length > LIMITS.assets) fail(E.LIMIT, `assets exceeds limit ${LIMITS.assets} (${doc.assets.length})`);
    doc.assets.forEach((a, i) => checkAsset(a, i, out));
  }
  if (!Array.isArray(doc.relations)) out.push('$.relations: must be an array');
  else {
    if (doc.relations.length > LIMITS.relations) fail(E.LIMIT, `relations exceeds limit ${LIMITS.relations} (${doc.relations.length})`);
    doc.relations.forEach((r, i) => checkRelation(r, i, out));
  }
  if (doc.state !== undefined) checkState(doc.state, out);
  if (doc.history !== undefined) checkHistory(doc.history, out);
  if (doc.origin !== undefined) {
    const o = doc.origin;
    if (!isObj(o)) out.push('$.origin: must be an object');
    else {
      if (!['hatdesign', 'hatimage', 'hatlayout', 'hatmotion', 'hatvideo', 'hat3d', 'hds'].includes(o.format)) out.push('$.origin.format: unknown format');
      if (o.version !== undefined && !(Number.isInteger(o.version) && o.version >= 0)) out.push('$.origin.version: must be a non-negative integer');
    }
  }
  if (doc.ext !== undefined && !isObj(doc.ext)) out.push('$.ext: must be an object');
  if (doc.settings !== undefined && !isObj(doc.settings)) out.push('$.settings: must be an object');
  if (doc.rev !== undefined && !(Number.isInteger(doc.rev) && doc.rev >= 0)) out.push('$.rev: must be a non-negative integer');
  if (!isObj(doc.doc)) { out.push('$.doc: must be an object'); return; }
  if (doc.kind === 'design') checkDesignDoc(doc.doc, out);
  if (doc.kind === 'image') checkImageDoc(doc.doc, out);
}

function checkMeta(meta, out) {
  if (!isObj(meta)) { out.push('$.meta: must be an object'); return; }
  if (typeof meta.name !== 'string') out.push('$.meta.name: required string');
  if (!isObj(meta.app) || typeof meta.app.name !== 'string' || typeof meta.app.version !== 'string') out.push('$.meta.app: required {name, version}');
  if (meta.createdAt !== undefined && (typeof meta.createdAt !== 'string' || !ISO_RE.test(meta.createdAt))) out.push('$.meta.createdAt: must be ISO timestamp');
  if (meta.updatedAt !== undefined && (typeof meta.updatedAt !== 'string' || !ISO_RE.test(meta.updatedAt))) out.push('$.meta.updatedAt: must be ISO timestamp');
  if (meta.dir !== undefined && !['rtl', 'ltr', 'auto'].includes(meta.dir)) out.push('$.meta.dir: must be rtl|ltr|auto');
  if (meta.tags !== undefined && !Array.isArray(meta.tags)) out.push('$.meta.tags: must be an array');
}

function checkAsset(a, i, out) {
  if (!isObj(a)) { out.push(`$.assets[${i}]: must be an object`); return; }
  if (typeof a.id !== 'string' || !ASSET_ID_RE.test(a.id)) out.push(`$.assets[${i}].id: invalid id`);
  if (!ASSET_KINDS.includes(a.kind)) out.push(`$.assets[${i}].kind: unknown kind`);
  if (typeof a.sha256 !== 'string' || !SHA_RE.test(a.sha256)) out.push(`$.assets[${i}].sha256: must be 64 hex chars`);
  if (!(Number.isInteger(a.bytes) && a.bytes >= 1)) out.push(`$.assets[${i}].bytes: must be integer >= 1`);
  if (typeof a.mime !== 'string' || a.mime.length < 3) out.push(`$.assets[${i}].mime: required string`);
  if (a.w !== undefined && (!isNum(a.w) || a.w < 0)) out.push(`$.assets[${i}].w: must be a number >= 0`);
  if (a.h !== undefined && (!isNum(a.h) || a.h < 0)) out.push(`$.assets[${i}].h: must be a number >= 0`);
  if (a.ext !== undefined && !isObj(a.ext)) out.push(`$.assets[${i}].ext: must be an object`);
}

function checkRelation(r, i, out) {
  if (!isObj(r)) { out.push(`$.relations[${i}]: must be an object`); return; }
  if (!REL_TYPES.includes(r.type)) out.push(`$.relations[${i}].type: unknown relation type`);
  if (typeof r.from !== 'string' || !r.from) out.push(`$.relations[${i}].from: required`);
  if (typeof r.to !== 'string' || !r.to) out.push(`$.relations[${i}].to: required`);
}

function checkState(s, out) {
  if (!isObj(s)) { out.push('$.state: must be an object'); return; }
  if (s.selection !== undefined && !Array.isArray(s.selection)) out.push('$.state.selection: must be an array');
  if (s.activePage !== undefined && s.activePage !== null && typeof s.activePage !== 'string') out.push('$.state.activePage: must be string or null');
  if (s.view !== undefined) {
    if (!isObj(s.view)) out.push('$.state.view: must be an object');
    else if (s.view.zoom !== undefined && (!isNum(s.view.zoom) || s.view.zoom < 0.02 || s.view.zoom > 64)) out.push('$.state.view.zoom: out of range');
  }
}

function checkHistory(h, out) {
  if (!isObj(h)) { out.push('$.history: must be an object'); return; }
  for (const k of ['version', 'limit', 'snapshots', 'cursor']) {
    if (h[k] !== undefined && !(Number.isInteger(h[k]) && h[k] >= 0)) out.push(`$.history.${k}: must be a non-negative integer`);
  }
  if (h.limit !== undefined && h.limit > LIMITS.undo) fail(E.LIMIT, `history.limit exceeds ${LIMITS.undo}`);
  if (h.snapshots !== undefined && h.snapshots > LIMITS.snapshots) fail(E.LIMIT, `history.snapshots exceeds ${LIMITS.snapshots}`);
}

function checkNode(n, where, out, depth) {
  if (!isObj(n)) { out.push(`${where}: node must be an object`); return; }
  if (typeof n.id !== 'string' || !ID_RE.test(n.id)) out.push(`${where}.id: invalid entity id`);
  for (const k of ['x', 'y', 'w', 'h', 'rot', 'start', 'dur']) if (n[k] !== undefined && !isNum(n[k])) out.push(`${where}.${k}: must be a number`);
  if (n.w !== undefined && n.w < 0) out.push(`${where}.w: must be >= 0`);
  if (n.h !== undefined && n.h < 0) out.push(`${where}.h: must be >= 0`);
  if (n.ext !== undefined && !isObj(n.ext)) out.push(`${where}.ext: must be an object`);
  for (const ck of ['children', 'kids', 'nodes', 'layers', 'clips', 'items']) {
    if (n[ck] === undefined) continue;
    if (!Array.isArray(n[ck])) { out.push(`${where}.${ck}: must be an array`); continue; }
    if (depth >= 32) { out.push(`${where}.${ck}: nesting too deep`); continue; }
    if (n[ck].length > LIMITS.nodesPerBoard) fail(E.LIMIT, `${where}.${ck} exceeds limit ${LIMITS.nodesPerBoard}`);
    n[ck].forEach((c, i) => checkNode(c, `${where}.${ck}[${i}]`, out, depth + 1));
  }
}

function checkBoard(b, where, out) {
  if (!isObj(b)) { out.push(`${where}: board must be an object`); return; }
  if (typeof b.id !== 'string' || !ID_RE.test(b.id)) out.push(`${where}.id: invalid board id`);
  if (b.name !== undefined && typeof b.name !== 'string') out.push(`${where}.name: must be a string`);
  if (b.w !== undefined && (!isNum(b.w) || b.w < 0)) out.push(`${where}.w: must be a number >= 0`);
  if (b.h !== undefined && (!isNum(b.h) || b.h < 0)) out.push(`${where}.h: must be a number >= 0`);
  if (b.bg !== undefined && typeof b.bg !== 'string') out.push(`${where}.bg: must be a string`);
  if (b.ext !== undefined && !isObj(b.ext)) out.push(`${where}.ext: must be an object`);
  if (b.nodes !== undefined) {
    if (!Array.isArray(b.nodes)) out.push(`${where}.nodes: must be an array`);
    else {
      if (b.nodes.length > LIMITS.nodesPerBoard) fail(E.LIMIT, `${where}.nodes exceeds limit ${LIMITS.nodesPerBoard} (${b.nodes.length})`);
      b.nodes.forEach((n, i) => checkNode(n, `${where}.nodes[${i}]`, out, 0));
    }
  }
}

function checkDesignDoc(d, out) {
  if (!Array.isArray(d.pages)) { out.push('$.doc.pages: required array'); return; }
  if (d.pages.length > LIMITS.pages) fail(E.LIMIT, `doc.pages exceeds limit ${LIMITS.pages} (${d.pages.length})`);
  d.pages.forEach((p, i) => checkBoard(p, `$.doc.pages[${i}]`, out));
  if (d.components !== undefined) {
    if (!Array.isArray(d.components)) out.push('$.doc.components: must be an array');
    else {
      if (d.components.length > LIMITS.components) fail(E.LIMIT, `doc.components exceeds limit ${LIMITS.components}`);
      d.components.forEach((p, i) => checkBoard(p, `$.doc.components[${i}]`, out));
    }
  }
  if (d.settings !== undefined && !isObj(d.settings)) out.push('$.doc.settings: must be an object');
  if (d.ext !== undefined && !isObj(d.ext)) out.push('$.doc.ext: must be an object');
}

function checkImageDoc(d, out) {
  if (!isObj(d.canvas)) out.push('$.doc.canvas: required object');
  else {
    if (d.canvas.w !== undefined && (!isNum(d.canvas.w) || d.canvas.w < 1)) out.push('$.doc.canvas.w: must be >= 1');
    if (d.canvas.h !== undefined && (!isNum(d.canvas.h) || d.canvas.h < 1)) out.push('$.doc.canvas.h: must be >= 1');
    if (d.canvas.bg !== undefined && typeof d.canvas.bg !== 'string') out.push('$.doc.canvas.bg: must be a string');
  }
  if (!Array.isArray(d.items)) { out.push('$.doc.items: required array'); return; }
  if (d.items.length > LIMITS.imageItems) fail(E.LIMIT, `doc.items exceeds limit ${LIMITS.imageItems} (${d.items.length})`);
  d.items.forEach((n, i) => checkNode(n, `$.doc.items[${i}]`, out, 0));
  if (d.ext !== undefined && !isObj(d.ext)) out.push('$.doc.ext: must be an object');
}

// ---- semantics ----

function walkNode(n, visit, where) {
  if (!isObj(n)) return;
  visit(n, where);
  for (const ck of ['children', 'kids', 'nodes', 'layers', 'clips', 'items']) {
    if (Array.isArray(n[ck])) n[ck].forEach((c, i) => walkNode(c, visit, `${where}.${ck}[${i}]`));
  }
}

export function collectIds(doc) {
  const ids = new Map();
  const add = (id, where) => {
    if (typeof id !== 'string' || !id) return;
    if (ids.has(id)) ids.get(id).push(where); else ids.set(id, [where]);
  };
  for (const a of doc.assets || []) add(a && a.id, 'asset');
  const d = doc.doc || {};
  for (const k of ['media', 'meshes', 'luts']) if (Array.isArray(d[k])) for (const m of d[k]) add(m && m.id, k);
  const walkBoard = (b, where) => {
    if (!isObj(b)) return;
    add(b.id, where);
    for (const ck of ['nodes', 'layers', 'clips', 'items']) {
      if (Array.isArray(b[ck])) b[ck].forEach((n, i) => walkNode(n, (e, w) => add(e.id, w), `${where}.${ck}[${i}]`));
    }
  };
  for (const k of ['pages', 'components', 'comps']) if (Array.isArray(d[k])) d[k].forEach((p, i) => walkBoard(p, `${k}[${i}]`));
  if (Array.isArray(d.tracks)) d.tracks.forEach((t, i) => walkBoard(t, `tracks[${i}]`));
  if (Array.isArray(d.items)) d.items.forEach((n, i) => walkNode(n, (e, w) => add(e.id, w), `items[${i}]`));
  return ids;
}

export function checkSemantics(doc, out) {
  if (!Array.isArray(doc.assets)) fail(E.SCHEMA, 'assets must be an array');
  const assetIds = new Set();
  for (const a of doc.assets) {
    if (!isObj(a)) continue;
    if (assetIds.has(a.id)) out.push(`$.assets: duplicate asset id ${a.id}`);
    assetIds.add(a.id);
    if (!SHA_RE.test(a.sha256 || '')) out.push(`$.assets[${a.id}]: sha256 missing`);
    if (!(a.bytes > 0)) out.push(`$.assets[${a.id}]: bytes must be > 0`);
  }
  const ids = collectIds(doc);
  for (const [id, places] of ids) {
    const real = places.filter(p => p !== 'asset');
    if (real.length > 1) out.push(`duplicate entity id ${id} at ${real.join(', ')}`);
  }
  if (Array.isArray(doc.relations)) {
    for (let i = 0; i < doc.relations.length; i++) {
      const r = doc.relations[i];
      if (!isObj(r)) continue;
      if (!ids.has(r.from)) out.push(`$.relations[${i}]: from ${r.from} not found`);
      if (!ids.has(r.to)) out.push(`$.relations[${i}]: to ${r.to} not found`);
    }
  }
  if (isObj(doc.state)) {
    if (Array.isArray(doc.state.selection)) {
      for (const s of doc.state.selection) if (!ids.has(s)) out.push(`$.state.selection: ${s} not found`);
    }
    if (typeof doc.state.activePage === 'string' && doc.state.activePage && !ids.has(doc.state.activePage)) {
      out.push(`$.state.activePage: ${doc.state.activePage} not found`);
    }
  }
}

// ---- construction ----

export function createDoc({ kind, id, name, doc, assets = [], relations = [], origin, settings, state, history, ext }) {
  const base = {
    hds: '1.0',
    kind,
    id: id || docIdFor([kind, name, doc]),
    version: HDS_VERSION,
    meta: {
      name: name || 'Untitled',
      locale: 'ar',
      dir: 'rtl',
      app: { name: 'hatoomi-studio', version: '1.0.0' }
    },
    assets,
    relations,
    state: state || { selection: [], activePage: null, tool: null, view: { zoom: 1, x: 0, y: 0 } },
    history: history || { version: 1, limit: 50, snapshots: 5, cursor: 0 },
    doc
  };
  if (settings) base.settings = settings;
  if (origin) base.origin = origin;
  if (ext && Object.keys(ext).length) base.ext = ext;
  return base;
}
