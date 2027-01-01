// Image Legacy (hatimage v1, design-lab-images.html) ↔ HDS 1.0.
//
// Real legacy project shape (serialized by design-lab-images.html):
//   {format:'hatimage', version:1, id, name, createdAt, updatedAt, w, h, bg,
//    items:[Item], assets:[{id, name, dataUrl}],
//    history:[{id, name, at, data:{w, h, bg, items}}], fonts?:[{key, name}]}
//   Item = {id, kind:'image'|'paint'|'fill'|'adjust', name, hidden, locked, op, blend, clip,
//           x, y, sx, sy, rot, w, h, mask, moff, mf, fx, asset?, ds…?, c1…?}
//
// HDS mapping (D03 §2):
//   doc.canvas       = {w, h, bg}
//   doc.items[]      = Node {id, kind, name, x, y, w, h, rot, ext:{sx,sy,op,blend,clip,mask,fx,asset,...}}
//   assets[]         = HDS asset table (dataUrl → sha256); binaries kept out of the JSON
//   relations[]      = asset (item.asset → asset) · mask (item.mask → asset)
//   settings         = _projectId/_createdAt/_updatedAt/_snapshots/_fonts + unknown root fields
import { E, fail } from '../errors.js';
import { clone } from '../canonical.js';
import { arr, baseDoc, ensureId, extractAssets, isObj, newCtx, readLegacyHeader, rebuildAssets } from './common.js';

export const meta = {
  kind: 'image',
  format: 'hatimage',
  versions: [1],
  acceptedLegacy: 'hatimage (design-lab-images.html saved project / exported file)',
  nonReversible: [
    'Image binaries (dataUrl) move to the asset store keyed by sha256; without the binaries map the exporter cannot rebuild dataUrl (HDS_ASSET_BINARY_MISSING).',
    'Unknown item fields, effects (fx), masks and asset references are preserved verbatim inside node.ext.',
    'Output format and quality (JPEG/WebP) are export choices and are never stored in the project.',
    'Legacy history snapshots (core snapshots) are copied into doc.settings._snapshots as HDS canvas+items; relations are declared for the current items only.'
  ]
};

const ROOT_KNOWN = ['format', 'version', 'id', 'name', 'createdAt', 'updatedAt', 'w', 'h', 'bg', 'items', 'assets', 'history', 'fonts'];
const ITEM_LIFT = ['x', 'y', 'w', 'h', 'rot', 'start', 'dur'];
const ITEM_EXPORT_ORDER = [
  'id', 'kind', 'name', 'hidden', 'locked', 'op', 'blend', 'clip', 'x', 'y', 'sx', 'sy', 'rot', 'w', 'h',
  'mask', 'moff', 'mf', 'fx', 'asset', 'ds', 'dsx', 'dsy', 'dsb', 'dsc', 'dso', 'c1', 'c2', 'grad', 'ga'
];

function itemToHDS(l, ctx, where) {
  if (!isObj(l)) fail(E.CORRUPT, `image: ${where} is not an object`);
  const out = { id: ensureId(l.id, 'l', where, ctx) };
  if ('kind' in l) out.kind = clone(l.kind);
  if ('name' in l) out.name = clone(l.name);
  for (const k of ITEM_LIFT) if (typeof l[k] === 'number') out[k] = l[k];
  const ext = {};
  for (const [k, v] of Object.entries(l)) {
    if (k === 'id' || k === 'kind' || k === 'name') continue;
    if (ITEM_LIFT.includes(k) && typeof v === 'number') continue;
    ext[k] = clone(v);
  }
  if (Object.keys(ext).length) out.ext = ext;
  return out;
}

function itemToLegacy(n) {
  const ext = isObj(n.ext) ? n.ext : {};
  const out = {};
  for (const k of ITEM_EXPORT_ORDER) {
    if (ITEM_LIFT.includes(k)) {
      if (typeof n[k] === 'number') out[k] = n[k];
      else if (n[k] !== undefined && k !== 'start' && k !== 'dur') out[k] = clone(n[k]);
      continue;
    }
    if (k === 'id' || k === 'kind' || k === 'name') {
      if (n[k] !== undefined) out[k] = clone(n[k]);
      continue;
    }
    if (k in ext) out[k] = clone(ext[k]);
  }
  for (const [k, v] of Object.entries(ext)) if (!(k in out) && !ITEM_EXPORT_ORDER.includes(k)) out[k] = clone(v);
  for (const [k, v] of Object.entries(n)) {
    if (k === 'ext' || k === 'id' || k === 'kind' || k === 'name' || ITEM_LIFT.includes(k) || k === 'children') continue;
    if (!(k in out)) out[k] = clone(v);
  }
  return out;
}

function canvasToHDS(raw) {
  const canvas = {};
  if ('w' in raw) canvas.w = clone(raw.w);
  if ('h' in raw) canvas.h = clone(raw.h);
  if ('bg' in raw) canvas.bg = clone(raw.bg);
  return canvas;
}

function coreToHDS(rawCore, ctx, where) {
  if (!isObj(rawCore)) fail(E.CORRUPT, `image: ${where} is not an object`);
  if (!Array.isArray(rawCore.items)) fail(E.CORRUPT, `image: ${where}.items is not an array`);
  return {
    canvas: canvasToHDS(rawCore),
    items: rawCore.items.map((l, i) => itemToHDS(l, ctx, `${where}.items[${i}]`)),
    x_presence: { w: 'w' in rawCore, h: 'h' in rawCore, bg: 'bg' in rawCore, items: true }
  };
}

function snapshotToHDS(h, ctx, where) {
  if (!isObj(h)) fail(E.CORRUPT, `image: ${where} is not an object`);
  const out = { id: ensureId(h.id, 's', where, ctx) };
  if ('name' in h) out.name = clone(h.name);
  if ('at' in h) out.at = clone(h.at);
  out.data = coreToHDS(h.data, ctx, `${where}.data`);
  const ext = {};
  for (const [k, v] of Object.entries(h)) {
    if (['id', 'name', 'at', 'data'].includes(k)) continue;
    ext[k] = clone(v);
  }
  if (Object.keys(ext).length) out.ext = ext;
  out.x_presence = { name: 'name' in h, at: 'at' in h, data: 'data' in h };
  return out;
}

export function toHDS(raw, opts = {}) {
  const ctx = newCtx();
  const header = readLegacyHeader(raw, 'hatimage', 1);
  if (!Array.isArray(raw.items)) fail(E.CORRUPT, 'image: items is not an array');
  const assets = extractAssets(raw.assets, ctx, 'image');
  const doc = {
    canvas: canvasToHDS(raw),
    items: raw.items.map((l, i) => itemToHDS(l, ctx, `items[${i}]`)),
    x_presence: {
      w: 'w' in raw, h: 'h' in raw, bg: 'bg' in raw, items: true,
      assets: 'assets' in raw, history: 'history' in raw, fonts: 'fonts' in raw,
      id: 'id' in raw, name: 'name' in raw, createdAt: 'createdAt' in raw, updatedAt: 'updatedAt' in raw
    }
  };
  const settings = {};
  if ('id' in raw) settings._projectId = clone(raw.id);
  if ('createdAt' in raw) settings._createdAt = clone(raw.createdAt);
  if ('updatedAt' in raw) settings._updatedAt = clone(raw.updatedAt);
  if ('history' in raw) settings._snapshots = arr(raw.history).map((h, i) => snapshotToHDS(h, ctx, `history[${i}]`));
  if ('fonts' in raw) settings._fonts = clone(raw.fonts);
  for (const [k, v] of Object.entries(raw)) if (!ROOT_KNOWN.includes(k)) settings[k] = clone(v);
  const env = baseDoc({ kind: 'image', raw, header, doc, assets, settings, activePage: null });
  env.relations = collectRelations(env, ctx);
  return { hds: env, issues: ctx.issues, binaries: ctx.binaries };
}

function collectRelations(env, ctx) {
  const assets = new Set(arr(env.assets).map(a => a.id));
  const rels = [];
  const seen = new Set();
  const add = (type, from, to) => {
    const key = `${type}|${from}|${to}`;
    if (seen.has(key)) return;
    seen.add(key);
    rels.push({ type, from, to });
  };
  for (const n of arr(env.doc.items)) {
    const ext = isObj(n.ext) ? n.ext : {};
    if (typeof ext.asset === 'string' && ext.asset) {
      if (assets.has(ext.asset)) add('asset', n.id, ext.asset);
      else ctx.issues.push({ code: E.RELATION, where: n.id, missing: ext.asset, type: 'asset' });
    }
    if (typeof ext.mask === 'string' && ext.mask) {
      if (assets.has(ext.mask)) add('mask', n.id, ext.mask);
      else ctx.issues.push({ code: E.RELATION, where: n.id, missing: ext.mask, type: 'mask' });
    }
  }
  return rels;
}

function coreToLegacy(core) {
  const xp = isObj(core.x_presence) ? core.x_presence : null;
  const has = (key, val) => (xp ? !!xp[key] : val !== undefined);
  const out = {};
  const canvas = isObj(core.canvas) ? core.canvas : {};
  if (has('w', canvas.w)) out.w = clone(canvas.w);
  if (has('h', canvas.h)) out.h = clone(canvas.h);
  if (has('bg', canvas.bg)) out.bg = clone(canvas.bg);
  if (has('items', core.items)) out.items = arr(core.items).map(itemToLegacy);
  return out;
}

function snapshotToLegacy(s) {
  const xp = isObj(s.x_presence) ? s.x_presence : null;
  const has = (key, val) => (xp ? !!xp[key] : val !== undefined);
  const out = { id: s.id };
  if (has('name', s.name)) out.name = clone(s.name);
  if (has('at', s.at)) out.at = clone(s.at);
  if (has('data', s.data)) out.data = coreToLegacy(s.data || {});
  const ext = isObj(s.ext) ? s.ext : {};
  for (const [k, v] of Object.entries(ext)) if (!(k in out)) out[k] = clone(v);
  return out;
}

export function toLegacy(hds, opts = {}) {
  if (!isObj(hds) || hds.kind !== 'image') fail(E.FORMAT, 'image exporter expects an HDS image document');
  const ctx = { issues: [], binaries: opts.binaries || new Map() };
  const d = hds.doc || {};
  const settings = isObj(hds.settings) ? hds.settings : {};
  const xp = isObj(d.x_presence) ? d.x_presence : null;
  const has = (key, val) => (xp ? !!xp[key] : val !== undefined);
  const out = { format: 'hatimage', version: hds.origin && Number.isInteger(hds.origin.version) ? hds.origin.version : 1 };
  if (has('id', settings._projectId)) out.id = clone(settings._projectId);
  if (has('name', hds.meta && hds.meta.name)) out.name = clone(hds.meta.name);
  if (has('createdAt', settings._createdAt)) out.createdAt = clone(settings._createdAt);
  if (has('updatedAt', settings._updatedAt)) out.updatedAt = clone(settings._updatedAt);
  const canvas = isObj(d.canvas) ? d.canvas : {};
  if (has('w', canvas.w)) out.w = clone(canvas.w);
  if (has('h', canvas.h)) out.h = clone(canvas.h);
  if (has('bg', canvas.bg)) out.bg = clone(canvas.bg);
  out.items = arr(d.items).map(itemToLegacy);
  if (has('assets', arr(hds.assets))) out.assets = rebuildAssets(hds.assets, ctx.binaries, ctx, 'image');
  if (settings._snapshots !== undefined) out.history = arr(settings._snapshots).map(snapshotToLegacy);
  if (has('fonts', settings._fonts)) out.fonts = clone(settings._fonts);
  for (const [k, v] of Object.entries(settings)) if (!k.startsWith('_')) out[k] = clone(v);
  return { legacy: out, issues: ctx.issues };
}
