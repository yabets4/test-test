import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/hr/loans`;

async function fetchAllLoans(status) {
    const url = status ? `${BASE}/all?status=${status}` : `${BASE}/all`;
    const res = await fetcher(url, { headers: getAuthHeaders() });
    return res.data ?? res;
}

async function fetchEmployeeLoans(employeeId) {
    if (!employeeId) return [];
    const res = await fetcher(`${BASE}/employee/${employeeId}`, { headers: getAuthHeaders() });
    return res.data ?? res;
}

async function requestLoan({ employeeId, body }) {
    const res = await fetcher(`${BASE}/employee/${employeeId}/request`, {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    return res.data ?? res;
}

async function approveLoan(loanId) {
    const res = await fetcher(`${BASE}/${loanId}/approve`, {
        method: 'POST',
        headers: getAuthHeaders()
    });
    return res.data ?? res;
}

async function rejectLoan(loanId) {
    const res = await fetcher(`${BASE}/${loanId}/reject`, {
        method: 'POST',
        headers: getAuthHeaders()
    });
    return res.data ?? res;
}

async function fetchInstallments(loanId) {
    if (!loanId) return [];
    const res = await fetcher(`${BASE}/${loanId}/installments`, { headers: getAuthHeaders() });
    return res.data ?? res;
}

export default function useLoans(statusFilter = null) {
    const qc = useQueryClient();

    const loansQuery = useQuery({
        queryKey: ['hr', 'loans', 'all', statusFilter],
        queryFn: () => fetchAllLoans(statusFilter)
    });

    const requestLoanMutation = useMutation({
        mutationFn: requestLoan,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['hr', 'loans'] });
        }
    });

    const approveLoanMutation = useMutation({
        mutationFn: approveLoan,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['hr', 'loans'] });
        }
    });

    const rejectLoanMutation = useMutation({
        mutationFn: rejectLoan,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['hr', 'loans'] });
        }
    });

    const useEmployeeLoans = (employeeId) => useQuery({
        queryKey: ['hr', 'loans', 'employee', employeeId],
        queryFn: () => fetchEmployeeLoans(employeeId),
        enabled: !!employeeId
    });

    const useInstallments = (loanId) => useQuery({
        queryKey: ['hr', 'loans', 'installments', loanId],
        queryFn: () => fetchInstallments(loanId),
        enabled: !!loanId
    });

    return {
        loansQuery,
        requestLoanMutation,
        approveLoanMutation,
        rejectLoanMutation,
        useEmployeeLoans,
        useInstallments
    };
}
