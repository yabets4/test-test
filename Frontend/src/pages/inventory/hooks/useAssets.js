import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher} from "../../../baseApi";

const BASE_URL = `${API_BASE}/inventory/fixed-assets`;

// --------------------
// REACT QUERY HOOKS
// --------------------

// GET all assets
export const useAssetsList = () => {
  return useQuery({
    queryKey: ["assets"],
    queryFn: () => fetcher(BASE_URL, { headers: getAuthHeaders() }),
  });
};

// GET single asset by id
export const useAsset = (id) => {
  return useQuery({
    queryKey: ["asset", id],
    queryFn: () => fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() }),
    enabled: !!id,
  });
};

// GET all asset locations
export const useAssetLocations = () => {
  return useQuery({
    queryKey: ["assetLocations"],
    queryFn: () => fetcher(`${BASE_URL}/location`, { headers: getAuthHeaders() }),
  });
};

// CREATE asset
export const useCreateAsset = () => {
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
    onSuccess: () => queryClient.invalidateQueries(["assets"]),
  });
};

// UPDATE asset
export const useUpdateAsset = () => {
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
      queryClient.invalidateQueries(["assets"]);
      queryClient.invalidateQueries(["asset", id]);
    },
  });
};

// DELETE asset
export const useDeleteAsset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) =>
      fetcher(`${BASE_URL}/${id}`, { method: "DELETE", headers: getAuthHeaders() }),
    onSuccess: () => queryClient.invalidateQueries(["assets"]),
  });
};
