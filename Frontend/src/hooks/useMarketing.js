import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../baseApi';

const MARKETING_BASE = `${API_BASE}/marketing`;

// Helper for fetch options
const getOptions = (method = 'GET', body = null) => ({
    method,
    headers: getAuthHeaders(),
    ...(body && { body: JSON.stringify(body) })
});

// Marketing Stats Hook (Live data for Dashboard)
export const useMarketingStats = () => {
    return useQuery({
        queryKey: ['marketing', 'stats'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/stats`, getOptions());
            return res.data;
        },
    });
};

// Campaign Hooks
export const useCampaigns = () => {
    return useQuery({
        queryKey: ['marketing', 'campaigns'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/campaigns`, getOptions());
            return res.data;
        },
    });
};

export const useCampaign = (id) => {
    return useQuery({
        queryKey: ['marketing', 'campaigns', id],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/campaigns/${id}`, getOptions());
            return res.data;
        },
        enabled: !!id
    });
};

export const useCreateCampaign = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newCampaign) => {
            const res = await fetcher(`${MARKETING_BASE}/campaigns`, getOptions('POST', newCampaign));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'campaigns'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'stats'] });
        },
    });
};

export const useUpdateCampaign = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }) => {
            const res = await fetcher(`${MARKETING_BASE}/campaigns/${id}`, getOptions('PUT', data));
            return res.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'campaigns'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'campaigns', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'stats'] });
        },
    });
};

// Unified Integration Data Hook
export const useMarketingIntegrationData = () => {
    return useQuery({
        queryKey: ['marketing', 'integration-data'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/campaigns/integration/data`, getOptions());
            return res.data;
        }
    });
};

export const useExecuteCampaign = () => {
    return useMutation({
        mutationFn: async (id) => {
            const res = await fetcher(`${MARKETING_BASE}/campaigns/${id}/broadcast`, getOptions('POST'));
            return res.data;
        }
    });
};

// Integration Proxies (Refactored to use the unified data for efficiency)
export const useStaffList = () => {
    const query = useMarketingIntegrationData();
    return {
        ...query,
        data: query.data?.employees || []
    };
};

export const useLoyaltySummary = () => {
    return useQuery({
        queryKey: ['marketing', 'loyalty-summary'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/referrals/summary`, getOptions());
            return res.data;
        },
    });
};

export const useFinanceAccounts = () => {
    return useQuery({
        queryKey: ['finance', 'accounts'],
        queryFn: async () => {
            const res = await fetcher(`${API_BASE}/finance/coa`, getOptions());
            return res.data;
        }
    });
};

export const useProjects = () => {
    const query = useMarketingIntegrationData();
    return {
        ...query,
        data: query.data?.projects || []
    };
};

export const useSegments = () => {
    const query = useMarketingIntegrationData();
    return {
        ...query,
        data: query.data?.segments || []
    };
};

export const useDeleteCampaign = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const res = await fetcher(`${MARKETING_BASE}/campaigns/${id}`, getOptions('DELETE'));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'campaigns'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'stats'] });
        },
    });
};


export const useCreateSegment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newSegment) => {
            const res = await fetcher(`${MARKETING_BASE}/segments`, getOptions('POST', newSegment));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'segments'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'stats'] });
        },
    });
};

export const useRefreshSegment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const res = await fetcher(`${MARKETING_BASE}/segments/${id}/refresh`, getOptions('POST'));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'segments'] });
        },
    });
};

export const useDeleteSegment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const res = await fetcher(`${MARKETING_BASE}/segments/${id}`, getOptions('DELETE'));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'segments'] });
        },
    });
};

// Automation Hooks
export const useAutomationRules = () => {
    return useQuery({
        queryKey: ['marketing', 'automation'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/automation`, getOptions());
            return res.data;
        },
    });
};

export const useCreateAutomationRule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newRule) => {
            const res = await fetcher(`${MARKETING_BASE}/automation`, getOptions('POST', newRule));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'automation'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'stats'] });
        },
    });
};

export const useDeleteAutomationRule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const res = await fetcher(`${MARKETING_BASE}/automation/${id}`, getOptions('DELETE'));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'automation'] });
        },
    });
};

// Referral & Loyalty Hooks
export const useCreateReferral = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newReferral) => {
            const res = await fetcher(`${MARKETING_BASE}/referrals`, getOptions('POST', newReferral));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'referrals'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'loyalty-summary'] });
        },
    });
};

export const useReferrals = () => {
    return useQuery({
        queryKey: ['marketing', 'referrals'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/referrals`, getOptions());
            return res.data;
        },
    });
};

export const useLoyaltyBalances = () => {
    return useQuery({
        queryKey: ['marketing', 'loyalty'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/referrals/loyalty`, getOptions());
            return res.data;
        },
    });
};

export const useLoyaltyTiers = () => {
    return useQuery({
        queryKey: ['marketing', 'loyalty-tiers'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/referrals/tiers`, getOptions());
            return res.data;
        },
    });
};

export const useUpdateLoyaltyTier = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const res = await fetcher(`${MARKETING_BASE}/referrals/tiers`, getOptions('POST', data));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'loyalty-tiers'] });
        },
    });
};

export const useAllLoyaltyTransactions = () => {
    return useQuery({
        queryKey: ['marketing', 'all-loyalty-transactions'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/referrals/transactions/all`, getOptions());
            return res.data;
        },
    });
};

export const useIssuePoints = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const res = await fetcher(`${MARKETING_BASE}/referrals/loyalty/issue`, getOptions('POST', data));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'all-loyalty-transactions'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'loyalty-summary'] });
        },
    });
};


// Coupon Hooks
export const useCoupons = () => {
    return useQuery({
        queryKey: ['marketing', 'coupons'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/coupons`, getOptions());
            return res.data;
        },
    });
};

export const useCreateCoupon = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newCoupon) => {
            const res = await fetcher(`${MARKETING_BASE}/coupons`, getOptions('POST', newCoupon));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'coupons'] });
        },
    });
};

export const useValidateCoupon = () => {
    return useMutation({
        mutationFn: async ({ code, amount }) => {
            const res = await fetcher(`${MARKETING_BASE}/coupons/validate`, getOptions('POST', { code, amount }));
            return res.data;
        },
    });
};

export const useUpdateCoupon = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }) => {
            const res = await fetcher(`${MARKETING_BASE}/coupons/${id}`, getOptions('PUT', data));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'coupons'] });
        },
    });
};

export const useDeleteCoupon = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const res = await fetcher(`${MARKETING_BASE}/coupons/${id}`, getOptions('DELETE'));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'coupons'] });
        },
    });
};

// Template Hooks
export const useTemplates = () => {
    return useQuery({
        queryKey: ['marketing', 'templates'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/templates`, getOptions());
            return res.data;
        },
    });
};

export const useCreateTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newTemplate) => {
            const res = await fetcher(`${MARKETING_BASE}/templates`, getOptions('POST', newTemplate));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'templates'] });
        },
    });
};

export const useTemplate = (id) => {
    return useQuery({
        queryKey: ['marketing', 'templates', id],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/templates/${id}`, getOptions());
            return res.data;
        },
        enabled: !!id && id !== 'new'
    });
};

export const useUpdateTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }) => {
            const res = await fetcher(`${MARKETING_BASE}/templates/${id}`, getOptions('PUT', data));
            return res.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'templates'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'templates', variables.id] });
        },
    });
};

// Affiliate Hooks
export const useAffiliates = () => {
    return useQuery({
        queryKey: ['marketing', 'affiliates'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates`, getOptions());
            return res.data;
        },
    });
};

export const useAffiliateGlobalStats = () => {
    return useQuery({
        queryKey: ['marketing', 'affiliates', 'global-stats'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/global-stats`, getOptions());
            return res.data;
        },
    });
};

export const useAffiliateDetails = (id) => {
    return useQuery({
        queryKey: ['marketing', 'affiliates', id],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/${id}`, getOptions());
            return res.data;
        },
        enabled: !!id
    });
};

export const useCreateAffiliate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates`, getOptions('POST', data));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'affiliates'] });
        },
    });
};

export const useUpdateAffiliate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }) => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/${id}`, getOptions('PATCH', data));
            return res.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'affiliates'] });
            queryClient.invalidateQueries({ queryKey: ['marketing', 'affiliates', variables.id] });
        },
    });
};

export const useCreateAffiliateRule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/rules`, getOptions('POST', data));
            return res.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'affiliates', variables.affiliate_id] });
        },
    });
};
export const useAffiliateTiers = () => {
    return useQuery({
        queryKey: ['marketing', 'affiliates', 'tiers'],
        queryFn: async () => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/tiers`, getOptions());
            return res.data;
        },
    });
};

export const useCreateAffiliateTier = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/tiers`, getOptions('POST', data));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'affiliates', 'tiers'] });
        },
    });
};

export const useUpdateAffiliateTier = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }) => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/tiers/${id}`, getOptions('PUT', data));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'affiliates', 'tiers'] });
        },
    });
};

export const useDeleteAffiliateTier = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const res = await fetcher(`${MARKETING_BASE}/affiliates/tiers/${id}`, getOptions('DELETE'));
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['marketing', 'affiliates', 'tiers'] });
        },
    });
};
