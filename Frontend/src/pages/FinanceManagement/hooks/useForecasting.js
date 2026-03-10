import { useMutation } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/finance/forecasting`;

async function postRunForecast(body) {
  const url = `${BASE}/run`;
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

export default function useForecasting() {
  const run = useMutation({ mutationFn: (opts) => postRunForecast(opts) });

  const compat = { ...run, run: run.mutate, runAsync: run.mutateAsync };
  return { run: compat };
}
