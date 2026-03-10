import { useQuery } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/crm/ai/profit-strategy`;

/**
 * Fetch the AI profit strategy for a specific quote
 */
export function useProfitStrategy(quoteId) {
    return useQuery({
        queryKey: ['profit-strategy', quoteId],
        queryFn: async () => {
            const res = await fetcher(`${BASE_URL}/${quoteId}`, { headers: getAuthHeaders() });
            return res.data;
        },
        enabled: !!quoteId,
        staleTime: 1000 * 60 * 30, // 30 minutes
    });
}
