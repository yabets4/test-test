import { useMutation, useQuery } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const REPORT_BASE = `${API_BASE}/finance/reports`;

async function fetchIncomeStatement({ startDate, endDate }) {
  const qs = new URLSearchParams();
  if (startDate) qs.append('start', startDate);
  if (endDate) qs.append('end', endDate);
  const url = `${REPORT_BASE}/income-statement${qs.toString() ? `?${qs.toString()}` : ''}`;
  const res = await fetcher(url, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchBalanceSheet({ asOfDate }) {
  const qs = new URLSearchParams();
  if (asOfDate) qs.append('asOf', asOfDate);
  const url = `${REPORT_BASE}/balance-sheet${qs.toString() ? `?${qs.toString()}` : ''}`;
  const res = await fetcher(url, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchCashFlow({ startDate, endDate }) {
  const qs = new URLSearchParams();
  if (startDate) qs.append('start', startDate);
  if (endDate) qs.append('end', endDate);
  const url = `${REPORT_BASE}/cash-flow${qs.toString() ? `?${qs.toString()}` : ''}`;
  const res = await fetcher(url, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchCustomReportAccounts() {
  const url = `${REPORT_BASE}/custom-report/accounts`;
  const res = await fetcher(url, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function postCustomReport({ startDate, endDate, accountIds }) {
  const url = `${REPORT_BASE}/custom-report`;
  const res = await fetcher(url, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ startDate, endDate, accountIds }),
  });
  return res.data ?? res;
}

async function fetchKpiDashboard({ startDate, endDate }) {
  const qs = new URLSearchParams();
  if (startDate) qs.append('start', startDate);
  if (endDate) qs.append('end', endDate);
  const url = `${REPORT_BASE}/kpi-dashboard${qs.toString() ? `?${qs.toString()}` : ''}`;
  const res = await fetcher(url, { headers: getAuthHeaders() });
  return res.data ?? res;
}

export default function useFinanceReports() {
  const incomeStatement = useMutation({
    mutationFn: ({ startDate, endDate }) => fetchIncomeStatement({ startDate, endDate }),
  });

  const balanceSheet = useMutation({
    mutationFn: ({ asOfDate }) => fetchBalanceSheet({ asOfDate }),
  });

  const cashFlow = useMutation({
    mutationFn: ({ startDate, endDate }) => fetchCashFlow({ startDate, endDate }),
  });

  const customReport = useMutation({
    mutationFn: ({ startDate, endDate, accountIds }) => postCustomReport({ startDate, endDate, accountIds }),
  });

  const customReportAccounts = useQuery({
    queryKey: ['finance-reports', 'custom-report', 'accounts'],
    queryFn: fetchCustomReportAccounts,
  });

  const kpiDashboard = useMutation({
    mutationFn: ({ startDate, endDate }) => fetchKpiDashboard({ startDate, endDate }),
  });

  // Backwards-compat: some pages may call `kpiDashboard.run()` or `kpiDashboard.runAsync()`
  const kpiDashboardCompat = {
    ...kpiDashboard,
    run: kpiDashboard.mutate,
    runAsync: kpiDashboard.mutateAsync,
  };

  return {
    incomeStatement,
    balanceSheet,
    cashFlow,
    customReport,
    customReportAccounts,
    kpiDashboard: kpiDashboardCompat,
  };
}
