import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { API_BASE, getAuthHeaders, API_HOST, fetcher } from "../../../baseApi";
import { toast } from "react-toastify";

const MARKETING_URL = `${API_BASE}/crm/marketing`;

// --- Connections ---
export function useSocialConnections() {
    return useQuery({
        queryKey: ['social-connections'],
        queryFn: async () => {
            const data = await fetcher(`${MARKETING_URL}/accounts`, { headers: getAuthHeaders() });
            return data.data;
        }
    });
}

export function useConnectSocial() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload) => {
            return fetcher(`${MARKETING_URL}/accounts/connect`, {
                method: 'POST',
                headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        },
        onSuccess: () => {
            toast.success("Account connected successfully!");
            queryClient.invalidateQueries({ queryKey: ['social-connections'] });
        },
        onError: (err) => toast.error(`Connection failed: ${err.message}`)
    });
}

export function useDisconnectSocial() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            return fetcher(`${MARKETING_URL}/accounts/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
        },
        onSuccess: () => {
            toast.success("Account disconnected.");
            queryClient.invalidateQueries({ queryKey: ['social-connections'] });
        }
    });
}

// --- Content ---
export function useMarketingPosts(platform) {
    return useQuery({
        queryKey: ['marketing-posts', platform],
        queryFn: async () => {
            const url = platform ? `${MARKETING_URL}/posts?platform=${platform}` : `${MARKETING_URL}/posts`;
            const data = await fetcher(url, { headers: getAuthHeaders() });
            return data.data;
        }
    });
}

export function useSyncMarketing() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            return fetcher(`${MARKETING_URL}/posts/sync`, { method: 'POST', headers: getAuthHeaders() });
        },
        onSuccess: () => {
            toast.success("Content synced from social platforms!");
            queryClient.invalidateQueries({ queryKey: ['marketing-posts'] });
        }
    });
}

export function usePublishPost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload) => {
            return fetcher(`${MARKETING_URL}/posts/publish`, {
                method: 'POST',
                headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        },
        onSuccess: () => {
            toast.success("Published successfully!");
            queryClient.invalidateQueries({ queryKey: ['marketing-posts'] });
        }
    });
}

export function useLinkPost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload) => {
            return fetcher(`${MARKETING_URL}/posts/link`, {
                method: 'POST',
                headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        },
        onSuccess: () => {
            toast.success("Post linked to ERP!");
            queryClient.invalidateQueries({ queryKey: ['marketing-posts'] });
        }
    });
}
