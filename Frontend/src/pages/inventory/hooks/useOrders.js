import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/crm/orders`;


// --------------------
// API FUNCTIONS
// --------------------
const fetchLeadsWithQuotesForOrder = async () => {
  return fetcher(`${BASE_URL}/leads-with-quotes`, { headers: getAuthHeaders() });
};

const createOrder = async (orderData) => {
  return fetcher(BASE_URL, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(orderData),
  });
};

const fetchOrders = async () => {
  return fetcher(BASE_URL, { headers: getAuthHeaders() });
};

const fetchOrderById = async (orderId) => {
  return fetcher(`${BASE_URL}/${orderId}`, { headers: getAuthHeaders() });
};

const updateOrder = async ({ orderId, data }) => {
  return fetcher(`${BASE_URL}/${orderId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const deleteOrder = async (orderId) => {
  return fetcher(`${BASE_URL}/${orderId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

// --------------------
// REACT QUERY HOOKS (v5 compatible)
// --------------------
export const useLeadsWithQuotesForOrder = () =>
  useQuery({
    queryKey: ["leadsWithQuotesForOrder"],
    queryFn: fetchLeadsWithQuotesForOrder,
  });

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      // Invalidate and refetch orders queries after a new one is created
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error) => {
      // You can handle errors globally here or in the component
      console.error("Error creating order:", error);
      // For example, show a toast notification
    },
  });
};

export const useOrders = () =>
  useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrders,
  });

export const useOrder = (orderId) =>
  useQuery({
    queryKey: ["order", orderId],
    queryFn: () => fetchOrderById(orderId),
    enabled: !!orderId, // Only run the query if orderId is provided
  });

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateOrder,
    onSuccess: (_, { orderId }) => {
      // Invalidate and refetch both the list of orders and the specific order
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
    },
  });
};

export const useDeleteOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteOrder,
    onSuccess: (_, orderId) => {
      // Invalidate and refetch the list of orders
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.removeQueries({ queryKey: ['order', orderId] });
    },
  });
};