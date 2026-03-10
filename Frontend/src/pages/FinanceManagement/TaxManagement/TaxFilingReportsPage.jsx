import React, { useState, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  FileText, List, PieChart,
} from 'lucide-react';
import { format, parseISO, isBefore, isAfter } from 'date-fns';
import useTax from '../hooks/useTax';

// --- INLINE MOCK DATA ---
const reportTypes = [
  { value: '', label: 'Select a Report Type' },
  { value: 'sales_tax_summary', label: 'Sales Tax Summary' },
  { value: 'sales_tax_by_region', label: 'Tax on Sales by Region' },
];

const mockTransactions = [
  { id: 'tx-1', date: '2025-01-10', region: 'California', amount: 500.00, taxAmount: 41.25 },
  { id: 'tx-2', date: '2025-01-15', region: 'New York', amount: 1200.00, taxAmount: 48.00 },
  { id: 'tx-3', date: '2025-02-05', region: 'California', amount: 750.00, taxAmount: 61.88 },
  { id: 'tx-4', date: '2025-02-20', region: 'Germany', amount: 2000.00, taxAmount: 380.00 },
  { id: 'tx-5', date: '2025-03-01', region: 'New York', amount: 450.00, taxAmount: 18.00 },
  { id: 'tx-6', date: '2025-03-15', region: 'California', amount: 1500.00, taxAmount: 123.75 },
  { id: 'tx-7', date: '2025-04-10', region: 'Germany', amount: 800.00, taxAmount: 152.00 },
  { id: 'tx-8', date: '2025-04-25', region: 'California', amount: 900.00, taxAmount: 74.25 },
];

// --- END INLINE MOCK DATA ---

const TaxFilingReportsPage = () => {
  const [reportParams, setReportParams] = useState({
    reportType: '',
    startDate: '',
    endDate: '',
  });
  const [reportData, setReportData] = useState(null);
  const { filingsQuery, createFiling, calculateMutation } = useTax();
  const [loading, setLoading] = useState(false);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setReportParams(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleGenerateReport = useCallback(() => {
    setLoading(true);
    setReportData(null);
    // For now, call calculate endpoint using total of the period as grossPay (best-effort)
    // In future, replace with transaction-level calls.
    const start = reportParams.startDate ? new Date(reportParams.startDate) : null;
    const end = reportParams.endDate ? new Date(reportParams.endDate) : null;

    // Try to create a filing by asking backend to calculate from provided gross (UI does not have txn-level data)
    // We'll approximate gross as 0 here unless the user extends UI to supply it.
    const grossApprox = 0;
    calculateMutation.mutate({ grossPay: grossApprox }, {
      onSuccess: (res) => {
        // populate simple summary using response
        const totalTax = res.totalTax || 0;
        setReportData({ type: 'sales_tax_summary', totalSales: grossApprox, totalTax, grandTotal: grossApprox + totalTax });
        setLoading(false);
      },
      onError: () => setLoading(false),
    });
  }, [reportParams]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <FileText className="w-8 h-8 mr-2 text-fuchsia-600" />
          Tax Filing Reports
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <List className="w-5 h-5 mr-2" /> Report Parameters
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <Select
            label="Report Type"
            name="reportType"
            value={reportParams.reportType}
            onChange={handleInputChange}
            options={reportTypes}
          />
          <Input
            label="Start Date"
            name="startDate"
            type="date"
            value={reportParams.startDate}
            onChange={handleInputChange}
          />
          <Input
            label="End Date"
            name="endDate"
            type="date"
            value={reportParams.endDate}
            onChange={handleInputChange}
          />
          <Button
            onClick={handleGenerateReport}
            disabled={loading || !reportParams.reportType || !reportParams.startDate || !reportParams.endDate}
          >
            {loading ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <PieChart className="w-4 h-4 mr-2" />
            )}
            Generate Report
          </Button>
        </div>
      </Card>

      {reportData && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
            Report Output
          </h2>
          <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            <p><strong>Report:</strong> {reportTypes.find(t => t.value === reportParams.reportType)?.label}</p>
            <p><strong>Period:</strong> {format(parseISO(reportParams.startDate), 'MMM d, yyyy')} - {format(parseISO(reportParams.endDate), 'MMM d, yyyy')}</p>
          </div>

          {reportData.type === 'sales_tax_summary' && (
            <div className="flex flex-col space-y-2 text-lg">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700 dark:text-gray-300">Total Sales:</span>
                <span className="font-bold">{formatCurrency(reportData.totalSales)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700 dark:text-gray-300">Total Tax Collected:</span>
                <span className="font-bold text-green-600 dark:text-green-400">{formatCurrency(reportData.totalTax)}</span>
              </div>
              <div className="flex justify-between font-bold border-t pt-2 mt-2 border-gray-200 dark:border-gray-700">
                <span className="text-gray-900 dark:text-gray-100">Grand Total:</span>
                <span className="text-indigo-600 dark:text-indigo-400">{formatCurrency(reportData.grandTotal)}</span>
              </div>
            </div>
          )}

          {reportData.type === 'sales_tax_by_region' && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Region</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Sales</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Tax Collected</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {Object.entries(reportData.data).map(([region, totals]) => (
                    <tr key={region} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{region}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-700 dark:text-gray-300">{formatCurrency(totals.totalSales)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600 dark:text-green-400">{formatCurrency(totals.totalTax)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {Object.keys(reportData.data || {}).length === 0 && (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              No data found for the selected period and report type.
            </div>
          )}
        </Card>
      )}

        {/* Filings from backend */}
        <Card className="p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Saved Filings</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left">Period</th>
                  <th className="px-6 py-3 text-right">Total Tax</th>
                  <th className="px-6 py-3">Created</th>
                </tr>
              </thead>
              <tbody>
                {(filingsQuery.data || []).map(f => (
                  <tr key={f.id} className="border-b">
                    <td className="px-6 py-3">{f.period}</td>
                    <td className="px-6 py-3 text-right">{formatCurrency(Number(f.total_tax || f.totalTax || 0))}</td>
                    <td className="px-6 py-3">{f.created_at ? format(new Date(f.created_at), 'MMM d, yyyy') : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
    </div>
  );
};

export default TaxFilingReportsPage;