const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { getNotifications, markAsRead, getUnreadCount } = require('../controllers/notification.controller');

const router = express.Router();

router.get('/', authenticate, getNotifications);
router.get('/unread-count', authenticate, getUnreadCount);
router.post('/read', authenticate, markAsRead);

module.exports = router;
