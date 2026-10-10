const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { passwordSchema, profilePictureSchema, documentSchema } = require('../validation/schemas');
const {
  updateProfilePicture,
  changePassword,
  deleteAccount,
  addDocument,
  updateDocument,
  deleteDocument,
} = require('../controllers/userController');

const router = express.Router();

router.use(requireAuth);

router.put(
  '/me/profile-picture',
  validate(profilePictureSchema),
  asyncHandler(updateProfilePicture)
);
router.put('/me/password', validate(passwordSchema), asyncHandler(changePassword));

router.post('/me/documents', validate(documentSchema), asyncHandler(addDocument));
router.put('/me/documents/:docId', validate(documentSchema), asyncHandler(updateDocument));
router.delete('/me/documents/:docId', asyncHandler(deleteDocument));

router.delete('/me', asyncHandler(deleteAccount));

module.exports = router;
