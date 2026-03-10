import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/inventory/raw-materials`;

// --------------------
// REACT QUERY HOOKS
// --------------------

// GET all raw materials
export const useRawMaterialsList = () => {
  return useQuery({
    queryKey: ["rawMaterials"],
    queryFn: () => fetcher(BASE_URL, { headers: getAuthHeaders() }),
  });
};

// GET all raw material locations
export const useRawMaterialLocations = () => {
  return useQuery({
    queryKey: ["rawMaterialLocations"],
    queryFn: () => fetcher(`${BASE_URL}/location`, { headers: getAuthHeaders() }),
  });
};

// GET single raw material by id
export const useRawMaterial = (id) => {
  return useQuery({
    queryKey: ["rawMaterial", id],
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

      if (res && res.data && typeof res.data === 'object') {
        return { ...res, data: { ...res.data, image_url: resolveFullImageUrl(res.data.photo || res.data.image || res.data.image_url) } };
      }

      if (res && typeof res === 'object') {
        return { ...res, image_url: resolveFullImageUrl(res.photo || res.image || res.image_url) };
      }

      return res;
    },
    enabled: !!id,
  });
};

// CREATE raw material
export const useCreateRawMaterial = () => {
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
    onSuccess: () => queryClient.invalidateQueries(["rawMaterials"]),
  });
};

// UPDATE raw material
export const useUpdateRawMaterial = () => {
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
      queryClient.invalidateQueries(["rawMaterials"]);
      queryClient.invalidateQueries(["rawMaterial", id]);
    },
  });
};

// DELETE raw material
export const useDeleteRawMaterial = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) =>
      fetcher(`${BASE_URL}/${id}`, { method: "DELETE", headers: getAuthHeaders() }),
    onSuccess: () => queryClient.invalidateQueries(["rawMaterials"]),
  });
};
