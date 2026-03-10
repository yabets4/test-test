import { useQuery } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const CUSTOMER_BASE = `${API_BASE}/crm/customers`;

async function fetchCustomers() {
  const url = `${CUSTOMER_BASE}`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export default function useCustomer({ enabled = true } = {}) {
  const query = useQuery({
    queryKey: ['customers', 'list'],
    queryFn: fetchCustomers,
    enabled,
    retry: 1,
  });

  // normalize to simple array
  const list = (query.data && Array.isArray(query.data.data)) ? query.data.data : (Array.isArray(query.data) ? query.data : []);

  return {
    customers: list,
    ...query,
  };
}
