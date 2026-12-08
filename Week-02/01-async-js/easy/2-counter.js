// Counter implemented recursively with setTimeout (no setInterval).
let counter = 0;
function updateCounter() {
  counter += 1;
  console.log(counter);
  setTimeout(updateCounter, 1000);
}
setTimeout(updateCounter, 1000);
