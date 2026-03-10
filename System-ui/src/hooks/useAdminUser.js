import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BASE_URL } from './api';

const API_ROOT = `${BASE_URL}/admin`;

const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

export const useAdminUsers = () => {
  const queryClient = useQueryClient();

  // -------- Users --------
  const usersQuery = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const res = await fetch(`${API_ROOT}`, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const getUser = (id) =>
    useQuery({
      queryKey: ['adminUser', id],
      queryFn: async () => {
        const res = await fetch(`${API_ROOT}/${id}`, {
          headers: getAuthHeaders(),
        });
        if (!res.ok) throw new Error('Failed to fetch user');
        return res.json();
      },
      enabled: !!id,
    });

  const createUser = useMutation({
    mutationFn: async (data) => {
      const res = await fetch(`${API_ROOT}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create user');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries(['adminUsers']),
  });

  const updateUser = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await fetch(`${API_ROOT}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update user');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries(['adminUsers']),
  });

  const deleteUser = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`${API_ROOT}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed to delete user');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries(['adminUsers']),
  });

  // -------- Roles --------
  const rolesQuery = useQuery({
    queryKey: ['adminRoles'],
    queryFn: async () => {
      const res = await fetch(`${API_ROOT}/roles`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch roles');
      const data = await res.json();
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const createRole = useMutation({
    mutationFn: async (data) => {
      const res = await fetch(`${API_ROOT}/roles`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create role');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries(['adminRoles']),
  });

  const updateRole = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await fetch(`${API_ROOT}/roles/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update role');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries(['adminRoles']),
  });

  const deleteRole = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`${API_ROOT}/roles/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed to delete role');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries(['adminRoles']),
  });

  // -------- RBAC --------
  const getUserRoles = (userId) =>
    useQuery({
      queryKey: ['userRoles', userId],
      queryFn: async () => {
        const res = await fetch(`${API_ROOT}/${userId}/roles`, {
          headers: getAuthHeaders(),
        });
        if (!res.ok) throw new Error('Failed to fetch user roles');
        const data = await res.json();
        return Array.isArray(data) ? data : data.data || [];
      },
      enabled: !!userId,
    });

  const assignRoles = useMutation({
    mutationFn: async ({ userId, roles }) => {
      const res = await fetch(`${API_ROOT}/${userId}/roles`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ roles }),
      });
      if (!res.ok) throw new Error('Failed to assign roles');
      return res.json();
    },
    onSuccess: (_, { userId }) => queryClient.invalidateQueries(['userRoles', userId]),
  });

  const removeRole = useMutation({
    mutationFn: async ({ userId, roleName }) => {
      const res = await fetch(`${API_ROOT}/${userId}/roles`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ roleName }),
      });
      if (!res.ok) throw new Error('Failed to remove role');
      return res.json();
    },
    onSuccess: (_, { userId }) => queryClient.invalidateQueries(['userRoles', userId]),
  });

  return {
    // Users
    usersQuery,
    getUser,
    createUser,
    updateUser,
    deleteUser,

    // Roles
    rolesQuery,
    createRole,
    updateRole,
    deleteRole,

    // RBAC
    getUserRoles,
    assignRoles,
    removeRole,
  };
};
