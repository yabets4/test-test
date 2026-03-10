// src/hooks/useReport.js
import { useQuery } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/crm/reports`;



// --------------------
// HOOK
// --------------------
export function useFullReport() {
  return useQuery({
    queryKey: ['fullReport'],
    queryFn: async () => {
      return fetcher(BASE_URL, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
    },
  });
}
