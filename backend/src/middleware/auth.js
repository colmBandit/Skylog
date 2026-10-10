const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret } = require('../config/env');

const AUTH_COOKIE = 'skylog_token';

// Rejects the request unless it carries a valid JWT cookie for an existing account whose
// password hasn't changed since the token was issued; sets req.userId.
const requireAuth = async (req, res, next) => {
  const token = req.cookies[AUTH_COOKIE];
  if (!token) {
    return res.status(401).json({ message: 'You are not authenticated' });
  }

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    return res.status(401).json({ message: 'Session expired, please log in again' });
  }

  try {
    const user = await User.findById(payload.sub).select('+passwordChangedAt').lean();
    if (!user) {
      return res.status(401).json({ message: 'You are not authenticated' });
    }
    if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime()) {
      return res.status(401).json({ message: 'Your password was changed. Please log in again.' });
    }
    req.userId = payload.sub;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { requireAuth, AUTH_COOKIE };
