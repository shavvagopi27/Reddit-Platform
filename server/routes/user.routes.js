const express = require('express');
const { body } = require('express-validator');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  getUserProfile, updateProfile, changePassword,
  getUserPosts, getUserComments, getSavedPosts, followUser,
} = require('../controllers/user.controller');

const router = express.Router();

router.get('/saved', authenticate, getSavedPosts);
router.get('/:username', optionalAuth, getUserProfile);
router.get('/:username/posts', optionalAuth, getUserPosts);
router.get('/:username/comments', optionalAuth, getUserComments);
router.post('/:username/follow', authenticate, followUser);

router.put('/me/profile',
  authenticate,
  [body('bio').optional().isLength({ max: 300 })],
  validate,
  updateProfile
);

router.put('/me/password',
  authenticate,
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 6 }),
  ],
  validate,
  changePassword
);

module.exports = router;
