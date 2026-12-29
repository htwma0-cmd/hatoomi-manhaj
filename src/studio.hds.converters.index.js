// Converter registry for the two document kinds implemented in Phase 2.
import * as design from './design.js';
import * as image from './image.js';

export const converters = { design, image };
export const byFormat = Object.fromEntries(Object.values(converters).map(c => [c.meta.format, c]));

export function convertToHDS(legacy, opts) {
  if (!legacy || typeof legacy !== 'object' || Array.isArray(legacy)) {
    throw Object.assign(new Error('legacy document is not an object'), { code: 'HDS_CORRUPT' });
  }
  const c = byFormat[legacy.format];
  if (!c) throw Object.assign(new Error('unsupported legacy format ' + JSON.stringify(legacy.format)), { code: 'HDS_FORMAT_MISMATCH' });
  return c.toHDS(legacy, opts);
}

export function convertToLegacy(hds, opts) {
  const c = converters[hds && hds.kind];
  if (!c) throw Object.assign(new Error('unsupported HDS kind ' + JSON.stringify(hds && hds.kind)), { code: 'HDS_FORMAT_MISMATCH' });
  return c.toLegacy(hds, opts);
}

export function nonReversibleReport() {
  return Object.values(converters).map(c => ({
    kind: c.meta.kind, format: c.meta.format, versions: c.meta.versions,
    acceptedLegacy: c.meta.acceptedLegacy, nonReversible: c.meta.nonReversible
  }));
}
