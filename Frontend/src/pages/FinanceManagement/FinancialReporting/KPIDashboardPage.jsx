import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  DollarSign, TrendingUp, TrendingDown, Gauge, BarChart2, Banknote, Percent, ClipboardCheck,
} from 'lucide-react';
import { format } from 'date-fns';
import useFinanceReports from '../hooks/useFinanceReports';

const KPIDashboardPage = () => {
  const [kpiData, setKpiData] = useState([]);
  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(), 'yyyy-MM-01'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });

  const { kpiDashboard } = useFinanceReports();

  const loading = kpiDashboard.isPending;
  const kpiResponse = kpiDashboard.data;
  const errorMessage = kpiDashboard.error?.message;

  const formatCurrency = useCallback((amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount), []);

  const formatPercentage = useCallback((value) => new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value), []);

  const calculateTrend = useCallback((current, previous) => {
    if (previous === 0) return { value: 0, direction: 'neutral' };
    const change = (current - previous) / previous;
    const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';
    return { value: Math.abs(change), direction };
  }, []);

  const buildKpis = useCallback((payload) => {
    if (!payload?.currentPeriod) return [];
    const current = payload.currentPeriod;
    const previous = payload.previousPeriod || current;

    const grossProfitMargin = current.revenue ? (current.revenue - current.cogs) / current.revenue : 0;
    const netProfitMargin = current.revenue ? current.netIncome / current.revenue : 0;
    const currentRatio = current.currentLiabilities ? current.currentAssets / current.currentLiabilities : 0;
    const debtToEquityRatio = current.totalEquity ? current.totalDebt / current.totalEquity : 0;
    const operatingExpenseRatio = current.revenue ? current.operatingExpenses / current.revenue : 0;

    return [
      {
        id: 'kpi-1',
        name: 'Gross Profit Margin',
        description: 'Percentage of revenue left after subtracting the cost of goods sold.',
        icon: Percent,
        value: formatPercentage(grossProfitMargin),
        trend: calculateTrend(grossProfitMargin, previous.revenue ? (previous.revenue - (previous.cogs || 0)) / previous.revenue : 0),
        category: 'Profitability',
      },
      {
        id: 'kpi-2',
        name: 'Net Profit Margin',
        description: 'Percentage of revenue left after all expenses are paid.',
        icon: DollarSign,
        value: formatPercentage(netProfitMargin),
        trend: calculateTrend(netProfitMargin, previous.revenue ? (previous.netIncome || 0) / previous.revenue : 0),
        category: 'Profitability',
      },
      {
        id: 'kpi-3',
        name: 'Current Ratio',
        description: 'A measure of a company\'s ability to pay short-term obligations.',
        icon: Banknote,
        value: `${currentRatio.toFixed(2)}x`,
        trend: calculateTrend(currentRatio, previous.currentLiabilities ? (previous.currentAssets || 0) / previous.currentLiabilities : 0),
        category: 'Liquidity',
      },
      {
        id: 'kpi-4',
        name: 'Debt-to-Equity Ratio',
        description: 'Indicates how a company finances its assets with debt vs. equity.',
        icon: Gauge,
        value: `${debtToEquityRatio.toFixed(2)}x`,
        trend: calculateTrend(debtToEquityRatio, previous.totalEquity ? (previous.totalDebt || 0) / previous.totalEquity : 0),
        category: 'Solvency',
      },
      {
        id: 'kpi-5',
        name: 'Operating Expense Ratio',
        description: 'Operating expenses as a percentage of total revenue.',
        icon: BarChart2,
        value: formatPercentage(operatingExpenseRatio),
        trend: calculateTrend(operatingExpenseRatio, previous.revenue ? (previous.operatingExpenses || 0) / previous.revenue : 0),
        category: 'Efficiency',
      },
      {
        id: 'kpi-6',
        name: 'Total Revenue',
        description: 'Total income generated from sales of goods or services.',
        icon: ClipboardCheck,
        value: formatCurrency(current.revenue),
        trend: calculateTrend(current.revenue, previous.revenue || 0),
        category: 'Growth',
      },
    ];
  }, [formatCurrency, formatPercentage, calculateTrend]);

  const fetchKpis = useCallback(() => {
    kpiDashboard.mutate({ startDate: dateRange.startDate, endDate: dateRange.endDate });
  }, [dateRange.endDate, dateRange.startDate, kpiDashboard]);

  const hasFetchedOnce = useRef(false);

  useEffect(() => {
    if (hasFetchedOnce.current) return;
    hasFetchedOnce.current = true;
    fetchKpis();
  }, [fetchKpis]);

  useEffect(() => {
    setKpiData(buildKpis(kpiResponse));
  }, [buildKpis, kpiResponse]);

  const renderTrendIcon = (direction) => {
    const isUp = direction === 'up';
    const isDown = direction === 'down';
    return (
      isUp ? <TrendingUp className="w-5 h-5 text-green-500" /> :
      isDown ? <TrendingDown className="w-5 h-5 text-red-500" /> :
      <BarChart2 className="w-5 h-5 text-gray-500" />
    );
  };

  const groupedKPIs = useMemo(() => {
    if (!kpiData) return {};
    return kpiData.reduce((acc, kpi) => {
      (acc[kpi.category] = acc[kpi.category] || []).push(kpi);
      return acc;
    }, {});
  }, [kpiData]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Gauge className="w-8 h-8 mr-2 text-fuchsia-600" />
          Financial KPI Dashboard
        </h1>
      </div>

      <p className="mb-6 text-gray-600 dark:text-gray-300">
        A high-level overview of key financial performance indicators.
      </p>

      <Card className="p-6 mb-6 flex flex-col sm:flex-row items-end gap-4">
        <div className="flex-grow w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            type="date"
            name="startDate"
            value={dateRange.startDate}
            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
          />
          <Input
            label="End Date"
            type="date"
            name="endDate"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
          />
        </div>
        <Button onClick={fetchKpis} disabled={loading} className="w-full sm:w-auto" variant="info">
          {loading ? 'Updating...' : 'Update Metrics'}
        </Button>
      </Card>

      {errorMessage && (
        <div className="mb-4 text-sm text-red-600 dark:text-red-400">{errorMessage}</div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : kpiData.length === 0 ? (
        <div className="text-center text-gray-500 dark:text-gray-400">No KPI data available for the selected period.</div>
      ) : (
        Object.entries(groupedKPIs).map(([category, kpis]) => (
          <div key={category} className="mb-8">
            <h2 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4">{category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {kpis.map(kpi => (
                <Card key={kpi.id} className="p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{kpi.name}</h3>
                    <kpi.icon className="w-6 h-6 text-blue-500" />
                  </div>
                  <div className="text-4xl font-extrabold text-gray-900 dark:text-gray-50 mb-2">
                    {kpi.value}
                  </div>
                  <div className="flex items-center text-sm mb-3">
                    {renderTrendIcon(kpi.trend.direction)}
                    <span className={`ml-1 font-semibold ${
                      kpi.trend.direction === 'up' ? 'text-green-500' : kpi.trend.direction === 'down' ? 'text-red-500' : 'text-gray-500'
                    }`}>
                      {kpi.trend.direction === 'neutral' ? '0.0%' : `${formatPercentage(kpi.trend.value)}`}
                    </span>
                    <span className="ml-1 text-gray-500">vs. prev period</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {kpi.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default KPIDashboardPage;