// src/hooks/useQuotes.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/crm/quote`;



// --------------------
// QUOTE CONTEXT
export function useQuoteInfo() {
  return useQuery({
    queryKey: ['quote-info'],
    queryFn: async () => {
      const res = await fetcher(`${BASE_URL}/info`, { headers: getAuthHeaders() });
      return res.data;
    }
  });
}

// --------------------
// EXISTING USE LEADS
export function useLeads() {
  return useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      return fetcher(`${BASE_URL}/leads`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
    },
  });
}

// --------------------
// NEW QUOTES HOOKS

// List all quotes
export function useQuotes() {
  return useQuery({
    queryKey: ['quotes'],
    queryFn: async () => {
      return fetcher(BASE_URL, { headers: getAuthHeaders() });
    },
  });
}

// Get single quote
export function useQuote(quoteId) {
  return useQuery({
    queryKey: ['quote', quoteId],
    queryFn: async () => {
      return fetcher(`${BASE_URL}/${quoteId}`, { headers: getAuthHeaders() });
    },
    enabled: !!quoteId,
  });
}

// Create quote
export function useCreateQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const isForm = data instanceof FormData;
      return fetcher(BASE_URL, {
        method: 'POST',
        headers: getAuthHeaders(isForm),
        body: isForm ? data : JSON.stringify(data),
      });
    },
    onSuccess: () => queryClient.invalidateQueries(['quotes']),
  });
}

// Update quote
export function useUpdateQuote(quoteId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const isForm = data instanceof FormData;
      return fetcher(`${BASE_URL}/${quoteId}`, {
        method: 'PUT',
        headers: getAuthHeaders(isForm),
        body: isForm ? data : JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['quotes']);
      queryClient.invalidateQueries(['quote', quoteId]);
    },
  });
}

// Delete quote
export function useDeleteQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ quoteId }) => {
      return fetcher(`${BASE_URL}/${quoteId}`, { method: 'DELETE', headers: getAuthHeaders() });
    },
    onSuccess: () => queryClient.invalidateQueries(['quotes']),
  });
}

// Verify Quote Margin (Real-time)
export function useVerifyQuoteMargin() {
  return useMutation({
    mutationFn: async (data) => {
      const res = await fetcher(`${BASE_URL}/verify-margin`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return res.data;
    },
  });
}
