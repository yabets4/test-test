import React, { useState, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import {
  ChartColumnBig, DollarSign, Calendar, ArrowUp, ArrowDown,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import useFinanceReports from '../hooks/useFinanceReports';

const CashFlowReportPage = () => {
  const [reportRange, setReportRange] = useState({
    startDate: format(new Date(), 'yyyy-MM-01'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });

  const { cashFlow } = useFinanceReports();

  const loading = cashFlow.isPending;
  const reportData = cashFlow.data;
  const errorMessage = cashFlow.error?.message;

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setReportRange(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleGenerate = () => {
    cashFlow.mutate({ startDate: reportRange.startDate, endDate: reportRange.endDate });
  };

  const renderActivitySection = (title, entries = [], total, icon) => (
    <div className="mb-6">
      <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
        {icon}
        {title}
      </h3>
      <ul className="space-y-1">
        {entries.length > 0 ? (
          entries.map((entry) => (
            <li key={entry.accountId} className="flex justify-between text-sm text-gray-900 dark:text-gray-100">
              <span>{entry.accountName}</span>
              <span className={entry.net < 0 ? 'text-red-500' : 'text-green-500'}>{formatCurrency(entry.net)}</span>
            </li>
          ))
        ) : (
          <li className="text-sm text-gray-500 dark:text-gray-400 italic">No activities in this period.</li>
        )}
      </ul>
      <div className="border-t pt-2 mt-4 text-sm font-bold flex justify-between">
        <span>Net Cash from {title.replace('Cash Flow from ', '')}</span>
        <span className={total < 0 ? 'text-red-600' : 'text-green-600'}>{formatCurrency(total)}</span>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <ChartColumnBig className="w-8 h-8 mr-2 text-teal-600" />
          Cash Flow Statement
        </h1>
      </div>

      <p className="mb-6 text-gray-600 dark:text-gray-300">
        Generate a report showing the movement of cash into and out of your business over a specified period.
      </p>

      <Card className="p-6 mb-6 flex flex-col sm:flex-row items-end gap-4">
        <div className="flex-grow w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            name="startDate"
            value={reportRange.startDate}
            onChange={handleInputChange}
          />
          <Input
            label="End Date"
            type="date"
            name="endDate"
            value={reportRange.endDate}
            onChange={handleInputChange}
          />
        </div>
        <Button
          onClick={handleGenerate}
          loading={loading}
          icon={Calendar}
          className="w-full sm:w-auto"
          variant="info"
        >
          Generate Report
        </Button>
      </Card>

      {errorMessage && (
        <div className="mb-4 text-sm text-red-600 dark:text-red-400">{errorMessage}</div>
      )}

      {reportData && (
        <Card className="p-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Cash Flow Statement</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              For the Period from {format(parseISO(reportRange.startDate), 'MMM d, yyyy')} to {format(parseISO(reportRange.endDate), 'MMM d, yyyy')}
            </p>
          </div>

          {renderActivitySection(
            'Cash Flow from Operating Activities',
            reportData.operating?.entries || [],
            reportData.operating?.total || 0,
            <DollarSign className="w-5 h-5 mr-2 text-green-500" />
          )}

          {renderActivitySection(
            'Cash Flow from Investing Activities',
            reportData.investing?.entries || [],
            reportData.investing?.total || 0,
            <ArrowUp className="w-5 h-5 mr-2 text-blue-500" />
          )}

          {renderActivitySection(
            'Cash Flow from Financing Activities',
            reportData.financing?.entries || [],
            reportData.financing?.total || 0,
            <ArrowDown className="w-5 h-5 mr-2 text-purple-500" />
          )}
          
          <div className="mt-8 pt-4 border-t-2 border-dashed border-gray-300 dark:border-gray-600">
            <div className="text-lg font-bold flex justify-between">
              <span className="text-gray-900 dark:text-gray-100">Net Increase/Decrease in Cash</span>
              <span className={reportData.netChange < 0 ? 'text-red-600' : 'text-green-600'}>
                {formatCurrency(reportData.netChange)}
              </span>
            </div>
            <div className="text-sm flex justify-between text-gray-600 dark:text-gray-400">
              <span>Beginning Cash Balance</span>
              <span>{reportData.startingCash !== null ? formatCurrency(reportData.startingCash) : 'N/A'}</span>
            </div>
            <div className="text-xl font-bold flex justify-between pt-2">
              <span className="text-gray-900 dark:text-gray-100">Ending Cash Balance</span>
              <span className="text-indigo-600 dark:text-indigo-400">{reportData.endingCash !== null ? formatCurrency(reportData.endingCash) : 'N/A'}</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default CashFlowReportPage;