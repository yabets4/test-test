import { useQuery } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const ReportsAPI = {
  dashboard: async () => {
    const url = `${API_BASE}/hr/reports`;
    const res = await fetcher(url, { headers: getAuthHeaders() });
    // normalize to an array
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.result)) return res.result;
    return [];
  },
  getReport: async (reportId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    const url = `${API_BASE}/hr/reports/${reportId}${qs ? `?${qs}` : ''}`;
    const res = await fetcher(url, { headers: getAuthHeaders() });
    // Prefer full object with `data` and `charts` when available
    if (res && typeof res === 'object' && (Array.isArray(res.data) || res.charts)) return res;
    if (Array.isArray(res)) return { data: res, charts: {} };
    if (Array.isArray(res?.data)) return { data: res.data, charts: {} };
    if (Array.isArray(res?.result)) return { data: res.result, charts: {} };
    return { data: [], charts: {} };
  }
};

export default function useReports() {
  const dashboardQuery = useQuery({
    queryKey: ['hr', 'reports', 'dashboard'],
    queryFn: ReportsAPI.dashboard,
    staleTime: 1000 * 60 * 5,
  });

  const getReportQuery = (reportId, params) => useQuery({
    queryKey: ['hr', 'reports', reportId, params || {}],
    queryFn: () => ReportsAPI.getReport(reportId, params || {}),
    enabled: !!reportId,
  });

  return { dashboardQuery, getReportQuery };
}
