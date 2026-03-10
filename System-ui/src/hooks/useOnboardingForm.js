import { useMutation, useQuery } from '@tanstack/react-query';
import { BASE } from './api';

// Use PUBLIC route for onboarding (it handles its own auth/state via companyId)
const API_ROOT = `${BASE}/api/public/onboarding`;

// Helper to get headers (no token needed for most steps, but we might pass one if we implement temp auth)
// For now, assume endpoints rely on companyId in path.
const getHeaders = () => ({ 'Content-Type': 'application/json' });

export function useOnboardingForm() {

  // 1. START
  const startMutation = useMutation({
    mutationFn: async (companyName) => {
      const res = await fetch(`${API_ROOT}/start`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ companyName })
      });
      if (!res.ok) throw new Error("Failed to start onboarding");
      return res.json();
    }
  });

  // 2. PROFILE
  const profileMutation = useMutation({
    mutationFn: async ({ companyId, formData }) => {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) data.append(key, formData[key]);
      });

      const res = await fetch(`${API_ROOT}/${companyId}/profile`, {
        method: 'PUT',
        // No Content-Type header for FormData, let browser set boundary
        body: data
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return res.json();
    }
  });

  // 3. LOCATIONS
  const locationsMutation = useMutation({
    mutationFn: async ({ companyId, locations }) => {
      const res = await fetch(`${API_ROOT}/${companyId}/locations`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ locations })
      });
      if (!res.ok) throw new Error("Failed to save locations");
      return res.json();
    }
  });

  // 4. USERS
  const usersMutation = useMutation({
    mutationFn: async ({ companyId, owner, subAdmin }) => {
      const res = await fetch(`${API_ROOT}/${companyId}/users`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ owner, subAdmin })
      });
      if (!res.ok) throw new Error("Failed to create users");
      return res.json();
    }
  });

  // 5. PLAN
  const planMutation = useMutation({
    mutationFn: async ({ companyId, pricingTier }) => {
      const res = await fetch(`${API_ROOT}/${companyId}/plan`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ pricingTier })
      });
      if (!res.ok) throw new Error("Failed to select plan");
      return res.json();
    }
  });

  // 6. PAYMENT (Initiate)
  const paymentMutation = useMutation({
    mutationFn: async ({ companyId, paymentData }) => {
      let body;
      let headers = {};

      // If we have a file (paymentProof), use FormData
      if (paymentData.paymentProof instanceof File) {
        const fd = new FormData();
        Object.keys(paymentData).forEach(key => {
          fd.append(key, paymentData[key]);
        });
        body = fd;
        // Content-Type header left undefined for FormData
      } else {
        body = JSON.stringify(paymentData);
        headers = getHeaders();
      }

      const res = await fetch(`${API_ROOT}/${companyId}/payment`, {
        method: 'POST',
        headers,
        body
      });
      if (!res.ok) throw new Error("Failed to initiate payment");
      return res.json();
    }
  });

  // 7. FINALIZE
  const finalizeMutation = useMutation({
    mutationFn: async (companyId) => {
      const res = await fetch(`${API_ROOT}/${companyId}/finalize`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (!res.ok) throw new Error("Failed to finalize onboarding");
      return res.json();
    }
  });

  return {
    startOnboarding: startMutation.mutateAsync,
    updateProfile: profileMutation.mutateAsync,
    saveLocations: locationsMutation.mutateAsync,
    createUsers: usersMutation.mutateAsync,
    selectPlan: planMutation.mutateAsync,
    initiatePayment: paymentMutation.mutateAsync,
    finalizeOnboarding: finalizeMutation.mutateAsync,

    isSubmitting:
      startMutation.isLoading ||
      profileMutation.isLoading ||
      locationsMutation.isLoading ||
      usersMutation.isLoading ||
      planMutation.isLoading ||
      paymentMutation.isLoading ||
      finalizeMutation.isLoading,

    error:
      startMutation.error ||
      profileMutation.error ||
      locationsMutation.error ||
      usersMutation.error ||
      planMutation.error ||
      paymentMutation.error ||
      finalizeMutation.error
  };
}
