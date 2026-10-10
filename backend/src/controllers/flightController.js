const FlightLog = require('../models/FlightLog');
const HttpError = require('../utils/HttpError');

exports.getFlightLogs = async (req, res) => {
  const flightLogs = await FlightLog.find({ userId: req.userId }).sort({ date: -1 });
  res.json(flightLogs);
};

exports.createFlightLog = async (req, res) => {
  const flightLog = await FlightLog.create({ ...req.body, userId: req.userId });
  res.status(201).json(flightLog);
};

exports.updateFlightLog = async (req, res) => {
  const flightLog = await FlightLog.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!flightLog) throw new HttpError(404, 'Flight log not found');
  res.json(flightLog);
};

exports.deleteFlightLog = async (req, res) => {
  const flightLog = await FlightLog.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!flightLog) throw new HttpError(404, 'Flight log not found');
  res.status(204).end();
};
