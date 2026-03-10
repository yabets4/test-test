import React, { useState } from 'react';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Calendar,
    Target,
    BarChart3,
    Edit,
    Trash2,
    CheckCircle2,
    Clock,
    AlertCircle, Megaphone
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCampaigns, useCreateCampaign, useDeleteCampaign, useExecuteCampaign } from '../../../hooks/useMarketing';

const CampaignListPage = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const { data: campaigns, isLoading } = useCampaigns();
    const deleteMutation = useDeleteCampaign();
    const executeMutation = useExecuteCampaign();

    const handleBroadcast = async (id) => {
        if (window.confirm('Are you sure you want to launch this broadcast to all segment members?')) {
            try {
                const res = await executeMutation.mutateAsync(id);
                alert(`Broadcast successful! Sent to ${res.recipients} recipients.`);
            } catch (err) {
                alert(`Broadcast failed: ${err.message}`);
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'active': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            case 'draft': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
            case 'paused': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 'completed': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
        }
    };

    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'active': return <CheckCircle2 className="w-3 h-3" />;
            case 'draft': return <Clock className="w-3 h-3" />;
            case 'paused': return <AlertCircle className="w-3 h-3" />;
            case 'completed': return <BarChart3 className="w-3 h-3" />;
            default: return <Clock className="w-3 h-3" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Campaign Management</h1>
                    <p className="text-slate-400">Create and monitor your marketing campaigns.</p>
                </div>
                <button
                    onClick={() => navigate('/marketing/campaigns/create')}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-600 rounded-lg text-white font-medium hover:scale-105 transition-all shadow-lg shadow-violet-500/20"
                >
                    <Plus className="w-4 h-4" />
                    Create Campaign
                </button>
            </div>

            {/* Filters */}
            <div className="flex gap-4 items-center bg-slate-900/40 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search campaigns..."
                        className="w-full bg-slate-800/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 ring-violet-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-sm text-slate-300 hover:bg-slate-800">
                    <Filter className="w-4 h-4" />
                    More Filters
                </button>
            </div>

            {/* Campaign Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-64 bg-slate-900/40 animate-pulse rounded-2xl border border-white/5" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {campaigns?.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map((campaign) => (
                        <div key={campaign.campaign_id} className="group bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-violet-500/50 transition-all duration-300 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 flex gap-2">
                                {campaign.status === 'Active' && (
                                    <button
                                        onClick={() => handleBroadcast(campaign.campaign_id)}
                                        className="p-2 bg-violet-600/20 hover:bg-violet-600 rounded-lg transition-all text-violet-400 hover:text-white"
                                        title="Launch Broadcast"
                                    >
                                        <Megaphone className="w-4 h-4" />
                                    </button>
                                )}
                                <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-500 hover:text-white">
                                    <MoreVertical className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex items-center gap-3 mb-4">
                                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(campaign.status)}`}>
                                    {getStatusIcon(campaign.status)}
                                    {campaign.status}
                                </div>
                                <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wider bg-white/5 px-2 py-1 rounded-full">
                                    {campaign.type}
                                </div>
                            </div>

                            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-violet-400 transition-colors">
                                {campaign.name}
                            </h3>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>{new Date(campaign.start_date).toLocaleDateString()} - {campaign.end_date ? new Date(campaign.end_date).toLocaleDateString() : 'Ongoing'}</span>
                                </div>
                                <div className="flex items-center justify-between text-[11px]">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Target className="w-3.5 h-3.5" />
                                        <span>Budget: ${parseFloat(campaign.budget).toLocaleString()}</span>
                                    </div>
                                    {Number(campaign.actual_revenue) > 0 && (
                                        <div className="text-emerald-400 font-bold">
                                            ROI: {Math.round((campaign.actual_revenue / campaign.budget) * 100)}%
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                                <div className="flex -space-x-2">
                                    {(Array.isArray(campaign.channels) ? campaign.channels : JSON.parse(campaign.channels || '[]')).map((channel, i) => (
                                        <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-violet-400 uppercase" title={channel}>
                                            {channel[0]}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => navigate(`/marketing/campaigns/edit/${campaign.campaign_id}`)}
                                        className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all shadow-sm"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (window.confirm('Are you sure you want to delete this campaign?')) {
                                                deleteMutation.mutate(campaign.campaign_id);
                                            }
                                        }}
                                        className="p-2 hover:bg-rose-500/10 rounded-lg text-slate-500 hover:text-rose-400 transition-all shadow-sm"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {campaigns?.length === 0 && (
                        <div className="col-span-full py-12 text-center bg-slate-900/20 rounded-2xl border border-dashed border-white/10">
                            <Megaphone className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-white font-bold">No campaigns found</h3>
                            <p className="text-slate-500 text-sm mt-1">Start by creating your first marketing campaign.</p>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="mt-6 text-violet-400 font-medium hover:text-violet-300 transition-colors"
                            >
                                + Create Campaign
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CampaignListPage;
