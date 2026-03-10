import React from 'react';
import { useTikTokCampaigns } from '../../../hooks/useTikTokAds';
import { Loader2, TrendingUp, DollarSign, Target, Calendar, Video } from 'lucide-react';

const TikTokCampaigns = () => {
    const { data: campaigns, isLoading } = useTikTokCampaigns();

    if (isLoading) return (
        <div className="flex justify-center items-center p-20">
            <div className="relative">
                <Loader2 className="animate-spin w-12 h-12 text-pink-500" />
                <div className="absolute inset-0 animate-ping">
                    <Loader2 className="w-12 h-12 text-pink-300 opacity-20" />
                </div>
            </div>
        </div>
    );

    const campaignsList = Array.isArray(campaigns) ? campaigns : [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="text-3xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        TikTok Campaigns
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                        {campaignsList.length} active {campaignsList.length === 1 ? 'campaign' : 'campaigns'}
                    </p>
                </div>
            </div>

            {/* Campaigns Grid */}
            {campaignsList.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 p-20 text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-pink-500/10 to-purple-500/10 mb-6">
                        <Video className="w-10 h-10 text-pink-500" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">No campaigns yet</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                        Launch your first TikTok campaign to reach millions with short-form video content
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {campaignsList.map(c => (
                        <div key={c.campaign_id} className="group relative">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                            <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 hover:shadow-2xl transition-all duration-300 overflow-hidden">
                                {/* Background Decoration */}
                                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-pink-500/5 to-purple-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>

                                <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                                    {/* Campaign Info */}
                                    <div className="lg:col-span-5 space-y-3">
                                        <div className="flex items-start gap-3">
                                            <div className="w-3 h-3 rounded-full bg-pink-500 animate-pulse mt-1.5"></div>
                                            <div className="flex-1">
                                                <h4 className="text-xl font-black text-gray-900 dark:text-white group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
                                                    {c.name}
                                                </h4>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${c.status === 'Active'
                                                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                                            : 'bg-gray-500/10 text-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-500/30'
                                                        }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${c.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'}`}></span>
                                                        {c.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Metrics */}
                                    <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <MetricBox
                                            icon={<Target className="w-4 h-4" />}
                                            label="Objective"
                                            value={c.objective}
                                            color="text-pink-600 dark:text-pink-400"
                                            bgColor="bg-pink-500/10"
                                        />
                                        <MetricBox
                                            icon={<DollarSign className="w-4 h-4" />}
                                            label="Budget"
                                            value={`$${c.budget_amount}/${c.budget_type}`}
                                            color="text-emerald-600 dark:text-emerald-400"
                                            bgColor="bg-emerald-500/10"
                                        />
                                        <MetricBox
                                            icon={<TrendingUp className="w-4 h-4" />}
                                            label="Spend"
                                            value={`$${c.spend || 0}`}
                                            color="text-purple-600 dark:text-purple-400"
                                            bgColor="bg-purple-500/10"
                                        />
                                        <MetricBox
                                            icon={<Calendar className="w-4 h-4" />}
                                            label="Type"
                                            value={c.budget_type}
                                            color="text-orange-600 dark:text-orange-400"
                                            bgColor="bg-orange-500/10"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const MetricBox = ({ icon, label, value, color, bgColor }) => (
    <div className={`${bgColor} rounded-2xl p-4 border border-gray-100 dark:border-gray-700/50 hover:scale-105 transition-transform duration-300`}>
        <div className="flex items-center gap-2 mb-2">
            <div className={color}>
                {icon}
            </div>
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</span>
        </div>
        <p className={`text-sm font-black ${color} truncate`}>{value}</p>
    </div>
);

export default TikTokCampaigns;
