import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcher, API_BASE, getAuthHeaders } from '../../../baseApi';

const usePyco = (companyId) => {
    const queryClient = useQueryClient();

    // PycoPilot - General Audit
    const masterAuditQuery = useQuery({
        queryKey: ['pyco', 'master-audit', companyId],
        queryKeyHashFn: () => `pyco-master-audit-${companyId}`,
        queryFn: () => fetcher(`${API_BASE}/hr/ai/audit`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ companyId })
        }),
        staleTime: 1000 * 60 * 5, // 5 mins
    });

    // PycoAlign - Org Structure
    const orgAlignQuery = useQuery({
        queryKey: ['pyco', 'org-align', companyId],
        queryFn: () => fetcher(`${API_BASE}/hr/ai/align?companyId=${companyId}`, { headers: getAuthHeaders() }),
        enabled: !!companyId,
    });

    // PycoBoost - Performance
    const performanceBoostQuery = (employeeId = null) => useQuery({
        queryKey: ['pyco', 'performance-boost', companyId, employeeId],
        queryFn: () => fetcher(`${API_BASE}/hr/performance/ai/boost${employeeId ? `?employee_id=${employeeId}` : ''}`, { headers: getAuthHeaders() }),
        enabled: !!companyId,
    });

    // PycoFit - Hire Fit Mutation (manual trigger)
    const runHireFitMutation = useMutation({
        mutationFn: (employeePayload) => fetcher(`${API_BASE}/hr/ai/fit`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ employee_payload: employeePayload })
        }),
    });

    // PycoOnboard - Optimization
    const onboardOptimizeQuery = useQuery({
        queryKey: ['pyco', 'onboard-optimize', companyId],
        queryFn: () => fetcher(`${API_BASE}/hr/onboarding/ai/optimize`, { headers: getAuthHeaders() }),
        enabled: !!companyId,
    });

    // PycoFair - Compensation
    const compFairQuery = useQuery({
        queryKey: ['pyco', 'comp-fair', companyId],
        queryFn: () => fetcher(`${API_BASE}/hr/payroll/ai/fair`, { headers: getAuthHeaders() }),
        enabled: !!companyId,
    });

    // PycoGuard - Risk
    const riskGuardQuery = useQuery({
        queryKey: ['pyco', 'risk-guard', companyId],
        queryFn: () => fetcher(`${API_BASE}/hr/ai/risk?companyId=${companyId}`, { headers: getAuthHeaders() }),
        enabled: !!companyId,
    });

    return {
        masterAuditQuery,
        orgAlignQuery,
        performanceBoostQuery,
        runHireFitMutation,
        onboardOptimizeQuery,
        compFairQuery,
        riskGuardQuery
    };
};

export default usePyco;
