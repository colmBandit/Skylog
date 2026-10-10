const User = require('../models/User');
const FlightLog = require('../models/FlightLog');
const HttpError = require('../utils/HttpError');
const { clearAuthCookie, setAuthCookie } = require('./authController');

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

  // Plain text here; the model's pre-save hook hashes it exactly once and signs out other sessions.
  user.password = password;
  await user.save();
  setAuthCookie(res, user); // keep this device signed in
  res.json({ message: 'Password updated. Other devices have been signed out.' });
};

// ---------- Licences, medicals & ratings ----------

const MAX_DOCUMENTS = User.MAX_DOCUMENTS;

exports.addDocument = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(404, 'User not found');
  if (user.documents.length >= MAX_DOCUMENTS) {
    throw new HttpError(400, `You can store up to ${MAX_DOCUMENTS} documents`);
  }
  user.documents.push(req.body);
  await user.save();
  res.status(201).json({ documents: user.documents });
};

exports.updateDocument = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(404, 'User not found');
  const doc = user.documents.id(req.params.docId);
  if (!doc) throw new HttpError(404, 'Document not found');
  doc.set(req.body);
  await user.save();
  res.json({ documents: user.documents });
};

exports.deleteDocument = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(404, 'User not found');
  const doc = user.documents.id(req.params.docId);
  if (!doc) throw new HttpError(404, 'Document not found');
  doc.deleteOne();
  await user.save();
  res.json({ documents: user.documents });
};

exports.deleteAccount = async (req, res) => {
  const user = await User.findByIdAndDelete(req.userId);
  if (!user) throw new HttpError(404, 'User not found');
  await FlightLog.deleteMany({ userId: req.userId });
  clearAuthCookie(res);
  res.json({ message: 'Account deleted successfully' });
};
