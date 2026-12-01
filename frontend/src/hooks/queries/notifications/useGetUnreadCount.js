import { useQuery } from '@tanstack/react-query';
import { getUnreadCount } from '../../../services/notification';

export const useGetUnreadCount = (enabled = true) => {
    return useQuery({
        queryKey: ['notifications', 'unread-count'],
        queryFn: getUnreadCount,
        enabled,
    });
};
