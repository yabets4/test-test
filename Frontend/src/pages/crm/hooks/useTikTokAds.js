import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";
import { toast } from "react-toastify";

const TIKTOK_URL = `${API_BASE}/crm/ads/tiktok`;

// --- API FUNCTIONS ---
const fetchCampaigns = async () => {
    const data = await fetcher(`${TIKTOK_URL}/campaigns`, { headers: getAuthHeaders() });
    return data.data || [];
};

const launchCampaign = async (payload) => {
    return fetcher(`${TIKTOK_URL}/launch`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
};

const connectTikTok = async (payload) => {
    return fetcher(`${TIKTOK_URL}/connect`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
};

const fetchSettings = async () => {
    const data = await fetcher(`${TIKTOK_URL}/settings`, { headers: getAuthHeaders() });
    return data.data;
};

// --- HOOKS ---

export function useTikTokCampaigns() {
    return useQuery({
        queryKey: ['tiktok-campaigns'],
        queryFn: fetchCampaigns,
        staleTime: 30000
    });
}

export function useTikTokSettings() {
    return useQuery({
        queryKey: ['tiktok-settings'],
        queryFn: fetchSettings
    });
}

export function useConnectTikTok() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: connectTikTok,
        onSuccess: () => {
            toast.success("Connected to TikTok successfully!");
            queryClient.invalidateQueries({ queryKey: ['tiktok-campaigns'] });
            queryClient.invalidateQueries({ queryKey: ['tiktok-settings'] });
        },
        onError: (err) => {
            toast.error(`Connection Failed: ${err.message}`);
        }
    });
}

export function useLaunchTikTokCampaign() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: launchCampaign,
        onSuccess: () => {
            toast.success("TikTok Campaign Launched Successfully!");
            queryClient.invalidateQueries({ queryKey: ['tiktok-campaigns'] });
        },
        onError: (err) => {
            toast.error(`Launch Failed: ${err.message}`);
        }
    });
}

// --- Organic ---

export function useTikTokPosts() {
    return useQuery({
        queryKey: ['tiktok-posts'],
        queryFn: async () => {
            const data = await fetcher(`${TIKTOK_URL}/posts`, { headers: getAuthHeaders() });
            return data.data;
        }
    });
}

export function useSyncTikTokPosts() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            return fetcher(`${TIKTOK_URL}/posts/sync`, { method: 'POST', headers: getAuthHeaders() });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tiktok-posts'] });
            toast.success("Organic posts synced!");
        }
    });
}

export function useLinkTikTokPost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload) => {
            return fetcher(`${TIKTOK_URL}/posts/link`, {
                method: 'POST',
                headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tiktok-posts'] });
            toast.success("Post linked to ERP!");
        }
    });
}
