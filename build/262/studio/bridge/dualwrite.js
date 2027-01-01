// Dual-write engine (Phase 2): mirrors eligible (isolated test) legacy projects into HDS,
// compares content across both systems on every write, logs every write and supports rollback.
// The legacy save path is never blocked, changed or auto-corrected by this engine.
import { convertToHDS, convertToLegacy } from '../hds/converters/index.js';
import { assertValid, canonicalJSON, contentHash, documentHash, sha256Hex } from '../hds/core.js';
import { E, HdsError } from '../hds/errors.js';

const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

function errToObj(e) {
  if (!e) return { code: 'UNKNOWN', message: 'unknown error' };
  return { code: e.code || 'ERROR', message: String(e.message || e) };
}

function preview(v) {
  if (v === undefined) return undefined;
  if (v === null || typeof v !== 'object') return typeof v === 'string' && v.length > 160 ? v.slice(0, 160) + '…' : v;
  try {
    const s = JSON.stringify(v);
    return s.length > 160 ? s.slice(0, 160) + '…' : JSON.parse(s);
  } catch (e) { return String(v); }
}

// Structural diff with id-keyed array matching. Returns {count, diffs, truncated}.
export function diffValues(a, b, { max = 200 } = {}) {
  const diffs = [];
  let count = 0;
  const push = (path, kind, before, after) => {
    count++;
    if (diffs.length < max) diffs.push({ path, kind, before: preview(before), after: preview(after) });
  };
  const walk = (x, y, path) => {
    if (Object.is(x, y)) return;
    if (x === undefined) { push(path, 'added', undefined, y); return; }
    if (y === undefined) { push(path, 'removed', x, undefined); return; }
    if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object') { push(path, 'changed', x, y); return; }
    if (Array.isArray(x) || Array.isArray(y)) {
      if (!Array.isArray(x) || !Array.isArray(y)) { push(path, 'changed', x, y); return; }
      const idKeyed = x.length > 0 && y.length > 0 &&
        x.every(e => e && typeof e === 'object' && typeof e.id === 'string') &&
        y.every(e => e && typeof e === 'object' && typeof e.id === 'string');
      if (idKeyed) {
        const xm = new Map(x.map(e => [e.id, e]));
        const ym = new Map(y.map(e => [e.id, e]));
        const xo = x.map(e => e.id), yo = y.map(e => e.id);
        if (xo.length !== yo.length || xo.some((id, i) => id !== yo[i])) {
          push(path + '.<order>', 'changed', xo.slice(0, 40), yo.slice(0, 40));
        }
        for (const [id, e] of xm) {
          if (!ym.has(id)) push(`${path}[id=${id}]`, 'removed', e, undefined);
          else walk(e, ym.get(id), `${path}[id=${id}]`);
        }
        for (const [id, e] of ym) if (!xm.has(id)) push(`${path}[id=${id}]`, 'added', undefined, e);
        return;
      }
      if (x.length !== y.length) push(path + '.length', 'changed', x.length, y.length);
      const n = Math.min(x.length, y.length);
      for (let i = 0; i < n; i++) walk(x[i], y[i], `${path}[${i}]`);
      for (let i = y.length; i < x.length; i++) push(`${path}[${i}]`, 'removed', x[i], undefined);
      for (let i = x.length; i < y.length; i++) push(`${path}[${i}]`, 'added', undefined, y[i]);
      return;
    }
    const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
    for (const k of keys) walk(x[k], y[k], path ? `${path}.${k}` : k);
  };
  walk(a, b, '');
  return { count, diffs, truncated: count > diffs.length };
}

// Independent relation scanner over the legacy document (does not use the converter).
export function scanLegacyReferences(legacy) {
  const expected = [];
  const broken = [];
  const seen = new Set();
  const add = (type, from, to) => {
    const key = `${type}|${from}|${to}`;
    if (seen.has(key)) return;
    seen.add(key);
    expected.push({ type, from, to });
  };
  if (!legacy || typeof legacy !== 'object') return { expected, broken };
  if (legacy.format === 'hatdesign') {
    const assetIds = new Set((legacy.assets || []).map(a => a && a.id));
    for (const p of legacy.pages || []) {
      for (const l of (p && p.layers) || []) {
        if (!l || !l.id) continue;
        if (typeof l.assetId === 'string' && l.assetId) {
          if (assetIds.has(l.assetId)) add('asset', l.id, l.assetId);
          else broken.push({ type: 'asset', from: l.id, to: l.assetId });
        }
        // layer.clip is kept verbatim in ext; it is not a semantic relation (decision 2026-12-27).
      }
    }
  } else if (legacy.format === 'hatimage') {
    const assetIds = new Set((legacy.assets || []).map(a => a && a.id));
    for (const l of legacy.items || []) {
      if (!l || !l.id) continue;
      if (typeof l.asset === 'string' && l.asset) {
        if (assetIds.has(l.asset)) add('asset', l.id, l.asset);
        else broken.push({ type: 'asset', from: l.id, to: l.asset });
      }
      if (typeof l.mask === 'string' && l.mask) {
        if (assetIds.has(l.mask)) add('mask', l.id, l.mask);
        else broken.push({ type: 'mask', from: l.id, to: l.mask });
      }
    }
  }
  return { expected, broken };
}

const relKey = r => `${r.type}|${r.from}|${r.to}`;

export function createMemoryLog(cap = 200) {
  return {
    cap,
    entries: [],
    push(e) { this.entries.push(e); if (this.entries.length > this.cap) this.entries.shift(); return e; },
    list() { return clone(this.entries); },
    clear() { this.entries = []; }
  };
}

export function createStorageLog(storage, key = 'hatoomi.studio.hds.log', cap = 200) {
  const read = () => {
    try {
      const raw = storage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  };
  const write = arr => { try { storage.setItem(key, JSON.stringify(arr)); } catch (e) { /* quota */ } };
  return {
    cap,
    push(e) { const arr = read(); arr.push(e); while (arr.length > cap) arr.shift(); write(arr); return e; },
    list() { return read(); },
    clear() { write([]); }
  };
}

export class DualWriteEngine {
  constructor({ store, kind, now = () => Date.now(), log = createMemoryLog(), flag = { enabled: true, testPrefix: 'hds-test-', testProjects: [] } } = {}) {
    if (!store) throw new Error('DualWriteEngine needs a StudioStore');
    this.store = store;
    this.kind = kind;
    this.now = now;
    this.log = log;
    this.flag = { testPrefix: 'hds-test-', testProjects: [], ...flag };
    this.seq = 0;
  }

  isEligible(projectId) {
    if (!this.flag || this.flag.enabled !== true) return false;
    if (typeof projectId !== 'string' || !projectId) return false;
    if (Array.isArray(this.flag.testProjects) && this.flag.testProjects.includes(projectId)) return true;
    return typeof this.flag.testPrefix === 'string' && this.flag.testPrefix.length > 0 && projectId.startsWith(this.flag.testPrefix);
  }

  prevKey(projectId) { return `dualwrite:prev:${this.kind}:${projectId}`; }

  _log(entry) {
    entry.seq = ++this.seq;
    this.log.push(entry);
    return entry;
  }

  _parse(legacyInput) {
    if (typeof legacyInput === 'string') return JSON.parse(legacyInput);
    return clone(legacyInput);
  }

  async _compare({ legacy, hds, conv, entry, writeOk }) {
    // 1) round-trip equality: export HDS back to legacy using binaries from the store
    let binaries = new Map();
    try { binaries = await this.store.binaryMap(); } catch (e) { binaries = new Map(); }
    for (const [id, du] of conv.binaries || []) {
      const meta = (hds.assets || []).find(a => a.id === id);
      if (meta && binaries.has(meta.sha256)) continue;
      if (!binaries.has(id)) binaries.set(id, du);
    }
    const rt = convertToLegacy(hds, { binaries });
    const rtDiff = diffValues(legacy, rt.legacy, { max: 25 });
    entry.roundTrip = {
      equal: rtDiff.count === 0,
      diffCount: rtDiff.count,
      diffs: rtDiff.diffs,
      exportIssues: rt.issues
    };
    entry.legacyHash = sha256Hex(canonicalJSON(legacy));
    entry.hdsHash = documentHash(hds);
    entry.hdsContentHash = contentHash(hds);

    // 2) assets: same ids in the same order, sha256 match, binaries present in the store
    const lAssets = Array.isArray(legacy.assets) ? legacy.assets : [];
    const hAssets = Array.isArray(hds.assets) ? hds.assets : [];
    const idOrderEqual = lAssets.length === hAssets.length && lAssets.every((a, i) => a && a.id === hAssets[i].id);
    let shaEqual = true;
    const missingInStore = [];
    for (let i = 0; i < Math.min(lAssets.length, hAssets.length); i++) {
      const la = lAssets[i], ha = hAssets[i];
      if (!la || !ha) continue;
      const info = typeof la.dataUrl === 'string' && la.dataUrl.startsWith('data:') ? shaOfDataUrl(la.dataUrl) : null;
      if (info && info !== ha.sha256) shaEqual = false;
      if (writeOk) {
        const rec = await this.store.getAsset(ha.sha256);
        if (!rec) missingInStore.push(ha.sha256);
      }
    }
    entry.assets = {
      equal: idOrderEqual && shaEqual && missingInStore.length === 0,
      legacyCount: lAssets.length,
      hdsCount: hAssets.length,
      orderEqual: idOrderEqual,
      shaEqual,
      missingInStore
    };

    // 3) relations: declared in HDS == expected from an independent legacy scan; no broken refs
    const scan = scanLegacyReferences(legacy);
    const declared = (hds.relations || []).map(relKey).sort();
    const expected = scan.expected.map(relKey).sort();
    const sameLen = declared.length === expected.length;
    const same = sameLen && declared.every((k, i) => k === expected[i]);
    entry.relations = {
      equal: same && scan.broken.length === 0,
      declared: declared.length,
      expected: expected.length,
      broken: scan.broken,
      onlyDeclared: same ? [] : declared.filter(k => !expected.includes(k)).slice(0, 20),
      onlyExpected: same ? [] : expected.filter(k => !declared.includes(k)).slice(0, 20)
    };
    entry.warnings = (conv.issues || []).slice(0, 50);
  }

  async writeFromLegacy(legacyInput, { source = 'save' } = {}) {
    const at = new Date(this.now()).toISOString();
    let legacy;
    try { legacy = this._parse(legacyInput); }
    catch (e) {
      return this._log({ at, action: 'write', kind: this.kind, source, projectId: null, ok: false, stage: 'parse', errors: [errToObj(e)] });
    }
    const projectId = legacy && typeof legacy.id === 'string' ? legacy.id : null;
    if (!this.isEligible(projectId)) return { skipped: true, reason: 'not-test-project', projectId };

    const entry = { at, action: 'write', kind: this.kind, source, projectId, ok: false, stage: null, errors: [] };
    let hds, conv;
    try {
      conv = convertToHDS(legacy);
      hds = conv.hds;
      entry.hdsId = hds.id;
    } catch (e) {
      entry.stage = 'convert';
      entry.errors.push(errToObj(e));
      return this._log(entry);
    }
    try { assertValid(hds); }
    catch (e) {
      entry.stage = 'validate';
      entry.errors.push(errToObj(e));
      return this._log(entry);
    }

    let writeOk = true;
    for (const [assetId, dataUrl] of conv.binaries || []) {
      const meta = (hds.assets || []).find(a => a.id === assetId);
      try {
        await this.store.putAssetFromDataUrl(dataUrl, {
          kind: meta ? meta.kind : 'image',
          mime: meta ? meta.mime : undefined,
          sha256: meta ? meta.sha256 : undefined,
          bytes: meta ? meta.bytes : undefined,
          name: meta ? meta.name : undefined
        });
      } catch (e) {
        writeOk = false;
        entry.errors.push({ stage: 'asset', asset: assetId, ...errToObj(e) });
      }
    }

    let prev = null;
    try { prev = await this.store.a.get('projects', hds.id); } catch (e) { /* none */ }
    try {
      if (prev) await this.store.a.put('kv', this.prevKey(projectId), { doc: prev, hdsId: hds.id, at });
      await this.store.saveProject(hds);
    } catch (e) {
      writeOk = false;
      entry.stage = 'write';
      entry.errors.push(errToObj(e));
    }

    try { await this._compare({ legacy, hds, conv, entry, writeOk }); }
    catch (e) { entry.errors.push({ stage: 'compare', ...errToObj(e) }); }

    if (prev) {
      try {
        const a = clone(prev), b = clone(hds);
        delete a.state; delete b.state; delete a.rev; delete b.rev;
        if (a.meta) delete a.meta.updatedAt;
        if (b.meta) delete b.meta.updatedAt;
        const d = diffValues(a, b, { max: 8 });
        entry.changedFromPrevious = { count: d.count, sample: d.diffs };
      } catch (e) { /* ignore */ }
    } else {
      entry.changedFromPrevious = null;
    }
    entry.legacyBytes = typeof legacyInput === 'string' ? legacyInput.length : canonicalJSON(legacy).length;
    entry.hdsBytes = canonicalJSON(hds).length;
    entry.ok = writeOk && !!entry.roundTrip && entry.roundTrip.equal && entry.assets.equal && entry.relations.equal;
    return this._log(entry);
  }

  async onLegacyLoad(legacyInput) {
    const at = new Date(this.now()).toISOString();
    let legacy;
    try { legacy = this._parse(legacyInput); }
    catch (e) {
      return this._log({ at, action: 'load', kind: this.kind, projectId: null, ok: false, stage: 'parse', errors: [errToObj(e)] });
    }
    const projectId = legacy && typeof legacy.id === 'string' ? legacy.id : null;
    if (!this.isEligible(projectId)) return { skipped: true, reason: 'not-test-project', projectId };
    const entry = { at, action: 'load', kind: this.kind, projectId, ok: true, stage: null, errors: [] };
    let hds;
    try { hds = convertToHDS(legacy).hds; entry.hdsId = hds.id; }
    catch (e) { entry.ok = false; entry.stage = 'convert'; entry.errors.push(errToObj(e)); return this._log(entry); }
    let stored = null;
    try { stored = await this.store.a.get('projects', hds.id); } catch (e) { /* none */ }
    if (!stored) {
      entry.note = 'no-mirror';
      entry.mirrorExists = false;
      return this._log(entry);
    }
    entry.mirrorExists = true;
    const strip = d => { const c = clone(d); delete c.state; delete c.rev; if (c.meta) delete c.meta.updatedAt; return c; };
    const vs = diffValues(strip(stored), strip(hds), { max: 15 });
    entry.mirrorMatches = vs.count === 0;
    entry.mirrorDiffCount = vs.count;
    entry.mirrorDiffs = vs.diffs;
    entry.hdsContentHash = contentHash(hds);
    entry.storedContentHash = contentHash(stored);
    entry.ok = vs.count === 0;
    return this._log(entry);
  }

  async rollback(projectId) {
    const at = new Date(this.now()).toISOString();
    const entry = { at, action: 'rollback', kind: this.kind, projectId, ok: false, stage: null, errors: [] };
    if (!this.isEligible(projectId)) { entry.stage = 'eligibility'; entry.errors.push({ code: 'NOT_TEST_PROJECT', message: 'rollback is limited to isolated test projects' }); return this._log(entry); }
    try {
      const prev = await this.store.a.get('kv', this.prevKey(projectId));
      let hdsId = prev && prev.hdsId;
      if (!hdsId) {
        for (const [, p] of await this.store.a.entries('projects')) {
          if (p && p.settings && p.settings._projectId === projectId) { hdsId = p.id; break; }
        }
      }
      if (!hdsId) { entry.note = 'no-mirror'; entry.ok = true; return this._log(entry); }
      if (prev && prev.doc) {
        await this.store.a.put('projects', hdsId, prev.doc);
        entry.restored = 'previous-doc';
      } else {
        await this.store.a.delete('projects', hdsId);
        entry.restored = 'removed-mirror';
      }
      await this.store.a.delete('kv', this.prevKey(projectId));
      entry.hdsId = hdsId;
      entry.ok = true;
      return this._log(entry);
    } catch (e) {
      entry.stage = 'rollback';
      entry.errors.push(errToObj(e));
      return this._log(entry);
    }
  }
}

function shaOfDataUrl(dataUrl) {
  try {
    const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    // lazy import-free sha: use core's re-export via sha256Bytes
    return sha256HexBytes(bytes);
  } catch (e) { return null; }
}
