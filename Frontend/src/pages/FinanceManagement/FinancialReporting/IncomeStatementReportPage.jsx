import React, { useState, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  FileText, TrendingUp, TrendingDown, DollarSign, Calendar
} from 'lucide-react';
import { format, parseISO, isAfter, isBefore, isEqual } from 'date-fns';
import useFinanceReports from '../hooks/useFinanceReports';

// Live data powered by backend income statement report

const IncomeStatementReportPage = () => {
  const [reportRange, setReportRange] = useState({
    startDate: format(new Date(), 'yyyy-MM-01'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });
  const [reportData, setReportData] = useState(null);
  const { incomeStatement } = useFinanceReports();
  const loading = incomeStatement.isPending;

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const calculateReportData = useCallback(() => {
    setReportData(null);
    incomeStatement.mutate(
      { startDate: reportRange.startDate, endDate: reportRange.endDate },
      {
        onSuccess: (res) => {
          const data = res?.data || res;
          if (!data) return;
          const revenue = (data.revenues || []).map(r => ({ name: r.accountName, balance: r.amount }));
          const expenses = (data.expenses || []).map(r => ({ name: r.accountName, balance: r.amount }));

          const totalRevenue = Number(data.totalRevenue || 0);
          const totalOperatingExpenses = Number(data.totalExpense || 0);
          const grossProfit = totalRevenue; // no COGS breakdown available
          const operatingIncome = totalRevenue - totalOperatingExpenses;
          const netIncome = Number(data.netIncome || operatingIncome);

          setReportData({
            revenue,
            cogs: [],
            operatingExpenses: expenses,
            otherIncome: [],
            otherExpense: [],
            totalRevenue,
            totalCogs: 0,
            totalOperatingExpenses,
            grossProfit,
            operatingIncome,
            totalOtherIncome: 0,
            totalOtherExpense: 0,
            netIncome,
          });
        },
      }
    );
  }, [incomeStatement, reportRange.endDate, reportRange.startDate]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setReportRange(prev => ({ ...prev, [name]: value }));
  }, []);

  const renderAccountList = (accounts) => (
    <ul className="space-y-1">
      {accounts.map(acc => (
        <li key={acc.name} className="flex justify-between text-sm text-gray-900 dark:text-gray-100">
          <span>{acc.name}</span>
          <span>{formatCurrency(acc.balance)}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <FileText className="w-8 h-8 mr-2 text-orange-600" />
          Income Statement Report
        </h1>
      </div>

      <p className="mb-6 text-gray-600 dark:text-gray-300">
        Generate a report summarizing your company's revenue and expenses over a selected period.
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
        <Button onClick={calculateReportData} disabled={loading} className="w-full sm:w-auto">
          {loading ? (
            <LoadingSpinner size="sm" className="mr-2" />
          ) : (
            <Calendar className="w-4 h-4 mr-2" />
          )}
          {loading ? 'Generating...' : 'Generate Report'}
        </Button>
      </Card>

      {reportData && (
        <Card className="p-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Income Statement</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              For the Period from {format(parseISO(reportRange.startDate), 'MMM d, yyyy')} to {format(parseISO(reportRange.endDate), 'MMM d, yyyy')}
            </p>
          </div>

          <div className="space-y-6">
            {/* Revenue */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                Revenue
              </h3>
              {renderAccountList(reportData.revenue)}
              <div className="border-t pt-2 mt-4 text-sm font-bold flex justify-between">
                <span>Total Revenue</span>
                <span className="text-green-600 dark:text-green-400">{formatCurrency(reportData.totalRevenue)}</span>
              </div>
            </div>

            {/* Cost of Goods Sold */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
                <TrendingDown className="w-5 h-5 mr-2 text-red-500" />
                Cost of Goods Sold (COGS)
              </h3>
              {renderAccountList(reportData.cogs)}
              <div className="border-t pt-2 mt-4 text-sm font-bold flex justify-between">
                <span>Total COGS</span>
                <span className="text-red-600 dark:text-red-400">{formatCurrency(reportData.totalCogs)}</span>
              </div>
            </div>

            {/* Gross Profit */}
            <div className="text-lg font-bold flex justify-between border-t pt-4 border-gray-200 dark:border-gray-700">
              <span className="text-gray-900 dark:text-gray-100">Gross Profit</span>
              <span className="text-green-600 dark:text-green-400">{formatCurrency(reportData.grossProfit)}</span>
            </div>

            {/* Operating Expenses */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
                <TrendingDown className="w-5 h-5 mr-2 text-red-500" />
                Operating Expenses
              </h3>
              {renderAccountList(reportData.operatingExpenses)}
              <div className="border-t pt-2 mt-4 text-sm font-bold flex justify-between">
                <span>Total Operating Expenses</span>
                <span className="text-red-600 dark:text-red-400">{formatCurrency(reportData.totalOperatingExpenses)}</span>
              </div>
            </div>
            
            {/* Operating Income */}
            <div className="text-lg font-bold flex justify-between border-t pt-4 border-gray-200 dark:border-gray-700">
              <span className="text-gray-900 dark:text-gray-100">Operating Income</span>
              <span className="text-green-600 dark:text-green-400">{formatCurrency(reportData.operatingIncome)}</span>
            </div>

            {/* Other Income/Expenses */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
                <DollarSign className="w-5 h-5 mr-2 text-purple-500" />
                Other Income & Expenses
              </h3>
              {renderAccountList(reportData.otherIncome)}
              {renderAccountList(reportData.otherExpense)}
              <div className="border-t pt-2 mt-4 text-sm font-bold flex justify-between">
                <span>Net Other Income/Expense</span>
                <span className="text-gray-600 dark:text-gray-400">{formatCurrency(reportData.totalOtherIncome - reportData.totalOtherExpense)}</span>
              </div>
            </div>

            {/* Net Income */}
            <div className="text-xl font-bold flex justify-between border-t pt-4 border-gray-200 dark:border-gray-700">
              <span className="text-gray-900 dark:text-gray-100">Net Income</span>
              <span className="text-green-600 dark:text-green-400">{formatCurrency(reportData.netIncome)}</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default IncomeStatementReportPage;