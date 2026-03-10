import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/hr/leave-request`;

const buildUrl = (base, params = {}) => {
  const u = new URL(base);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') u.searchParams.append(k, v);
  });
  return u.toString();
};

// --------------------
// API FUNCTIONS
// --------------------
const fetchLeaveRequests = async (params = {}) => {
  const url = buildUrl(BASE_URL, params);
  return fetcher(url, { headers: getAuthHeaders() });
};

const fetchLeaveRequestById = async (id) => {
  return fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() });
};

const fetchLeaveRequestsByEmployee = async (employeeId) => {
  return fetcher(`${BASE_URL}/employee/${employeeId}`, { headers: getAuthHeaders() });
};

const createLeaveRequest = async (data) => {
  const isFormData = data instanceof FormData;
  return fetcher(BASE_URL, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const updateLeaveRequest = async ({ id, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const deleteLeaveRequest = async (id) => {
  return fetcher(`${BASE_URL}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

const approveLeaveRequest = async ({ id, approver_comments }) => {
  return fetcher(`${BASE_URL}/${id}/approve`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ approver_comments }),
  });
};

const rejectLeaveRequest = async ({ id, approver_comments }) => {
  return fetcher(`${BASE_URL}/${id}/reject`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ approver_comments }),
  });
};

const fetchLeavePolicies = async () => {
  return fetcher(`${BASE_URL}/policies/all`, { headers: getAuthHeaders() });
};

const createLeavePolicy = async (data) => {
  return fetcher(`${BASE_URL}/policies`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const updateLeavePolicy = async ({ id, data }) => {
  return fetcher(`${BASE_URL}/policies/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const deleteLeavePolicy = async (id) => {
  return fetcher(`${BASE_URL}/policies/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

// --------------------
// REACT QUERY HOOKS
// --------------------
export const useLeaveRequests = (params = {}, opts = {}) =>
  useQuery({
    queryKey: ['leaveRequests', params],
    queryFn: () => fetchLeaveRequests(params),
    enabled: opts.enabled !== undefined ? opts.enabled : true,
    keepPreviousData: true,
  });

export const useLeaveRequest = (id) =>
  useQuery({
    queryKey: ['leaveRequest', id],
    queryFn: () => fetchLeaveRequestById(id),
    enabled: !!id,
  });

export const useLeaveRequestsByEmployee = (employeeId) =>
  useQuery({
    queryKey: ['leaveRequests', 'employee', employeeId],
    queryFn: () => fetchLeaveRequestsByEmployee(employeeId),
    enabled: !!employeeId,
  });

export const useCreateLeaveRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createLeaveRequest,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leaveRequests'] }),
  });
};

export const useUpdateLeaveRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateLeaveRequest,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['leaveRequests'] });
      qc.invalidateQueries({ queryKey: ['leaveRequest', id] });
    },
  });
};

export const useDeleteLeaveRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteLeaveRequest,
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['leaveRequests'] });
      qc.removeQueries({ queryKey: ['leaveRequest', id] });
    },
  });
};

export const useApproveLeaveRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: approveLeaveRequest,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['leaveRequests'] });
      qc.invalidateQueries({ queryKey: ['leaveRequest', id] });
    },
  });
};

export const useRejectLeaveRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: rejectLeaveRequest,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['leaveRequests'] });
      qc.invalidateQueries({ queryKey: ['leaveRequest', id] });
    },
  });
};

export const useLeavePolicies = () =>
  useQuery({
    queryKey: ['leavePolicies'],
    queryFn: fetchLeavePolicies,
  });

export const useCreateLeavePolicy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createLeavePolicy,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leavePolicies'] }),
  });
};

export const useUpdateLeavePolicy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateLeavePolicy,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['leavePolicies'] });
    },
  });
};

export const useDeleteLeavePolicy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteLeavePolicy,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leavePolicies'] }),
  });
};

export default {
  useLeaveRequests,
  useLeaveRequest,
  useLeaveRequestsByEmployee,
  useCreateLeaveRequest,
  useUpdateLeaveRequest,
  useDeleteLeaveRequest,
  useApproveLeaveRequest,
  useRejectLeaveRequest,
  useLeavePolicies,
  useCreateLeavePolicy,
  useUpdateLeavePolicy,
  useDeleteLeavePolicy,
};
