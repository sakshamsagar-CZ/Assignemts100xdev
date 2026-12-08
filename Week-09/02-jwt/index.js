const jwt = require('jsonwebtoken');
const jwtPassword = 'secret_key';

function signJwtWithRole(username, role) {
  if (typeof username !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) return null;
  if (role !== 'admin' && role !== 'guest') return null;
  return jwt.sign({ username, role }, jwtPassword);
}

function isAdmin(token) {
  if (typeof token !== 'string' || !token) return false;
  try { return jwt.verify(token, jwtPassword).role === 'admin'; } catch { return false; }
}

module.exports = { signJwtWithRole, isAdmin, jwtPassword };
