const wait = seconds => new Promise(resolve => setTimeout(resolve, Math.max(0, seconds) * 1000));
const wait1 = t => wait(t);
const wait2 = t => wait(t);
const wait3 = t => wait(t);

function calculateTime(t1, t2, t3) {
  const start = Date.now();
  return wait1(t1).then(() => wait2(t2)).then(() => wait3(t3)).then(() => Date.now() - start);
}

module.exports = calculateTime;
