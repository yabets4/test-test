import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const PERIOD_BASE = `${API_BASE}/finance/periods`;

export default function useFinancialPeriod() {
    const queryClient = useQueryClient();

    const listQuery = useQuery({
        queryKey: ['financialPeriods', 'list'],
        queryFn: async () => {
            const url = `${PERIOD_BASE}`;
            return await fetcher(url, { headers: getAuthHeaders() });
        },
    });

    const createMutation = useMutation({
        mutationFn: async () => {
            // Create Next Period
            const url = `${PERIOD_BASE}`;
            return await fetcher(url, {
                method: 'POST',
                headers: getAuthHeaders(false),
            });
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['financialPeriods', 'list'] }),
    });

    const openMutation = useMutation({
        mutationFn: async (id) => {
            const url = `${PERIOD_BASE}/${id}/open`;
            return await fetcher(url, {
                method: 'POST',
                headers: getAuthHeaders(false),
            });
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['financialPeriods', 'list'] }),
    });

    const closeMutation = useMutation({
        mutationFn: async (id) => {
            const url = `${PERIOD_BASE}/${id}/close`;
            return await fetcher(url, {
                method: 'POST',
                headers: getAuthHeaders(false),
            });
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['financialPeriods', 'list'] }),
    });

    // Normalize data for UI
    const rawData = listQuery.data && (listQuery.data.data || listQuery.data);
    const periods = Array.isArray(rawData) ? rawData.map(p => ({
        id: p.period_id, // Use string ID (e.g. FP202304) for backend ops
        rowId: p.id, // Keep numeric PK if needed
        periodName: p.period_name || p.name,
        startDate: p.start_date,
        endDate: p.end_date,
        status: p.status,
        closingDate: p.closing_date || p.closed_at,
        closedBy: p.closed_by
    })) : [];

    const settingsQuery = useQuery({
        queryKey: ['financialPeriods', 'settings'],
        queryFn: async () => {
            const url = `${PERIOD_BASE}/settings`;
            return await fetcher(url, { headers: getAuthHeaders() });
        },
    });

    const saveSettingsMutation = useMutation({
        mutationFn: async (data) => {
            const url = `${PERIOD_BASE}/settings`;
            return await fetcher(url, {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data),
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['financialPeriods', 'settings'] });
            // Re-fetch periods as the "Create Next" logic depends on fiscal start
            queryClient.invalidateQueries({ queryKey: ['financialPeriods', 'list'] });
        },
    });

    return {
        periods,
        isLoading: listQuery.isLoading || settingsQuery.isLoading,
        isError: listQuery.isError || settingsQuery.isError,
        listQuery,
        settingsQuery,
        createMutation,
        openMutation,
        closeMutation,
        saveSettingsMutation
    };
}
