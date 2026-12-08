function printClock() {
  const now = new Date();
  const pad = value => String(value).padStart(2, '0');
  const h24 = pad(now.getHours());
  const h12 = pad((now.getHours() % 12) || 12);
  const time = `${h24}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const time12 = `${h12}:${pad(now.getMinutes())}:${pad(now.getSeconds())} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
  console.clear();
  console.log(time);
  console.log(time12);
}
printClock();
setInterval(printClock, 1000);
