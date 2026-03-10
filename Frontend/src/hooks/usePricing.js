import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../baseApi';

// Note: We'll put these under a pricing namespace in the backend later if needed, 
// for now we'll use the costing/pricing routes if they exist or create them.
// Since I created pricing.model.js in costing module, I'll check its routes.

const BASE_URL = `${API_BASE}/product/costing`;

export function useMarginRules() {
    return useQuery({
        queryKey: ['margin-rules'],
        queryFn: async () => {
            const res = await fetcher(`${BASE_URL}/margin-rules`, { headers: getAuthHeaders() });
            return res.data;
        },
    });
}

export function useCreateMarginRule() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const res = await fetcher(`${BASE_URL}/margin-rules`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(data),
            });
            return res.data;
        },
        onSuccess: () => queryClient.invalidateQueries(['margin-rules']),
    });
}

export function useUpdateMarginRule() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ ruleId, data }) => {
            const res = await fetcher(`${BASE_URL}/margin-rules/${ruleId}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(data),
            });
            return res.data;
        },
        onSuccess: () => queryClient.invalidateQueries(['margin-rules']),
    });
}

export function useDeleteMarginRule() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (ruleId) => {
            const res = await fetcher(`${BASE_URL}/margin-rules/${ruleId}`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            });
            return res.data;
        },
        onSuccess: () => queryClient.invalidateQueries(['margin-rules']),
    });
}

export function useQuoteAudits(quoteId) {
    return useQuery({
        queryKey: ['quote-audits', quoteId],
        queryFn: async () => {
            const res = await fetcher(`${BASE_URL}/margin-audits/${quoteId}`, { headers: getAuthHeaders() });
            return res.data;
        },
        enabled: !!quoteId
    });
}
