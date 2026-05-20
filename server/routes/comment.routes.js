// comment.routes.js
const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createComment, updateComment, deleteComment } = require('../controllers/comment.controller');

const router = express.Router();

router.post('/',
  authenticate,
  [
    body('content').trim().isLength({ min: 1, max: 10000 }),
    body('postId').notEmpty(),
  ],
  validate,
  createComment
);

router.put('/:id', authenticate, [body('content').trim().isLength({ min: 1 })], validate, updateComment);
router.delete('/:id', authenticate, deleteComment);

module.exports = router;
