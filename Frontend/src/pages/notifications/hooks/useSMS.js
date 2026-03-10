import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/notifications/sms`;

/**
 * Hook to send SMS
 */
export const useSendSMS = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            return fetcher(`${BASE_URL}/send`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify(data),
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["sms_messages"]);
            queryClient.invalidateQueries(["sms_stats"]);
        },
    });
};

/**
 * Hook to get SMS message history
 */
export const useSMSHistory = (params = {}) => {
    const { limit = 50, offset = 0 } = params;
    return useQuery({
        queryKey: ["sms_messages", limit, offset],
        queryFn: () => fetcher(`${BASE_URL}/messages?limit=${limit}&offset=${offset}`, { headers: getAuthHeaders() }),
    });
};

/**
 * Hook to get SMS statistics
 */
export const useSMSStats = () => {
    return useQuery({
        queryKey: ["sms_stats"],
        queryFn: () => fetcher(`${BASE_URL}/stats`, { headers: getAuthHeaders() }),
    });
};

// --- Templates Hooks ---

export const useSMSTemplates = () => {
    return useQuery({
        queryKey: ["sms_templates"],
        queryFn: () => fetcher(`${BASE_URL}/templates`, { headers: getAuthHeaders() }),
    });
};

export const useCreateTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => fetcher(`${BASE_URL}/templates`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        }),
        onSuccess: () => queryClient.invalidateQueries(["sms_templates"]),
    });
};

export const useUpdateTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, ...data }) => fetcher(`${BASE_URL}/templates/${id}`, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        }),
        onSuccess: () => queryClient.invalidateQueries(["sms_templates"]),
    });
};

export const useDeleteTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => fetcher(`${BASE_URL}/templates/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders(),
        }),
        onSuccess: () => queryClient.invalidateQueries(["sms_templates"]),
    });
};

// --- Settings Hooks ---

export const useSMSSettings = () => {
    return useQuery({
        queryKey: ["sms_settings"],
        queryFn: () => fetcher(`${BASE_URL}/settings`, { headers: getAuthHeaders() }),
    });
};

export const useUpdateSettings = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => fetcher(`${BASE_URL}/settings`, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        }),
        onSuccess: () => queryClient.invalidateQueries(["sms_settings"]),
    });
};
