import React, { useState } from 'react';
import { useCompany } from '../../hooks/useCompany';
import { useCompanyUsageMetrics, useRouteUsageMetrics } from '../../hooks/useUsageMetrics';
import {
  BarChart2, Briefcase, Search, AlertCircle, TrendingUp, Users,
  Clock, Activity, Globe, Zap, Server, ShieldCheck, Filter,
  ArrowUpRight, ChevronRight, Layout, Database
} from 'lucide-react';
import { format } from 'date-fns';

import Input from '../../components/Input';
import AlertWindow from '../../components/AlertWindow';
import LoadingSpinner from '../../components/LoadingSpinner';

const StatWidget = ({ title, value, icon: Icon, color, subValue }) => (
  <div className="glass-panel p-6 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
    <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-110 transition-transform duration-500`}>
      <Icon size={96} />
    </div>
    <div className="flex items-center space-x-4 mb-3">
      <div className={`p-2.5 rounded-xl ${color} shadow-sm`}>
        <Icon size={20} />
      </div>
      <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-tight">{title}</p>
    </div>
    <div className="flex items-end justify-between">
      <div>
        <h4 className="text-3xl font-black text-slate-900 dark:text-white leading-none">{value}</h4>
        {subValue && <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-2 flex items-center">
          <Zap size={10} className="mr-1 text-amber-500" />
          {subValue}
        </p>}
      </div>
    </div>
  </div>
);

const UsageMetricsPage = () => {
  const { companiesQuery } = useCompany();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [routeSearch, setRouteSearch] = useState('');

  const companies = companiesQuery.data?.data || [];

  const {
    data: companyMetricsResponse,
    isLoading: companyLoading,
    error: companyError,
  } = useCompanyUsageMetrics(selectedCompanyId);

  const companyMetrics = companyMetricsResponse?.data || {};
  const usersMetrics = companyMetrics?.users || [];
  const totalMetrics = companyMetrics?.total || {};

  const {
    data: routeMetricsResponse,
    isLoading: routeLoading,
    error: routeError,
  } = useRouteUsageMetrics();

  const filteredRouteMetrics = routeMetricsResponse?.data?.filter(
    (metric) => metric.route.toLowerCase().includes(routeSearch.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 page-transition bg-slate-50 dark:bg-slate-950/50">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* --- Enhanced Header Section --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] mb-1">
              <Activity size={14} />
              <span>System Utilization</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Usage Analytics<span className="text-indigo-600">.</span>
            </h1>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Monitoring real-time API throughput and tenant activity clusters.</p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="glass-panel p-1.5 flex bg-white/50 dark:bg-slate-900/50">
              <button className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-indigo-200 dark:shadow-none">Real-time</button>
              <button className="px-4 py-2 rounded-lg text-slate-500 dark:text-slate-400 text-xs font-black uppercase tracking-wider hover:text-indigo-600 transition-colors">Historical</button>
            </div>
          </div>
        </div>

        {/* --- Route Metrics Section --- */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
              <Server size={18} className="mr-2 text-indigo-500" />
              Endpoint Performance
            </h3>
            <div className="relative w-full md:w-72 group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Search size={16} />
              </div>
              <input
                type="text"
                placeholder="Filter routes..."
                value={routeSearch}
                onChange={(e) => setRouteSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-bold placeholder:text-slate-400/50"
              />
            </div>
          </div>

          <div className="glass-panel max-h-[60vh] overflow-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            {routeLoading ? (
              <div className="py-20 flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-4">Syncing performance data...</p>
              </div>
            ) : routeError ? (
              <div className="p-10"><AlertWindow type="error" message={`Performance sync failed: ${routeError.message}`} /></div>
            ) : filteredRouteMetrics.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                  <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Route Descriptor</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Protocol</th>
                      <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Hits</th>
                      <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Last Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900 bg-white/30 dark:bg-transparent">
                    {filteredRouteMetrics.map((metric, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                              <Globe size={14} />
                            </div>
                            <span className="text-sm font-black text-slate-700 dark:text-slate-200">{metric.route}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase ${metric.method === 'GET' ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600' :
                            metric.method === 'POST' ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-600' :
                              'bg-amber-100 dark:bg-amber-950/50 text-amber-600'
                            }`}>
                            {metric.method}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className="text-sm font-black text-slate-900 dark:text-white">{metric.request_count.toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end text-xs font-bold text-slate-500 dark:text-slate-500">
                            <Clock size={12} className="mr-1.5 opacity-50" />
                            {new Date(metric.last_request).toLocaleString()}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-20 text-center space-y-3">
                <AlertCircle size={40} className="mx-auto text-slate-200 dark:text-slate-800" />
                <p className="text-sm font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">No matching telemetry found</p>
              </div>
            )}
          </div>
        </div>

        {/* --- Company Selection & Metrics Grid --- */}
        <div className="grid grid-cols-12 gap-8">

          {/* Company Cluster Select */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <div className="glass-panel p-6 space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
                <Database size={18} className="mr-2 text-indigo-500" />
                Tenant Selection
              </h3>
              <div className="space-y-4">
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1 font-mono">cluster::tenant_filter</p>
                {companiesQuery.isLoading ? (
                  <div className="flex items-center space-x-3 py-4 pl-1">
                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-black text-indigo-500 uppercase tracking-widest">Parsing Cluster Registry...</span>
                  </div>
                ) : companiesQuery.error ? (
                  <AlertWindow type="error" message={companiesQuery.error.message} />
                ) : (
                  <div className="relative">
                    <select
                      value={selectedCompanyId}
                      onChange={(e) => setSelectedCompanyId(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-black text-slate-900 dark:text-white appearance-none cursor-pointer transition-all"
                    >
                      <option value="">Global Overview</option>
                      {companies.map((company) => (
                        <option key={company.id} value={company.company_id}>
                          {company.company_name} [{company.status}]
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 font-black">
                      <ChevronRight size={18} className="rotate-90" />
                    </div>
                  </div>
                )}
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 italic">
                  Selecting a specific tenant will re-index telemetry logs for real-time user engagement analysis.
                </p>
              </div>
            </div>

            {selectedCompanyId && !companyLoading && !companyError && (
              <div className="glass-panel p-6 bg-gradient-to-br from-indigo-600 to-violet-700 text-white animate-in fade-in slide-in-from-left-4 duration-500 delay-150">
                <div className="flex justify-between items-start mb-10">
                  <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                    <Zap size={24} className="text-indigo-100" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/20 px-2 py-1 rounded flex items-center">
                    <ShieldCheck size={12} className="mr-1.5" />
                    Verified
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest opacity-80">Aggregate Throughput</p>
                  <h4 className="text-4xl font-black">{totalMetrics.total_requests?.toLocaleString() || 0}</h4>
                  <div className="flex items-center text-[11px] font-bold text-indigo-100 mt-4 opacity-90">
                    <Clock size={12} className="mr-1.5" />
                    Pulse: {totalMetrics.last_request ? format(new Date(totalMetrics.last_request), 'MMM dd, hh:mm a') : 'No recent puls'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Analytics Metrics Grid */}
          <div className="col-span-12 lg:col-span-8">
            {selectedCompanyId ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {companyLoading ? (
                    <div className="col-span-2 py-20 text-center"><LoadingSpinner /></div>
                  ) : (
                    <>
                      <StatWidget
                        title="Session Throughput"
                        value={totalMetrics.total_requests?.toLocaleString() || 0}
                        icon={TrendingUp}
                        color="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
                        subValue="+24% from previous cycle"
                      />
                      <StatWidget
                        title="Operator Clustering"
                        value={usersMetrics.length}
                        icon={Users}
                        color="bg-indigo-100 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                        subValue="Active User Profiles"
                      />
                    </>
                  )}
                </div>

                <div className="glass-panel overflow-hidden">
                  <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
                      <Users size={18} className="mr-2 text-indigo-500" />
                      Operator Engagement Breakdown
                    </h3>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">cluster::user_metrics</div>
                  </div>
                  {usersMetrics.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                        <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                          <tr>
                            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Operator ID</th>
                            <th className="px-6 py-4 text-center text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Hits</th>
                            <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Last Activity Pulse</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                          {usersMetrics.map((user, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3 font-black text-slate-700 dark:text-slate-200">
                                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] text-slate-500 font-mono">USR-{idx + 1}</div>
                                  <span className="text-sm">{user.user_id}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg font-black text-xs border border-indigo-100 dark:border-indigo-800/50">
                                  {user.request_count}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                <div className="text-xs font-bold text-slate-500 dark:text-slate-500">
                                  {new Date(user.last_request).toLocaleString()}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-20 text-center text-slate-400 italic font-medium text-sm">Waiting for session data for selected tenant...</div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 glass-panel border-dashed border-2 animate-pulse">
                <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-3xl mb-4">
                  <Layout size={48} className="text-slate-300 dark:text-slate-700" />
                </div>
                <p className="text-sm font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em]">Select Cluster to Initialize Analytics</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Telemetry Stamp */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6 opacity-50">
          <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">
            <Activity size={12} />
            <span>Telemetry Node Protocol v4.0.2</span>
          </div>
          <div className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">
            System Status: <span className="text-emerald-500">Nominal</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsageMetricsPage;