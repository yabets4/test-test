import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/hr/onboarding`;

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

// Hooks
export const useOnboardingTemplates = () =>
  useQuery({ queryKey: ['onboarding', 'templates'], queryFn: fetchTemplates });

export const useOnboardingProcesses = (opts = {}) =>
  useQuery({ queryKey: ['onboarding', 'processes', opts], queryFn: () => fetchProcesses(opts) });

export const useCreateOnboardingProcess = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createProcess, onSuccess: () => qc.invalidateQueries(['onboarding', 'processes']) });
};

export const useCreateOnboardingTemplate = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createTemplate, onSuccess: () => qc.invalidateQueries(['onboarding', 'templates']) });
};

export const useUpdateOnboardingTemplate = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateTemplate, onSuccess: (_, { id }) => qc.invalidateQueries(['onboarding', 'templates']) });
};

export const useDeleteOnboardingTemplate = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteTemplate, onSuccess: () => qc.invalidateQueries(['onboarding', 'templates']) });
};

export const useUpdateOnboardingProcess = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateProcess, onSuccess: (_, { id }) => qc.invalidateQueries(['onboarding', 'processes']) });
};

export const useDeleteOnboardingProcess = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteProcess, onSuccess: () => qc.invalidateQueries(['onboarding', 'processes']) });
};

export const useUpdateOnboardingTaskStatus = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateTaskStatus, onSuccess: () => qc.invalidateQueries(['onboarding', 'processes']) });
};

export default {
  useOnboardingTemplates,
  useOnboardingProcesses,
  useCreateOnboardingProcess,
  useCreateOnboardingTemplate,
  useUpdateOnboardingTemplate,
  useDeleteOnboardingTemplate,
  useUpdateOnboardingProcess,
  useDeleteOnboardingProcess,
  useUpdateOnboardingTaskStatus,
};
