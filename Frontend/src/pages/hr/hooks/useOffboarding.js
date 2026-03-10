import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/hr/offboarding`;

const fetchTemplates = async () => {
  return fetcher(`${BASE_URL}/templates`, { headers: getAuthHeaders() });
};

const fetchProcesses = async (opts = {}) => {
  const q = new URLSearchParams();
  if (opts.employee_id) q.set('employee_id', opts.employee_id);
  if (opts.status) q.set('status', opts.status);
  const url = q.toString() ? `${BASE_URL}?${q.toString()}` : BASE_URL;
  return fetcher(url, { headers: getAuthHeaders() });
};

const createProcess = async (data) => {
  const isFormData = data instanceof FormData;
  return fetcher(BASE_URL, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const updateProcess = async ({ id, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const deleteProcess = async (id) => {
  return fetcher(`${BASE_URL}/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
};

const updateTaskStatus = async ({ id, taskId, status }) => {
  return fetcher(`${BASE_URL}/${id}/task/${taskId}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(false),
    body: JSON.stringify({ status }),
  });
};

const createTemplate = async (data) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/templates`, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const updateTemplate = async ({ id, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/templates/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const deleteTemplate = async (id) => {
  return fetcher(`${BASE_URL}/templates/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
};

export const useOffboardingTemplates = () => useQuery({ queryKey: ['offboarding', 'templates'], queryFn: fetchTemplates });
export const useOffboardingProcesses = (opts = {}) => useQuery({ queryKey: ['offboarding', 'processes', opts], queryFn: () => fetchProcesses(opts) });

export const useCreateOffboardingProcess = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createProcess, onSuccess: () => qc.invalidateQueries(['offboarding', 'processes']) });
};

export const useUpdateOffboardingProcess = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateProcess, onSuccess: (_, { id }) => qc.invalidateQueries(['offboarding', 'processes']) });
};

export const useCreateOffboardingTemplate = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createTemplate, onSuccess: () => qc.invalidateQueries(['offboarding', 'templates']) });
};

export const useUpdateOffboardingTemplate = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateTemplate, onSuccess: (_, { id }) => qc.invalidateQueries(['offboarding', 'templates']) });
};

export const useDeleteOffboardingTemplate = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteTemplate, onSuccess: () => qc.invalidateQueries(['offboarding', 'templates']) });
};

export const useDeleteOffboardingProcess = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteProcess, onSuccess: () => qc.invalidateQueries(['offboarding', 'processes']) });
};

export const useUpdateOffboardingTaskStatus = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateTaskStatus, onSuccess: () => qc.invalidateQueries(['offboarding', 'processes']) });
};

export default {
  useOffboardingTemplates,
  useOffboardingProcesses,
  useCreateOffboardingProcess,
  useUpdateOffboardingProcess,
  useCreateOffboardingTemplate,
  useUpdateOffboardingTemplate,
  useDeleteOffboardingTemplate,
  useDeleteOffboardingProcess,
  useUpdateOffboardingTaskStatus,
};
