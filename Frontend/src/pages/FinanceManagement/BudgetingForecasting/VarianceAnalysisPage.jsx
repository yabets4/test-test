import React, { useState, useEffect, useCallback, useRef } from 'react';
import Card from '../../../components/ui/Card';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Scale, CheckCircle, XCircle, ArrowUp, ArrowDown, Calculator
} from 'lucide-react';
import useVariance from '../hooks/useVariance';

// --- INLINE MOCK DATA ---
const mockFinancialData = {
  'q3_2025': {
    budgets: {
      revenue: 1200000,
      cogs: 500000,
      operatingExpenses: 450000,
    },
    actuals: {
      revenue: 1250000,
      cogs: 515000,
      operatingExpenses: 430000,
    },
  },
  'q4_2025': {
    budgets: {
      revenue: 1300000,
      cogs: 550000,
      operatingExpenses: 470000,
    },
    actuals: {
      revenue: 1280000,
      cogs: 540000,
      operatingExpenses: 490000,
    },
  },
};

const periodOptions = [
  { value: 'q3_2025', label: 'Q3 2025' },
  { value: 'q4_2025', label: 'Q4 2025' },
];

const financialMetrics = [
  { key: 'revenue', name: 'Revenue', type: 'revenue' },
  { key: 'cogs', name: 'Cost of Goods Sold (COGS)', type: 'expense' },
  { key: 'operatingExpenses', name: 'Operating Expenses', type: 'expense' },
  { key: 'grossProfit', name: 'Gross Profit', type: 'profit' },
  { key: 'netIncome', name: 'Net Income', type: 'profit' },
];

const VarianceAnalysisPage = () => {
  const [selectedPeriod, setSelectedPeriod] = useState(periodOptions[0].value);
  const [analysisResults, setAnalysisResults] = useState(null);

  const variance = useVariance();

  // Calculate start/end dates for known period keys
  const periodToRange = (periodKey) => {
    if (periodKey === 'q3_2025') return { startDate: '2025-07-01', endDate: '2025-09-30' };
    if (periodKey === 'q4_2025') return { startDate: '2025-10-01', endDate: '2025-12-31' };
    return { startDate: null, endDate: null };
  };

  const lastRequestedRef = useRef(null);

  useEffect(() => {
    const run = async () => {
      setAnalysisResults(null);
      const range = periodToRange(selectedPeriod);
      const key = `${range.startDate}-${range.endDate}`;
      if (lastRequestedRef.current === key) return; // dedupe duplicate mounts/StrictMode
      lastRequestedRef.current = key;

      variance.compare.run({ startDate: range.startDate, endDate: range.endDate }, {
        onSuccess: (res) => {
          if (res && res.results) {
            const variances = res.results.map(r => ({
              key: r.accountId || r.budgetLineId,
              name: r.description || r.accountId || 'Line',
              actualValue: r.actualAmount,
              budgetValue: r.budgetAmount,
              varianceAmount: r.varianceAmount,
              variancePercentage: r.variancePercentage ?? 0,
              isFavorable: (r.budgetAmount >= 0) ? (r.varianceAmount >= 0) : (r.varianceAmount <= 0),
            }));

            const totalActuals = variances.reduce((s, v) => s + (v.actualValue || 0), 0);
            const totalBudgets = variances.reduce((s, v) => s + (v.budgetValue || 0), 0);
            const totalVariance = totalActuals - totalBudgets;

            setAnalysisResults({
              summary: { totalActuals, totalBudgets, totalVariance, totalVariancePercentage: totalBudgets !== 0 ? (totalVariance / totalBudgets) * 100 : 0, isFavorable: totalVariance >= 0 },
              variances,
            });
          } else if (res && res.summary) {
            const variances = (res.summary || []).map(s => ({
              key: s.accountId,
              name: s.accountName,
              actualValue: s.amount,
              budgetValue: 0,
              varianceAmount: s.amount,
              variancePercentage: null,
              isFavorable: s.amount >= 0,
            }));
            const totalActuals = variances.reduce((s, v) => s + (v.actualValue || 0), 0);
            setAnalysisResults({ summary: { totalActuals, totalBudgets: 0, totalVariance: totalActuals, totalVariancePercentage: null, isFavorable: totalActuals >= 0 }, variances });
          } else {
            setAnalysisResults(null);
          }
        }
      });
    };

    run();
    // only re-run when period changes
  }, [selectedPeriod]);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

  const getVarianceClasses = (isFavorable) => {
    return isFavorable ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400";
  };
  
  const getFavorableIcon = (isFavorable) => {
    return isFavorable ? (
      <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
    ) : (
      <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
    );
  };

  if (variance.compare.isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Scale className="w-8 h-8 mr-2 text-yellow-600" />
          Variance Analysis
        </h1>
      </div>

      <Card className="p-6 mb-6 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">
            Select Period for Analysis:
          </h2>
          <Select
            name="periodSelector"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            options={periodOptions}
            className="w-48"
          />
        </div>
      </Card>

      {analysisResults && (
        <>
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
              <Calculator className="w-5 h-5 mr-2" /> Summary of Variances
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-500 dark:text-gray-300">Total Actuals</span>
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(analysisResults.summary.totalActuals)}
                </span>
              </div>
              <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="text-sm text-gray-500 dark:text-gray-300">Total Budgets</span>
                <span className="text-2xl font-bold text-gray-600 dark:text-gray-200">
                  {formatCurrency(analysisResults.summary.totalBudgets)}
                </span>
              </div>
              <div className={`flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg`}>
                <span className="text-sm text-gray-500 dark:text-gray-300">Total Variance</span>
                <span className={`text-2xl font-bold ${getVarianceClasses(analysisResults.summary.isFavorable)}`}>
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', signDisplay: 'always' }).format(analysisResults.summary.totalVariance)}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
              <Scale className="w-5 h-5 mr-2" /> Detailed Analysis
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Line Item
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Actuals
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Budgets
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Variance ($)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Variance (%)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {analysisResults.variances.map((item, index) => (
                    <tr key={item.key} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${item.key === 'grossProfit' || item.key === 'netIncome' ? 'text-gray-900 dark:text-gray-100 font-bold' : 'text-gray-700 dark:text-gray-300'}`}>
                        {item.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {formatCurrency(item.actualValue)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {formatCurrency(item.budgetValue)}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm ${getVarianceClasses(item.isFavorable)}`}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', signDisplay: 'always' }).format(item.varianceAmount)}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm ${getVarianceClasses(item.isFavorable)}`}>
                        {new Intl.NumberFormat('en-US', { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'always' }).format(item.variancePercentage)}%
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm`}>
                        {getFavorableIcon(item.isFavorable)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default VarianceAnalysisPage;