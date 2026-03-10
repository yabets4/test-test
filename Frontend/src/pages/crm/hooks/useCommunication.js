import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/crm/communications`;

/**
 * Fetch all communication history for a specific entity (Lead, Customer, Opportunity, Quote).
 * The backend is company-scoped via req.tenantId — no need to pass company_id from frontend.
 */
export function useEntityCommunications(entityType, entityId) {
    return useQuery({
        queryKey: ['communications', entityType, entityId],
        queryFn: async () => {
            const res = await fetcher(`${BASE_URL}/${entityType}/${entityId}`, {
                headers: getAuthHeaders()
            });
            return Array.isArray(res) ? res : (res?.data || []);
        },
        enabled: !!entityType && !!entityId,
        staleTime: 1000 * 30, // 30 seconds
    });
}

/**
 * Fetch all communications for the company (global activity log).
 */
export function useAllCommunications(limit = 50) {
    return useQuery({
        queryKey: ['communications', 'all', limit],
        queryFn: async () => {
            const res = await fetcher(`${BASE_URL}?limit=${limit}`, {
                headers: getAuthHeaders()
            });
            return Array.isArray(res) ? res : (res?.data || []);
        },
        staleTime: 1000 * 60, // 1 minute
    });
}

/**
 * Create a new communication entry.
 * Automatically invalidates the entity's communication list on success.
 */
export function useCreateCommunication() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            return fetcher(BASE_URL, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(data),
            });
        },
        onSuccess: (_, variables) => {
            // Invalidate the specific entity's communication list
            queryClient.invalidateQueries({
                queryKey: ['communications', variables.entity_type, variables.entity_id]
            });
            // Also invalidate the global log
            queryClient.invalidateQueries({
                queryKey: ['communications', 'all']
            });
        }
    });
}

/**
 * Delete a communication entry.
 * Pass { id, entity_type, entity_id } for proper cache invalidation.
 */
export function useDeleteCommunication() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id }) => {
            return fetcher(`${BASE_URL}/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            });
        },
        onSuccess: (_, variables) => {
            if (variables.entity_type && variables.entity_id) {
                queryClient.invalidateQueries({
                    queryKey: ['communications', variables.entity_type, variables.entity_id]
                });
            }
            queryClient.invalidateQueries({
                queryKey: ['communications', 'all']
            });
        }
    });
}
