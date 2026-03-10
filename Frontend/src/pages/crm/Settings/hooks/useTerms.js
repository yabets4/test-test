import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../../baseApi';

const PAYMENT_TERMS_URL = `${API_BASE}/crm/terms/payment-terms`;
const DELIVERY_TERMS_URL = `${API_BASE}/crm/terms/delivery-terms`;

// --------------------
// API CALLS - PAYMENT TERMS
// --------------------
const fetchPaymentTerms = async (activeOnly = false) => {
    const params = activeOnly ? '?active=true' : '';
    const response = await fetcher(`${PAYMENT_TERMS_URL}${params}`, { headers: getAuthHeaders() });
    return response.data || [];
};

const fetchPaymentTerm = async (id) => {
    const response = await fetcher(`${PAYMENT_TERMS_URL}/${id}`, { headers: getAuthHeaders() });
    return response.data;
};

const createPaymentTerm = async (data) => {
    const response = await fetcher(PAYMENT_TERMS_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    });
    return response.data;
};

const updatePaymentTerm = async ({ id, data }) => {
    const response = await fetcher(`${PAYMENT_TERMS_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    });
    return response.data;
};

const deletePaymentTerm = async (id) => {
    return fetcher(`${PAYMENT_TERMS_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
};

// --------------------
// API CALLS - DELIVERY TERMS
// --------------------
const fetchDeliveryTerms = async (activeOnly = false) => {
    const params = activeOnly ? '?active=true' : '';
    const response = await fetcher(`${DELIVERY_TERMS_URL}${params}`, { headers: getAuthHeaders() });
    return response.data || [];
};

const fetchDeliveryTerm = async (id) => {
    const response = await fetcher(`${DELIVERY_TERMS_URL}/${id}`, { headers: getAuthHeaders() });
    return response.data;
};

const createDeliveryTerm = async (data) => {
    const response = await fetcher(DELIVERY_TERMS_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    });
    return response.data;
};

const updateDeliveryTerm = async ({ id, data }) => {
    const response = await fetcher(`${DELIVERY_TERMS_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
    });
    return response.data;
};

const deleteDeliveryTerm = async (id) => {
    return fetcher(`${DELIVERY_TERMS_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
};

// --------------------
// HOOKS - PAYMENT TERMS
// --------------------
export const usePaymentTerms = (activeOnly = false) =>
    useQuery({
        queryKey: ['payment-terms', activeOnly],
        queryFn: () => fetchPaymentTerms(activeOnly)
    });

export const usePaymentTerm = (id) =>
    useQuery({
        queryKey: ['payment-term', id],
        queryFn: () => fetchPaymentTerm(id),
        enabled: !!id
    });

export const useCreatePaymentTerm = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createPaymentTerm,
        onSuccess: () => queryClient.invalidateQueries(['payment-terms'])
    });
};

export const useUpdatePaymentTerm = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updatePaymentTerm,
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries(['payment-terms']);
            queryClient.invalidateQueries(['payment-term', id]);
        }
    });
};

export const useDeletePaymentTerm = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deletePaymentTerm,
        onSuccess: () => queryClient.invalidateQueries(['payment-terms'])
    });
};

// --------------------
// HOOKS - DELIVERY TERMS
// --------------------
export const useDeliveryTerms = (activeOnly = false) =>
    useQuery({
        queryKey: ['delivery-terms', activeOnly],
        queryFn: () => fetchDeliveryTerms(activeOnly)
    });

export const useDeliveryTerm = (id) =>
    useQuery({
        queryKey: ['delivery-term', id],
        queryFn: () => fetchDeliveryTerm(id),
        enabled: !!id
    });

export const useCreateDeliveryTerm = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createDeliveryTerm,
        onSuccess: () => queryClient.invalidateQueries(['delivery-terms'])
    });
};

export const useUpdateDeliveryTerm = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateDeliveryTerm,
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries(['delivery-terms']);
            queryClient.invalidateQueries(['delivery-term', id]);
        }
    });
};

export const useDeleteDeliveryTerm = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteDeliveryTerm,
        onSuccess: () => queryClient.invalidateQueries(['delivery-terms'])
    });
};
