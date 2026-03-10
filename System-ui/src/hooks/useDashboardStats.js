import { useQuery } from '@tanstack/react-query';
import { BASE_URL } from './api';

const fetchDashboardStats = async () => {
  const token = localStorage.getItem('adminToken');
  const res = await fetch(`${BASE_URL}/dashboard-stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch dashboard stats');
  return res.json();
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
    staleTime: 2 * 60 * 1000,
  });
};

export default useDashboardStats;
