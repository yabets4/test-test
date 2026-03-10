import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/products/advanced`;

// --- Nesting Jobs ---
export const useNestingJobs = () => {
    return useQuery({
        queryKey: ['product', 'nesting-jobs'],
        queryFn: async () => {
            return fetcher(`${BASE_URL}/nesting/jobs`, { headers: getAuthHeaders() });
        }
    });
};

export const useCreateNestingJob = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            return fetcher(`${BASE_URL}/nesting/jobs`, {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data)
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'nesting-jobs'] })
    });
};

export const useUpdateNestingJobStatus = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ jobId, status }) => {
            return fetcher(`${BASE_URL}/nesting/jobs/${jobId}/status`, {
                method: 'PUT',
                headers: getAuthHeaders(false),
                body: JSON.stringify({ status })
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'nesting-jobs'] })
    });
};

// --- Nesting Layouts ---
export const useNestingLayouts = (jobId) => {
    return useQuery({
        queryKey: ['product', 'nesting-layouts', jobId],
        queryFn: async () => {
            if (!jobId) return [];
            return fetcher(`${BASE_URL}/nesting/jobs/${jobId}/layouts`, { headers: getAuthHeaders() });
        },
        enabled: !!jobId
    });
};

export const useCreateNestingLayout = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            return fetcher(`${BASE_URL}/nesting/layouts`, {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data)
            });
        },
        onSuccess: (_, variables) => {
            qc.invalidateQueries({ queryKey: ['product', 'nesting-layouts', variables.job_id] });
        }
    });
};

export const useUpdateNestingLayoutStatus = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ layoutId, jobId, status }) => {
            return fetcher(`${BASE_URL}/nesting/layouts/${layoutId}/status`, {
                method: 'PUT',
                headers: getAuthHeaders(false),
                body: JSON.stringify({ status })
            });
        },
        onSuccess: (_, variables) => {
            qc.invalidateQueries({ queryKey: ['product', 'nesting-layouts', variables.jobId] });
        }
    });
};

// --- Offcuts ---
export const useOffcuts = (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    const url = queryParams ? `${BASE_URL}/offcuts?${queryParams}` : `${BASE_URL}/offcuts`;

    return useQuery({
        queryKey: ['product', 'offcuts', filters],
        queryFn: async () => {
            return fetcher(url, { headers: getAuthHeaders() });
        }
    });
};

export const useCreateOffcut = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            return fetcher(`${BASE_URL}/offcuts`, {
                method: 'POST',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data)
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'offcuts'] })
    });
};

export const useUpdateOffcut = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ offcutId, data }) => {
            return fetcher(`${BASE_URL}/offcuts/${offcutId}`, {
                method: 'PUT',
                headers: getAuthHeaders(false),
                body: JSON.stringify(data)
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'offcuts'] })
    });
};

export const useDeleteOffcut = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (offcutId) => {
            return fetcher(`${BASE_URL}/offcuts/${offcutId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['product', 'offcuts'] })
    });
};

// --- Nesting Reference Data ---
export const useNestingMaterials = () => {
    return useQuery({
        queryKey: ['product', 'nesting-materials'],
        queryFn: async () => {
            return fetcher(`${BASE_URL}/nesting/materials`, { headers: getAuthHeaders() });
        }
    });
};

export const useNestingParts = () => {
    return useQuery({
        queryKey: ['product', 'nesting-parts'],
        queryFn: async () => {
            return fetcher(`${BASE_URL}/nesting/parts`, { headers: getAuthHeaders() });
        }
    });
};
