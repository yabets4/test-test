import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";
import { toast } from "react-toastify";

const BASE_URL = `${API_BASE}/crm/leads/ads/meta`;
// Wait, ads module is mounted at /api/tenant/crm/ads
// So URL is API_BASE + /crm/ads/meta

const META_URL = `${API_BASE}/crm/ads/meta`;

// --- API FUNCTIONS ---
const fetchCampaigns = async () => {
    const data = await fetcher(`${META_URL}/campaigns`, { headers: getAuthHeaders() });
    return data.data || [];
};

const launchCampaign = async (payload) => {
    return fetcher(`${META_URL}/launch`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
};

const connectMeta = async (payload) => {
    return fetcher(`${META_URL}/connect`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
};

const fetchSettings = async () => {
    const data = await fetcher(`${META_URL}/settings`, { headers: getAuthHeaders() });
    return data.data;
};

const syncMetrics = async () => {
    return fetcher(`${META_URL}/sync`, {
        method: 'POST',
        headers: getAuthHeaders()
    });
};

// --- HOOKS ---

export function useMetaCampaigns() {
    return useQuery({
        queryKey: ['meta-campaigns'],
        queryFn: fetchCampaigns,
        staleTime: 30000
    });
}

export function useMetaSettings() {
    return useQuery({
        queryKey: ['meta-settings'],
        queryFn: fetchSettings
    });
}

export function useConnectMeta() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: connectMeta,
        onSuccess: () => {
            toast.success("Connected to Meta successfully!");
            queryClient.invalidateQueries({ queryKey: ['meta-campaigns'] });
            queryClient.invalidateQueries({ queryKey: ['meta-settings'] });
        },
        onError: (err) => {
            toast.error(`Connection Failed: ${err.message}`);
        }
    });
}

export function useLaunchMetaCampaign() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: launchCampaign,
        onSuccess: () => {
            toast.success("Meta Campaign Launched Successfully!");
            queryClient.invalidateQueries({ queryKey: ['meta-campaigns'] });
        },
        onError: (err) => {
            toast.error(`Launch Failed: ${err.message}`);
        }
    });
}

export function useSyncMeta() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: syncMetrics,
        onSuccess: () => {
            toast.success("Metrics Synced!");
            queryClient.invalidateQueries({ queryKey: ['meta-campaigns'] });
        }
    });
}

// --- Organic ---

export function useMetaPosts() {
    return useQuery({
        queryKey: ['meta-posts'],
        queryFn: async () => {
            const data = await fetcher(`${META_URL}/posts`, { headers: getAuthHeaders() });
            return data.data;
        }
    });
}

export function useSyncMetaPosts() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            return fetcher(`${META_URL}/posts/sync`, { method: 'POST', headers: getAuthHeaders() });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meta-posts'] });
            toast.success("Organic posts synced!");
        }
    });
}

export function usePublishMetaPost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload) => {
            return fetcher(`${META_URL}/posts/publish`, {
                method: 'POST',
                headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meta-posts'] });
            toast.success("Post published!");
        }
    });
}

export function useLinkMetaPost() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload) => {
            return fetcher(`${META_URL}/posts/link`, {
                method: 'POST',
                headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meta-posts'] });
            toast.success("Post linked to ERP!");
        }
    });
}
