import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/finance/tax`;

async function fetchSettings() {
  const res = await fetcher(`${BASE}/settings`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function putSettings(body) {
  const res = await fetcher(`${BASE}/settings`, {
    method: 'PUT',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

async function postCalculate(body) {
  const res = await fetcher(`${BASE}/calculate`, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

async function fetchFilings() {
  const res = await fetcher(`${BASE}/filings`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function postFiling(body) {
  const res = await fetcher(`${BASE}/filings`, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

export default function useTax() {
  const qc = useQueryClient();
  const settingsQuery = useQuery({ queryKey: ['tax-settings'], queryFn: fetchSettings });
  const calculateMutation = useMutation({ mutationFn: postCalculate });
  const upsertSettings = useMutation({ mutationFn: putSettings, onSuccess: () => qc.invalidateQueries({ queryKey: ['tax-settings'] }) });
  const filingsQuery = useQuery({ queryKey: ['tax-filings'], queryFn: fetchFilings });
  const createFiling = useMutation({ mutationFn: postFiling, onSuccess: () => qc.invalidateQueries({ queryKey: ['tax-filings'] }) });

  return { settingsQuery, calculateMutation, upsertSettings, filingsQuery, createFiling };
}
