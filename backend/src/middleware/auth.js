const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

const AUTH_COOKIE = 'skylog_token';

// Rejects the request unless it carries a valid JWT cookie; sets req.userId.
const requireAuth = (req, res, next) => {
  const token = req.cookies[AUTH_COOKIE];
  if (!token) {
    return res.status(401).json({ message: 'You are not authenticated' });
  }
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired, please log in again' });
  }
};

module.exports = { requireAuth, AUTH_COOKIE };
