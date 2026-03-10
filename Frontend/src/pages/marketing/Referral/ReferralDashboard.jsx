import React from 'react';
import {
    Users,
    Trophy,
    Send,
    UserPlus,
    Coins,
    History,
    ArrowRight,
    Gift,
    Search,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useReferrals, useLoyaltySummary } from '../../../hooks/useMarketing';

const StatBox = ({ title, value, icon: Icon, color }) => (
    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="w-6 h-6" />
        </div>
        <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</p>
            <p className="text-xl font-bold text-white">{value}</p>
        </div>
    </div>
);

const ReferralDashboard = () => {
    const navigate = useNavigate();
    const { data: referrals, isLoading: loadingReferrals } = useReferrals();
    const { data: summary, isLoading: loadingSummary } = useLoyaltySummary();

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Referral & Loyalty</h1>
                    <p className="text-slate-400">Manage your advocacy program and rewards.</p>
                </div>
                <button
                    onClick={() => navigate('/marketing/referrals/invite')}
                    className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl font-bold text-white transition-all shadow-lg shadow-violet-500/20 flex items-center gap-2"
                >
                    <UserPlus className="w-4 h-4" />
                    Invite Customer
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatBox title="Total Referrals" value={referrals?.length || 0} icon={Users} color="bg-blue-500/10 text-blue-400" />
                <StatBox title="Successful Conversions" value={referrals?.filter(r => r.status === 'Converted').length || 0} icon={Trophy} color="bg-emerald-500/10 text-emerald-400" />
                <StatBox title="Loyalty Points Issued" value={summary?.points_issued?.toLocaleString() || 0} icon={Coins} color="bg-amber-500/10 text-amber-400" />
                <StatBox title="Active Advocates" value={summary?.active_advocates?.toLocaleString() || 0} icon={Send} color="bg-violet-500/10 text-violet-400" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-white">Recent Referrals</h2>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input type="text" placeholder="Search..." className="bg-slate-800/50 border border-white/10 rounded-lg pl-9 pr-4 py-1.5 text-sm" />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-white/5 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
                                        <th className="px-6 py-4">Referrer</th>
                                        <th className="px-6 py-4">Referred</th>
                                        <th className="px-6 py-4">Code</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {referrals?.map((ref, i) => (
                                        <tr key={i} className="hover:bg-white/5 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-white">{ref.referrer_name || `ID: ${ref.referrer_id}`}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-slate-400">{ref.referred_customer_id || 'Pending...'}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <code className="text-[10px] bg-slate-800 px-2 py-1 rounded text-violet-400 font-mono">{ref.referral_code}</code>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase ${ref.status === 'Converted' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'
                                                    }`}>
                                                    {ref.status === 'Converted' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                    {ref.status}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500">
                                                {new Date(ref.created_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                    {!referrals?.length && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-slate-500 italic">No referral data found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <Gift className="w-5 h-5 text-rose-400" />
                            Quick Rewards
                        </h2>
                        <div className="space-y-4">
                            <button
                                onClick={() => navigate('/marketing/referrals/issue-points')}
                                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 group"
                            >
                                <div className="text-left">
                                    <p className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">Issue Points</p>
                                    <p className="text-xs text-slate-500">Manual point adjustment</p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-700 group-hover:text-rose-400 transition-all" />
                            </button>
                            <button
                                onClick={() => navigate('/marketing/referrals/tiers')}
                                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 group"
                            >
                                <div className="text-left">
                                    <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">Setup Tier</p>
                                    <p className="text-xs text-slate-500">Tiered loyalty configuration</p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-700 group-hover:text-blue-400 transition-all" />
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ReferralDashboard;
