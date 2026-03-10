import { useQuery } from "@tanstack/react-query";
import { BASE_URL } from './api';

const API_ROOT = `${BASE_URL}/companyProfile`;

const getAuthHeaders = () => {
  const token = localStorage.getItem("adminToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export function useCompanyProfiles(companyId) {
  return useQuery({
    queryKey: ["companyProfiles", companyId],
    queryFn: async () => {
      const res = await fetch(`${API_ROOT}/${companyId}`, {
        headers: getAuthHeaders(),  // ✅ include JWT
      });
      if (!res.ok) throw new Error("Failed to fetch company profiles");
      const data = await res.json();
      return data?.data || [];
    },
    enabled: !!companyId,
  });
}
