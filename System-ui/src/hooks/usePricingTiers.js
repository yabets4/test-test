import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BASE_URL } from './api';

const API_BASE = `${BASE_URL}`;

const getAuthHeaders = () => {
  const token = localStorage.getItem("adminToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// ------------------ Fetcher helper ------------------
const fetcher = async (url, options = {}) => {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`API Error [${res.status}] on ${API_BASE}${url}:`, errText);
      throw new Error(errText || `Request failed with status ${res.status}`);
    }
    return res.json();
  } catch (err) {
    console.error(`Fetch Error on ${API_BASE}${url}:`, err);
    throw err;
  }
};

// ------------------ React Query Hooks ------------------

export function usePricingTiers() {
  return useQuery({
    queryKey: ["pricing-tiers"],
    queryFn: () => fetcher("/pricing-tiers"),
  });
}

export function usePricingTier(tier_id) {
  return useQuery({
    queryKey: ["pricing-tier", tier_id],
    queryFn: () => fetcher(`/pricing-tiers/${tier_id}`),
    enabled: !!tier_id,
  });
}

export function useCreatePricingTier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) =>
      fetcher("/pricing-tiers", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pricing-tiers"] });
    },
  });
}

export function useUpdatePricingTier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tier_id, data }) =>
      fetcher(`/pricing-tiers/${tier_id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onSuccess: (_, { tier_id }) => {
      queryClient.invalidateQueries({ queryKey: ["pricing-tiers"] });
      queryClient.invalidateQueries({ queryKey: ["pricing-tier", tier_id] });
    },
  });
}

export function useDeletePricingTier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tier_id) =>
      fetcher(`/pricing-tiers/${tier_id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pricing-tiers"] });
    },
  });
}
