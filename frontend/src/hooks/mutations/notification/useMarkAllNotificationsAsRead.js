import { useMutation, useQueryClient } from '@tanstack/react-query';
import { markAllAsRead } from '../../../services/notification';

export const useMarkAllAsRead = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: markAllAsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
};
