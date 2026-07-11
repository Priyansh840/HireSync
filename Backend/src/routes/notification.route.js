const express = require('express');
const router = express.Router();
const protectRoute = require('../middlewares/auth.middleware');
const {
    handleGetNotifications,
    handleMarkAllRead,
    handleMarkRead,
    handleDeleteNotification
} = require('../controllers/notification.controller');

router.get('/', protectRoute, handleGetNotifications);
router.put('/read-all', protectRoute, handleMarkAllRead);
router.put('/:id/read', protectRoute, handleMarkRead);
router.delete('/:id', protectRoute, handleDeleteNotification);

module.exports = router;
