import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  DollarSign,
  Briefcase,
  Settings,
  BarChart3,
  TrendingUp,
  Users,
  Activity,
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { useAdminDashboard } from '../hooks/useAdminDashboard';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const chartData = [
  { name: 'Jan', revenue: 4000, tenants: 24 },
  { name: 'Feb', revenue: 3000, tenants: 13 },
  { name: 'Mar', revenue: 2000, tenants: 98 },
  { name: 'Apr', revenue: 2780, tenants: 39 },
  { name: 'May', revenue: 1890, tenants: 48 },
  { name: 'Jun', revenue: 2390, tenants: 38 },
  { name: 'Jul', revenue: 3490, tenants: 43 },
];

function Dashboard() {
  const navigate = useNavigate();
  const { data: stats, isLoading, isError, error } = useAdminDashboard();

  const handleNavigate = (path) => {
    navigate(path);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="large" />
        <p className="mt-4 text-slate-500 font-medium animate-pulse">Synchronizing dashboard data...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <div className="p-4 rounded-full bg-red-50 text-red-500 mb-4">
          <ShieldAlert size={48} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Sync Failed</h2>
        <p className="text-slate-600 max-w-md mb-6">{error.message || 'We encountered an error while fetching your dashboard data.'}</p>
        <Button onClick={() => window.location.reload()} variant="primary">Retry Connection</Button>
      </div>
    );
  }

  const dashboardStats = stats?.data || {};

  const statCards = [
    {
      title: 'Active Tenants',
      value: dashboardStats.activeTenants || 0,
      total: dashboardStats.totalTenants || 0,
      icon: <Users size={22} />,
      color: 'blue',
      trend: '+12%',
      path: '/tenants'
    },
    {
      title: 'Total Revenue',
      value: `ETB ${(dashboardStats.totalRevenue / 1000).toFixed(1)}K`,
      total: 'Processed',
      icon: <DollarSign size={22} />,
      color: 'emerald',
      trend: '+8.4%',
      path: '/billing/operations'
    },
    {
      title: 'System Health',
      value: dashboardStats.systemHealth || 'Stable',
      total: `${dashboardStats.alerts || 0} active alerts`,
      icon: <Activity size={22} />,
      color: 'indigo',
      trend: 'Optimal',
      path: '/monitoring'
    },
    {
      title: 'Pricing Tiers',
      value: dashboardStats.activeTiers || 3,
      total: 'Active tiers',
      icon: <Briefcase size={22} />,
      color: 'amber',
      trend: 'Standard',
      path: '/billing/tiers'
    }
  ];

  return (
    <div className="page-transition">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-1">
            Super Admin <span className="text-indigo-600">Dashboard</span>
          </h1>
          <p className="text-slate-500 font-medium">
            Real-time insights across your multi-tenant ecosystem.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex -space-x-2 mr-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                U{i}
              </div>
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-white bg-indigo-50 text-indigo-600 flex items-center justify-center text-[10px] font-bold">
              +12
            </div>
          </div>
          <Button onClick={() => handleNavigate('/configuration/security')} variant="secondary" className="bg-white border-slate-200 text-slate-700">
            <Settings size={18} className="mr-2" />
            Config
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className="glass-card p-6 flex flex-col cursor-pointer group"
            onClick={() => handleNavigate(card.path)}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-${card.color}-50 text-${card.color}-600 group-hover:bg-${card.color}-600 group-hover:text-white transition-all duration-300`}>
                {card.icon}
              </div>
              <div className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <TrendingUp size={12} className="mr-1" />
                {card.trend}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 mb-1">{card.title}</p>
              <h3 className="text-2xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors duration-300">{card.value}</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">{card.total}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100/50 flex items-center justify-between text-indigo-600 font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Manage
              <ChevronRight size={16} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className="lg:col-span-2 glass-panel p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Revenue Analytics</h3>
              <p className="text-sm text-slate-500 font-medium">Monthly performance overview</p>
            </div>
            <select className="bg-slate-50 border-none rounded-lg text-sm font-semibold text-slate-600 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-100">
              <option>Last 7 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '12px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-8">
          <div className="mb-8">
            <h3 className="text-xl font-bold text-slate-900">Tenant Growth</h3>
            <p className="text-sm text-slate-500 font-medium">New registrations per month</p>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  hide
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '12px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="tenants" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#4f46e5' : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6">
            <div className="flex items-center justify-between p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-white text-indigo-600 shadow-sm">
                  <ArrowUpRight size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Top Tier</p>
                  <p className="text-sm font-bold text-slate-900">Enterprise Plus</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-slate-900">42%</p>
                <p className="text-[10px] font-semibold text-slate-500">Market Share</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
