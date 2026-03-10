import { useQuery } from '@tanstack/react-query';
import { BASE_URL } from './api';

const API_ROOT = BASE_URL;

const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
};

const fetchDashboardStats = async () => {
    const res = await fetch(`${API_ROOT}/dashboard-stats`, {
        headers: getAuthHeaders(),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Request failed: ${res.status} ${text}`);
    }

    return res.json();
};

export const useAdminDashboard = () => {
    return useQuery({
        queryKey: ['adminDashboardStats'],
        queryFn: fetchDashboardStats,
        refetchInterval: 30000, // Refetch every 30 seconds
    });
};
