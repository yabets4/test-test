import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/finance/payroll/integration`;

async function fetchSummary() {
  const res = await fetcher(`${BASE}/summary`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchHistory() {
  const res = await fetcher(`${BASE}/history`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function postRun(body) {
  const res = await fetcher(`${BASE}/post`, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

export default function usePayroll() {
  const qc = useQueryClient();
  const summaryQuery = useQuery({ queryKey: ['payroll-summary'], queryFn: fetchSummary });
  const historyQuery = useQuery({ queryKey: ['payroll-history'], queryFn: fetchHistory });
  const postPayroll = useMutation({
    mutationFn: postRun,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payroll-summary'] });
      qc.invalidateQueries({ queryKey: ['payroll-history'] });
    },
  });

  return { summaryQuery, historyQuery, postPayroll };
}
