class Barrier {
  constructor() { this.isOpen = false; this.waiters = []; }
  wait() { if (this.isOpen) return Promise.resolve(); return new Promise(resolve => this.waiters.push(resolve)); }
  open() { if (this.isOpen) return; this.isOpen = true; const waiters = this.waiters.splice(0); waiters.forEach(resolve => resolve()); }
}
module.exports = Barrier;
