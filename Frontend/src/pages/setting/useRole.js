import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../baseApi';

export default function useRole() {
  const queryClient = useQueryClient();

  const rolesQuery = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const res = await fetcher(`${API_BASE}/system/role`, { headers: getAuthHeaders() });
      return res;
    },
    keepPreviousData: true,
  });

  const createMutation = useMutation({
    mutationFn: async (payload) => await fetcher(`${API_BASE}/system/role`, { method: 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }) => await fetcher(`${API_BASE}/system/role/${id}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => await fetcher(`${API_BASE}/system/role/${id}`, { method: 'DELETE', headers: getAuthHeaders() }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });

  const assignMutation = useMutation({
    mutationFn: async ({ userId, roleIds }) => await fetcher(`${API_BASE}/system/role/assign/${userId}`, { method: 'PUT', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ roles: roleIds }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });

  // API returns { success: true, data: { data: [...], meta: ... } }
  // So rolesQuery.data.data is the wrapper, and .data.data is the actual array.
  const responseData = rolesQuery.data?.data;
  const roles = responseData?.data || [];
  const meta = responseData?.meta || { limit: 50, offset: 0 };

  // UI-owned fetch helper — UI provides filter params (limit, offset, q, etc.)
  const fetchRoles = async (params) => {
    const qs = params ? `?${new URLSearchParams(params)}` : '';
    const res = await fetcher(`${API_BASE}/system/role${qs}`, { headers: getAuthHeaders() });
    // update cached roles result so components reflect this fetch
    queryClient.setQueryData(['roles'], res);
    return res;
  };

  const createRole = async (payload) => {
    const res = await createMutation.mutateAsync(payload);
    return res?.data || null;
  };

  const updateRole = async (id, payload) => {
    const res = await updateMutation.mutateAsync({ id, payload });
    return res?.data || null;
  };

  const deleteRole = async (id) => {
    const res = await deleteMutation.mutateAsync(id);
    return res;
  };

  const assignRolesToUser = async (userId, roleIds = []) => {
    const res = await assignMutation.mutateAsync({ userId, roleIds });
    return res?.data || null;
  };

  return {
    roles,
    loading: rolesQuery.isLoading,
    error: rolesQuery.isError ? rolesQuery.error : null,
    meta,
    refetch: rolesQuery.refetch,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    assignRolesToUser,
  };
}
