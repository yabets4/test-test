import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/inventory/maintenance`;

// List maintenance records for a related entity (fixed asset, tool, machine)
export const useMaintenanceRecords = (relatedType, relatedId, options = {}) => {
  const qs = [];
  if (relatedType) qs.push(`relatedType=${encodeURIComponent(relatedType)}`);
  if (relatedId) qs.push(`relatedId=${encodeURIComponent(relatedId)}`);
  const url = qs.length ? `${BASE_URL}?${qs.join('&')}` : BASE_URL;

  return useQuery({
    queryKey: ['maintenance', relatedType || 'all', relatedId || 'all'],
    queryFn: () => fetcher(url, { headers: getAuthHeaders() }),
    enabled: options.enabled !== undefined ? options.enabled : true,
    ...options,
  });
};

// Fetch single maintenance record by id
export const useMaintenance = (id, options = {}) => {
  return useQuery({
    queryKey: ['maintenance', 'record', id],
    queryFn: () => fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() }),
    enabled: !!id && (options.enabled !== undefined ? options.enabled : true),
    ...options,
  });
};

// Create maintenance record
export const useCreateMaintenance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data) =>
      fetcher(BASE_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      qc.invalidateQueries(['maintenance']);
    },
  });
};

// Delete maintenance record
export const useDeleteMaintenance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => fetcher(`${BASE_URL}/${id}`, { method: 'DELETE', headers: getAuthHeaders() }),
    onSuccess: () => qc.invalidateQueries(['maintenance']),
  });
};

export default {
  useMaintenanceRecords,
  useMaintenance,
  useCreateMaintenance,
  useDeleteMaintenance,
};
