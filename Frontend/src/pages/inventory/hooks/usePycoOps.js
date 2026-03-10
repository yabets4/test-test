import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/inventory/coo`;

/**
 * GET - PycoOps Statistics
 */
export const usePycoOpsStats = () => {
    return useQuery({
        queryKey: ["pycoops", "stats"],
        queryFn: () => fetcher(`${BASE_URL}/stats`, { headers: getAuthHeaders() }),
    });
};

/**
 * GET - PycoOps Recommendations
 */
export const usePycoOpsRecommendations = () => {
    return useQuery({
        queryKey: ["pycoops", "recommendations"],
        queryFn: () => fetcher(`${BASE_URL}/recommendations`, { headers: getAuthHeaders() }),
    });
};

/**
 * POST - Trigger PycoOps Strategy Engine Refresh
 */
export const useRefreshPycoOps = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: () => fetcher(`${BASE_URL}/refresh`, {
            method: "POST",
            headers: getAuthHeaders(),
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(["pycoops"]);
        },
    });
};

/**
 * PUT - Resolve a Recommendation
 */
export const useResolveRecommendation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => fetcher(`${BASE_URL}/resolve/${id}`, {
            method: "PUT",
            headers: getAuthHeaders(),
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(["pycoops"]);
        },
    });
};
