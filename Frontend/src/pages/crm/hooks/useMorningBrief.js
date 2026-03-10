import { useQuery } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/crm/ai/morning-brief`;

/**
 * Fetch the daily morning revenue brief
 */
export function useMorningBrief() {
    return useQuery({
        queryKey: ['morning-brief'],
        queryFn: async () => {
            const res = await fetcher(BASE_URL, { headers: getAuthHeaders() });
            return res.data;
        },
        // Morning brief doesn't change often, keep it fresh for 1 hour
        staleTime: 1000 * 60 * 60,
    });
}
