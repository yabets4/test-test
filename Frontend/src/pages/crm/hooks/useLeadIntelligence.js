import { useQuery } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/crm/ai/lead-intelligence`;

export const useLeadIntelligence = (leadId) => {
    return useQuery({
        queryKey: ['lead-intelligence', leadId],
        queryFn: async () => {
            const res = await fetcher(`${BASE_URL}/${leadId}`, { headers: getAuthHeaders() });
            return res.data;
        },
        enabled: !!leadId,
        refetchOnWindowFocus: false,
    });
};
