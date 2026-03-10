import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

// --- API Functions ---

const fetchTools = async () => {
    return await fetcher(`${API_BASE}/inventory/tools-machinery`, {
        headers: getAuthHeaders(),
    });
};

const fetchToolById = async (id) => {
    const data = await fetcher(`${API_BASE}/inventory/tools-machinery/${id}`, {
        headers: getAuthHeaders(),
    });

    // Normalize image URL: if backend returns a path under /uploads,
    // prefix the backend origin so the frontend can load it across origins.
    if (data && data.image_url) {
        if (typeof data.image_url === 'string' && data.image_url.startsWith('/uploads')) {
            // API_BASE looks like: http://localhost:5001/api/tenant
            const backendOrigin = API_BASE.replace(/\/api\/tenant\/?$/, '');
            data.image_src = `${backendOrigin}${data.image_url}`;
        } else {
            data.image_src = data.image_url;
        }
    }

    return data;
};

const createTool = async (data) => {
    const isFormData = data instanceof FormData;
    return await fetcher(`${API_BASE}/inventory/tools-machinery`, {
        method: 'POST',
        headers: getAuthHeaders(isFormData),
        body: isFormData ? data : JSON.stringify(data),
    });
};

const updateTool = async ({ id, data }) => {
    const isFormData = data instanceof FormData;
    return await fetcher(`${API_BASE}/inventory/tools-machinery/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(isFormData),
        body: isFormData ? data : JSON.stringify(data),
    });
};

const deleteTool = async (id) => {
    return await fetcher(`${API_BASE}/inventory/tools-machinery/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
};

const fetchToolsLookup = async () => {
    return await fetcher(`${API_BASE}/inventory/tools-machinery/lookup`, {
        headers: getAuthHeaders(),
    });
};

// --- Hooks ---

export const useTools = () => {
    return useQuery({
        queryKey: ['tools-machinery'],
        queryFn: fetchTools,
    });
};

export const useTool = (id) => {
    return useQuery({
        queryKey: ['tools-machinery', id],
        queryFn: () => fetchToolById(id),
        enabled: !!id,
    });
};

export const useCreateTool = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createTool,
        onSuccess: () => {
            queryClient.invalidateQueries(['tools-machinery']);
        },
    });
};

export const useUpdateTool = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateTool,
        onSuccess: (data) => {
            queryClient.invalidateQueries(['tools-machinery']);
            queryClient.invalidateQueries(['tools-machinery', data.id]);
        },
    });
};

export const useDeleteTool = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteTool,
        onSuccess: () => {
            queryClient.invalidateQueries(['tools-machinery']);
        },
    });
};

export const useToolsLookup = () => {
    return useQuery({
        queryKey: ['tools-machinery', 'lookup'],
        queryFn: fetchToolsLookup,
    });
};
