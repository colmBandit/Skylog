const User = require('../models/User');
const FlightLog = require('../models/FlightLog');
const HttpError = require('../utils/HttpError');
const { clearAuthCookie } = require('./authController');

exports.updateProfilePicture = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.userId,
    { profilePicture: req.body.profilePicture },
    { new: true }
  );
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, password } = req.body;

  const user = await User.findById(req.userId).select('+password');
  if (!user) throw new HttpError(404, 'User not found');
  if (!(await user.matchPassword(currentPassword))) {
    throw new HttpError(400, 'Current password is incorrect');
  }

  // Plain text here; the model's pre-save hook hashes it exactly once.
  user.password = password;
  await user.save();
  res.json({ message: 'Password updated successfully' });
};

exports.deleteAccount = async (req, res) => {
  const user = await User.findByIdAndDelete(req.userId);
  if (!user) throw new HttpError(404, 'User not found');
  await FlightLog.deleteMany({ userId: req.userId });
  clearAuthCookie(res);
  res.json({ message: 'Account deleted successfully' });
};
