import { useState, useCallback } from 'react';
import { BASE_URL, BASE } from './api';

export function usePendingPayments() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [payments, setPayments] = useState([]);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${BASE}/api/tenant/sa/payments/pending`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch pending payments');
      setPayments(data.data || []);
      return data.data || [];
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const verifyPayment = useCallback(async (paymentId, action, reason = '', transactionReference = '') => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${BASE}/api/tenant/sa/payments/${paymentId}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ action, reason, transaction_reference: transactionReference })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Verification failed');

      // Update local list
      setPayments((prev) => prev.filter(p => String(p.id) !== String(paymentId)));
      return data.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { payments, loading, error, fetchPending, verifyPayment, setPayments };
}

export default usePendingPayments;
