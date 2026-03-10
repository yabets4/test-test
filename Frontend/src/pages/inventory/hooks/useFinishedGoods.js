import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/inventory/finished-products`;

export const useFinishedGoodsList = () => {
  return useQuery({
    queryKey: ["finishedGoods"],
    queryFn: () => fetcher(BASE_URL, { headers: getAuthHeaders() }),
  });
};

export const useFinishedGoodsInfo = () => {
  return useQuery({
    queryKey: ["finishedGoodsInfo"],
    queryFn: () => fetcher(`${BASE_URL}/info`, { headers: getAuthHeaders() }),
  });
};

export const useFinishedGood = (id) => {
  return useQuery({
    queryKey: ["finishedGood", id],
    queryFn: async () => {
      if (!id) return null;
      const res = await fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() });
      return res;
    },
    enabled: !!id,
  });
};

export const useCreateFinishedGood = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const isFormData = data instanceof FormData;
      return fetcher(BASE_URL, {
        method: "POST",
        headers: getAuthHeaders(isFormData),
        body: isFormData ? data : JSON.stringify(data),
      });
    },
    onSuccess: () => qc.invalidateQueries(["finishedGoods"]),
  });
};

export const useUpdateFinishedGood = () => {
  const qc = useQueryClient();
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
      qc.invalidateQueries(["finishedGoods"]);
      qc.invalidateQueries(["finishedGood", id]);
    },
  });
};

export const useDeleteFinishedGood = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) =>
      fetcher(`${BASE_URL}/${id}`, { method: "DELETE", headers: getAuthHeaders() }),
    onSuccess: () => qc.invalidateQueries(["finishedGoods"]),
  });
};

export const useFulfillOrderItems = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (items) =>
      fetcher(`${BASE_URL}/fulfill`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ items }),
      }),
    onSuccess: () => {
      qc.invalidateQueries(["finishedGoods"]);
    },
  });
};
