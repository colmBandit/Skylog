const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { AUTH_COOKIE } = require('../middleware/auth');
const { jwtSecret, jwtExpiresIn, isProduction } = require('../config/env');

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  // Frontend and API live on different domains in production, so the cookie must be cross-site.
  sameSite: isProduction ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const setAuthCookie = (res, user) => {
  const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });
  res.cookie(AUTH_COOKIE, token, cookieOptions);
};

exports.register = async (req, res) => {
  const { firstName, lastName, username, password, email } = req.body;

  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) throw new HttpError(409, 'Username or email is already taken');

  const user = await User.create({ firstName, lastName, username, password, email });
  res.status(201).json({ message: 'User registered successfully', user });
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username }).select('+password');
  // Same message for both cases so attackers can't probe which usernames exist.
  if (!user || !(await user.matchPassword(password))) {
    throw new HttpError(401, 'Invalid username or password');
  }

  setAuthCookie(res, user);
  res.json({ message: 'Logged in successfully', user });
};

const clearAuthCookie = (res) => {
  const { maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie(AUTH_COOKIE, clearOptions);
};
exports.clearAuthCookie = clearAuthCookie;

exports.logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully' });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'You are not authenticated');
  res.json({ user });
};
