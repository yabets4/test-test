import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/crm/ai/actions`;

/**
 * List all pending revenue actions
 */
export function useRevenueActions() {
    return useQuery({
        queryKey: ['revenue-actions'],
        queryFn: async () => {
            const res = await fetcher(BASE_URL, { headers: getAuthHeaders() });
            return res.data;
        },
    });
}

/**
 * Refresh/Re-generate actions
 */
export function useRefreshActions() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            return fetcher(`${BASE_URL}/refresh`, {
                method: 'POST',
                headers: getAuthHeaders(),
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['revenue-actions']);
        },
    });
}

/**
 * Complete a revenue action
 */
export function useCompleteAction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, outcome }) => {
            return fetcher(`${BASE_URL}/${id}/complete`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(outcome),
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['revenue-actions']);
        },
    });
}

/**
 * Dismiss or snooze a revenue action
 */
export function useDismissAction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, status, data = {} }) => {
            return fetcher(`${BASE_URL}/${id}/dismiss`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ status, ...data }),
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['revenue-actions']);
        },
    });
}
