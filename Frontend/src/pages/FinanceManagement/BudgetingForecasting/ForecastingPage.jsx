import React, { useState, useEffect, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  LineChart, DollarSign, TrendingUp, TrendingDown, ClipboardCheck, Clock, Layers, Info
} from 'lucide-react';
import useForecasting from '../hooks/useForecasting';

// --- INLINE MOCK DATA ---
// Base financial data from the previous year (Year 0)
const baseFinancialData = {
  year: new Date().getFullYear() - 1,
  revenue: 1250000,
  cogs_percentage: 0.40, // 40% of revenue
  operating_expenses: 350000,
  base_cash_balance: 150000,
  collections_period_days: 30, // Days to collect revenue (AR)
  payment_period_days: 45, // Days to pay expenses (AP)
};

// Initial state for forecasting drivers
const initialDrivers = {
  forecast_periods: 3,
  revenue_growth_rate: 0.10, // 10% annual growth
  cogs_as_percent_of_revenue: 0.40, // 40%
  operating_expenses_growth_rate: 0.05, // 5% annual growth
  collections_period_days: 30,
  payment_period_days: 45,
};

const ForecastingPage = () => {
  const [drivers, setDrivers] = useState(initialDrivers);
  const [forecastResults, setForecastResults] = useState(null);
  const forecasting = useForecasting();
  const loading = forecasting.run.isLoading;

  const handleDriverChange = useCallback((e) => {
    const { name, value } = e.target;
    setDrivers(prev => ({
      ...prev,
      [name]: Number(value),
    }));
  }, []);

  const runForecast = useCallback(() => {
    setForecastResults(null);
    forecasting.run.run({
      periods: drivers.forecast_periods,
      revenue_growth_rate: drivers.revenue_growth_rate,
      cogs_pct: drivers.cogs_as_percent_of_revenue,
      opex_growth_rate: drivers.operating_expenses_growth_rate,
      collections_days: drivers.collections_period_days,
      payment_days: drivers.payment_period_days,
      baseYear: baseFinancialData.year,
    }, {
      onSuccess: (res) => {
        if (res && res.forecasts) setForecastResults(res.forecasts);
        else setForecastResults(null);
      }
    });
  }, [drivers, forecasting]);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

  const getGainLossClasses = (amount) => {
    if (amount > 0) return "text-green-600 dark:text-green-400 font-bold";
    if (amount < 0) return "text-red-600 dark:text-red-400 font-bold";
    return "text-gray-600 dark:text-gray-400";
  };
  
  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <LineChart className="w-8 h-8 mr-2 text-cyan-600" />
          Financial Forecasting
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <ClipboardCheck className="w-5 h-5 mr-2" /> Assumptions
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 flex items-center">
              <Layers className="w-4 h-4 mr-2" /> Income Statement Drivers
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Base Year Revenue"
                type="number"
                name="base_revenue"
                value={baseFinancialData.revenue}
                readOnly
                disabled
                icon={<DollarSign className="w-4 h-4" />}
                helpText={`Financial data from ${baseFinancialData.year}`}
              />
              <Input
                label="Number of Periods to Forecast (Years)"
                type="number"
                name="forecast_periods"
                value={drivers.forecast_periods}
                onChange={handleDriverChange}
                min="1"
                max="10"
                icon={<Clock className="w-4 h-4" />}
              />
              <Input
                label="Annual Revenue Growth Rate (%)"
                type="number"
                name="revenue_growth_rate"
                value={drivers.revenue_growth_rate * 100}
                onChange={(e) => handleDriverChange({ target: { name: e.target.name, value: e.target.value / 100 } })}
                min="0"
                step="1"
                icon={<TrendingUp className="w-4 h-4" />}
              />
              <Input
                label="Annual Operating Expenses Growth Rate (%)"
                type="number"
                name="operating_expenses_growth_rate"
                value={drivers.operating_expenses_growth_rate * 100}
                onChange={(e) => handleDriverChange({ target: { name: e.target.name, value: e.target.value / 100 } })}
                min="0"
                step="1"
                icon={<TrendingDown className="w-4 h-4" />}
              />
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 mt-4">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 flex items-center">
              <Layers className="w-4 h-4 mr-2" /> Cash Flow Drivers
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Average Collections Period (Days)"
                type="number"
                name="collections_period_days"
                value={drivers.collections_period_days}
                onChange={handleDriverChange}
                min="0"
                icon={<Clock className="w-4 h-4" />}
                helpText="Average time to collect revenue."
              />
              <Input
                label="Average Payment Period (Days)"
                type="number"
                name="payment_period_days"
                value={drivers.payment_period_days}
                onChange={handleDriverChange}
                min="0"
                icon={<Clock className="w-4 h-4" />}
                helpText="Average time to pay expenses."
              />
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <Button onClick={runForecast} disabled={loading}>
            {loading ? <LoadingSpinner size="sm" className="mr-2" /> : <LineChart className="w-4 h-4 mr-2" />}
            {loading ? 'Forecasting...' : 'Run Forecast'}
          </Button>
        </div>
      </Card>

      {forecastResults && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" /> Forecasted Financials
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Metric
                  </th>
                  {forecastResults.map((result, index) => (
                    <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      {result.year}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr className="bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-bold">
                  <td colSpan={drivers.forecast_periods + 2} className="px-6 py-2 text-sm uppercase">Income Statement</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    Revenue
                  </td>
                  {forecastResults.map((result, index) => (
                    <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {formatCurrency(result.revenue)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    - Cost of Goods Sold
                  </td>
                  {forecastResults.map((result, index) => (
                    <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      ({formatCurrency(result.cogs)})
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-gray-200 dark:border-gray-700 font-bold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    Gross Profit
                  </td>
                  {forecastResults.map((result, index) => (
                    <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {formatCurrency(result.gross_profit)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    - Operating Expenses
                  </td>
                  {forecastResults.map((result, index) => (
                    <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      ({formatCurrency(result.opex)})
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-gray-200 dark:border-gray-700 font-bold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    Net Income
                  </td>
                  {forecastResults.map((result, index) => (
                    <td key={index} className={`px-6 py-4 whitespace-nowrap text-sm ${getGainLossClasses(result.net_income)}`}>
                      {formatCurrency(result.net_income)}
                    </td>
                  ))}
                </tr>
                <tr className="bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-bold">
                  <td colSpan={drivers.forecast_periods + 2} className="px-6 py-2 text-sm uppercase">Cash Flow Statement</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    Cash from Operations
                  </td>
                  {forecastResults.map((result, index) => (
                    <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {index === 0 ? 'N/A' : formatCurrency(result.cash_from_operations)}
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-gray-200 dark:border-gray-700 font-bold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    Ending Cash Balance
                  </td>
                  {forecastResults.map((result, index) => (
                    <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {formatCurrency(result.ending_cash)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-6 text-sm text-gray-500 dark:text-gray-400 flex items-start">
            <Info className="w-5 h-5 mr-2 mt-1 flex-shrink-0" />
            <p><strong>Note:</strong> This is a simplified forecast for demonstration purposes. It does not account for taxes, interest, or changes in balance sheet items. The Cash from Operations calculation is a basic model and does not reflect a full Statement of Cash Flows.</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ForecastingPage;