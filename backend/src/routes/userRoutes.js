const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { passwordSchema, profilePictureSchema } = require('../validation/schemas');
const {
  updateProfilePicture,
  changePassword,
  deleteAccount,
} = require('../controllers/userController');

const router = express.Router();

router.use(requireAuth);

router.put(
  '/me/profile-picture',
  validate(profilePictureSchema),
  asyncHandler(updateProfilePicture)
);
router.put('/me/password', validate(passwordSchema), asyncHandler(changePassword));
router.delete('/me', asyncHandler(deleteAccount));

module.exports = router;
