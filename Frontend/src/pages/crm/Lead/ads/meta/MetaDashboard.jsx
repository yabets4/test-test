import React from 'react';
import { useMetaCampaigns, useSyncMeta } from '../../../hooks/useMetaAds';
import { Loader2, RefreshCw, DollarSign, MousePointer, Eye, TrendingUp, Activity, Zap } from 'lucide-react';

const MetaDashboard = () => {
    const { data: campaigns, isLoading } = useMetaCampaigns();
    const syncMutation = useSyncMeta();

    if (isLoading) return (
        <div className="flex justify-center items-center p-20">
            <div className="relative">
                <Loader2 className="animate-spin w-12 h-12 text-blue-500" />
                <div className="absolute inset-0 animate-ping">
                    <Loader2 className="w-12 h-12 text-blue-300 opacity-20" />
                </div>
            </div>
        </div>
    );

    // Aggregate Metrics
    const campaignsList = Array.isArray(campaigns) ? campaigns : [];
    const metrics = campaignsList.reduce((acc, camp) => {
        const spend = parseFloat(camp.spend || 0);
        const imps = parseInt(camp.impressions || 0);
        const clicks = parseInt(camp.clicks || 0);
        return {
            spend: acc.spend + spend,
            impressions: acc.impressions + imps,
            clicks: acc.clicks + clicks
        };
    }, { spend: 0, impressions: 0, clicks: 0 });

    const ctr = metrics.impressions > 0 ? ((metrics.clicks / metrics.impressions) * 100).toFixed(2) : 0;

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
                        <Activity className="w-8 h-8 text-blue-600" />
                        Performance Overview
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Real-time campaign analytics and insights</p>
                </div>
                <button
                    onClick={() => syncMutation.mutate()}
                    disabled={syncMutation.isPending}
                    className="group relative flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-2xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5"
                >
                    <RefreshCw className={`w-5 h-5 ${syncMutation.isPending ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                    <span className="font-bold">Sync Data</span>
                    <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                </button>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <MetricCard
                    title="Total Spend"
                    value={`$${metrics.spend.toFixed(2)}`}
                    icon={<DollarSign className="w-6 h-6" />}
                    gradient="from-emerald-500 to-teal-600"
                    iconBg="bg-emerald-500/10"
                    iconColor="text-emerald-600"
                    trend="+12.5%"
                />
                <MetricCard
                    title="Impressions"
                    value={metrics.impressions.toLocaleString()}
                    icon={<Eye className="w-6 h-6" />}
                    gradient="from-blue-500 to-indigo-600"
                    iconBg="bg-blue-500/10"
                    iconColor="text-blue-600"
                    trend="+8.3%"
                />
                <MetricCard
                    title="Clicks"
                    value={metrics.clicks.toLocaleString()}
                    icon={<MousePointer className="w-6 h-6" />}
                    gradient="from-purple-500 to-pink-600"
                    iconBg="bg-purple-500/10"
                    iconColor="text-purple-600"
                    trend="+15.7%"
                />
                <MetricCard
                    title="Click Rate"
                    value={`${ctr}%`}
                    icon={<TrendingUp className="w-6 h-6" />}
                    gradient="from-orange-500 to-red-600"
                    iconBg="bg-orange-500/10"
                    iconColor="text-orange-600"
                    trend="+3.2%"
                />
            </div>

            {/* Campaign Activity Table */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Table Header */}
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-750 px-8 py-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/10 rounded-xl">
                                <Zap className="w-5 h-5 text-blue-600" />
                            </div>
                            <h4 className="text-xl font-black text-gray-900 dark:text-white">Recent Campaign Activity</h4>
                        </div>
                    </div>

                    {/* Table Content */}
                    <div className="p-8">
                        {campaignsList.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 mb-4">
                                    <Activity className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-gray-500 dark:text-gray-400 font-medium">No active campaigns found</p>
                                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Launch your first campaign to see analytics here</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-100 dark:border-gray-700">
                                            <th className="text-left pb-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                                            <th className="text-left pb-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                            <th className="text-left pb-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Spend</th>
                                            <th className="text-left pb-4 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">ROAS</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                        {campaignsList.slice(0, 5).map(c => (
                                            <tr key={c.campaign_id} className="group hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                                                <td className="py-4 pr-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                                                        <span className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{c.name}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 pr-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${c.status === 'Active'
                                                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                                        : 'bg-gray-500/10 text-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-500/30'
                                                        }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${c.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'}`}></span>
                                                        {c.status}
                                                    </span>
                                                </td>
                                                <td className="py-4 pr-4">
                                                    <span className="font-black text-gray-900 dark:text-white">${c.spend || 0}</span>
                                                </td>
                                                <td className="py-4">
                                                    <span className="font-black text-purple-600 dark:text-purple-400">{c.roas || '-'}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, icon, gradient, iconBg, iconColor, trend }) => (
    <div className="group relative">
        <div className={`absolute -inset-0.5 bg-gradient-to-r ${gradient} rounded-2xl opacity-0 group-hover:opacity-20 blur transition duration-500`}></div>
        <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 ${iconBg} rounded-xl ${iconColor} group-hover:scale-110 transition-transform duration-300`}>
                    {icon}
                </div>
                {trend && (
                    <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">
                        <TrendingUp className="w-3 h-3" />
                        {trend}
                    </div>
                )}
            </div>
            <div>
                <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">{title}</p>
                <h4 className="text-3xl font-black text-gray-900 dark:text-white">{value}</h4>
            </div>
            <div className={`absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-br ${gradient} opacity-5 rounded-full group-hover:scale-150 transition-transform duration-700`}></div>
        </div>
    </div>
);

export default MetaDashboard;
