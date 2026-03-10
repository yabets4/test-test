import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../baseApi';

export default function useUsers() {
  const queryClient = useQueryClient();

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await fetcher(`${API_BASE}/system/users`, { headers: getAuthHeaders() });
      return res;
    },
    keepPreviousData: true,
  });

  // API returns { success: true, data: { data: [...], meta: ... } }
  const responseData = usersQuery.data?.data;
  const users = responseData?.data || [];
  const meta = responseData?.meta || { limit: 50, offset: 0 };

  const fetchUsers = async (params) => {
    const qs = params ? `?${new URLSearchParams(params)}` : '';
    const res = await fetcher(`${API_BASE}/system/users${qs}`, { headers: getAuthHeaders() });
    queryClient.setQueryData(['users'], res);
    return res;
  };

  // Expose basic CRUD mutations if needed later
  const deleteMutation = useMutation({ mutationFn: async (id) => await fetcher(`${API_BASE}/system/users/${id}`, { method: 'DELETE', headers: getAuthHeaders() }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }) });
  const updateMutation = useMutation({ mutationFn: async ({ id, payload }) => await fetcher(`${API_BASE}/system/users/${id}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }) });

  const deleteUser = async (id) => deleteMutation.mutateAsync(id);
  const updateUser = async (id, payload) => updateMutation.mutateAsync({ id, payload });

  return {
    users,
    loading: usersQuery.isLoading,
    error: usersQuery.isError ? usersQuery.error : null,
    meta,
    refetch: usersQuery.refetch,
    fetchUsers,
    deleteUser,
    updateUser,
  };
}
