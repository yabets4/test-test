import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BASE_URL } from './api';

export const useBillingOperations = () => {
    const queryClient = useQueryClient();

    const invoicesQuery = useQuery({
        queryKey: ['billingInvoices'],
        queryFn: async () => {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${BASE_URL}/billing/invoices`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) throw new Error('Failed to fetch invoices');
            const result = await response.json();
            return result.data || [];
        },
    });

    const updateStatus = useMutation({
        mutationFn: async ({ id, status }) => {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${BASE_URL}/billing/invoices/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status }),
            });
            if (!response.ok) throw new Error('Failed to update status');
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['billingInvoices']);
        },
    });

    const issueRefund = useMutation({
        mutationFn: async (id) => {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${BASE_URL}/billing/invoices/${id}/refund`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!response.ok) throw new Error('Failed to issue refund');
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['billingInvoices']);
        },
    });

    return {
        invoices: invoicesQuery.data || [],
        isLoading: invoicesQuery.isLoading,
        updateStatus,
        issueRefund
    };
};
