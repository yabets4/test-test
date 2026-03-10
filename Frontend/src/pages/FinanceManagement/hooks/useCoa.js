import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const COA_BASE = `${API_BASE}/finance/coa`;

async function fetchCoaList() {
  const url = `${COA_BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchCoaTree() {
  const url = `${COA_BASE}/tree`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchCoaItem(id) {
  const url = `${COA_BASE}/${id}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useCoa({ enabled = true } = {}) {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: ['coa', 'list'],
    queryFn: fetchCoaList,
    enabled,
    retry: 1,
  });

  const treeQuery = useQuery({
    queryKey: ['coa', 'tree'],
    queryFn: fetchCoaTree,
    enabled,
    retry: 1,
  });

  const getQuery = useQuery({
    queryKey: ['coa', 'item'],
    queryFn: () => Promise.resolve(null),
    enabled: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const url = `${COA_BASE}`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coa'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const url = `${COA_BASE}/${id}`;
      return await fetcher(url, {
        method: 'PUT',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coa'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const url = `${COA_BASE}/${id}`;
      return await fetcher(url, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coa'] }),
  });

  const fetchAccountById = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await queryClient.fetchQuery({
        queryKey: ['coa', 'item', id],
        queryFn: () => fetchCoaItem(id),
        staleTime: 1000 * 60 * 2,
      });

      // Unwrap common API wrapper { success, message, data }
      const normalized = res && res.data ? res.data : res;
      return normalized || null;
    } catch (err) {
      console.error('fetchAccountById error', err);
      return null;
    }
  }, [queryClient]);

  // Normalize list/tree responses (handle wrapper { success, data })
  const rawList = listQuery.data && Array.isArray(listQuery.data.data)
    ? listQuery.data.data
    : Array.isArray(listQuery.data)
      ? listQuery.data
      : [];

  const rawTree = treeQuery.data && Array.isArray(treeQuery.data.data)
    ? treeQuery.data.data
    : Array.isArray(treeQuery.data)
      ? treeQuery.data
      : [];

  return {
    accounts: rawList,
    tree: rawTree,
    listQuery,
    treeQuery,
    getQuery,
    fetchAccountById,
    createMutation,
    updateMutation,
    deleteMutation,
    isLoading: listQuery.isLoading || treeQuery.isLoading,
    isError: listQuery.isError || treeQuery.isError,
  };
}
