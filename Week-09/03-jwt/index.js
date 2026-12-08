const jwt = require('jsonwebtoken');
const jwtPassword = 'secret_key';

function signShortLivedToken(username) {
  return jwt.sign({ username }, jwtPassword, { expiresIn: '60s' });
}

function checkTokenStatus(token) {
  if (typeof token !== 'string' || !token) return 'invalid';
  try { jwt.verify(token, jwtPassword); return 'valid'; }
  catch (error) { return error && error.name === 'TokenExpiredError' ? 'expired' : 'invalid'; }
}

module.exports = { signShortLivedToken, checkTokenStatus, jwtPassword };
