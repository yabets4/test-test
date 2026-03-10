import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const RECON_BASE = `${API_BASE}/finance/reconciliation`;

async function fetchReconciliationData() {
    const url = `${RECON_BASE}`;
    return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useReconciliation({ enabled = true } = {}) {
    const queryClient = useQueryClient();

    const reconciliationQuery = useQuery({
        queryKey: ['reconciliation', 'data'],
        queryFn: fetchReconciliationData,
        enabled,
        retry: 1,
    });

    const matchMutation = useMutation({
        mutationFn: async (data) => {
            const url = `${RECON_BASE}/match`;
            return await fetcher(url, {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data),
            });
        },
        onSuccess: () => {
            // Option to add Toast here if consistent with app style, usually handled by UI or global
            queryClient.invalidateQueries({ queryKey: ['reconciliation', 'data'] });
        },
    });

    const adjustMutation = useMutation({
        mutationFn: async (data) => {
            const url = `${RECON_BASE}/adjust`;
            return await fetcher(url, {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data),
            });
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reconciliation', 'data'] }),
    });

    // Normalize response
    const rawData = reconciliationQuery.data && reconciliationQuery.data.data
        ? reconciliationQuery.data.data
        : reconciliationQuery.data || {};

    return {
        reconciliationData: reconciliationQuery, // Keep variable name compatible or update Page? Page uses reconciliationData.data...
        // The previous hook returned { reconciliationData: ... } where ... was the UseQueryResult
        // useJournal returns { listQuery, journals: normalizedList }
        // I will return both raw Query and normalized data for specific needs
        data: rawData,
        internalTransactions: rawData.internalTransactions || [],
        bankTransactions: rawData.bankTransactions || [],
        summary: rawData.summary || { initialBalance: 0, bankStatementEndingBalance: 0 },

        matchTransaction: matchMutation,
        createAdjustment: adjustMutation,

        isLoading: reconciliationQuery.isLoading,
        isError: reconciliationQuery.isError,
        error: reconciliationQuery.error,
    };
}
