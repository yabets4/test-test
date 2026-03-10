// src/hooks/useCompany.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BASE_URL } from './api';

const API_ROOT = `${BASE_URL}/companyProfile`;

// --- Auth helper ---
const getAuthHeaders = () => {
  const token = localStorage.getItem("adminToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// --- Centralized fetch wrapper ---
const authFetch = async (url, options = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: { ...getAuthHeaders(), ...options.headers },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Request failed: ${res.status} ${text}`);
  }

  return res.json();
};

// --- API calls ---
const fetchCompanies = () => authFetch(API_ROOT);

const fetchCompanyDetails = (id) =>
  authFetch(`${BASE_URL}/company-profiles/${id}/details`);

const updateCompanyStatus = ({ id, action }) =>
  authFetch(`${API_ROOT}/${id}/${action}`, { method: 'POST' });

// --- Hook ---
export const useCompany = () => {
  const queryClient = useQueryClient();

  // --- Queries ---
  const companiesQuery = useQuery({
    queryKey: ['companies'],
    queryFn: fetchCompanies,
  });

  // --- Mutations ---
  const activateCompany = useMutation({
    mutationFn: (id) => updateCompanyStatus({ id, action: 'activate' }),
    onSuccess: () => queryClient.invalidateQueries(['companies']),
  });

  const suspendCompany = useMutation({
    mutationFn: (id) => updateCompanyStatus({ id, action: 'suspend' }),
    onSuccess: () => queryClient.invalidateQueries(['companies']),
  });

  const deactivateCompany = useMutation({
    mutationFn: (id) => updateCompanyStatus({ id, action: 'deactivate' }),
    onSuccess: () => queryClient.invalidateQueries(['companies']),
  });

  return {
    companiesQuery,
    activateCompany,
    suspendCompany,
    deactivateCompany,
  };
};

export const useCompanyDetails = (companyId) => {
  return useQuery({
    queryKey: ['company-details', companyId],
    queryFn: () => fetchCompanyDetails(companyId),
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
