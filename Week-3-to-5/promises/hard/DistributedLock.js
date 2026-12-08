class DistributedLock {
  constructor() { this.locks = new Map(); this.sequence = 0; }
  async acquire(lockKey, ttlMs) {
    let state = this.locks.get(lockKey);
    if (!state) { state = { currentOwner: null, queue: [] }; this.locks.set(lockKey, state); }
    if (state.currentOwner && state.currentOwner.expiresAt <= Date.now()) this._release(lockKey, state, state.currentOwner);
    if (!state.currentOwner) return this._grant(lockKey, state, ttlMs);
    return new Promise(resolve => state.queue.push({ ttlMs, resolve, sequence: this.sequence++ }));
  }
  _grant(key, state, ttlMs) {
    const owner = { id: Symbol(key), expiresAt: Date.now() + Math.max(0, ttlMs), timer: null };
    const handle = { unlock: () => this._release(key, state, owner), extend: additionalMs => { if (state.currentOwner !== owner || owner.expiresAt <= Date.now()) return false; owner.expiresAt += Math.max(0, additionalMs); clearTimeout(owner.timer); owner.timer = setTimeout(() => this._release(key, state, owner), Math.max(0, owner.expiresAt - Date.now())); return true; } };
    owner.handle = handle; state.currentOwner = owner; owner.timer = setTimeout(() => this._release(key, state, owner), Math.max(0, owner.expiresAt - Date.now())); return handle;
  }
  _release(key, state, owner) { if (state.currentOwner !== owner) return; clearTimeout(owner.timer); state.currentOwner = null; const next = state.queue.shift(); if (next) next.resolve(this._grant(key, state, next.ttlMs)); }
}
module.exports = DistributedLock;
