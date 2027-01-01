// HDS error vocabulary — shared by core, converters, storage and dual-write.
// Same codes as Phase 1 contract (results/studio-phase1/artifacts/hds/errors.mjs).
export const HDS_VERSION = '1.0.0';
export const HDS_SCHEMA = '1.0';
export const SUPPORTED_MAJOR = 1;

export class HdsError extends Error {
  constructor(code, message, detail) {
    super(message);
    this.name = 'HdsError';
    this.code = code;
    this.detail = detail || null;
  }
}

export const E = {
  CORRUPT: 'HDS_CORRUPT',
  VERSION_NEWER: 'HDS_VERSION_NEWER',
  VERSION_UNKNOWN: 'HDS_VERSION_UNKNOWN',
  FORMAT: 'HDS_FORMAT_MISMATCH',
  SCHEMA: 'HDS_SCHEMA_INVALID',
  RELATION: 'HDS_RELATION_BROKEN',
  ASSET_MISSING: 'HDS_ASSET_BINARY_MISSING',
  LIMIT: 'HDS_LIMIT_EXCEEDED',
  MIGRATION: 'HDS_MIGRATION_FAILED',
  STORAGE: 'HDS_STORAGE_ERROR'
};

export function fail(code, message, detail) {
  throw new HdsError(code, message, detail);
}
