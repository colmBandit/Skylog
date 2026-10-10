const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { createToken, hashToken } = require('../utils/tokens');
const { sendEmail } = require('../services/mailer');
const templates = require('../services/emailTemplates');
const { AUTH_COOKIE } = require('../middleware/auth');
const { jwtSecret, jwtExpiresIn, isProduction, appUrl } = require('../config/env');

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;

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
exports.setAuthCookie = setAuthCookie;

const clearAuthCookie = (res) => {
  const { maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie(AUTH_COOKIE, clearOptions);
};
exports.clearAuthCookie = clearAuthCookie;

// Creates a fresh verification link for the user and emails it.
const sendVerificationEmail = async (user) => {
  const { token, hash } = createToken();
  user.emailVerifyTokenHash = hash;
  user.emailVerifyExpires = new Date(Date.now() + VERIFY_TTL_MS);
  await user.save();
  const link = `${appUrl}/verify-email?token=${token}`;
  await sendEmail({
    to: user.email,
    ...templates.verifyEmail({ firstName: user.firstName, link }),
  });
};

exports.register = async (req, res) => {
  const { firstName, lastName, username, password, email } = req.body;

  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) throw new HttpError(409, 'Username or email is already taken');

  const user = await User.create({ firstName, lastName, username, password, email });
  // A mail outage shouldn't block sign-up; the user can resend from the app.
  try {
    await sendVerificationEmail(user);
  } catch (err) {
    console.error('Could not send verification email:', err.message);
  }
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

exports.logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully' });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'You are not authenticated');
  res.json({ user });
};

// ---------- Email verification ----------

exports.verifyEmail = async (req, res) => {
  const user = await User.findOne({
    emailVerifyTokenHash: hashToken(req.body.token),
    emailVerifyExpires: { $gt: new Date() },
  });
  if (!user) throw new HttpError(400, 'This verification link is invalid or has expired');

  user.emailVerified = true;
  user.emailVerifyTokenHash = undefined;
  user.emailVerifyExpires = undefined;
  await user.save();
  res.json({ message: 'Email confirmed', user });
};

exports.resendVerification = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'You are not authenticated');
  if (user.emailVerified) throw new HttpError(400, 'Your email is already confirmed');
  await sendVerificationEmail(user);
  res.json({ message: `We've sent a new confirmation link to ${user.email}` });
};

// ---------- Password reset ----------

const RESET_REQUESTED =
  "If an account exists for that email, we've sent a link to reset the password.";

exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  // Same response whether or not the account exists, so emails can't be probed.
  if (user) {
    const { token, hash } = createToken();
    user.passwordResetTokenHash = hash;
    user.passwordResetExpires = new Date(Date.now() + RESET_TTL_MS);
    await user.save();
    const link = `${appUrl}/reset-password?token=${token}`;
    try {
      await sendEmail({
        to: user.email,
        ...templates.resetPassword({ firstName: user.firstName, link }),
      });
    } catch (err) {
      console.error('Could not send password reset email:', err.message);
    }
  }
  res.json({ message: RESET_REQUESTED });
};

exports.resetPassword = async (req, res) => {
  const user = await User.findOne({
    passwordResetTokenHash: hashToken(req.body.token),
    passwordResetExpires: { $gt: new Date() },
  });
  if (!user) throw new HttpError(400, 'This reset link is invalid or has expired');

  user.password = req.body.password; // hashed once by the pre-save hook, which also signs out old sessions
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.emailVerified = true; // opening the emailed link proves they own the address
  await user.save();

  setAuthCookie(res, user);
  res.json({ message: 'Password updated', user });
};
