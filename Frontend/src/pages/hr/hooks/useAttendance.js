import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/hr/attendance`;



// --------------------
// API FUNCTIONS
// --------------------
const buildUrl = (base, params = {}) => {
  const u = new URL(base);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') u.searchParams.append(k, v);
  });
  return u.toString();
};

const fetchAttendance = async (params = {}) => {
  const url = buildUrl(BASE_URL, params);
  return fetcher(url, { headers: getAuthHeaders() });
};

const fetchAttendanceById = async (attendanceId) => {
  return fetcher(`${BASE_URL}/${attendanceId}`, { headers: getAuthHeaders() });
};

const fetchAttendanceByEmployeeRange = async ({ employeeId, start_date, end_date }) => {
  const url = buildUrl(`${BASE_URL}/employee/${employeeId}`, { start_date, end_date });
  return fetcher(url, { headers: getAuthHeaders() });
};

const createAttendance = async (data) => {
  const isFormData = data instanceof FormData;
  return fetcher(BASE_URL, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const bulkImportAttendance = async (file) => {
  const form = new FormData();
  form.append('file', file);
  return fetcher(`${BASE_URL}/import`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: form,
  });
};

const updateAttendance = async ({ attendanceId, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/${attendanceId}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const deleteAttendance = async (attendanceId) => {
  return fetcher(`${BASE_URL}/${attendanceId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

const fetchLiveAttendance = async () => {
  return fetcher(`${BASE_URL}/live`, { headers: getAuthHeaders() });
};

const fetchAttendanceSettings = async () => {
  return fetcher(`${BASE_URL}/settings`, { headers: getAuthHeaders() });
};

const updateAttendanceSettings = async (settings) => {
  return fetcher(`${BASE_URL}/settings`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(settings),
  });
};

const fetchTodaySelfAttendance = async () => {
  return fetcher(`${API_BASE}/hr/self/attendance/today`, { headers: getAuthHeaders() });
};

// --------------------
// REACT QUERY HOOKS
// --------------------
export const useAttendanceList = (params = {}, opts = {}) =>
  useQuery({
    queryKey: ['attendance', params],
    queryFn: () => fetchAttendance(params),
    enabled: opts.enabled !== undefined ? opts.enabled : true,
    keepPreviousData: true,
  });

export const useAttendance = (attendanceId) =>
  useQuery({
    queryKey: ['attendance', 'item', attendanceId],
    queryFn: () => fetchAttendanceById(attendanceId),
    enabled: !!attendanceId,
  });

export const useAttendanceByEmployeeRange = ({ employeeId, start_date, end_date }) =>
  useQuery({
    queryKey: ['attendance', 'employee', employeeId, start_date, end_date],
    queryFn: () => fetchAttendanceByEmployeeRange({ employeeId, start_date, end_date }),
    enabled: !!employeeId,
  });

export const useCreateAttendance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAttendance,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance'] }),
  });
};

export const useBulkImportAttendance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bulkImportAttendance,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance'] }),
  });
};

export const useUpdateAttendance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateAttendance,
    onSuccess: (_, { attendanceId }) => {
      qc.invalidateQueries({ queryKey: ['attendance'] });
      qc.invalidateQueries({ queryKey: ['attendance', 'item', attendanceId] });
    },
  });
};

export const useDeleteAttendance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAttendance,
    onSuccess: (_, attendanceId) => {
      qc.invalidateQueries({ queryKey: ['attendance'] });
      qc.removeQueries({ queryKey: ['attendance', 'item', attendanceId] });
    },
  });
};

export const useLiveAttendance = () =>
  useQuery({
    queryKey: ['attendance', 'live'],
    queryFn: fetchLiveAttendance,
    refetchInterval: 30000, // Refresh every 30s
  });

export const useAttendanceSettings = () =>
  useQuery({
    queryKey: ['attendance', 'settings'],
    queryFn: fetchAttendanceSettings,
  });

export const useUpdateAttendanceSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateAttendanceSettings,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance', 'settings'] }),
  });
};

export const useTodaySelfAttendance = () =>
  useQuery({
    queryKey: ['attendance', 'self', 'today'],
    queryFn: fetchTodaySelfAttendance,
    refetchInterval: 60000, // Refresh every minute
  });

export default {
  useAttendanceList,
  useAttendance,
  useAttendanceByEmployeeRange,
  useCreateAttendance,
  useBulkImportAttendance,
  useUpdateAttendance,
  useDeleteAttendance,
  useLiveAttendance,
  useAttendanceSettings,
  useUpdateAttendanceSettings,
  useTodaySelfAttendance,
};
