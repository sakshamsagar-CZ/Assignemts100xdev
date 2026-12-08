const jwt = require('jsonwebtoken');
const jwtPassword = 'secret';

function signJwt(username, password) {
  if (typeof username !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) return null;
  if (typeof password !== 'string' || password.length < 6) return null;
  return jwt.sign({ username, password }, jwtPassword);
}

function verifyJwt(token) {
  if (typeof token !== 'string' || !token) return false;
  try { jwt.verify(token, jwtPassword); return true; } catch { return false; }
}

function decodeJwt(token) {
  if (typeof token !== 'string' || !token) return false;
  try {
    const decoded = jwt.decode(token);
    return decoded && typeof decoded === 'object' ? true : false;
  } catch { return false; }
}

module.exports = { signJwt, verifyJwt, decodeJwt, jwtPassword };
