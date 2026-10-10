const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { getCurrentWeather } = require('../controllers/weatherController');

const router = express.Router();

router.get('/', requireAuth, asyncHandler(getCurrentWeather));

module.exports = router;
