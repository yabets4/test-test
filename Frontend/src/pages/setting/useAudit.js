import { useState, useEffect, useCallback } from 'react';
import { API_BASE, fetcher, getAuthHeaders } from '../../baseApi';

// Hook to fetch audit logs with simple filters and pagination
export default function useAudit(initial = {}) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState({ limit: 50, offset: 0 });

  const [filters, setFilters] = useState({
    limit: initial.limit || 50,
    offset: initial.offset || 0,
    user_id: initial.user_id || undefined,
    endpoint: initial.endpoint || undefined,
    record_id: initial.record_id || undefined,
    action: initial.action || undefined,
    from: initial.from || undefined,
    to: initial.to || undefined,
  });

  const buildUrl = (f) => {
    const params = new URLSearchParams();
    Object.entries(f || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v) !== '') params.set(k, v);
    });
    return `${API_BASE}/hr/audit`;
  };

  const fetchLogs = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const url = buildUrl(f);
      const res = await fetcher(url, { headers: getAuthHeaders() });
      // Log full backend response for debugging
      console.log('useAudit: backend response', res);
      // backend returns { success, data, meta }
      setLogs(res.data || []);
      setMeta(res.meta || { limit: f.limit || 50, offset: f.offset || 0 });
    } catch (err) {
      setError(err.message || String(err));
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLogs(filters);
  }, [fetchLogs, filters]);

  const setFilter = (patch) => setFilters((s) => ({ ...s, ...patch, offset: patch.offset !== undefined ? patch.offset : s.offset }));

  const nextPage = () => setFilters((s) => ({ ...s, offset: (s.offset || 0) + (s.limit || 50) }));
  const prevPage = () => setFilters((s) => ({ ...s, offset: Math.max(0, (s.offset || 0) - (s.limit || 50)) }));

  return {
    logs,
    loading,
    error,
    meta,
    filters,
    setFilter,
    fetchLogs,
    nextPage,
    prevPage,
  };
}
