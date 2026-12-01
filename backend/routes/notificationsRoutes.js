const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddlware');
const notificationController = require('../controller/notificationController');

router.use(authMiddleware);

router.get('/', notificationController.handleGetNotifications);
router.get('/unread-count', notificationController.handleGetUnreadCount);
router.patch('/mark-all-read', notificationController.handleMarkAllAsRead);
router.patch('/:notificationId/read', notificationController.handleMarkAsRead);

module.exports = router;
