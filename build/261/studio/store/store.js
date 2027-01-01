// Hatoomi Studio — StudioStore (Phase 2): save/load, assets, autosave, recovery,
// backups, snapshots and rollback. Adapter-agnostic (MemoryAdapter in tests, IDB in browser).
import { E, HdsError, fail } from '../hds/errors.js';
import { assertValid, validateDocument, canonicalJSON } from '../hds/core.js';
import { sha256Bytes, base64ToBytes } from '../hds/sha256.js';
import { STORES } from './schema.js';
import { MemoryAdapter } from './adapters.js';

const sclone = v => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));

const DATA_URL = /^data:([a-zA-Z0-9.+/-]+)?(;[a-zA-Z0-9=._-]+)*;base64,(.*)$/s;

export function decodeDataUrl(dataUrl) {
  const m = typeof dataUrl === 'string' ? DATA_URL.exec(dataUrl) : null;
  if (!m) return null;
  const mime = m[1] || 'application/octet-stream';
  let bytes;
  try { bytes = base64ToBytes(dataUrl.slice(dataUrl.indexOf(',') + 1)); } catch (e) { return null; }
  return { mime, bytes, sha256: sha256Bytes(bytes) };
}

export class MigrationRegistry {
  constructor() { this.steps = []; }
  register(from, to, apply, note = '') {
    if (!(to > from)) throw new Error('migration must move forward');
    if (this.steps.some(s => s.from === from || s.to === to)) throw new Error('migration step already registered for this version');
    this.steps.push({ from, to, apply, note });
    this.steps.sort((a, b) => a.from - b.from);
    return this;
  }
  latest(from) { return this.steps.filter(s => s.from >= from).reduce((v, s) => Math.max(v, s.to), from); }
  migrate(doc, target = null) {
    if (!doc || typeof doc !== 'object') fail(E.CORRUPT, 'document is not an object');
    let cur = sclone(doc);
    let version = parseInt(String(cur.version || '0.0.0').split('.')[0], 10);
    if (!Number.isFinite(version)) version = 0;
    if (cur.hds && cur.hds !== '1.0') {
      const major = parseInt(String(cur.hds).split('.')[0], 10);
      if (major > 1) fail(E.VERSION_NEWER, `HDS ${cur.hds} is newer than supported`);
    }
    const goal = target === null ? this.latest(version) : target;
    if (version > goal) fail(E.VERSION_NEWER, `document version ${version} is newer than target ${goal}`);
    let guard = 0;
    while (version < goal) {
      const step = this.steps.find(s => s.from === version && s.to <= goal);
      if (!step) fail(E.VERSION_UNKNOWN, `no migration path from version ${version}`);
      if (++guard > 100) fail(E.MIGRATION, 'migration loop');
      let next;
      try { next = step.apply(sclone(cur)); }
      catch (err) { throw new HdsError(E.MIGRATION, `migration ${step.from}->${step.to} failed: ${err.message}`, { from: step.from, to: step.to }); }
      if (!next || typeof next !== 'object') fail(E.MIGRATION, 'migration returned nothing');
      cur = next;
      const nv = parseInt(String(cur.version || '0.0.0').split('.')[0], 10);
      if (nv !== step.to) fail(E.MIGRATION, `migration ${step.from}->${step.to} returned version ${cur.version}`);
      version = nv;
    }
    return cur;
  }
}

export const defaultMigrations = () =>
  new MigrationRegistry().register(
    0, 1,
    doc => ({ ...doc, hds: '1.0', version: '1.0.0', assets: doc.assets || [], relations: doc.relations || [] }),
    'pre-HDS draft → HDS 1.0 envelope'
  );

export class StudioStore {
  constructor(adapter = new MemoryAdapter(), { now = () => Date.now(), quotaBytes = 50 * 1024 * 1024, autosave = {}, migrations = defaultMigrations() } = {}) {
    this.a = adapter;
    this.now = now;
    this.quotaBytes = quotaBytes;
    this.autosaveCfg = { debounceMs: 400, maxSnapshots: 3, minIntervalMs: 180000, ...autosave };
    this.migrations = migrations;
    this.pending = new Map();
    this.seq = 0;
  }

  // ---- projects ----
  async saveProject(doc, { allowInvalid = false } = {}) {
    if (!allowInvalid) assertValid(doc);
    const id = doc.id;
    const prev = await this.a.get('projects', id);
    const saved = sclone(doc);
    saved.meta = { ...(saved.meta || {}), updatedAt: new Date(this.now()).toISOString() };
    saved.rev = (prev && Number.isInteger(prev.rev) ? prev.rev : 0) + 1;
    await this.a.put('projects', id, saved);
    return saved;
  }

  async loadProject(id, { migrate = true } = {}) {
    const raw = await this.a.get('projects', id);
    if (!raw) return null;
    let doc = raw;
    if (migrate) doc = this.migrations.migrate(raw);
    const issues = validateDocument(doc, { semantic: true });
    if (issues.length) fail(E.SCHEMA, 'stored project failed validation: ' + issues[0], issues);
    return doc;
  }

  async listProjects() {
    const list = await this.a.entries('projects');
    return list.map(([, p]) => ({ id: p.id, name: p.meta && p.meta.name, kind: p.kind, rev: p.rev, updatedAt: p.meta && p.meta.updatedAt }));
  }

  async deleteProject(id) { await this.a.delete('projects', id); return true; }

  // ---- assets ----
  async putAssetFromDataUrl(dataUrl, meta = {}) {
    const info = decodeDataUrl(dataUrl);
    if (!info) fail(E.STORAGE, 'asset is not a base64 data URL');
    if (meta.sha256 && meta.sha256 !== info.sha256) fail(E.STORAGE, 'asset sha256 does not match its bytes');
    if (!(info.bytes.length > 0)) fail(E.STORAGE, 'asset is empty');
    if (meta.bytes !== undefined && meta.bytes !== info.bytes.length) fail(E.STORAGE, 'asset byte length does not match');
    const existing = await this.a.get('assets', info.sha256);
    const rec = {
      sha256: info.sha256,
      kind: meta.kind || 'image',
      mime: meta.mime || info.mime,
      bytes: info.bytes.length,
      name: meta.name,
      addedAt: existing ? existing.addedAt : this.now(),
      dataUrl
    };
    await this.a.put('assets', info.sha256, rec);
    return info.sha256;
  }

  async putAsset(meta, data) {
    if (typeof data === 'string' && data.startsWith('data:')) return this.putAssetFromDataUrl(data, meta);
    let bytes;
    if (data instanceof Uint8Array) bytes = data;
    else if (typeof data === 'string') bytes = base64ToBytes(data);
    else if (data && data.buffer) bytes = new Uint8Array(data.buffer || data);
    else fail(E.STORAGE, 'unsupported asset data');
    const digest = sha256Bytes(bytes);
    if (meta && meta.sha256 && meta.sha256 !== digest) fail(E.STORAGE, 'asset sha256 does not match its bytes');
    const existing = await this.a.get('assets', digest);
    const dataUrl = 'data:' + (meta && meta.mime ? meta.mime : 'application/octet-stream') + ';base64,' + bytesToB64(bytes);
    const rec = {
      sha256: digest, kind: (meta && meta.kind) || 'binary', mime: (meta && meta.mime) || 'application/octet-stream',
      bytes: bytes.length, name: meta && meta.name, addedAt: existing ? existing.addedAt : this.now(), dataUrl
    };
    await this.a.put('assets', digest, rec);
    return digest;
  }

  async getAsset(sha256) { return (await this.a.get('assets', sha256)) || null; }

  async binaryMap() {
    const map = new Map();
    for (const [, rec] of await this.a.entries('assets')) if (rec.sha256 && rec.dataUrl) map.set(rec.sha256, rec.dataUrl);
    return map;
  }

  async referencedAssets() {
    const refs = new Set();
    for (const [, p] of await this.a.entries('projects')) for (const a of p.assets || []) refs.add(a.sha256);
    return refs;
  }

  async gcAssets({ graceMs = 7 * 864e5 } = {}) {
    const refs = await this.referencedAssets();
    let removed = 0;
    for (const [sum, rec] of await this.a.entries('assets')) {
      if (!refs.has(sum) && this.now() - (rec.addedAt || 0) > graceMs) { await this.a.delete('assets', sum); removed++; }
    }
    return removed;
  }

  // ---- autosave ----
  queueAutosave(projectId, doc) {
    this.pending.set(projectId, { doc: sclone(doc), due: this.now() + this.autosaveCfg.debounceMs });
  }
  async flushAutosave(now = this.now()) {
    const written = [];
    for (const [projectId, p] of [...this.pending.entries()]) {
      if (now < p.due) continue;
      const key = `${projectId}@${now}@${++this.seq}`;
      await this.a.put('autos', key, { key, projectId, ts: now, doc: p.doc, bytes: canonicalJSON(p.doc).length });
      this.pending.delete(projectId);
      const all = (await this.a.entries('autos')).filter(([, v]) => v.projectId === projectId).sort((a, b) => b[1].ts - a[1].ts || String(b[0]).localeCompare(String(a[0])));
      for (const [k] of all.slice(this.autosaveCfg.maxSnapshots)) await this.a.delete('autos', k);
      written.push(key);
    }
    return written;
  }
  async snapshots(projectId) {
    return (await this.a.entries('autos')).filter(([, v]) => v.projectId === projectId).map(([, v]) => v).sort((a, b) => b.ts - a.ts);
  }

  // ---- recovery ----
  async recover(projectId) {
    try {
      const doc = await this.loadProject(projectId);
      if (doc) return { doc, from: 'project', ts: this.now() };
    } catch (e) { /* fall through to snapshots */ }
    for (const snap of await this.snapshots(projectId)) {
      const issues = validateDocument(snap.doc, { semantic: true });
      if (!issues.length) return { doc: snap.doc, from: 'auto', ts: snap.ts };
    }
    return null;
  }

  // ---- backup / snapshots ----
  async exportBackup({ includeAssets = true } = {}) {
    const projects = (await this.a.entries('projects')).map(([, p]) => p);
    const assets = [];
    if (includeAssets) {
      for (const [, a] of await this.a.entries('assets')) {
        assets.push({ sha256: a.sha256, kind: a.kind, bytes: a.bytes, mime: a.mime, name: a.name, addedAt: a.addedAt, dataUrl: a.dataUrl });
      }
    }
    const kv = Object.fromEntries(await this.a.entries('kv'));
    return { app: 'hatoomi-studio-backup', version: 1, exportedAt: new Date(this.now()).toISOString(), projects, assets, kv };
  }

  async snapshotAll(label = 'pre-import') {
    const id = `snap_${this.now()}_${++this.seq}`;
    const dump = {};
    for (const s of Object.keys(STORES)) if (s !== 'backups') dump[s] = await this.a.entries(s);
    await this.a.put('backups', id, { id, label, createdAt: this.now(), dump });
    return id;
  }

  async rollback(snapshotId) {
    const snap = await this.a.get('backups', snapshotId);
    if (!snap) fail(E.STORAGE, 'snapshot not found');
    for (const s of Object.keys(STORES)) {
      if (s === 'backups') continue;
      await this.a.clear(s);
      for (const [k, v] of snap.dump[s] || []) await this.a.put(s, k, v);
    }
    return true;
  }

  async importBackup(env, { mode = 'replace' } = {}) {
    if (!env || env.app !== 'hatoomi-studio-backup') fail(E.CORRUPT, 'not a Hatoomi Studio backup');
    if (!Number.isInteger(env.version) || env.version > 1) fail(E.VERSION_NEWER, 'backup version is newer than supported');
    if (!Array.isArray(env.projects)) fail(E.CORRUPT, 'backup has no projects array');
    if (env.assets && !Array.isArray(env.assets)) fail(E.CORRUPT, 'backup assets must be an array');
    const prepared = env.projects.map(p => {
      const d = this.migrations.migrate(p);
      assertValid(d);
      return d;
    });
    const pre = await this.snapshotAll('pre-import');
    try {
      if (mode === 'replace') {
        for (const s of ['projects', 'assets', 'kv']) await this.a.clear(s);
      }
      for (const d of prepared) await this.saveProject(d);
      for (const a of env.assets || []) {
        if (a && a.sha256 && a.dataUrl !== undefined) await this.a.put('assets', a.sha256, { ...a });
      }
      for (const [k, v] of Object.entries(env.kv || {})) await this.a.put('kv', k, v);
    } catch (err) {
      await this.rollback(pre);
      throw err;
    }
    return { imported: prepared.length, snapshot: pre };
  }
}

export function parseBackupText(text) {
  try { return JSON.parse(text); } catch (e) { fail(E.CORRUPT, 'backup text is not valid JSON'); }
}

function bytesToB64(bytes) {
  let s = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(bytes.length, i + chunk)));
  return btoa(s);
}
