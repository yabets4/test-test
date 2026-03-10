import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/hr/departments`;

const fetchDepartments = async () => {
  return fetcher(BASE_URL, { headers: getAuthHeaders() });
};

const fetchDepartment = async (departmentId) => {
  if (!departmentId) return null;
  return fetcher(`${BASE_URL}/${departmentId}`, { headers: getAuthHeaders() });
};

const createDepartment = async (data) => {
  return fetcher(BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const updateDepartment = async ({ departmentId, data }) => {
  return fetcher(`${BASE_URL}/${departmentId}`, {
    method: "PUT",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const deleteDepartment = async (departmentId) => {
  return fetcher(`${BASE_URL}/${departmentId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

// Jobs
const createJob = async ({ departmentId, data }) => {
  return fetcher(`${BASE_URL}/${departmentId}/jobs`, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const updateJob = async ({ departmentId, jobId, data }) => {
  return fetcher(`${BASE_URL}/${departmentId}/jobs/${jobId}`, {
    method: "PUT",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const deleteJob = async ({ departmentId, jobId }) => {
  return fetcher(`${BASE_URL}/${departmentId}/jobs/${jobId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

const fetchJobs = async (departmentId) => {
  if (!departmentId) return { success: true, data: [] };
  return fetcher(`${BASE_URL}/${departmentId}/jobs`, { headers: getAuthHeaders() });
};

export const useDepartments = () =>
  useQuery({ queryKey: ["departments"], queryFn: fetchDepartments });

export const useDepartment = (departmentId) =>
  useQuery({ queryKey: ["department", departmentId], queryFn: () => fetchDepartment(departmentId), enabled: !!departmentId });

export const useJobs = (departmentId) =>
  useQuery({ queryKey: ["departments", departmentId, "jobs"], queryFn: () => fetchJobs(departmentId), enabled: !!departmentId });

export const useCreateDepartment = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createDepartment, onSuccess: () => qc.invalidateQueries({ queryKey: ["departments"] }) });
};

export const useUpdateDepartment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateDepartment, onSuccess: (_, { departmentId }) => {
      qc.invalidateQueries({ queryKey: ["departments"] });
      qc.invalidateQueries({ queryKey: ["department", departmentId] });
    }
  });
};

export const useDeleteDepartment = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteDepartment, onSuccess: (_, departmentId) => qc.invalidateQueries({ queryKey: ["departments"] }) });
};

export const useCreateJob = () => { const qc = useQueryClient(); return useMutation({ mutationFn: createJob, onSuccess: (_, { departmentId }) => qc.invalidateQueries({ queryKey: ["departments", departmentId, "jobs"] }) }); };
export const useUpdateJob = () => { const qc = useQueryClient(); return useMutation({ mutationFn: updateJob, onSuccess: (_, { departmentId, jobId }) => qc.invalidateQueries({ queryKey: ["departments", departmentId, "jobs"] }) }); };
export const useDeleteJob = () => { const qc = useQueryClient(); return useMutation({ mutationFn: deleteJob, onSuccess: (_, { departmentId }) => qc.invalidateQueries({ queryKey: ["departments", departmentId, "jobs"] }) }); };

// Job Levels
const fetchJobLevels = async (departmentId, jobId) => {
  if (!departmentId || !jobId) return { success: true, data: [] };
  return fetcher(`${BASE_URL}/${departmentId}/jobs/${jobId}/levels`, { headers: getAuthHeaders() });
};

const createJobLevel = async ({ departmentId, jobId, data }) => {
  return fetcher(`${BASE_URL}/${departmentId}/jobs/${jobId}/levels`, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const updateJobLevel = async ({ departmentId, jobId, levelId, data }) => {
  return fetcher(`${BASE_URL}/${departmentId}/jobs/${jobId}/levels/${levelId}`, {
    method: "PUT",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const deleteJobLevel = async ({ departmentId, jobId, levelId }) => {
  return fetcher(`${BASE_URL}/${departmentId}/jobs/${jobId}/levels/${levelId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

export const useJobLevels = (departmentId, jobId) =>
  useQuery({
    queryKey: ["departments", departmentId, "jobs", jobId, "levels"],
    queryFn: () => fetchJobLevels(departmentId, jobId),
    enabled: !!departmentId && !!jobId
  });

export const useCreateJobLevel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createJobLevel,
    onSuccess: (_, { departmentId, jobId }) => qc.invalidateQueries({ queryKey: ["departments", departmentId, "jobs", jobId, "levels"] })
  });
};

export const useUpdateJobLevel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateJobLevel,
    onSuccess: (_, { departmentId, jobId }) => qc.invalidateQueries({ queryKey: ["departments", departmentId, "jobs", jobId, "levels"] })
  });
};

export const useDeleteJobLevel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteJobLevel,
    onSuccess: (_, { departmentId, jobId }) => qc.invalidateQueries({ queryKey: ["departments", departmentId, "jobs", jobId, "levels"] })
  });
};

// --------------------
// Org Structure Hierarchy Hooks
// --------------------

const fetchHierarchy = async () => {
  return fetcher(`${BASE_URL}/hierarchy`, { headers: getAuthHeaders() });
};

const fetchReportingChains = async () => {
  return fetcher(`${BASE_URL}/hierarchy/all`, { headers: getAuthHeaders() });
};

const addReportingChain = async (data) => {
  return fetcher(`${BASE_URL}/hierarchy`, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const updateReportingChain = async ({ id, data }) => {
  return fetcher(`${BASE_URL}/hierarchy/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

export const useHierarchy = () =>
  useQuery({ queryKey: ["org-hierarchy"], queryFn: fetchHierarchy });

export const useReportingChains = () =>
  useQuery({ queryKey: ["org-reporting-chains"], queryFn: fetchReportingChains });

export const useAddReportingChain = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addReportingChain,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["org-hierarchy"] });
      qc.invalidateQueries({ queryKey: ["org-reporting-chains"] });
    }
  });
};

export const useUpdateReportingChain = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateReportingChain,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["org-hierarchy"] });
      qc.invalidateQueries({ queryKey: ["org-reporting-chains"] });
    }
  });
};
