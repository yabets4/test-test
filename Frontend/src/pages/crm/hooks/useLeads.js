import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/crm/leads`;

// --------------------
// API FUNCTIONS
// --------------------
const fetchLeads = async () => {
  const res = await fetcher(BASE_URL, { headers: getAuthHeaders() });
  return res.data;
};

const fetchLeadById = async (leadId) => {
  const res = await fetcher(`${BASE_URL}/${leadId}`, { headers: getAuthHeaders() });
  return res.data;
};

const fetchLeadInfo = async () => {
  const res = await fetcher(`${BASE_URL}/info`, { headers: getAuthHeaders() });
  return res.data;
};

const createLead = async (data) => {
  return fetcher(BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const updateLead = async ({ leadId, data }) => {
  return fetcher(`${BASE_URL}/${leadId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const deleteLead = async (leadId) => {
  return fetcher(`${BASE_URL}/${leadId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

// --------------------
// REACT QUERY HOOKS (v5 compatible)
// --------------------
export const useLeads = () =>
  useQuery({
    queryKey: ["leads"],
    queryFn: fetchLeads,
  });

export const useLead = (leadId) =>
  useQuery({
    queryKey: ["lead", leadId],
    queryFn: () => fetchLeadById(leadId),
    enabled: !!leadId,
  });

export const useLeadInfo = () =>
  useQuery({
    queryKey: ["leads-info"],
    queryFn: fetchLeadInfo,
  });

export const useCreateLead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
};

export const useUpdateLead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateLead,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["lead", variables.leadId] });
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
};

export const useDeleteLead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
};
