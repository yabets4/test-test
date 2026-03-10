import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const AR_BASE = `${API_BASE}/finance/ar`;

async function fetchInvoiceList() {
  const url = `${AR_BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchInvoiceItem(id) {
  const url = `${AR_BASE}/${id}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useAr({ enabled = true } = {}) {
  const qc = useQueryClient();

  const listQuery = useQuery({
    queryKey: ['ar', 'list'],
    queryFn: fetchInvoiceList,
    enabled,
    retry: 1,
  });

  const getQuery = useQuery({
    queryKey: ['ar', 'item'],
    queryFn: () => Promise.resolve(null),
    enabled: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const url = `${AR_BASE}`;
      const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(isFormData),
        body: isFormData ? data : JSON.stringify(data),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ar', 'list'] }),
  });

  const paymentMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const url = `${AR_BASE}/${id}/payments`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['ar', 'list'] }).then(() => qc.invalidateQueries({ queryKey: ['ar', 'item', vars.id] })),
  });

  const fetchById = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await qc.fetchQuery({
        queryKey: ['ar', 'item', id],
        queryFn: () => fetchInvoiceItem(id),
        staleTime: 1000 * 60 * 2,
      });
      const normalized = res && res.data ? res.data : res;
      return normalized || null;
    } catch (err) {
      console.error('fetchArById error', err);
      return null;
    }
  }, [qc]);

  const normalizedList = useMemo(() => {
    const rawList = listQuery.data && Array.isArray(listQuery.data.data)
      ? listQuery.data.data
      : Array.isArray(listQuery.data)
        ? listQuery.data
        : [];

    return rawList.map(r => ({
      id: r.id || r.invoice_id || r.invoiceId,
      invoiceNumber: r.invoice_number || r.invoiceNumber || r.invoiceNo,
      customerId: r.customer_id || r.customerId || null,
      customerName: r.customer_name || (r.customer && r.customer.name) || r.customerName || r.customer || 'Unknown',
      issueDate: r.invoice_date || r.issueDate || r.invoice_date || null,
      dueDate: r.due_date || r.dueDate || null,
      amount: Number(r.amount) || Number(r.total) || 0,
      balanceDue: Number(r.balance_due) || Number(r.balanceDue) || Number(r.outstanding) || 0,
      currency: r.currency || 'USD',
      status: r.status || 'Pending',
      description: r.description || r.memo || '',
      paymentDate: r.payment_date || r.paymentDate || null,
      notes: r.notes || '',
      attachments: Array.isArray(r.attachments) ? r.attachments : [],
      lineItems: Array.isArray(r.lines) ? r.lines : (Array.isArray(r.lineItems) ? r.lineItems : []),
      createdAt: r.created_at || r.createdAt || null,
    }));
  }, [listQuery.data]);

  return {
    invoices: normalizedList,
    listQuery,
    getQuery,
    fetchById,
    createMutation,
    paymentMutation,
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
  };
}
