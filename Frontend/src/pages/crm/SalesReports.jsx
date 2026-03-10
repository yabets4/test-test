// src/pages/SalesReports.jsx
import React from "react";
import {
  DollarSign, Users, TrendingUp, Target, Clock,
  Zap, Award, BarChart3, ArrowUpRight, ArrowDownRight,
  ShoppingCart, FileText, CheckCircle, AlertCircle
} from "lucide-react";
import { useFullReport } from "./hooks/useReport";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

const StatCard = ({ title, value, subtitle, Icon, trend, trendValue, color = "indigo" }) => {
  const colorClasses = {
    indigo: "from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-700",
    green: "from-emerald-500 to-teal-600 dark:from-emerald-600 dark:to-teal-700",
    blue: "from-blue-500 to-cyan-600 dark:from-blue-600 dark:to-cyan-700",
    purple: "from-purple-500 to-pink-600 dark:from-purple-600 dark:to-pink-700",
    orange: "from-orange-500 to-red-600 dark:from-orange-600 dark:to-red-700",
  };

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Gradient background on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[color]} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
              {title}
            </p>
            <p className="text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-1">
              {value}
            </p>
            {subtitle && (
              <p className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>
            )}
          </div>
          {Icon && (
            <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} shadow-lg`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
          )}
        </div>

        {trend && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            {trend === 'up' ? (
              <ArrowUpRight className="w-4 h-4 text-emerald-500" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-red-500" />
            )}
            <span className={`text-sm font-semibold ${trend === 'up' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {trendValue}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">vs last period</span>
          </div>
        )}
      </div>
    </div>
  );
};

const MiniChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data.map(d => d.revenue));
  const min = Math.min(...data.map(d => d.revenue));
  const range = max - min || 1;

  return (
    <div className="flex items-end gap-1 h-16">
      {data.map((item, i) => {
        const height = ((item.revenue - min) / range) * 100;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full bg-gradient-to-t from-indigo-500 to-purple-500 rounded-t transition-all duration-300 hover:from-indigo-600 hover:to-purple-600"
              style={{ height: `${Math.max(height, 5)}%` }}
              title={`${item.month}: $${item.revenue.toLocaleString()}`}
            ></div>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
              {item.month.split(' ')[0]}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const SalesReports = () => {
  const { data, loading, error } = useFullReport();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <LoadingSpinner size="lg" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-8 max-w-md">
        <AlertCircle className="w-12 h-12 text-red-600 dark:text-red-400 mb-4" />
        <h3 className="text-lg font-bold text-red-900 dark:text-red-100 mb-2">Error Loading Report</h3>
        <p className="text-red-700 dark:text-red-300">{error.message}</p>
      </div>
    </div>
  );

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">No sales data available</p>
      </div>
    </div>
  );

  const {
    totalRevenue = 0,
    avgDealSize = 0,
    monthlyRevenue = [],
    pipelineValue = 0,
    activeQuotes = 0,
    totalQuotes = 0,
    totalLeads = 0,
    activeLeads = 0,
    leadVelocity = 0,
    leadsThisMonth = 0,
    leadsLastMonth = 0,
    totalCustomers = 0,
    customerLifetimeValue = 0,
    totalOrders = 0,
    winRate = 0,
    quoteAcceptanceRate = 0,
    leadToQuoteRate = 0,
    avgSalesCycle = 0,
    onTimeDeliveryRate = 0,
    delayedOrders = 0,
    topCustomers = [],
    topLeads = [],
  } = data;

  const formatCurrency = (v) => (typeof v === 'number' ? `$${v.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : v);
  const formatPercent = (v) => (typeof v === 'number' ? `${Number(v).toFixed(1)}%` : v);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6 md:p-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b-2 border-gray-200 dark:border-gray-700">
        <div>
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
            Sales Intelligence
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Comprehensive sales performance metrics and insights</p>
        </div>
        <div className="flex items-center gap-3 bg-white dark:bg-gray-800 px-6 py-3 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Live Data</span>
        </div>
      </div>

      {/* Revenue Section */}
      <section>
        <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full"></div>
          Revenue Metrics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            subtitle={`From ${totalOrders} orders`}
            Icon={DollarSign}
            color="green"
          />
          <StatCard
            title="Average Deal Size"
            value={formatCurrency(avgDealSize)}
            subtitle="Per order"
            Icon={Award}
            color="green"
          />
          <StatCard
            title="Customer Lifetime Value"
            value={formatCurrency(customerLifetimeValue)}
            subtitle="Per customer"
            Icon={TrendingUp}
            color="green"
          />
        </div>
      </section>

      {/* Monthly Revenue Trend */}
      {monthlyRevenue.length > 0 && (
        <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Revenue Trend (Last 6 Months)
          </h3>
          <MiniChart data={monthlyRevenue} />
        </section>
      )}

      {/* Pipeline Section */}
      <section>
        <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full"></div>
          Sales Pipeline
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Pipeline Value"
            value={formatCurrency(pipelineValue)}
            subtitle="Potential revenue"
            Icon={Target}
            color="blue"
          />
          <StatCard
            title="Active Quotes"
            value={String(activeQuotes)}
            subtitle={`${totalQuotes} total quotes`}
            Icon={FileText}
            color="blue"
          />
          <StatCard
            title="Active Leads"
            value={String(activeLeads)}
            subtitle={`${totalLeads} total leads`}
            Icon={Users}
            color="blue"
          />
          <StatCard
            title="Lead Velocity"
            value={`${leadsThisMonth} leads`}
            subtitle="This month"
            Icon={TrendingUp}
            trend={leadVelocity >= 0 ? 'up' : 'down'}
            trendValue={formatPercent(Math.abs(leadVelocity))}
            color="blue"
          />
        </div>
      </section>

      {/* Performance Section */}
      <section>
        <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
          Performance Metrics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Win Rate"
            value={formatPercent(winRate)}
            subtitle="Quotes to orders"
            Icon={Award}
            color="purple"
          />
          <StatCard
            title="Quote Acceptance"
            value={formatPercent(quoteAcceptanceRate)}
            subtitle="Conversion rate"
            Icon={CheckCircle}
            color="purple"
          />
          <StatCard
            title="Lead to Quote"
            value={formatPercent(leadToQuoteRate)}
            subtitle="Conversion rate"
            Icon={Zap}
            color="purple"
          />
          <StatCard
            title="Sales Cycle"
            value={`${avgSalesCycle} days`}
            subtitle="Avg. lead to order"
            Icon={Clock}
            color="purple"
          />
        </div>
      </section>

      {/* Efficiency Section */}
      <section>
        <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-orange-500 to-red-500 rounded-full"></div>
          Operational Efficiency
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Customers"
            value={String(totalCustomers)}
            subtitle="Active customers"
            Icon={Users}
            color="orange"
          />
          <StatCard
            title="On-Time Delivery"
            value={formatPercent(onTimeDeliveryRate)}
            subtitle={`${delayedOrders} delayed`}
            Icon={CheckCircle}
            color="orange"
          />
          <StatCard
            title="Total Orders"
            value={String(totalOrders)}
            subtitle="All time"
            Icon={ShoppingCart}
            color="orange"
          />
        </div>
      </section>

      {/* Top Lists Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Customers */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <Award className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            Top Customers
          </h3>
          {topCustomers && topCustomers.length > 0 ? (
            <div className="space-y-3">
              {topCustomers.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                      #{i + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 dark:text-gray-200">
                        {c.customer_name || c.customer_id || 'Unknown'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {c.orderCount} {c.orderCount === 1 ? 'order' : 'orders'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(c.totalRevenue ?? c.total_revenue ?? 0)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No customer data available</p>
          )}
        </div>

        {/* Top Leads */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Most Active Leads
          </h3>
          {topLeads && topLeads.length > 0 ? (
            <div className="space-y-3">
              {topLeads.map((l, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                      #{i + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 dark:text-gray-200">
                        {l.lead_name || `Lead ${i + 1}`}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {l.status || 'No status'} • {l.service_requested || 'No service'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                      {l.quotes} quotes • {l.orders} orders
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Score: {l.activity_score}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No lead data available</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default SalesReports;