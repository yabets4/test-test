import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/projects/projects`;

const fetchProjectInfo = async () => {
  return fetcher(`${BASE_URL}/get-info`, { headers: getAuthHeaders() });
};

const fetchProjects = async () => {
  return fetcher(`${BASE_URL}`, { headers: getAuthHeaders() });
};

const fetchProjectById = async (projectId) => {
  return fetcher(`${BASE_URL}/${projectId}`, { headers: getAuthHeaders() });
};

const createProject = async (data) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}`, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const updateProject = async ({ projectId, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/${projectId}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const deleteProject = async (projectId) => {
  return fetcher(`${BASE_URL}/${projectId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

// --------------------
// React Query hooks
// --------------------
export const useProjectInfo = (opts = { enabled: true }) =>
  useQuery({
    queryKey: ['projects', 'get-info'],
    queryFn: fetchProjectInfo,
    enabled: opts.enabled,
    retry: 1,
  });

export const useProjects = () =>
  useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
    retry: 1,
  });

export const useProject = (projectId) =>
  useQuery({
    queryKey: ['project', projectId],
    queryFn: () => fetchProjectById(projectId),
    enabled: !!projectId,
    retry: 1,
  });

export const useCreateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
};

export const useUpdateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateProject,
    onSuccess: (_, { projectId }) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['project', projectId] });
    },
  });
};

export const useDeleteProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: (_, projectId) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.removeQueries({ queryKey: ['project', projectId] });
    },
  });
};

// Named export for normalized project-info
export function useProjectInfoNormalized({ enabled = true } = {}) {
  const q = useProjectInfo({ enabled });
  const raw = q.data && (Array.isArray(q.data) ? q.data : (q.data.data || q.data)) || [];
  const employees = Array.isArray(raw[0]) ? raw[0] : [];
  const locations = Array.isArray(raw[1]) ? raw[1] : [];
  const orders = Array.isArray(raw[2]) ? raw[2] : [];
  const departments = Array.isArray(raw[3]) ? raw[3] : [];
  const costingRules = Array.isArray(raw[4]) ? raw[4] : [];
  const products = Array.isArray(raw[5]) ? raw[5] : [];
  const boms = Array.isArray(raw[6]) ? raw[6] : [];
  const designs = Array.isArray(raw[7]) ? raw[7] : [];
  const tools = Array.isArray(raw[8]) ? raw[8] : [];

  return {
    employees,
    locations,
    orders,
    departments,
    costingRules,
    products,
    boms,
    designs,
    tools,
    isLoading: q.isLoading,
    isError: q.isError,
    refresh: q.refetch,
    query: q,
  };
}

export const useOrderDetails = (orderId) => {
  return useQuery({
    queryKey: ['order-details', orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const data = await fetcher(`${BASE_URL}/order-details/${orderId}`, { headers: getAuthHeaders() });
      return data.data || data;
    },
    enabled: !!orderId,
  });
};
