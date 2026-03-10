import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/projects/projects`;


// --------------------
// API helpers
// --------------------
const fetchTasks = async (projectId) => {
  return fetcher(`${BASE_URL}/${projectId}/tasks`, { headers: getAuthHeaders() });
};

const fetchTaskFormInfo = async (projectId) => {
  return fetcher(`${BASE_URL}/${projectId}/tasks/info`, { headers: getAuthHeaders() });
};

const fetchTaskById = async (projectId, taskId) => {
  return fetcher(`${BASE_URL}/${projectId}/tasks/${taskId}`, { headers: getAuthHeaders() });
};

const createTask = async ({ projectId, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/${projectId}/tasks`, {
    method: 'POST',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const updateTask = async ({ projectId, taskId, data }) => {
  const isFormData = data instanceof FormData;
  return fetcher(`${BASE_URL}/${projectId}/tasks/${taskId}`, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

const deleteTask = async ({ projectId, taskId }) => {
  return fetcher(`${BASE_URL}/${projectId}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

// --------------------
// React Query hooks
// --------------------
export const useTasks = (projectId) =>
  useQuery({
    queryKey: ['project', projectId, 'tasks'],
    queryFn: () => fetchTasks(projectId),
    enabled: !!projectId,
    retry: 1,
  });

export const useTask = (projectId, taskId) =>
  useQuery({
    queryKey: ['project', projectId, 'task', taskId],
    queryFn: () => fetchTaskById(projectId, taskId),
    enabled: !!projectId && !!taskId,
    retry: 1,
  });

export const useTaskFormInfo = (projectId) =>
  useQuery({
    queryKey: ['project', projectId, 'task-form-info'],
    queryFn: () => fetchTaskFormInfo(projectId),
    enabled: !!projectId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

export const useCreateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createTask,
    onSuccess: (_, vars) => {
      const projectId = vars && vars.projectId;
      if (projectId) qc.invalidateQueries({ queryKey: ['project', projectId, 'tasks'] });
    },
  });
};

export const useUpdateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateTask,
    onSuccess: (_, vars) => {
      const projectId = vars && vars.projectId;
      const taskId = vars && vars.taskId;
      if (projectId) qc.invalidateQueries({ queryKey: ['project', projectId, 'tasks'] });
      if (projectId && taskId) qc.invalidateQueries({ queryKey: ['project', projectId, 'task', taskId] });
    },
  });
};

export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: (_, vars) => {
      const projectId = vars && vars.projectId;
      const taskId = vars && vars.taskId;
      if (projectId) qc.invalidateQueries({ queryKey: ['project', projectId, 'tasks'] });
      if (projectId && taskId) qc.removeQueries({ queryKey: ['project', projectId, 'task', taskId] });
    },
  });
};

export default useTasks;
