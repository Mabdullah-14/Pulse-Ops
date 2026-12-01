const notificationRepo = require('../repositories/notificationRepo')

const getNotification = async (userId) => {
    return await notificationRepo.getUserNotifications(userId)
}

const getUnreadCountt = async (userId) => {
    return await notificationRepo.getUnreadCount(userId)
}

const markNotificationRead = async (userId, notificationId) => {
    const updated = await notificationRepo.markAsRead(userId, notificationId)
    if (!updated) {
        const err = new Error('Notification not found');
        err.statusCode = 404;
        throw err;
    }
    return updated
}

const markAllnotificationsRead = async (userId) => {
    return await notificationRepo.markAllAsRead(userId)
}

module.exports = {
    getNotification,
    getUnreadCountt,
    markNotificationRead,
    markAllnotificationsRead
}