import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/ecommerce-config`;

export const useEcommerceConfig = () => {
    const queryClient = useQueryClient();

    const { data, isLoading, error } = useQuery({
        queryKey: ["ecommerce-config"],
        queryFn: () => fetcher(BASE_URL, { headers: getAuthHeaders() }),
    });

    const updateMutation = useMutation({
        mutationFn: (configData) => fetcher(BASE_URL, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(configData),
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(["ecommerce-config"]);
        },
    });

    return {
        config: data?.data || null,
        isLoading,
        error,
        updateConfig: updateMutation.mutateAsync,
        isUpdating: updateMutation.isLoading
    };
};
