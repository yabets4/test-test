import { useQuery } from '@tanstack/react-query';
import { BASE_URL } from './api';

export const useSecurityMonitoring = () => {
    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const statsQuery = useQuery({
        queryKey: ['securityStats'],
        queryFn: async () => {
            const res = await fetch(`${BASE_URL}/security/stats`, { headers });
            if (!res.ok) throw new Error('Failed to fetch security stats');
            const result = await res.json();
            return result.data;
        },
        refetchInterval: 10000, // Refetch every 10s for SOC feel
    });

    const eventsQuery = useQuery({
        queryKey: ['securityEvents'],
        queryFn: async () => {
            const res = await fetch(`${BASE_URL}/security/events`, { headers });
            if (!res.ok) throw new Error('Failed to fetch security events');
            const result = await res.json();
            return result.data;
        },
        refetchInterval: 5000, // More frequent for events
    });

    const healthQuery = useQuery({
        queryKey: ['systemHealth'],
        queryFn: async () => {
            const res = await fetch(`${BASE_URL}/system-health`, { headers });
            if (!res.ok) throw new Error('Failed to fetch system health');
            const result = await res.json();
            return result.data;
        },
    });

    return {
        stats: statsQuery.data,
        events: eventsQuery.data || [],
        health: healthQuery.data,
        isLoading: statsQuery.isLoading || eventsQuery.isLoading,
        isError: statsQuery.isError || eventsQuery.isError,
    };
};
