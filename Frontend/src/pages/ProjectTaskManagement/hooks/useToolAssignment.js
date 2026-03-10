import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/projects/tool-assignments`;


// --------------------
// API helpers
// --------------------
const fetchToolAssignments = async () => {
  return fetcher(`${BASE_URL}`, { headers: getAuthHeaders() });
};

const fetchToolAssignmentById = async (toolId) => {
  return fetcher(`${BASE_URL}/${toolId}`, { headers: getAuthHeaders() });
};

const createToolAssignment = async (data) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}`, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const updateToolAssignment = async ({ toolId, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/${toolId}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const deleteToolAssignment = async (toolId) => {
  return fetcher(`${BASE_URL}/${toolId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

// --------------------
// React Query hooks
// --------------------
export const useToolAssignments = () =>
  useQuery({
    queryKey: ['toolAssignments'],
    queryFn: fetchToolAssignments,
    retry: 1,
  });

export const useToolAssignment = (toolId) =>
  useQuery({
    queryKey: ['toolAssignment', toolId],
    queryFn: () => fetchToolAssignmentById(toolId),
    enabled: !!toolId,
    retry: 1,
  });

export const useCreateToolAssignment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createToolAssignment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['toolAssignments'] });
    },
  });
};

export const useUpdateToolAssignment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateToolAssignment,
    onSuccess: (_, vars) => {
      const toolId = vars && vars.toolId;
      qc.invalidateQueries({ queryKey: ['toolAssignments'] });
      if (toolId) qc.invalidateQueries({ queryKey: ['toolAssignment', toolId] });
    },
  });
};

export const useDeleteToolAssignment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteToolAssignment,
    onSuccess: (_, toolId) => {
      qc.invalidateQueries({ queryKey: ['toolAssignments'] });
      qc.removeQueries({ queryKey: ['toolAssignment', toolId] });
    },
  });
};
