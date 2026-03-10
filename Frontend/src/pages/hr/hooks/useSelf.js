import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const BASE_URL = `${API_BASE}/hr/self`;

const fetchSelf = async () => {
  return fetcher(BASE_URL, { headers: getAuthHeaders() });
};

const updateSelf = async (data) => {
  const isFormData = data instanceof FormData;
  return fetcher(BASE_URL, {
    method: 'PUT',
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
};

// --------------------
// REACT QUERY HOOKS
// --------------------
export const useSelf = (opts = {}) =>
  useQuery({
    queryKey: ['self'],
    queryFn: fetchSelf,
    enabled: opts.enabled !== undefined ? opts.enabled : true,
  });

export const useUpdateSelf = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateSelf,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['self'] });
    },
  });
};

export default { useSelf, useUpdateSelf };
