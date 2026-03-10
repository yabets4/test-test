import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const MAPPING_BASE = `${API_BASE}/finance/mappings`;

export default function useMappings() {
    const qc = useQueryClient();

    const listQuery = useQuery({
        queryKey: ['finance', 'mappings'],
        queryFn: async () => await fetcher(MAPPING_BASE, { headers: getAuthHeaders() }),
    });

    const createMutation = useMutation({
        mutationFn: async (data) => await fetcher(MAPPING_BASE, {
            method: 'POST',
            headers: getAuthHeaders(false),
            body: JSON.stringify(data),
        }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['finance', 'mappings'] }),
    });

    const deleteMutation = useMutation({
        mutationFn: async (eventType) => await fetcher(`${MAPPING_BASE}/${eventType}`, {
            method: 'DELETE',
            headers: getAuthHeaders(false),
        }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['finance', 'mappings'] }),
    });

    return {
        mappings: listQuery.data?.data || listQuery.data || [],
        isLoading: listQuery.isLoading,
        isError: listQuery.isError,
        createMutation,
        deleteMutation,
    };
}
