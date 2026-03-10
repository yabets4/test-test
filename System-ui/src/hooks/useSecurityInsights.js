import { useQuery } from '@tanstack/react-query';
import { BASE_URL } from './api';

export const useSecurityInsights = () => {
    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const insightsQuery = useQuery({
        queryKey: ['securityInsights'],
        queryFn: async () => {
            const res = await fetch(`${BASE_URL}/security/insights`, { headers });
            if (!res.ok) throw new Error('Failed to fetch security insights');
            const result = await res.json();
            return result.data;
        },
        refetchInterval: 8000, // 8s for "live" feel
    });

    const requestAudit = async () => {
        const res = await fetch(`${BASE_URL}/security/request-audit`, {
            method: 'POST',
            headers
        });
        if (!res.ok) throw new Error('Failed to request security audit');
        const result = await res.json();
        // Trigger a refetch of insights to show any immediate signals if applicable
        insightsQuery.refetch();
        return result.data;
    };

    return {
        insights: insightsQuery.data || { signals: [], summary: { totalSignals: 0, criticalCount: 0 } },
        isLoading: insightsQuery.isLoading,
        isError: insightsQuery.isError,
        error: insightsQuery.error,
        refetch: insightsQuery.refetch,
        requestAudit
    };
};

export default useSecurityInsights;
