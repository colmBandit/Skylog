// controllers/flightController.js
const FlightLog = require('../models/FlightLog');

exports.createFlightLog = async (req, res) => {
  try {
    const flightLog = new FlightLog(req.body);
    await flightLog.save();
    res.status(201).json(flightLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFlightLogs = async (req, res) => {
  const { userId } = req.params;
  try {
    const flightLogs = await FlightLog.find({ userId });
    res.json(flightLogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateFlightLog = async (req, res) => {
  const { id } = req.params;
  try {
    const flightLog = await FlightLog.findByIdAndUpdate(id, req.body, { new: true });
    res.json(flightLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteFlightLog = async (req, res) => {
  const { id } = req.params;
  try {
    await FlightLog.findByIdAndDelete(id);
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
