const notificationServices = require('../services/notificationServices');

const handleGetNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const notifications = await notificationServices.getNotification(userId);
        return res.status(200).json({
            success: true,
            data: notifications,
        });
    } catch (error) {
        console.error('NOTIFICATION ERROR:', error)
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

const handleGetUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;
        const unreadCount = await notificationServices.getUnreadCountt(userId);
        return res.status(200).json({
            success: true,
            data: unreadCount,
        });
    } catch (error) {
        console.error('NOTIFICATION ERROR:', error)
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

const handleMarkAsRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const { notificationId } = req.params;
        const notification = await notificationServices.markNotificationRead(userId, notificationId);
        return res.status(200).json({
            success: true,
            data: notification,
        });
    } catch (error) {
        console.error('NOTIFICATION ERROR:', error)
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

const handleMarkAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;
        await notificationServices.markAllNotificationsRead(userId);
        return res.status(200).json({
            success: true,
            message: 'All notifications marked as read',
        });
    } catch (error) {
        console.error('NOTIFICATION ERROR:', error)
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    handleGetNotifications,
    handleGetUnreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
};
