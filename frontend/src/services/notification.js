import { API } from "./api";
import { handleApiError } from "./auth";

export const getNotifications = async () => {
    try {
        const res = await API.get('/notifications');
        return res.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getUnreadCount = async () => {
    try {
        const res = await API.get('/notifications/unread-count');
        return res.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const markAllAsRead = async () => {
    try {
        const res = await API.patch('/notifications/mark-all-read');
        return res.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const markAsRead = async ({ notificationId }) => {
    try {
        const res = await API.patch(`/notifications/${notificationId}/read`);
        return res.data;
    } catch (error) {
        handleApiError(error);
    }
};
