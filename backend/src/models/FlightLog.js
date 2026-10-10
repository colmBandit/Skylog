const mongoose = require('mongoose');

// pic = pilot in command, copilot = second in command, dual = under instruction
const FLIGHT_ROLES = ['pic', 'copilot', 'dual', 'instructor'];

// Logbook fields (registration onwards) have no schema defaults on purpose: flights logged
// before they existed should read as "not recorded", not as zero. New writes get explicit
// values from the request validator.
const flightLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true },
    aircraftType: { type: String, required: true, trim: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    whereFrom: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    landingType: { type: String, required: true, trim: true },
    notes: { type: String, default: '' },

    aircraftRegistration: { type: String, trim: true, uppercase: true },
    role: { type: String, enum: FLIGHT_ROLES },
    picName: { type: String, trim: true },
    nightMinutes: { type: Number, min: 0 },
    instrumentMinutes: { type: Number, min: 0 },
    crossCountry: { type: Boolean },
    dayLandings: { type: Number, min: 0 },
    nightLandings: { type: Number, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FlightLog', flightLogSchema);
module.exports.FLIGHT_ROLES = FLIGHT_ROLES;
