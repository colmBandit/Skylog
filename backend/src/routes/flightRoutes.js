const express = require('express');
const router = express.Router();
const { createFlightLog, getFlightLogs, updateFlightLog, deleteFlightLog } = require('../controllers/flightController');

// Save a new flight log
router.post('/flights', createFlightLog);

// Get all flight logs for a user
router.get('/flights/:userId', getFlightLogs);

// Update a flight log
router.put('/flights/:id', updateFlightLog);

// Delete a flight log
router.delete('/flights/:id', deleteFlightLog);

module.exports = router;
