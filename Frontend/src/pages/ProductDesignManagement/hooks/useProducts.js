import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

// Note: server currently mounts product routes twice (tenant -> /products, module -> /products)
// so the effective path is /api/tenant/products/products. Keep BASE_URL in sync.
const BASE_URL = `${API_BASE}/products/products`;

// GET all products
export const useProductsList = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: () => fetcher(BASE_URL, { headers: getAuthHeaders() }),
  });
};

// GET single product by id
export const useProduct = (id) => {
  return useQuery({
    queryKey: ["product", id],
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

      // backend responses may be wrapped as { success, message, data }
      const raw = res && res.data ? res.data : res;

      // prefer profile.media, image_urls (array), image_url (single) or image fields
      const mediaSource = raw && (raw.media || (raw.profile && raw.profile.media) || raw.image_urls || raw.image_url || raw.image || null);

      const makePath = (m) => {
        if (!m) return null;
        if (typeof m === 'string') return m;
        // handle object shapes like { url: '...', image_url: '...', path: '...' }
        return m.url || m.image_url || m.path || null;
      };

      let media = [];
      if (Array.isArray(mediaSource)) {
        media = mediaSource.map(makePath).map(resolveFullImageUrl).filter(Boolean);
      } else if (typeof mediaSource === 'string') {
        const p = makePath(mediaSource);
        if (p) media = [resolveFullImageUrl(p)];
      }

      const image_url = media[0] || null;
      return { ...(raw || {}), media, image_url };
    },
    enabled: !!id,
  });
};

// CREATE product
export const useCreateProduct = () => {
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
    onSuccess: () => queryClient.invalidateQueries(["products"]),
  });
};

// UPDATE product
export const useUpdateProduct = () => {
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
      queryClient.invalidateQueries(["products"]);
      queryClient.invalidateQueries(["product", id]);
    },
  });
};

// DELETE product
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => fetcher(`${BASE_URL}/${id}`, { method: "DELETE", headers: getAuthHeaders() }),
    onSuccess: () => queryClient.invalidateQueries(["products"]),
  });
};

// UPDATE product status only
export const useUpdateProductStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      return fetcher(`${BASE_URL}/${id}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(false),
        body: JSON.stringify({ status }),
      });
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries(["products"]);
      queryClient.invalidateQueries(["product", id]);
    },
  });
};
