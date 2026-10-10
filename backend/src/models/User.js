const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const DOCUMENT_KINDS = ['licence', 'medical', 'rating', 'other'];
const MAX_DOCUMENTS = 30;

// A licence, medical certificate, rating, etc. with an optional expiry date.
const DocumentSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: DOCUMENT_KINDS, required: true },
    name: { type: String, required: true, trim: true },
    reference: { type: String, trim: true, default: '' },
    expiresOn: { type: Date, default: null },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    documents: {
      type: [DocumentSchema],
      default: [],
      validate: [(docs) => docs.length <= MAX_DOCUMENTS, `At most ${MAX_DOCUMENTS} documents`],
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // select: false keeps the hash out of every query unless explicitly requested
    password: { type: String, required: true, select: false },
    profilePicture: { type: String, default: '' },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

UserSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', UserSchema);
module.exports.DOCUMENT_KINDS = DOCUMENT_KINDS;
module.exports.MAX_DOCUMENTS = MAX_DOCUMENTS;
