import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/hr/performance`;

const qs = (obj = {}) => {
  const e = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') e.append(k, v); });
  const s = e.toString();
  return s ? `?${s}` : '';
};

// --- Fetchers ---
const fetchReviews = async (params = {}) => {
  const url = `${BASE_URL}/reviews${qs(params)}`;
  return fetcher(url, { headers: getAuthHeaders() });
};

const fetchReviewById = async (id) => {
  return fetcher(`${BASE_URL}/reviews/${id}`, { headers: getAuthHeaders() });
};

const createReview = async (data) => {
  return fetcher(`${BASE_URL}/reviews`, {
    method: 'POST',
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const updateReview = async ({ reviewId, data }) => {
  return fetcher(`${BASE_URL}/reviews/${reviewId}`, {
    method: 'PUT',
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const deleteReview = async (reviewId) => {
  return fetcher(`${BASE_URL}/reviews/${reviewId}`, { method: 'DELETE', headers: getAuthHeaders() });
};

// Feedback
const fetchFeedback = async (params = {}) => {
  const url = `${BASE_URL}/feedback${qs(params)}`;
  return fetcher(url, { headers: getAuthHeaders() });
};

const createFeedback = async (data) => {
  return fetcher(`${BASE_URL}/feedback`, {
    method: 'POST',
    headers: getAuthHeaders(false),
    body: JSON.stringify(data),
  });
};

const deleteFeedback = async (feedbackId) => {
  return fetcher(`${BASE_URL}/feedback/${feedbackId}`, { method: 'DELETE', headers: getAuthHeaders() });
};

// Dashboard
const fetchDashboard = async () => {
  return fetcher(`${BASE_URL}/dashboard`, { headers: getAuthHeaders() });
};

// --------------------
// React Query hooks
// --------------------
export const useReviews = (params = {}) =>
  useQuery({ queryKey: ['performance', 'reviews', params], queryFn: () => fetchReviews(params) });

export const useReview = (reviewId) =>
  useQuery({ queryKey: ['performance', 'review', reviewId], queryFn: () => fetchReviewById(reviewId), enabled: !!reviewId });

export const useCreateReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['performance', 'reviews'] });
      qc.invalidateQueries({ queryKey: ['performance', 'dashboard'] });
    },
  });
};

export const useUpdateReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateReview,
    onSuccess: (_, { reviewId }) => {
      qc.invalidateQueries({ queryKey: ['performance', 'reviews'] });
      qc.invalidateQueries({ queryKey: ['performance', 'review', reviewId] });
      qc.invalidateQueries({ queryKey: ['performance', 'dashboard'] });
    },
  });
};

export const useDeleteReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteReview,
    onSuccess: (_, reviewId) => {
      qc.invalidateQueries({ queryKey: ['performance', 'reviews'] });
      qc.invalidateQueries({ queryKey: ['performance', 'dashboard'] });
    },
  });
};

// Feedback hooks
export const useFeedback = (params = {}) =>
  useQuery({ queryKey: ['performance', 'feedback', params], queryFn: () => fetchFeedback(params) });

export const useCreateFeedback = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createFeedback,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['performance', 'feedback'] });
      qc.invalidateQueries({ queryKey: ['performance', 'dashboard'] });
    },
  });
};

export const useDeleteFeedback = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteFeedback,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['performance', 'feedback'] }),
  });
};

// Dashboard
export const usePerformanceDashboard = () =>
  useQuery({ queryKey: ['performance', 'dashboard'], queryFn: fetchDashboard });

export default null;
