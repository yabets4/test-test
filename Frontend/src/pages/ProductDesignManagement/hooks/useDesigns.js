import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

// Keep path consistent with product hooks (adjust if your server mount differs)
const BASE_URL = `${API_BASE}/products/designs`;

// GET all designs
export const useDesignsList = (params = {}) => {
  return useQuery({
    queryKey: ["designs", params],
    queryFn: () => {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) searchParams.append(key, value);
      });
      const queryString = searchParams.toString();
      return fetcher(`${BASE_URL}${queryString ? `?${queryString}` : ''}`, { headers: getAuthHeaders() });
    },
  });
};

// GET single design
export const useDesign = (id) => {
  return useQuery({
    queryKey: ["design", id],
    queryFn: async () => {
      const res = await fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() });

      const resolveFullImageUrl = (path) => {
        if (!path) return null;
        try {
          const url = new URL(path);
          return url.toString();
        } catch (e) {
          try {
            return new URL(path, API_BASE).toString();
          } catch (err) {
            return path;
          }
        }
      };

      const raw = res && res.data ? res.data : res;
      const media = raw && (raw.media || raw.image_urls || raw.image_url || null);
      const firstImage = Array.isArray(media) ? (media[0] && (media[0].url || media[0])) : media;
      const image_url = resolveFullImageUrl(firstImage);
      return { ...(raw || {}), image_url };
    },
    enabled: !!id,
  });
};

// CREATE design
export const useCreateDesign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const isFormData = data instanceof FormData;
      return fetcher(BASE_URL, {
        method: "POST",
        headers: getAuthHeaders(isFormData),
        body: isFormData ? data : JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries(["designs"]),
  });
};

// UPDATE design
export const useUpdateDesign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const isFormData = data instanceof FormData;
      return fetcher(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(isFormData),
        body: isFormData ? data : JSON.stringify(data),
      });
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries(["designs"]);
      queryClient.invalidateQueries(["design", id]);
    },
  });
};

// PATCH design status (use targeted endpoint to avoid sending full object)
export const useUpdateDesignStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, note } = {}) => {
      return fetcher(`${BASE_URL}/${id}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status, note }),
      });
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries(["designs"]);
      queryClient.invalidateQueries(["design", id]);
    },
  });
};

// DELETE design
export const useDeleteDesign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => fetcher(`${BASE_URL}/${id}`, { method: "DELETE", headers: getAuthHeaders() }),
    onSuccess: () => queryClient.invalidateQueries(["designs"]),
  });
};

export default {
  useDesignsList,
  useDesign,
  useCreateDesign,
  useUpdateDesign,
  useUpdateDesignStatus,
  useDeleteDesign,
};
