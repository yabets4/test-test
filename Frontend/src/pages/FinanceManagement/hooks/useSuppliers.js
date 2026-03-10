import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const SUPPLIERS_BASE = `${API_BASE}/inventory/suppliers`;

async function fetchSuppliers() {
  const url = `${SUPPLIERS_BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchSupplier(id) {
  const url = `${SUPPLIERS_BASE}/${id}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useSuppliers({ enabled = true } = {}) {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: ['suppliers', 'list'],
    queryFn: fetchSuppliers,
    enabled,
    retry: 1,
  });

  const getQuery = useQuery({
    queryKey: ['suppliers', 'item'],
    queryFn: () => Promise.resolve(null),
    enabled: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const url = `${SUPPLIERS_BASE}`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const url = `${SUPPLIERS_BASE}/${id}`;
      return await fetcher(url, {
        method: 'PUT',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const url = `${SUPPLIERS_BASE}/${id}`;
      return await fetcher(url, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  });

  // Convenience: fetch a single supplier by id and cache it
  const fetchSupplierById = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await queryClient.fetchQuery({
        queryKey: ['suppliers', 'item', id],
        queryFn: () => fetchSupplier(id),
        staleTime: 1000 * 60 * 2,
      });
      // Unwrap common API wrapper { success, message, data }
      const normalized = res && res.data ? res.data : res;
      return normalized || null;
    } catch (err) {
      // Swallow network/API error here so callers can handle null result
      console.error('fetchSupplierById error', err);
      return null;
    }
  }, [queryClient]);

  // Normalize list response (handle wrapper { success, data })
  const rawList = listQuery.data && Array.isArray(listQuery.data.data)
    ? listQuery.data.data
    : Array.isArray(listQuery.data)
      ? listQuery.data
      : [];

  return {
    suppliers: rawList,
    listQuery,
    getQuery,
    fetchSupplierById,
    createMutation,
    updateMutation,
    deleteMutation,
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
  };
}
