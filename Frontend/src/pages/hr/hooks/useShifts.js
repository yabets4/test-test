import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/hr/shift`;

const buildUrl = (base, params = {}) => {
  const u = new URL(base);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') u.searchParams.append(k, v);
  });
  return u.toString();
};

const fetchShifts = async (params = {}) => {
  const url = buildUrl(BASE_URL, params);
  return fetcher(url, { headers: getAuthHeaders() });
};

const fetchShiftById = async (shiftId) => {
  return fetcher(`${BASE_URL}/${shiftId}`, { headers: getAuthHeaders() });
};

const createShift = async (data) => {
  return fetcher(BASE_URL, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const updateShift = async ({ shiftId, data }) => {
  return fetcher(`${BASE_URL}/${shiftId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const deleteShift = async (shiftId) => {
  return fetcher(`${BASE_URL}/${shiftId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

export const useShiftList = (params = {}, opts = {}) =>
  useQuery({
    queryKey: ['shift', params],
    queryFn: () => fetchShifts(params),
    enabled: opts.enabled !== undefined ? opts.enabled : true,
    keepPreviousData: true,
  });

export const useShift = (shiftId) =>
  useQuery({
    queryKey: ['shift', 'item', shiftId],
    queryFn: () => fetchShiftById(shiftId),
    enabled: !!shiftId,
  });

export const useCreateShift = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createShift,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['shift'] }),
  });
};

export const useUpdateShift = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateShift,
    onSuccess: (_, { shiftId }) => {
      qc.invalidateQueries({ queryKey: ['shift'] });
      qc.invalidateQueries({ queryKey: ['shift', 'item', shiftId] });
    },
  });
};

export const useDeleteShift = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteShift,
    onSuccess: (_, shiftId) => {
      qc.invalidateQueries({ queryKey: ['shift'] });
      qc.removeQueries({ queryKey: ['shift', 'item', shiftId] });
    },
  });
};

export default {
  useShiftList,
  useShift,
  useCreateShift,
  useUpdateShift,
  useDeleteShift,
};
