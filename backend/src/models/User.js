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

    emailVerified: { type: Boolean, default: false },
    // Hashes of one-time email-link tokens (see utils/tokens.js); never sent to clients
    emailVerifyTokenHash: { type: String, select: false },
    emailVerifyExpires: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    // Login tokens issued before this moment are rejected (see middleware/auth.js)
    passwordChangedAt: { type: Date, select: false },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  // Signs out every existing session. Backdated 1s because JWT "iat" is whole seconds,
  // so a token issued right after this save is still accepted.
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

UserSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

UserSchema.set('toJSON', {
  transform: (doc, ret) => {
    for (const secret of [
      'password',
      'emailVerifyTokenHash',
      'emailVerifyExpires',
      'passwordResetTokenHash',
      'passwordResetExpires',
      'passwordChangedAt',
    ]) {
      delete ret[secret];
    }
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', UserSchema);
module.exports.DOCUMENT_KINDS = DOCUMENT_KINDS;
module.exports.MAX_DOCUMENTS = MAX_DOCUMENTS;
