import React, { useState } from 'react';
import {
    Users,
    UserPlus,
    Search,
    Filter,
    MoreVertical,
    TrendingUp,
    DollarSign,
    Target,
    ShieldCheck,
    Loader2,
    Calendar,
    ArrowUpRight,
    ExternalLink,
    Briefcase,
    Building2,
    Store,
    Smartphone,
    PenTool,
    HardHat,
    Repeat,
    Trophy
} from 'lucide-react';
import { useAffiliates, useAffiliateGlobalStats, useCreateAffiliate, useUpdateAffiliate } from '../../../hooks/useMarketing';
import { Link } from 'react-router-dom';

const AffiliateListPage = () => {
    const { data: affiliates, isLoading: loadingAffiliates } = useAffiliates();
    const { data: globalStats, isLoading: loadingStats } = useAffiliateGlobalStats();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');

    const isLoading = loadingAffiliates || loadingStats;

    const filteredAffiliates = affiliates?.filter(a => {
        const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.organization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.referral_code.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'All' || a.type === filterType;
        return matchesSearch && matchesType;
    });

    const typeIcons = {
        'Individual': UserPlus,
        'Shop': Store,
        'Designer': PenTool,
        'Contractor': HardHat,
        'Agent': Briefcase,
        'Influencer': Smartphone,
        'Reseller': Repeat
    };

    const getTierConfig = (affiliate) => {
        if (affiliate.tier_name) {
            const color = affiliate.tier_color || 'violet';
            return {
                name: affiliate.tier_name,
                styles: `text-${color}-400 bg-${color}-400/10 border-${color}-400/20`
            };
        }
        // Fallback for legacy data/deleted tiers
        return {
            name: affiliate.tier || 'Standard',
            styles: 'text-slate-400 bg-slate-400/10 border-slate-400/20'
        };
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-violet-500 animate-spin" />
                <p className="text-slate-400">Loading your partners...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-purple-600/10 to-fuchsia-600/10 rounded-3xl blur-3xl" />
                <div className="relative bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-xl">
                                <Users className="w-6 h-6 text-violet-400" />
                            </div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-violet-100 to-fuchsia-100 bg-clip-text text-transparent">
                                Affiliate Partners
                            </h1>
                        </div>
                        <p className="text-slate-400 text-lg ml-14 max-w-xl">
                            Manage your sales-driven partners and monitor their commission-based performance.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Link to="/marketing/affiliates/tiers">
                            <button className="px-6 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-slate-300 hover:text-white transition-all flex items-center gap-2">
                                <Trophy className="w-5 h-5" />
                                Tier Settings
                            </button>
                        </Link>
                        <Link to="/marketing/affiliates/new">
                            <button className="group relative px-8 py-4 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-2xl font-bold text-white shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 overflow-hidden shrink-0">
                                <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                <span className="relative flex items-center gap-3 text-lg">
                                    <UserPlus className="w-5 h-5" />
                                    Onboard New Partner
                                </span>
                            </button>
                        </Link>
                    </div>

                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-violet-500/30 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-violet-500/10 rounded-xl">
                            <Users className="w-6 h-6 text-violet-400" />
                        </div>
                    </div>
                    <h3 className="text-slate-400 text-sm font-medium mb-1">Total Active Partners</h3>
                    <p className="text-3xl font-bold text-white tracking-tight">{globalStats?.total_partners || 0}</p>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-emerald-500/30 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-emerald-500/10 rounded-xl">
                            <DollarSign className="w-6 h-6 text-emerald-400" />
                        </div>
                    </div>
                    <h3 className="text-slate-400 text-sm font-medium mb-1">Total Payouts (MTD)</h3>
                    <p className="text-3xl font-bold text-white tracking-tight">ETB {globalStats?.total_paid?.toLocaleString() || 0}</p>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-blue-500/30 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl">
                            <Target className="w-6 h-6 text-blue-400" />
                        </div>
                    </div>
                    <h3 className="text-slate-400 text-sm font-medium mb-1">Conversion Rate</h3>
                    <p className="text-3xl font-bold text-white tracking-tight">{globalStats?.conversion_rate?.toFixed(1) || 0}%</p>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:max-w-md group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search partners, codes, organizations..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-900/60 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 ring-violet-500/40 focus:border-violet-500 transition-all outline-none"
                    />
                </div>
                <div className="flex gap-2 p-1 bg-slate-900/60 border border-white/10 rounded-2xl overflow-x-auto whitespace-nowrap scrollbar-hide [mask-image:linear-gradient(to_right,white_85%,transparent)] md:[mask-image:none]">
                    {['All', 'Individual', 'Shop', 'Designer', 'Contractor', 'Agent', 'Influencer', 'Reseller'].map(type => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${filterType === type
                                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* partners Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
                {filteredAffiliates?.map((affiliate) => {
                    const Icon = typeIcons[affiliate.type] || UserPlus;
                    const isSuspended = affiliate.status === 'Suspended';
                    const isPending = affiliate.status === 'Pending';
                    const tierConfig = getTierConfig(affiliate);

                    return (
                        <div
                            key={affiliate.affiliate_id}
                            className={`group relative h-full bg-slate-900/40 border ${isSuspended ? 'border-rose-500/20' : 'border-white/5'} rounded-3xl p-6 hover:border-violet-500/30 transition-all duration-500 flex flex-col`}
                        >
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-xl group-hover:scale-110 transition-transform duration-500 border border-white/5">
                                        <Icon className="w-8 h-8 text-violet-400" />
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${isSuspended ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                            isPending ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                            }`}>
                                            {affiliate.status}
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black border uppercase tracking-tighter ${tierConfig.styles}`}>
                                            {tierConfig.name}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex-1 space-y-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-violet-300 transition-colors">
                                            {affiliate.name}
                                        </h3>
                                        <div className="flex items-center gap-2 text-slate-500 text-sm">
                                            {affiliate.organization ? (
                                                <><Building2 className="w-4 h-4" /> {affiliate.organization}</>
                                            ) : (
                                                <><UserPlus className="w-4 h-4" /> Individual Partner</>
                                            )}
                                        </div>
                                    </div>

                                    <div className="bg-slate-950/50 rounded-2xl p-4 border border-white/5 space-y-3">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500">Partner Code</span>
                                            <span className="font-mono font-bold text-violet-400 bg-violet-400/10 px-2 py-0.5 rounded uppercase">{affiliate.referral_code}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500">Sales Gen.</span>
                                            <span className="font-bold text-white">ETB {parseFloat(affiliate.total_sales_generated).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500">Earned Comm.</span>
                                            <span className="font-bold text-emerald-400">ETB {parseFloat(affiliate.total_commission_earned).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-white/5 flex gap-3">
                                    <Link
                                        to={`/marketing/affiliates/${affiliate.affiliate_id}`}
                                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-semibold text-white transition-all group/btn"
                                    >
                                        View Details
                                        <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                                    </Link>
                                    <button className="p-3 bg-violet-600/20 border border-violet-500/30 rounded-xl hover:bg-violet-600/30 text-violet-400 transition-all">
                                        <MoreVertical className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Decorative gradient corner */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-500/10 to-transparent blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-tr-3xl" />
                        </div>
                    );
                })}
            </div>
            {filteredAffiliates?.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 border border-dashed border-white/10 rounded-3xl">
                    <div className="p-6 bg-slate-800/50 rounded-full mb-4">
                        <Users className="w-12 h-12 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No partners found</h3>
                    <p className="text-slate-500 text-center max-w-sm">
                        Change your search or filters, or onboard a new partner to expand your reach.
                    </p>
                </div>
            )}
        </div>
    );
};

export default AffiliateListPage;
