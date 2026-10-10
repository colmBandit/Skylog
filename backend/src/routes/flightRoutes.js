const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { flightLogSchema } = require('../validation/schemas');
const {
  getFlightLogs,
  createFlightLog,
  updateFlightLog,
  deleteFlightLog,
} = require('../controllers/flightController');

const router = express.Router();

router.use(requireAuth);

router.get('/', asyncHandler(getFlightLogs));
router.post('/', validate(flightLogSchema), asyncHandler(createFlightLog));
router.put('/:id', validate(flightLogSchema), asyncHandler(updateFlightLog));
router.delete('/:id', asyncHandler(deleteFlightLog));

module.exports = router;
