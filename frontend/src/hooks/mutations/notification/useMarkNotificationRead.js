import { useMutation, useQueryClient } from '@tanstack/react-query';
import { markAsRead } from '../../../services/notification';

export const useMarkNotificationAsRead = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ notificationId }) => markAsRead({ notificationId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
        },
    });
};
