import { useMutation } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/finance/variance`;

async function postCompare(body) {
  const url = `${BASE}/compare`;
  const res = await fetcher(url, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

export default function useVariance() {
  const compare = useMutation({ mutationFn: (opts) => postCompare(opts) });
  const compat = { ...compare, run: compare.mutate, runAsync: compare.mutateAsync };
  return { compare: compat };
}
