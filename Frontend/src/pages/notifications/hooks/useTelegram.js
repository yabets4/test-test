import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/notifications/telegram`;

/**
 * Hook to get Telegram settings
 */
export const useTelegramSettings = () => {
    return useQuery({
        queryKey: ["telegram_settings"],
        queryFn: () => fetcher(`${BASE_URL}/settings`, { headers: getAuthHeaders() }),
    });
};

/**
 * Hook to update Telegram settings
 */
export const useUpdateTelegramSettings = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => fetcher(`${BASE_URL}/settings`, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        }),
        onSuccess: () => queryClient.invalidateQueries(["telegram_settings"]),
    });
};

/**
 * Hook to get Telegram subscribers
 */
export const useTelegramSubscribers = () => {
    return useQuery({
        queryKey: ["telegram_subscribers"],
        queryFn: () => fetcher(`${BASE_URL}/subscribers`, { headers: getAuthHeaders() }),
    });
};

/**
 * Hook to run Telegram automation manually
 */
export const useRunTelegramAutomation = () => {
    return useMutation({
        mutationFn: () => fetcher(`${BASE_URL}/run-automation`, {
            method: "POST",
            headers: getAuthHeaders(),
        }),
    });
};

/**
 * Hook to send a test Telegram message
 */
export const useSendTelegramTest = () => {
    return useMutation({
        mutationFn: (data) => fetcher(`${BASE_URL}/test`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        }),
    });
};
