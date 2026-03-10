import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const AP_BASE = `${API_BASE}/finance/ap`;

async function fetchInvoiceList() {
  const url = `${AP_BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchInvoiceItem(id) {
  const url = `${AP_BASE}/${id}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useAp({ enabled = true } = {}) {
  const qc = useQueryClient();

  const listQuery = useQuery({
    queryKey: ['ap', 'list'],
    queryFn: fetchInvoiceList,
    enabled,
    retry: 1,
  });

  const getQuery = useQuery({
    queryKey: ['ap', 'item'],
    queryFn: () => Promise.resolve(null),
    enabled: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const url = `${AP_BASE}`;
      // If the caller provided a FormData object (for file uploads), don't set JSON headers
      const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(isFormData),
        body: isFormData ? data : JSON.stringify(data),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ap', 'list'] }),
  });

  const matchMutation = useMutation({
    mutationFn: async ({ id }) => {
      const url = `${AP_BASE}/${id}/match`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ap', 'list'] }).then(() => qc.invalidateQueries({ queryKey: ['ap', 'item'] })),
  });

  const fetchById = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await qc.fetchQuery({
        queryKey: ['ap', 'item', id],
        queryFn: () => fetchInvoiceItem(id),
        staleTime: 1000 * 60 * 2,
      });
      const normalized = res && res.data ? res.data : res;
      return normalized || null;
    } catch (err) {
      console.error('fetchApById error', err);
      return null;
    }
  }, [qc]);

  // normalize list (memoized to keep stable reference across renders)
  const normalizedList = useMemo(() => {
    const rawList = listQuery.data && Array.isArray(listQuery.data.data)
      ? listQuery.data.data
      : Array.isArray(listQuery.data)
        ? listQuery.data
        : [];

    return rawList.map(r => ({
    id: r.id || r.invoice_id || r.invoiceId,
    invoiceNumber: r.invoice_number || r.invoiceNumber || r.invoiceNo || r.invoiceNum,
    vendorId: r.vendor_id || r.vendorId || (r.vendor && r.vendor.id) || null,
    vendorName: r.vendor_name || (r.vendor && r.vendor.name) || r.vendorName || r.vendor || 'Unknown',
    vendorAddress: r.vendor_address || r.vendorAddress || null,
    vendorContact: r.vendor_contact || r.vendorContact || null,
    invoiceDate: r.invoice_date ? new Date(r.invoice_date).toISOString() : (r.invoiceDate ? new Date(r.invoiceDate).toISOString() : null),
    dueDate: r.due_date ? new Date(r.due_date).toISOString() : (r.dueDate ? new Date(r.dueDate).toISOString() : null),
    amount: Number(r.amount) || Number(r.total) || 0,
    currency: r.currency || 'USD',
    balanceDue: Number(r.balance_due) || Number(r.balanceDue) || Number(r.outstanding) || 0,
    status: r.status || 'Outstanding',
    description: r.description || r.memo || '',
    attachments: Array.isArray(r.attachments) ? r.attachments : [],
    paymentHistory: Array.isArray(r.payment_history) ? r.payment_history : (Array.isArray(r.paymentHistory) ? r.paymentHistory : []),
    lineItems: Array.isArray(r.lines) ? r.lines.map(li => ({
      id: li.id || li.line_id || Math.random().toString(36).slice(2,9),
      description: li.description || li.item || '',
      quantity: Number(li.quantity) || Number(li.qty) || 0,
      unitPrice: Number(li.unit_price) || Number(li.unitPrice) || Number(li.price) || 0,
      total: Number(li.total) || 0,
    })) : (Array.isArray(r.lineItems) ? r.lineItems : []),
    discrepancies: Array.isArray(r.discrepancies) ? r.discrepancies : (Array.isArray(r.ap_discrepancies) ? r.ap_discrepancies : []),
    createdAt: r.created_at || r.createdAt || null,
    createdBy: r.created_by || r.createdBy || null,
    lastModifiedAt: r.last_modified_at || r.lastModifiedAt || null,
    lastModifiedBy: r.last_modified_by || r.lastModifiedBy || null,
    }));
  }, [listQuery.data]);

  return {
    invoices: normalizedList,
    listQuery,
    getQuery,
    fetchById,
    createMutation,
    matchMutation,
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
  };
}
