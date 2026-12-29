// History / undo-redo + named snapshots (D02 §7, D05 history contract).
// Pure state management; states are opaque JSON values (documents or their cores).
const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

export class HistoryLog {
  constructor({ limit = 50, maxSnapshots = 5, now = () => Date.now() } = {}) {
    this.limit = limit;
    this.maxSnapshots = maxSnapshots;
    this.now = now;
    this.undoStack = [];
    this.redoStack = [];
    this.last = null;
    this.snapshots = [];
    this.seq = 0;
  }

  reset(state) {
    this.undoStack = [];
    this.redoStack = [];
    this.last = clone(state);
    this.snapshots = [];
  }

  // Record a new committed state. Unchanged states are ignored. Returns true if recorded.
  commit(state) {
    const key = JSON.stringify(state);
    const lastKey = this.last === null ? null : JSON.stringify(this.last);
    if (key === lastKey) return false;
    if (this.last !== null) {
      this.undoStack.push(this.last);
      if (this.undoStack.length > this.limit) this.undoStack.shift();
    }
    this.last = clone(state);
    this.redoStack = [];
    return true;
  }

  canUndo() { return this.undoStack.length > 0; }
  canRedo() { return this.redoStack.length > 0; }

  undo() {
    if (!this.undoStack.length) return null;
    this.redoStack.push(this.last);
    this.last = this.undoStack.pop();
    return clone(this.last);
  }

  redo() {
    if (!this.redoStack.length) return null;
    this.undoStack.push(this.last);
    this.last = this.redoStack.pop();
    return clone(this.last);
  }

  // Named snapshots kept inside the project file (max 5). Oldest is dropped when full.
  snapshot(name, state) {
    const id = 'snap_' + (++this.seq);
    this.snapshots.push({ id, name: String(name || 'لقطة'), at: new Date(this.now()).toISOString(), state: clone(state === undefined ? this.last : state) });
    while (this.snapshots.length > this.maxSnapshots) this.snapshots.shift();
    return id;
  }

  listSnapshots() { return this.snapshots.map(s => ({ id: s.id, name: s.name, at: s.at })); }

  restore(id) {
    const s = this.snapshots.find(x => x.id === id);
    if (!s) return null;
    return clone(s.state);
  }

  deleteSnapshot(id) {
    const before = this.snapshots.length;
    this.snapshots = this.snapshots.filter(s => s.id !== id);
    return this.snapshots.length !== before;
  }

  stats() { return { undo: this.undoStack.length, redo: this.redoStack.length, snapshots: this.snapshots.length, limit: this.limit, maxSnapshots: this.maxSnapshots }; }
}
