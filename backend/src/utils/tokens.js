const crypto = require('crypto');

// One-time tokens for email links. Only the SHA-256 hash is stored, so a leaked
// database can't be used to reset passwords or verify emails.
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const createToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
};

module.exports = { createToken, hashToken };
