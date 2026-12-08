function eventLoopRace() { console.log('1: Synchronous'); setTimeout(() => console.log('2: Macrotask (I/O)'), 0); Promise.resolve().then(() => console.log('3: Microtask (Promise)')); console.log('4: Synchronous'); }
module.exports = eventLoopRace;
