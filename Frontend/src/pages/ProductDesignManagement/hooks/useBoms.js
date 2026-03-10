import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

// BOM endpoints
const BASE_URL = `${API_BASE}/products/boms`;

export const useBomsList = (params = {}) => {
  return useQuery({
    queryKey: ["boms", params],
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

export const useBOMInfo = () => {
  return useQuery({
    queryKey: ["bomInfo"],
    queryFn: () => fetcher(`${BASE_URL}/info`, { headers: getAuthHeaders() }),
  });
};

export const useBom = (id) => {
  return useQuery({
    queryKey: ["bom", id],
    queryFn: async () => {
      const res = await fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() });
      const raw = res && res.data ? res.data : res;
      // ensure components is always an array
      raw.components = Array.isArray(raw.components) ? raw.components : (raw.components || []);
      return raw;
    },
    enabled: !!id,
  });
};

export const useCreateBom = () => {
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
    onSuccess: () => queryClient.invalidateQueries(["boms"]),
  });
};

export const useUpdateBom = () => {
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
      queryClient.invalidateQueries(["boms"]);
      queryClient.invalidateQueries(["bom", id]);
    },
  });
};

export const useDeleteBom = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => fetcher(`${BASE_URL}/${id}`, { method: "DELETE", headers: getAuthHeaders() }),
    onSuccess: () => queryClient.invalidateQueries(["boms"]),
  });
};

export const useDownloadBOMPDF = () => {
  return useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`${BASE_URL}/${id}/pdf`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to generate PDF');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `BOM_Report_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    },
  });
};

export default { useBomsList, useBom, useCreateBom, useUpdateBom, useDeleteBom, useBOMInfo, useDownloadBOMPDF };

// --- Dynamic BOM Rules hooks ---
export const useDynamicRules = (productId) => {
  return useQuery({
    queryKey: ['dynamicRules', productId],
    queryFn: async () => {
      const url = `${BASE_URL}/rules${productId ? `?productId=${encodeURIComponent(productId)}` : ''}`;
      const res = await fetcher(url, { headers: getAuthHeaders() });
      const raw = res && res.data ? res.data : res;
      return Array.isArray(raw) ? raw : (raw.rules || raw);
    },
    enabled: !!productId,
  });
};

export const useCreateRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      return fetcher(`${BASE_URL}/rules`, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: (_, data) => {
      const productId = data?.productId || (data && data.productId);
      queryClient.invalidateQueries(['dynamicRules', productId]);
      queryClient.invalidateQueries(['boms']);
    },
  });
};

export const useUpdateRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      return fetcher(`${BASE_URL}/rules/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: (_, { id, data }) => {
      queryClient.invalidateQueries(['dynamicRules', data?.productId]);
      queryClient.invalidateQueries(['boms']);
      queryClient.invalidateQueries(['bom', id]);
    },
  });
};

export const useDeleteRule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => fetcher(`${BASE_URL}/rules/${id}`, { method: 'DELETE', headers: getAuthHeaders() }),
    onSuccess: (_, id) => {
      // We can't know productId here; invalidate all dynamicRules caches
      queryClient.invalidateQueries(['dynamicRules']);
      queryClient.invalidateQueries(['boms']);
    },
  });
};

// --- Customizable products hook ---
export const useCustomizableProducts = () => {
  return useQuery({
    queryKey: ['customizableProducts'],
    queryFn: async () => {
      const url = `${API_BASE}/products/products/customizable`;
      const res = await fetcher(url, { headers: getAuthHeaders() });
      const raw = res && res.data ? res.data : res;
      return Array.isArray(raw) ? raw : (raw.products || raw);
    },
  });
};
