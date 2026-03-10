import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE = `${API_BASE}/finance/currency`;

async function fetchList() {
  const url = `${BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchItem(id) {
  const url = `${BASE}/${id}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useCurrency() {
  const qc = useQueryClient();

  const listQuery = useQuery({
    queryKey: ['currency', 'list'],
    queryFn: fetchList,
    retry: 1,
  });

  const fetchById = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await qc.fetchQuery({
        queryKey: ['currency', 'item', id],
        queryFn: () => fetchItem(id),
        staleTime: 1000 * 60 * 2,
      });
      return res && res.data ? res.data : res;
    } catch (err) {
      console.error('fetchCurrencyById error', err);
      return null;
    }
  }, [qc]);

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const url = `${BASE}`;
      return await fetcher(url, { method: 'POST', headers: getAuthHeaders(false), body: JSON.stringify(payload) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['currency', 'list'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const url = `${BASE}/${id}`;
      return await fetcher(url, { method: 'PUT', headers: getAuthHeaders(false), body: JSON.stringify(payload) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['currency', 'list'] }).then(() => qc.invalidateQueries({ queryKey: ['currency', 'item'] })),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const url = `${BASE}/${id}`;
      return await fetcher(url, { method: 'DELETE', headers: getAuthHeaders(false) });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['currency', 'list'] }),
  });

  const addRateMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const url = `${BASE}/${id}/rates`;
      return await fetcher(url, { method: 'POST', headers: getAuthHeaders(false), body: JSON.stringify(payload) });
    },
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ['currency', 'item', vars.id] }),
  });

  const deleteRateMutation = useMutation({
    mutationFn: async ({ id, rateId }) => {
      const url = `${BASE}/${id}/rates/${rateId}`;
      return await fetcher(url, { method: 'DELETE', headers: getAuthHeaders(false) });
    },
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ['currency', 'item', vars.id] }),
  });

  return {
    listQuery,
    currencies: listQuery.data && listQuery.data.data ? listQuery.data.data : listQuery.data || [],
    fetchById,
    createMutation,
    updateMutation,
    deleteMutation,
    addRateMutation,
    deleteRateMutation,
  };
}
