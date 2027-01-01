// HDS limits and identifier patterns (D02 §1, §5).
export const ID_RE = /^[A-Za-z0-9_.:-]{1,96}$/;
export const ASSET_ID_RE = ID_RE;

export const LIMITS = {
  // per-group element ceilings (D02 §5)
  nodesPerBoard: 50000,
  boards: 1000,
  pages: 1000,
  components: 1000,
  imageItems: 50000,
  assets: 100000,
  relations: 500000,
  undo: 1000,
  snapshots: 5,
  // storage defaults (D06)
  autosaveDebounceMs: 400,
  autosaveMaxSnapshots: 3,
  gcGraceMs: 7 * 864e5
};
