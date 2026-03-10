import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/products/costing`;

export const useCostingRules = (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    const url = queryParams ? `${BASE_URL}?${queryParams}` : BASE_URL;

    return useQuery({
        queryKey: ['product', 'costing-rules', filters],
        queryFn: async () => {
            return fetcher(url, { headers: getAuthHeaders() });
        }
    });
};

export const useCreateCostingRule = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            return fetcher(BASE_URL, {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data)
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'costing-rules'] })
    });
};

export const useUpdateCostingRule = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ ruleId, data }) => {
            return fetcher(`${BASE_URL}/${ruleId}`, {
                method: 'PUT',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data)
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'costing-rules'] })
    });
};

export const useDeleteCostingRule = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (ruleId) => {
            return fetcher(`${BASE_URL}/${ruleId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'costing-rules'] })
    });
};
export const useStrategyContext = () => {
    return useQuery({
        queryKey: ['product', 'strategy-context'],
        queryFn: async () => {
            return fetcher(`${BASE_URL}/strategy-context`, { headers: getAuthHeaders() });
        }
    });
};
