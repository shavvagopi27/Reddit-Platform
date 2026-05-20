const express = require('express');
const { body } = require('express-validator');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { getPosts, getPost, createPost, updatePost, deletePost, savePost } = require('../controllers/post.controller');

const router = express.Router();

router.get('/', optionalAuth, getPosts);
router.get('/:id', optionalAuth, getPost);

router.post('/',
  authenticate,
  [
    body('title').trim().isLength({ min: 1, max: 300 }).withMessage('Title required (max 300 chars)'),
    body('communityId').notEmpty().withMessage('Community is required'),
    body('type').optional().isIn(['TEXT', 'IMAGE', 'LINK']),
  ],
  validate,
  createPost
);

router.put('/:id',
  authenticate,
  [body('content').optional()],
  validate,
  updatePost
);

router.delete('/:id', authenticate, deletePost);
router.post('/:id/save', authenticate, savePost);

module.exports = router;
