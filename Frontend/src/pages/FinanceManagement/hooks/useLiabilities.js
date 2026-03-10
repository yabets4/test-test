import { useMutation, useQuery } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/finance/loan`;

async function fetchLiabilities() {
  const url = `${BASE}/liabilities`;
  const res = await fetcher(url, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function postLiability(body) {
  const url = `${BASE}/liabilities`;
  const res = await fetcher(url, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

async function postMarkPaid(id) {
  const url = `${BASE}/liabilities/${id}/mark-paid`;
  const res = await fetcher(url, { method: 'POST', headers: getAuthHeaders() });
  return res.data ?? res;
}

export default function useLiabilities() {
  const liabilitiesQuery = useQuery({ queryKey: ['liabilities'], queryFn: fetchLiabilities });
  const createLiability = useMutation({ mutationFn: postLiability, onSuccess: () => liabilitiesQuery.refetch() });
  const markPaid = useMutation({ mutationFn: ({ id }) => postMarkPaid(id), onSuccess: () => liabilitiesQuery.refetch() });

  return { liabilitiesQuery, createLiability, markPaid };
}
