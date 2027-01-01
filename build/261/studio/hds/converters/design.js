// Design Legacy (hatdesign v1/v2, design-lab.html) ↔ HDS 1.0.
//
// Real legacy project shape (v2, as written by design-lab.html):
//   {format:'hatdesign', version, id, name, type, createdAt, updatedAt, active,
//    pages:[{id, name, width, height, bg, guides, layers:[Layer]}],
//    assets:[{id, type, name, dataUrl, w, h}],
//    history:[{id, name, at, active, pages:[Page]}]}
//   Layer = {id, kind, name, locked, hidden, clip, transform, style, shape?, flip?,
//            path?, text?, assetId?, crop?, filters?, key?}
//
// HDS mapping (D03 §1):
//   doc.pages[]      = Board {id, name?, w, h, bg?, nodes°, ext:{guides,...}, x_presence}
//   Board.nodes[]    = Node {id, kind, name, ext:{transform, style, locked, hidden, clip, ...}}
//   assets[]         = HDS asset table (dataUrl → sha256); binaries kept out of the JSON
//   relations[]      = asset (node.assetId → asset); layer.clip is kept verbatim in
//                      node.ext and is NOT turned into a mask relation (decision 2026-12-27)
//   settings         = legacy project metadata (_projectId/_type/_active/_createdAt/_updatedAt/_snapshots)
//                      + unknown root fields verbatim
//   history snapshots (legacy project.history) → doc.settings._snapshots as HDS boards
import { E, fail } from '../errors.js';
import { clone, docIdFor } from '../canonical.js';
import { ID_RE, LIMITS } from '../limits.js';
import { arr, baseDoc, clone as cl, ensureId, extractAssets, isObj, newCtx, readLegacyHeader, rebuildAssets, unknownRoot } from './common.js';

export const meta = {
  kind: 'design',
  format: 'hatdesign',
  versions: [1, 2],
  acceptedLegacy: 'hatdesign (design-lab.html saved project / exported file)',
  nonReversible: [
    'Invalid values that design-lab normProject() already removed before save cannot be restored — conversion starts from the stored JSON.',
    'Asset binaries (dataUrl) live in the asset store keyed by sha256; exporting without the binaries map omits dataUrl and reports HDS_ASSET_BINARY_MISSING.',
    'Fields of a layer that are not part of the HDS envelope are kept verbatim inside node.ext (transform, style, path, text, crop, filters, key, clip, ...); layer.clip is not declared as a semantic relation.',
    'Legacy history snapshots are copied into doc.settings._snapshots as HDS boards; relations are declared for the current pages only.',
    'A v1 document keeps origin.version=1 and is written back as v1.'
  ]
};

const ROOT_KNOWN = ['format', 'version', 'id', 'name', 'type', 'createdAt', 'updatedAt', 'active', 'pages', 'assets', 'history'];
const PAGE_KNOWN = ['id', 'name', 'width', 'height', 'bg', 'layers'];
const LAYER_LIFT = ['x', 'y', 'w', 'h', 'rot', 'start', 'dur'];

function pageToHDS(p, ctx, where) {
  if (!isObj(p)) fail(E.CORRUPT, `design: ${where} is not an object`);
  const b = { id: ensureId(p.id, 'p', where, ctx) };
  if ('name' in p) b.name = cl(p.name);
  if ('width' in p) b.w = cl(p.width);
  if ('height' in p) b.h = cl(p.height);
  if ('bg' in p) b.bg = cl(p.bg);
  const ext = {};
  for (const [k, v] of Object.entries(p)) {
    if (k === 'layers' || PAGE_KNOWN.includes(k)) continue;
    ext[k] = cl(v);
  }
  if ('layers' in p) {
    if (!Array.isArray(p.layers)) fail(E.CORRUPT, `design: ${where}.layers is not an array`);
    b.nodes = p.layers.map((l, i) => nodeToHDS(l, ctx, `${where}.layers[${i}]`));
  }
  b.x_presence = { name: 'name' in p, w: 'width' in p, h: 'height' in p, bg: 'bg' in p, nodes: 'layers' in p };
  if (Object.keys(ext).length) b.ext = ext;
  return b;
}

function nodeToHDS(l, ctx, where) {
  if (!isObj(l)) fail(E.CORRUPT, `design: ${where} is not an object`);
  const out = { id: ensureId(l.id, 'l', where, ctx) };
  if ('kind' in l) out.kind = cl(l.kind);
  if ('name' in l) out.name = cl(l.name);
  for (const k of LAYER_LIFT) if (typeof l[k] === 'number') out[k] = l[k];
  const ext = {};
  for (const [k, v] of Object.entries(l)) {
    if (k === 'id' || k === 'kind' || k === 'name') continue;
    if (LAYER_LIFT.includes(k) && typeof v === 'number') continue;
    ext[k] = cl(v);
  }
  if (Object.keys(ext).length) out.ext = ext;
  return out;
}

function snapshotToHDS(h, ctx, where) {
  if (!isObj(h)) fail(E.CORRUPT, `design: ${where} is not an object`);
  const out = { id: ensureId(h.id, 's', where, ctx) };
  if ('name' in h) out.name = cl(h.name);
  if ('at' in h) out.at = cl(h.at);
  if ('active' in h) out.active = cl(h.active);
  out.pages = arr(h.pages).map((p, i) => pageToHDS(p, ctx, `${where}.pages[${i}]`));
  const ext = {};
  for (const [k, v] of Object.entries(h)) {
    if (['id', 'name', 'at', 'active', 'pages'].includes(k)) continue;
    ext[k] = cl(v);
  }
  if (Object.keys(ext).length) out.ext = ext;
  out.x_presence = { name: 'name' in h, at: 'at' in h, active: 'active' in h, pages: 'pages' in h };
  return out;
}

export function toHDS(raw, opts = {}) {
  const ctx = newCtx();
  const header = readLegacyHeader(raw, 'hatdesign', 2);
  if (!Array.isArray(raw.pages)) fail(E.CORRUPT, 'design: pages is not an array');
  const assets = extractAssets(raw.assets, ctx, 'design');
  const pages = raw.pages.map((p, i) => pageToHDS(p, ctx, `pages[${i}]`));
  const doc = {
    pages,
    x_presence: {
      pages: true,
      assets: 'assets' in raw,
      history: 'history' in raw,
      id: 'id' in raw,
      name: 'name' in raw,
      type: 'type' in raw,
      createdAt: 'createdAt' in raw,
      updatedAt: 'updatedAt' in raw,
      active: 'active' in raw
    }
  };
  const settings = {};
  if ('id' in raw) settings._projectId = cl(raw.id);
  if ('type' in raw) settings._type = cl(raw.type);
  if ('active' in raw) settings._active = cl(raw.active);
  if ('createdAt' in raw) settings._createdAt = cl(raw.createdAt);
  if ('updatedAt' in raw) settings._updatedAt = cl(raw.updatedAt);
  if ('history' in raw) settings._snapshots = arr(raw.history).map((h, i) => snapshotToHDS(h, ctx, `history[${i}]`));
  for (const [k, v] of Object.entries(raw)) if (!ROOT_KNOWN.includes(k)) settings[k] = cl(v);
  const activeOk = typeof raw.active === 'string' && pages.some(p => p.id === raw.active) ? raw.active : null;
  const env = baseDoc({ kind: 'design', raw, header, doc, assets, settings, activePage: activeOk });
  env.relations = collectRelations(env, ctx);
  return { hds: env, issues: ctx.issues, binaries: ctx.binaries };
}

function collectRelations(env, ctx) {
  const assets = new Set(arr(env.assets).map(a => a.id));
  const rels = [];
  const seen = new Set();
  const add = (type, from, to, where) => {
    const key = `${type}|${from}|${to}`;
    if (seen.has(key)) return;
    seen.add(key);
    rels.push({ type, from, to });
  };
  for (const b of arr(env.doc.pages)) {
    for (const n of arr(b && b.nodes)) {
      const ext = isObj(n.ext) ? n.ext : {};
      if (typeof ext.assetId === 'string' && ext.assetId) {
        if (assets.has(ext.assetId)) add('asset', n.id, ext.assetId);
        else ctx.issues.push({ code: E.RELATION, where: n.id, missing: ext.assetId, type: 'asset' });
      }
    }
  }
  return rels;
}

function boardToLegacy(b) {
  const xp = isObj(b.x_presence) ? b.x_presence : null;
  const has = (key, val) => (xp ? !!xp[key] : val !== undefined);
  const out = { id: b.id };
  if (has('name', b.name)) out.name = cl(b.name);
  if (has('w', b.w)) out.width = cl(b.w);
  if (has('h', b.h)) out.height = cl(b.h);
  if (has('bg', b.bg)) out.bg = cl(b.bg);
  const ext = isObj(b.ext) ? b.ext : {};
  for (const [k, v] of Object.entries(ext)) out[k] = cl(v);
  if (has('nodes', b.nodes)) out.layers = arr(b.nodes).map(nodeToLegacy);
  return out;
}

function nodeToLegacy(n) {
  const out = { id: n.id };
  if ('kind' in n) out.kind = cl(n.kind);
  if ('name' in n) out.name = cl(n.name);
  for (const k of LAYER_LIFT) if (typeof n[k] === 'number') out[k] = n[k];
  const ext = isObj(n.ext) ? n.ext : {};
  for (const [k, v] of Object.entries(ext)) out[k] = cl(v);
  for (const [k, v] of Object.entries(n)) {
    if (k === 'ext' || k === 'kind' || k === 'name' || k === 'id') continue;
    if (LAYER_LIFT.includes(k) && typeof v === 'number') continue;
    if (!(k in out)) out[k] = cl(v);
  }
  return out;
}

function snapshotToLegacy(s) {
  const xp = isObj(s.x_presence) ? s.x_presence : null;
  const has = (key, val) => (xp ? !!xp[key] : val !== undefined);
  const out = { id: s.id };
  if (has('name', s.name)) out.name = cl(s.name);
  if (has('at', s.at)) out.at = cl(s.at);
  if (has('active', s.active)) out.active = cl(s.active);
  const ext = isObj(s.ext) ? s.ext : {};
  if (has('pages', s.pages)) out.pages = arr(s.pages).map(boardToLegacy);
  for (const [k, v] of Object.entries(ext)) if (!(k in out)) out[k] = cl(v);
  return out;
}

export function toLegacy(hds, opts = {}) {
  if (!isObj(hds) || hds.kind !== 'design') fail(E.FORMAT, 'design exporter expects an HDS design document');
  const ctx = { issues: [], binaries: opts.binaries || new Map() };
  const d = hds.doc || {};
  const settings = isObj(hds.settings) ? hds.settings : {};
  const xp = isObj(d.x_presence) ? d.x_presence : null;
  const has = (key, val) => (xp ? !!xp[key] : val !== undefined);
  const out = { format: 'hatdesign', version: hds.origin && Number.isInteger(hds.origin.version) ? hds.origin.version : 2 };
  if (has('id', settings._projectId)) out.id = cl(settings._projectId);
  if (has('name', hds.meta && hds.meta.name)) out.name = cl(hds.meta.name);
  if (has('type', settings._type)) out.type = cl(settings._type);
  if (has('createdAt', settings._createdAt)) out.createdAt = cl(settings._createdAt);
  if (has('updatedAt', settings._updatedAt)) out.updatedAt = cl(settings._updatedAt);
  if (has('active', settings._active)) out.active = cl(settings._active);
  out.pages = arr(d.pages).map(boardToLegacy);
  if (has('assets', arr(hds.assets))) out.assets = rebuildAssets(hds.assets, ctx.binaries, ctx, 'design');
  if (settings._snapshots !== undefined) out.history = arr(settings._snapshots).map(snapshotToLegacy);
  for (const [k, v] of Object.entries(settings)) if (!k.startsWith('_')) out[k] = cl(v);
  return { legacy: out, issues: ctx.issues };
}

export { ID_RE, LIMITS };
