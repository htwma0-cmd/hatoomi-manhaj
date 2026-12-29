// Storage schema (D06 §1) — separate browser database, legacy stores untouched.
export const DB_NAME = 'hatoomi-studio';
export const DB_VERSION = 1;
export const STORES = {
  projects: { keyPath: 'id', indexes: ['updatedAt'] },
  assets: { keyPath: 'sha256', indexes: ['addedAt', 'kind'] },
  thumbs: { keyPath: 'key', indexes: [] },
  kv: { keyPath: 'key', indexes: [] },
  autos: { keyPath: 'key', indexes: ['projectId', 'ts'] },
  migrations: { keyPath: 'id', indexes: [] },
  backups: { keyPath: 'id', indexes: ['createdAt'] }
};
