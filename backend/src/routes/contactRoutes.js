const express = require('express');
const rateLimit = require('express-rate-limit');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { contactSchema } = require('../validation/schemas');
const { sendContactMessage } = require('../controllers/contactController');

const router = express.Router();

// 5 messages per hour per IP
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many messages, please try again later' },
});

router.post('/', contactLimiter, validate(contactSchema), asyncHandler(sendContactMessage));

module.exports = router;
