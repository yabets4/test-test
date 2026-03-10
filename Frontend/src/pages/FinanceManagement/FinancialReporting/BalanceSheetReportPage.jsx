
import { useState } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Scale, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import useFinanceReports from '../hooks/useFinanceReports';

const BalanceSheetReportPage = () => {
  const [reportDate, setReportDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const { balanceSheet } = useFinanceReports();

  const loading = balanceSheet.isPending;
  const reportData = balanceSheet.data;
  const errorMessage = balanceSheet.error?.message;

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

  const handleGenerate = () => {
    if (!reportDate) return;
    balanceSheet.mutate({ asOfDate: reportDate });
  };

  const renderSection = (title, data, icon) => (
    <div>
      <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
        {icon}
        {title}
      </h3>
      {data && Object.keys(data).length > 0 ? (
        Object.entries(data).map(([subType, accounts]) => (
          <div key={subType} className="mb-4">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">{subType}</h4>
            <ul className="space-y-1">
              {accounts.map(acc => (
                <li key={acc.accountId} className="flex justify-between text-sm text-gray-900 dark:text-gray-100">
                  <span>{acc.accountName}</span>
                  <span>{formatCurrency(acc.balance)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">No data available.</p>
      )}
    </div>
  );

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Scale className="w-8 h-8 mr-2 text-lime-600" />
          Balance Sheet Report
        </h1>
      </div>

      <p className="mb-6 text-gray-600 dark:text-gray-300">
        Generate a snapshot of your company's financial position for a specific date.
      </p>

      <Card className="p-6 mb-6 flex flex-col sm:flex-row items-end gap-4">
        <div className="flex-grow w-full">
          <Input
            label="Report Date"
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
          />
        </div>
        <Button onClick={handleGenerate} disabled={loading} className="w-full sm:w-auto">
          {loading ? (
            <LoadingSpinner size="sm" className="mr-2" />
          ) : (
            <Calendar className="w-4 h-4 mr-2" />
          )}
          {loading ? 'Generating...' : 'Generate Report'}
        </Button>
      </Card>

      {errorMessage && (
        <div className="mb-4 text-sm text-red-600 dark:text-red-400">{errorMessage}</div>
      )}

      {reportData && (
        <Card className="p-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Balance Sheet</h2>
            {reportDate && (
              <p className="text-sm text-gray-500 dark:text-gray-400">As of {format(parseISO(reportDate), 'MMMM d, yyyy')}</p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {renderSection(
              'Assets',
              reportData.assets,
              <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
            )}

            {renderSection(
              'Liabilities',
              reportData.liabilities,
              <TrendingDown className="w-5 h-5 mr-2 text-red-500" />
            )}
          </div>

          <div className="mt-6">
            {renderSection(
              'Equity',
              reportData.equity,
              <TrendingDown className="w-5 h-5 mr-2 text-red-500" />
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="border-t pt-2 text-lg font-bold flex justify-between">
              <span>Total Assets</span>
              <span className="text-green-600 dark:text-green-400">{formatCurrency(reportData.totalAssets)}</span>
            </div>
            <div className="border-t pt-2 text-lg font-bold flex justify-between">
              <span>Total Liabilities & Equity</span>
              <span className="text-indigo-600 dark:text-indigo-400">{formatCurrency(reportData.totalLiabilitiesEquity)}</span>
            </div>
          </div>

          <div className="mt-6 text-center">
            {reportData.isBalanced ? (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center justify-center gap-2">
                <Scale className="w-4 h-4" />
                The balance sheet is balanced.
              </p>
            ) : (
              <p className="text-sm text-red-600 dark:text-red-400 flex items-center justify-center gap-2">
                <Scale className="w-4 h-4" />
                Assets do not equal Liabilities + Equity.
              </p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default BalanceSheetReportPage;