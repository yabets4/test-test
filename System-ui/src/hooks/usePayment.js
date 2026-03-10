import { useState } from 'react';
import { BASE } from './api';

export function usePayment() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [paymentResult, setPaymentResult] = useState(null);

    const initiatePayment = async ({ title, amount, paymentMethod, pricingTierId, billingDetails }) => {
        setLoading(true);
        setError(null);
        setPaymentResult(null);

        try {
            // New endpoint: /api/public/payments/initiate (Public access for new tenants)
            const endpoint = `${BASE}/api/public/payments/initiate`;

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // No Auth header needed for public initiation
                },
                body: JSON.stringify({
                    ...billingDetails,
                    payment_method: paymentMethod, // 'Telebirr' | 'Bank Transfer'
                    pricing_tier_id: pricingTierId
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Payment initiation failed');
            }

            setPaymentResult(data.data); // { payment, tier, gatewayData }
            return data.data;

        } catch (err) {
            console.error("Payment Initiation Error:", err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const uploadEvidence = async (paymentId, file) => {
        setLoading(true);
        setError(null);
        try {
            const endpoint = `${BASE}/api/tenant/sa/payments/${paymentId}/upload-evidence`;
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(endpoint, {
                method: 'POST',
                // No Content-Type header for FormData, browser sets it with boundary
                body: formData
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Upload failed');

            return data.data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        initiatePayment,
        uploadEvidence,
        loading,
        error,
        paymentResult
    };
}
