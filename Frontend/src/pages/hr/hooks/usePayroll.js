import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/hr/payroll`;

async function fetchCompensation(employeeId) {
  if (!employeeId) return null;
  const res = await fetcher(`${BASE}/compensation/${employeeId}`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

// Accept a single variable object { employeeId, body }
async function putCompensation({ employeeId, body }) {
  if (!employeeId) throw new Error('employeeId is required');
  const res = await fetcher(`${BASE}/compensation/${employeeId}`, {
    method: 'PUT',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

async function fetchPreview(payPeriod) {
  if (!payPeriod) return null;
  const res = await fetcher(`${BASE}/preview?payPeriod=${payPeriod}`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function postProcess(body) {
  const res = await fetcher(`${BASE}/process`, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  return res.data ?? res;
}

async function fetchRuns() {
  const res = await fetcher(`${BASE}/runs`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchRun(id) {
  const res = await fetcher(`${BASE}/runs/${id}`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchPayslips() {
  const res = await fetcher(`${BASE}/payslips`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchPayslip(id) {
  const res = await fetcher(`${BASE}/payslips/${id}`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

export default function usePayroll() {
  const qc = useQueryClient();

  const compensationQuery = useQuery({ queryKey: ['hr', 'payroll', 'compensation'], queryFn: () => null, enabled: false });
  const upsertCompensation = useMutation({ mutationFn: putCompensation, onSuccess: () => qc.invalidateQueries({ queryKey: ['hr', 'payroll', 'compensation'] }) });

  const processMutation = useMutation({ mutationFn: postProcess, onSuccess: () => { qc.invalidateQueries({ queryKey: ['hr', 'payroll', 'runs'] }); qc.invalidateQueries({ queryKey: ['hr', 'payroll', 'payslips'] }); } });

  const runsQuery = useQuery({ queryKey: ['hr', 'payroll', 'runs'], queryFn: fetchRuns });
  const runQuery = useQuery({ queryKey: ['hr', 'payroll', 'run'], queryFn: () => null, enabled: false });

  const payslipsQuery = useQuery({ queryKey: ['hr', 'payroll', 'payslips'], queryFn: fetchPayslips });
  const payslipQuery = useQuery({ queryKey: ['hr', 'payroll', 'payslip'], queryFn: () => null, enabled: false });

  const usePreviewQuery = (payPeriod) => useQuery({
    queryKey: ['hr', 'payroll', 'preview', payPeriod],
    queryFn: () => fetchPreview(payPeriod),
    enabled: !!payPeriod
  });

  return { compensationQuery, fetchCompensation, upsertCompensation, processMutation, runsQuery, runQuery, payslipsQuery, payslipQuery, usePreviewQuery };
}
