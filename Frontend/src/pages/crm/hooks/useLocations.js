import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/crm/locations`;

export const useLocations = (companyId) => {
    return useQuery({
        queryKey: ['locations', companyId],
        queryFn: () => fetcher(`${BASE_URL}/company/${companyId}`, { headers: getAuthHeaders() }),
        enabled: !!companyId,
    });
};

export const useCreateLocation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ companyId, data }) => {
            return fetcher(`${BASE_URL}/${companyId}`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(data),
            });
        },
        onSuccess: (_, { companyId }) => {
            queryClient.invalidateQueries(['locations', companyId]);
        },
    });
};
