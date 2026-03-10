import React, { useState } from 'react';
import {
    TrendingUp,
    Users,
    Zap,
    Gift,
    Megaphone,
    ArrowUpRight,
    ArrowDownRight,
    Loader2,
    Target,
    MousePointerClick,
    Mail,
    Calendar,
    Activity,
    BarChart3,
    Sparkles
} from 'lucide-react';
import { useMarketingStats } from '../../hooks/useMarketing';
import useTheme from '../../utils/theme';

// Animated Progress Ring Component
const ProgressRing = ({ percentage, size = 120, strokeWidth = 8, color = "violet" }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    const colorMap = {
        violet: { from: '#8b5cf6', to: '#6366f1' },
        emerald: { from: '#10b981', to: '#059669' },
        blue: { from: '#3b82f6', to: '#2563eb' },
        rose: { from: '#f43f5e', to: '#e11d48' }
    };

    return (
        <div className="relative inline-flex items-center justify-center">
            <svg width={size} height={size} className="transform -rotate-90">
                <defs>
                    <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={colorMap[color].from} />
                        <stop offset="100%" stopColor={colorMap[color].to} />
                    </linearGradient>
                </defs>
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="none"
                    className="text-white/5"
                />
                {/* Progress circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={`url(#gradient-${color})`}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className="transition-all duration-1000 ease-out"
                    style={{ filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))' }}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold bg-gradient-to-br from-white to-slate-300 bg-clip-text text-transparent">
                    {percentage.toFixed(1)}%
                </span>
            </div>
        </div>
    );
};

// Enhanced Stat Card with Sparkline Effect
const StatCard = ({ title, value, change, icon: Icon, trend, gradient }) => {
    const gradients = {
        violet: 'from-violet-500/20 via-purple-500/20 to-fuchsia-500/20',
        emerald: 'from-emerald-500/20 via-teal-500/20 to-cyan-500/20',
        blue: 'from-blue-500/20 via-indigo-500/20 to-violet-500/20',
        rose: 'from-rose-500/20 via-pink-500/20 to-fuchsia-500/20'
    };

    const iconGradients = {
        violet: 'from-violet-400 to-fuchsia-400',
        emerald: 'from-emerald-400 to-teal-400',
        blue: 'from-blue-400 to-indigo-400',
        rose: 'from-rose-400 to-pink-400'
    };

    return (
        <div className="relative group">
            {/* Animated gradient background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${gradients[gradient]} rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

            <div className="relative bg-slate-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl hover:border-white/20 transition-all duration-300 overflow-hidden">
                {/* Subtle animated background pattern */}
                <div className="absolute inset-0 opacity-5">
                    <div className={`absolute inset-0 bg-gradient-to-br ${gradients[gradient]} animate-pulse`} />
                </div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                        <div className={`p-3 bg-gradient-to-br ${gradients[gradient]} rounded-xl group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                            <Icon className={`w-6 h-6 bg-gradient-to-br ${iconGradients[gradient]} bg-clip-text text-transparent`} style={{ WebkitTextFillColor: 'transparent', WebkitBackgroundClip: 'text' }} />
                        </div>
                        {change !== undefined && (
                            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${trend === 'up' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                                {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                {change}%
                            </div>
                        )}
                    </div>
                    <h3 className="text-slate-400 text-sm font-medium mb-2 tracking-wide">{title}</h3>
                    <div className="text-3xl font-bold bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                        {value}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Activity Timeline Item
const ActivityItem = ({ item, index }) => {
    const categoryColors = {
        Campaign: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-500' },
        Segment: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-500' },
        Loyalty: { bg: 'bg-violet-500/10', text: 'text-violet-400', dot: 'bg-violet-500' },
        Automation: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-500' }
    };

    const colors = categoryColors[item.category] || categoryColors.Campaign;

    return (
        <div
            className="flex gap-4 group hover:bg-white/5 p-3 -mx-3 rounded-xl transition-all duration-300"
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="relative flex flex-col items-center">
                <div className={`w-3 h-3 rounded-full ${colors.dot} shadow-lg animate-pulse`}
                    style={{ boxShadow: `0 0 12px ${colors.dot}` }} />
                {index !== 4 && <div className="w-px h-full bg-gradient-to-b from-white/20 to-transparent mt-2" />}
            </div>
            <div className="flex-1 pb-4">
                <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${colors.bg} ${colors.text}`}>
                        {item.category}
                    </span>
                    <span className="text-xs text-slate-500">
                        {new Date(item.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                </div>
                <p className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">
                    {item.name}
                </p>
            </div>
        </div>
    );
};

const MarketingDashboard = () => {
    const { data: stats, isLoading } = useMarketingStats();
    const [selectedMetric, setSelectedMetric] = useState('referrals');

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <div className="relative">
                    <Loader2 className="w-16 h-16 text-violet-500 animate-spin" />
                    <div className="absolute inset-0 blur-xl bg-violet-500/30 animate-pulse" />
                </div>
                <p className="text-slate-400 animate-pulse">Loading marketing insights...</p>
            </div>
        );
    }

    const conversionRate = stats?.referrals?.total > 0
        ? ((stats.referrals.converted / stats.referrals.total) * 100)
        : 0;

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-purple-600/10 to-fuchsia-600/10 rounded-3xl blur-3xl" />
                <div className="relative bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
                    <div className="flex justify-between items-start">
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-xl">
                                    <BarChart3 className="w-6 h-6 text-violet-400" />
                                </div>
                                <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-violet-100 to-fuchsia-100 bg-clip-text text-transparent">
                                    Marketing Overview
                                </h1>
                                <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
                            </div>
                            <p className="text-slate-400 text-lg ml-14">
                                Track your campaign performance and customer growth in real-time
                            </p>
                        </div>
                        <button className="group relative px-6 py-3 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-xl font-semibold text-white shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <span className="relative flex items-center gap-2">
                                <Activity className="w-4 h-4" />
                                Generate Report
                            </span>
                        </button>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Active Campaigns"
                    value={stats?.campaigns?.active || 0}
                    change={Math.abs(stats?.campaigns?.change || 0)}
                    icon={Megaphone}
                    trend={stats?.campaigns?.change >= 0 ? "up" : "down"}
                    gradient="violet"
                />
                <StatCard
                    title="Customer Segments"
                    value={stats?.segments?.count || 0}
                    change={Math.abs(stats?.segments?.change || 0)}
                    icon={Users}
                    trend={stats?.segments?.change >= 0 ? "up" : "down"}
                    gradient="emerald"
                />
                <StatCard
                    title="Loyalty Points"
                    value={stats?.loyaltyPoints?.total?.toLocaleString() || 0}
                    change={Math.abs(stats?.loyaltyPoints?.change || 0)}
                    icon={Gift}
                    trend={stats?.loyaltyPoints?.change >= 0 ? "up" : "down"}
                    gradient="blue"
                />
                <StatCard
                    title="Automation Rules"
                    value={stats?.automationRules?.count || 0}
                    change={Math.abs(stats?.automationRules?.change || 0)}
                    icon={Zap}
                    trend={stats?.automationRules?.change >= 0 ? "up" : "down"}
                    gradient="rose"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Conversion Performance - Enhanced */}
                <div className="lg:col-span-2 relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-fuchsia-500/10 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="relative bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:border-white/20 transition-all duration-300">
                        <div className="flex justify-between items-center mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-lg">
                                    <Target className="w-5 h-5 text-violet-400" />
                                </div>
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                                    Conversion Performance
                                </h2>
                            </div>
                            <select
                                value={selectedMetric}
                                onChange={(e) => setSelectedMetric(e.target.value)}
                                className="bg-slate-800/80 backdrop-blur-sm border border-white/10 rounded-xl text-sm text-slate-300 px-4 py-2 focus:ring-2 ring-violet-500 focus:border-violet-500 transition-all cursor-pointer hover:bg-slate-800"
                            >
                                <option value="referrals">Referral Conversions</option>
                                <option value="campaigns">Campaign Performance</option>
                                <option value="engagement">Engagement Metrics</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            {/* Total Referrals */}
                            <div className="relative group/card">
                                <div className="absolute inset-0 bg-gradient-to-br from-slate-500/10 to-slate-600/10 rounded-2xl blur-xl opacity-0 group-hover/card:opacity-100 transition-opacity" />
                                <div className="relative flex flex-col items-center justify-center border border-white/10 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 p-8 hover:border-white/20 transition-all duration-300">
                                    <div className="flex items-center gap-2 mb-3">
                                        <MousePointerClick className="w-4 h-4 text-slate-400" />
                                        <p className="text-slate-400 text-sm font-medium tracking-wide">Total Referrals</p>
                                    </div>
                                    <p className="text-5xl font-bold bg-gradient-to-br from-white to-slate-300 bg-clip-text text-transparent mb-2">
                                        {stats?.referrals?.total || 0}
                                    </p>
                                    {stats?.referrals?.total > 0 && (
                                        <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                                            <span>This month</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Converted with Progress Ring */}
                            <div className="relative group/card">
                                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 via-purple-500/20 to-fuchsia-500/20 rounded-2xl blur-xl opacity-50 group-hover/card:opacity-100 transition-opacity" />
                                <div className="relative flex flex-col items-center justify-center border border-violet-500/30 rounded-2xl bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-fuchsia-500/10 p-8 hover:border-violet-500/50 transition-all duration-300">
                                    <ProgressRing percentage={conversionRate} size={140} strokeWidth={10} color="violet" />
                                    <div className="mt-4 text-center">
                                        <p className="text-violet-300 text-sm font-medium mb-1">Converted</p>
                                        <p className="text-3xl font-bold text-white">
                                            {stats?.referrals?.converted || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Additional Metrics Bar */}
                        <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/5">
                            <div className="text-center">
                                <p className="text-xs text-slate-500 mb-1">Top Channel</p>
                                <p className="text-lg font-bold text-slate-200">
                                    {stats?.metrics?.topChannel || 'N/A'}
                                </p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-slate-500 mb-1">Conversion Rate</p>
                                <p className="text-lg font-bold text-emerald-400">
                                    {conversionRate.toFixed(1)}%
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activities - Enhanced */}
                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-indigo-500/10 to-violet-500/10 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="relative bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 hover:border-white/20 transition-all duration-300 h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-lg">
                                <Activity className="w-5 h-5 text-blue-400" />
                            </div>
                            <h2 className="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                                Recent Activities
                            </h2>
                        </div>

                        <div className="space-y-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                            {stats?.recentActivities?.map((item, i) => (
                                <ActivityItem key={i} item={item} index={i} />
                            ))}
                            {(!stats?.recentActivities || stats.recentActivities.length === 0) && (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="p-4 bg-slate-800/50 rounded-full mb-3">
                                        <Calendar className="w-8 h-8 text-slate-600" />
                                    </div>
                                    <p className="text-slate-500 text-sm">No recent activities found</p>
                                    <p className="text-slate-600 text-xs mt-1">Activities will appear here</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="group relative bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6 hover:border-emerald-500/40 transition-all duration-300 text-left overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative flex items-center gap-4">
                        <div className="p-3 bg-emerald-500/20 rounded-xl group-hover:scale-110 transition-transform">
                            <Mail className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white mb-1">Create Campaign</h3>
                            <p className="text-xs text-slate-400">Launch a new marketing campaign</p>
                        </div>
                    </div>
                </button>

                <button className="group relative bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-2xl p-6 hover:border-blue-500/40 transition-all duration-300 text-left overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative flex items-center gap-4">
                        <div className="p-3 bg-blue-500/20 rounded-xl group-hover:scale-110 transition-transform">
                            <Users className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white mb-1">Manage Segments</h3>
                            <p className="text-xs text-slate-400">Organize customer segments</p>
                        </div>
                    </div>
                </button>

                <button className="group relative bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 rounded-2xl p-6 hover:border-violet-500/40 transition-all duration-300 text-left overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/0 to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative flex items-center gap-4">
                        <div className="p-3 bg-violet-500/20 rounded-xl group-hover:scale-110 transition-transform">
                            <Zap className="w-6 h-6 text-violet-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white mb-1">Setup Automation</h3>
                            <p className="text-xs text-slate-400">Configure automation rules</p>
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default MarketingDashboard;
