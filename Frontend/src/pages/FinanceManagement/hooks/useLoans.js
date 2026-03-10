import { useMutation, useQuery } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/finance/loan`;

async function fetchLoans() {
  const res = await fetcher(BASE, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function postLoan(body) {
  const res = await fetcher(BASE, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

async function fetchSchedule(id) {
  const url = `${BASE}/${id}/schedule`;
  const res = await fetcher(url, { headers: getAuthHeaders() });
  return res.data ?? res;
}

export default function useLoans() {
  const loansQuery = useQuery({ queryKey: ['loans'], queryFn: fetchLoans });
  const createLoan = useMutation({ mutationFn: postLoan, onSuccess: () => loansQuery.refetch() });
  const schedule = useMutation({ mutationFn: ({ id }) => fetchSchedule(id) });

  return { loansQuery, createLoan, schedule };
}
