const express = require('express');
const { body } = require('express-validator');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  getCommunity, getCommunities, createCommunity, updateCommunity,
  joinCommunity, getUserCommunities, banUser,
} = require('../controllers/community.controller');

const router = express.Router();

router.get('/', optionalAuth, getCommunities);
router.get('/mine', authenticate, getUserCommunities);
router.get('/:name', optionalAuth, getCommunity);

router.post('/',
  authenticate,
  [
    body('name').trim().isLength({ min: 3, max: 21 }).matches(/^[a-zA-Z0-9_]+$/),
    body('description').optional().isLength({ max: 500 }),
  ],
  validate,
  createCommunity
);

router.put('/:name', authenticate, updateCommunity);
router.post('/:name/join', authenticate, joinCommunity);
router.post('/:name/ban', authenticate, [body('username').notEmpty()], validate, banUser);

module.exports = router;
