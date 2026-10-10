// models/FlightLog.js
const mongoose = require('mongoose');

const flightLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  aircraftType: {
    type: String,
    required: true,
  },
  departureTime: {
    type: String,
    required: true,
  },
  arrivalTime: {
    type: String,
    required: true,
  },
  whereFrom: {
    type: String,
    required: true,
  },
  destination: {
    type: String,
    required: true,
  },
  landingType: {
    type: String,
    required: true,
  },
  notes: {
    type: String,
  },
});

module.exports = mongoose.model('FlightLog', flightLogSchema);
