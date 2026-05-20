const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { vote } = require('../controllers/vote.controller');

const router = express.Router();

router.post('/',
  authenticate,
  [
    body('targetId').notEmpty(),
    body('targetType').isIn(['post', 'comment']),
    body('value').isIn([1, -1, 0]),
  ],
  validate,
  vote
);

module.exports = router;
