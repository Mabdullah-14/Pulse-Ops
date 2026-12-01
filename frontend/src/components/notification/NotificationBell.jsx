import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGetNotifications } from '../../hooks/queries/notifications/useGetAllNotification';
import { useGetUnreadCount } from '../../hooks/queries/notifications/useGetUnreadCount';
import { useMarkAllAsRead } from '../../hooks/mutations/notification/useMarkAllNotificationsAsRead';
import { useMarkNotificationAsRead  } from '../../hooks/mutations/notification/useMarkNotificationRead';

export const NotificationBell = () => {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    const { data: unreadRes } = useGetUnreadCount();
    const { data: notifRes, isLoading } = useGetNotifications(isOpen);

    const { mutate: markAsRead } = useMarkNotificationAsRead();
    const { mutate: markAllAsRead, isPending: isMarkingAll } = useMarkAllAsRead();

    const unreadCount = unreadRes?.data ?? 0;
    const notifications = notifRes?.data || [];

    const handleNotificationClick = (notif) => {
        if (!notif.isRead) {
            markAsRead({ notificationId: notif.id });
        }
        setIsOpen(false);
        if (notif.link) {
            navigate(notif.link);
        }
    };

    return (
        <div className="relative">
            {/* Bell Button */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="relative z-50 cursor-pointer rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
                aria-label="Notifications"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown + Pure React Backdrop */}
            {isOpen && (
                <>
                  
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg sm:w-96">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                            <h3 className="text-sm font-semibold text-gray-900">
                                Notifications
                            </h3>
                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    disabled={isMarkingAll}
                                    onClick={() => markAllAsRead()}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
                                >
                                    <CheckCheck size={14} />
                                    Mark all read
                                </button>
                            )}
                        </div>

                        {/* List */}
                        <div className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                            {isLoading ? (
                                <div className="p-6 text-center text-xs text-gray-400">
                                    Loading notifications...
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="p-6 text-center text-xs text-gray-500">
                                    No notifications yet
                                </div>
                            ) : (
                                notifications.map((notif) => (
                                    <button
                                        key={notif.id}
                                        type="button"
                                        onClick={() => handleNotificationClick(notif)}
                                        className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition hover:bg-gray-50 ${!notif.isRead ? 'bg-blue-50/40' : 'bg-white'
                                            }`}
                                    >
                                        <span
                                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${!notif.isRead ? 'bg-blue-600' : 'bg-transparent'
                                                }`}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs leading-relaxed text-gray-800">
                                                {notif.message}
                                            </p>
                                            <p className="mt-1 text-[11px] text-gray-400">
                                                {new Date(notif.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
