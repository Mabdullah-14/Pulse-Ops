const { eq, and, desc, count } = require('drizzle-orm');
const { notifications } = require('../database/schema/notifications');
const { db } = require('../config/db');

const createNotification = async (data, tx = db) => {
    const [created] = await tx.insert(notifications).values(data).returning();
    return created;
};

const getUserNotifications = async (userId, limit = 15) => {
    return await db.query.notifications.findMany({
        where: eq(notifications.userId, userId),
        orderBy: [desc(notifications.createdAt)],
        limit,
        with: {
            actor: {
                columns: { id: true, name: true },
            },
            organization: {
                columns: { id: true, name: true, slug: true },
            },
        },
    });
};

const getUnreadCount = async (userId) => {
    const [result] = await db
        .select({ value: count() })
        .from(notifications)
        .where(
            and(
                eq(notifications.userId, userId),
                eq(notifications.isRead, false)
            )
        );
    return Number(result?.value || 0);
};

const markAsRead = async (userId, notificationId) => {
    const [updated] = await db
        .update(notifications)
        .set({ isRead: true })
        .where(
            and(
                eq(notifications.id, notificationId),
                eq(notifications.userId, userId)
            )
        )
        .returning();
    return updated;
};

const markAllAsRead = async (userId) => {
    await db
        .update(notifications)
        .set({ isRead: true })
        .where(
            and(
                eq(notifications.userId, userId),
                eq(notifications.isRead, false)
            )
        );
};

module.exports = {
    createNotification,
    getUserNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
};
