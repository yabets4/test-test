import { useQuery } from '@tanstack/react-query';
import { BASE_URL } from './api';

const API_ROOT = `${BASE_URL}/usage`; // adjust if needed

// --- Auth helper ---
const getAuthHeaders = () => {
  const token = localStorage.getItem("adminToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// --- User metrics ---
export const useUserUsageMetrics = ({ userId, companyId }) => {
  return useQuery({
    queryKey: ['usage', 'user', userId, companyId],
    queryFn: async () => {
      const res = await fetch(`${API_ROOT}/user/${userId}/${companyId}`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch user metrics');
      return res.json();
    },
    enabled: !!userId && !!companyId, // only fetch if IDs are available
  });
};

// --- Route metrics ---
export const useRouteUsageMetrics = () => {
  return useQuery({
    queryKey: ['usage', 'routes'],
    queryFn: async () => {
      const res = await fetch(`${API_ROOT}/routes`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch route metrics');
      return res.json();
    },
  });
};

// --- Company-wide metrics (new) ---
export const useCompanyUsageMetrics = (companyId) => {
  return useQuery({
    queryKey: ['usage', 'company', companyId],
    queryFn: async () => {
      const res = await fetch(`${API_ROOT}/company/${companyId}`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch company usage metrics');
      return res.json();
    },
    enabled: !!companyId, // only fetch if companyId is provided
  });
};
