const express = require('express');
const rateLimit = require('express-rate-limit');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const {
  registerSchema,
  loginSchema,
  emailOnlySchema,
  tokenSchema,
  resetPasswordSchema,
} = require('../validation/schemas');
const {
  register,
  login,
  logout,
  me,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');

const router = express.Router();

const limiter = (limit, windowMinutes = 15) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many attempts, please try again later' },
  });

// Slow down password guessing: 20 attempts per 15 minutes per IP.
const authLimiter = limiter(20);
// Anything that sends an email gets a tighter limit so it can't be used to spam inboxes.
const emailLimiter = limiter(5);

router.post('/register', authLimiter, validate(registerSchema), asyncHandler(register));
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(login));
router.post('/logout', logout);
router.get('/me', requireAuth, asyncHandler(me));

router.post('/verify-email', authLimiter, validate(tokenSchema), asyncHandler(verifyEmail));
router.post('/resend-verification', emailLimiter, requireAuth, asyncHandler(resendVerification));
router.post(
  '/forgot-password',
  emailLimiter,
  validate(emailOnlySchema),
  asyncHandler(forgotPassword)
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  asyncHandler(resetPassword)
);

module.exports = router;
