import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BUDGET_BASE = `${API_BASE}/finance/budget`;

async function fetchBudgetList() {
  const url = `${BUDGET_BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchBudgetItem(id) {
  const url = `${BUDGET_BASE}/${id}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useBudget({ enabled = true } = {}) {
  const qc = useQueryClient();

  const listQuery = useQuery({
    queryKey: ['budgets', 'list'],
    queryFn: fetchBudgetList,
    enabled,
    retry: 1,
  });

  const getQuery = useQuery({
    queryKey: ['budgets', 'item'],
    queryFn: () => Promise.resolve(null),
    enabled: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const url = `${BUDGET_BASE}`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets', 'list'] }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const url = `${BUDGET_BASE}/${id}`;
      return await fetcher(url, {
        method: 'PUT',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['budgets', 'list'] }).then(() => qc.invalidateQueries({ queryKey: ['budgets', 'item', vars.id] })),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const url = `${BUDGET_BASE}/${id}`;
      return await fetcher(url, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets', 'list'] }),
  });

  const forecastMutation = useMutation({
    mutationFn: async (payload) => {
      const url = `${BUDGET_BASE}/forecast`;
      return await fetcher(url, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: JSON.stringify(payload),
      });
    },
  });

  const fetchById = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await qc.fetchQuery({
        queryKey: ['budgets', 'item', id],
        queryFn: () => fetchBudgetItem(id),
        staleTime: 1000 * 60 * 2,
      });
      const normalized = res && res.data ? res.data : res;
      return normalized || null;
    } catch (err) {
      console.error('fetchBudgetById error', err);
      return null;
    }
  }, [qc]);

  const rawList = listQuery.data && Array.isArray(listQuery.data.data)
    ? listQuery.data.data
    : Array.isArray(listQuery.data) ? listQuery.data : [];

  // Normalize backend shape: convert `lines` -> `categories` and provide numeric totals
  const budgets = rawList.map(b => {
    const lines = b.lines || [];
    const categories = lines.map(l => ({
      id: l.budget_line_id || l.budgetLineId || null,
      name: l.description || '',
      budgetedAmount: Number(l.amount || 0),
      spentAmount: Number(l.spentAmount || 0),
    }));
    const totalBudgetedAmount = Number(b.totalBudgetedAmount ?? b.total_amount ?? 0);
    const totalSpentAmount = Number(b.totalSpentAmount ?? b.total_spent ?? categories.reduce((s, c) => s + Number(c.spentAmount || 0), 0));
    return { ...b, categories, totalBudgetedAmount, totalSpentAmount };
  });

  return {
    budgets,
    listQuery,
    getQuery,
    fetchById,
    createMutation,
    updateMutation,
    deleteMutation,
    forecastMutation,
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
  };
}
