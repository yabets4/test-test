import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/crm/opportunities`;

// --------------------
// API CALLS
// --------------------

// Fetch all opportunities
const fetchOpportunities = async () => {
    return fetcher(BASE_URL, { headers: getAuthHeaders() });
};

// Fetch single opportunity by ID
const fetchOpportunity = async (id) => {
    return fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() });
};

// Create new opportunity
const createOpportunity = async (data) => {
    return fetcher(BASE_URL, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
};

// Update existing opportunity
const updateOpportunity = async ({ id, data }) => {
    return fetcher(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
};

// Delete opportunity
const deleteOpportunity = async (id) => {
    return fetcher(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
    });
};

// Fetch metadata for forms
const fetchOpportunityInfo = async () => {
    return fetcher(`${BASE_URL}/info`, { headers: getAuthHeaders() });
};

// --------------------
// HOOKS
// --------------------

export const useOpportunities = () =>
    useQuery({
        queryKey: ["opportunities"],
        queryFn: fetchOpportunities,
    });

export const useOpportunity = (id) =>
    useQuery({
        queryKey: ["opportunities", id],
        queryFn: () => fetchOpportunity(id),
        enabled: !!id,
    });

export const useOpportunityInfo = () =>
    useQuery({
        queryKey: ["opportunities", "info"],
        queryFn: fetchOpportunityInfo,
    });

export const useCreateOpportunity = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createOpportunity,
        onSuccess: () => {
            queryClient.invalidateQueries(["opportunities"]);
        },
    });
};

export const useUpdateOpportunity = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateOpportunity,
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries(["opportunities"]);
            queryClient.invalidateQueries(["opportunities", id]);
        },
    });
};

export const useDeleteOpportunity = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteOpportunity,
        onSuccess: () => {
            queryClient.invalidateQueries(["opportunities"]);
        },
    });
};
