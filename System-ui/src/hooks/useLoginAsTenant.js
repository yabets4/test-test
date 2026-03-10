import { useMutation } from '@tanstack/react-query';
import { BASE, BASE_URL } from './api';

export const useLoginAsTenant = () => {
  // Mutation for logging in as a tenant
  const mutation = useMutation({
    mutationFn: async ({ companyId, gps }) => {
      const response = await fetch(`${BASE_URL}/login-as/${companyId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ gps }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to login as tenant');
      }

      return response.json(); // { token, tenant }
    },
  });

  return mutation;
};
