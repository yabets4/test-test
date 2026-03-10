import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const JOURNAL_BASE = `${API_BASE}/finance/journal`;

async function fetchJournalList() {
  const url = `${JOURNAL_BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchJournalItem(id) {
  const url = `${JOURNAL_BASE}/${id}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchLedgerList(params = {}) {
  const qs = new URLSearchParams(params).toString();
  const url = `${JOURNAL_BASE}/entries${qs ? `?${qs}` : ''}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useJournal({ enabled = true } = {}) {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: ['journal', 'list'],
    queryFn: fetchJournalList,
    enabled,
    retry: 1,
  });

  const getQuery = useQuery({
    queryKey: ['journal', 'item'],
    queryFn: () => Promise.resolve(null),
    enabled: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const url = `${JOURNAL_BASE}`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['journal', 'list'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const url = `${JOURNAL_BASE}/${id}`;
      return await fetcher(url, {
        method: 'PUT',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['journal', 'list'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const url = `${JOURNAL_BASE}/${id}`;
      return await fetcher(url, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['journal', 'list'] }),
  });

  const postMutation = useMutation({
    mutationFn: async (id) => {
      const url = `${JOURNAL_BASE}/${id}/post`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['journal', 'list'] }).then(() => queryClient.invalidateQueries({ queryKey: ['journal', 'ledgerEntries'] })),
  });

  const ledgerQuery = useQuery({
    queryKey: ['journal', 'ledgerEntries'],
    queryFn: () => fetchLedgerList(),
    enabled,
    retry: 1,
  });

  const fetchById = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await queryClient.fetchQuery({
        queryKey: ['journal', 'item', id],
        queryFn: () => fetchJournalItem(id),
        staleTime: 1000 * 60 * 2,
      });
      const normalized = res && res.data ? res.data : res;
      return normalized || null;
    } catch (err) {
      console.error('fetchJournalById error', err);
      return null;
    }
  }, [queryClient]);

  // Normalize list response
  const rawList = listQuery.data && Array.isArray(listQuery.data.data)
    ? listQuery.data.data
    : Array.isArray(listQuery.data)
      ? listQuery.data
      : [];

  // Normalize ledger entries response
  const rawLedgerList = ledgerQuery.data && Array.isArray(ledgerQuery.data.data)
    ? ledgerQuery.data.data
    : Array.isArray(ledgerQuery.data)
      ? ledgerQuery.data
      : [];

  // Map backend ledger rows into a normalized shape expected by the UI
  const normalizedLedgerList = rawLedgerList.map(r => ({
    id: r.journal_id || r.id,
    journal_line_number: r.journal_line_number || r.journalLineNumber || null,
    // keep `date` as ISO for sorting/filtering and provide `date_display` for readable UI
    date: r.posting_date ? new Date(r.posting_date).toISOString() : (r.postingDate ? new Date(r.postingDate).toISOString() : null),
    date_display: r.posting_date ? new Date(r.posting_date).toLocaleString() : (r.postingDate ? new Date(r.postingDate).toLocaleString() : null),
    account: r.account_id || r.accountId || r.account || '',
    description: r.description || '',
    debit: Number(r.debit) || 0,
    credit: Number(r.credit) || 0,
    running_balance: r.running_balance || r.runningBalance || null,
    reference: r.journal_id || r.reference || '',
    status: 'Posted',
    // Audit Fields
    source_module: r.source_module || null,
    source_ref_id: r.source_ref_id || null,
  }));

  return {
    journals: rawList,
    listQuery,
    getQuery,
    fetchById,
    createMutation,
    updateMutation,
    deleteMutation,
    postMutation,
    ledgerEntries: normalizedLedgerList,
    ledgerQuery,
    isLoading: listQuery.isLoading || ledgerQuery.isLoading,
    isError: listQuery.isError || ledgerQuery.isError,
  };
}
