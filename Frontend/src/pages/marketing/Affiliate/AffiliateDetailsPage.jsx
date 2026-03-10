import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    TrendingUp,
    DollarSign,
    Target,
    Activity,
    Calendar,
    Settings,
    History,
    AlertCircle,
    CheckCircle2,
    Lock,
    Unlock,
    Plus,
    User,
    CreditCard,
    Loader2
} from 'lucide-react';
import { useAffiliateDetails, useCreateAffiliateRule } from '../../../hooks/useMarketing';

const AffiliateDetailsPage = () => {
    const { id } = useParams();
    const { data: affiliate, isLoading } = useAffiliateDetails(id);
    const [activeTab, setActiveTab] = useState('overview');

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
            </div>
        );
    }

    if (!affiliate) return <div>Affiliate not found</div>;

    const getTierConfig = (aff) => {
        if (aff.tier_name) {
            const color = aff.tier_color || 'violet';
            return {
                name: aff.tier_name,
                styles: `text-${color}-400 bg-${color}-400/10 border-${color}-400/20`
            };
        }
        return {
            name: aff.tier || 'Standard',
            styles: 'text-slate-400 bg-slate-400/10 border-slate-400/20'
        };
    };

    const tierConfig = getTierConfig(affiliate);

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header with Tier Badge */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <Link to="/marketing/affiliates" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors">
                        <ArrowLeft className="w-5 h-5 text-white" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold text-white">{affiliate.name}</h2>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black border tracking-widest uppercase ${tierConfig.styles}`}>
                                {tierConfig.name} TIER
                            </span>
                        </div>
                        <p className="text-slate-400 text-sm mt-1">{affiliate.organization || affiliate.type} Partner</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 transition-all border border-white/5">
                        Edit Entity
                    </button>
                    <button className="px-4 py-2 bg-violet-600 text-white text-xs font-bold rounded-xl hover:bg-violet-500 shadow-lg shadow-violet-500/20 transition-all">
                        Upgrade Tier
                    </button>
                </div>
            </div>

            {/* Elite Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatBox label="Total Sales Gen." value={`ETB ${parseFloat(affiliate.stats.total_sales_generated || 0).toLocaleString()}`} icon={Activity} color="violet" />
                <StatBox label="Total Accrued" value={`ETB ${parseFloat(affiliate.stats.total_accrued || 0).toLocaleString()}`} icon={DollarSign} color="emerald" />
                <StatBox label="Locked (Refund Window)" value={`ETB ${parseFloat(affiliate.stats.locked_amount || 0).toLocaleString()}`} icon={Lock} color="amber" />
                <StatBox label="Wallet Balance" value={`ETB ${parseFloat(affiliate.unlocked_balance || 0).toLocaleString()}`} icon={TrendingUp} color="blue" />
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-slate-900/60 border border-white/10 rounded-2xl w-fit">
                {['Overview', 'Commission Rules', 'History', 'Ledger'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase())}
                        className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === tab.toLowerCase()
                            ? 'bg-white/10 text-white shadow-lg'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            {/* Dynamic Profile Metadata */}
                            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <User className="w-5 h-5 text-violet-400" />
                                    Partner Profile: {affiliate.type}
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">General Info</p>
                                        <InfoItem label="Email" value={affiliate.contact_info?.email} />
                                        <InfoItem label="Phone" value={affiliate.contact_info?.phone} />
                                        <InfoItem label="Referral Code" value={affiliate.referral_code} />
                                    </div>
                                    <div className="space-y-4">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Type Specifics</p>
                                        {affiliate.type === 'Influencer' && (
                                            <div className="space-y-6">
                                                {affiliate.metadata?.social_links?.map((link, idx) => (
                                                    <div key={idx} className="p-4 bg-slate-950/30 rounded-2xl border border-white/5 space-y-2">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-[10px] font-black uppercase text-violet-400 tracking-tighter bg-violet-400/10 px-2 py-0.5 rounded">
                                                                {link.platform}
                                                            </span>
                                                            <span className="text-xs font-bold text-emerald-400">
                                                                {parseInt(link.followers)?.toLocaleString()} Followers
                                                            </span>
                                                        </div>
                                                        <p className="text-sm font-medium text-white">{link.handle}</p>
                                                    </div>
                                                ))}
                                                {(!affiliate.metadata?.social_links || affiliate.metadata.social_links.length === 0) && (
                                                    <p className="text-sm text-slate-400 italic">No social channels linked.</p>
                                                )}
                                            </div>
                                        )}
                                        {(affiliate.type === 'Designer' || affiliate.type === 'Contractor') && (
                                            <>
                                                <InfoItem label="Specialty" value={affiliate.metadata?.specialty} />
                                                <InfoItem label="Portfolio" value={affiliate.metadata?.portfolio_url} />
                                            </>
                                        )}
                                        {affiliate.type === 'Agent' && (
                                            <>
                                                <InfoItem label="Team Size" value={affiliate.metadata?.team_size} />
                                                <InfoItem label="Region" value={affiliate.metadata?.region} />
                                            </>
                                        )}
                                        {(affiliate.type === 'Shop' || affiliate.type === 'Reseller') && (
                                            <>
                                                <InfoItem label="Location" value={affiliate.metadata?.location} />
                                                <InfoItem label="Reg No / Tax ID" value={affiliate.metadata?.registration_no} />
                                            </>
                                        )}
                                        {affiliate.type === 'Individual' && (
                                            <p className="text-sm text-slate-400 italic">Individual profile. No additional business metadata.</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-8">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                                    Performance Analytics
                                </h3>
                                <div className="h-64 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl text-slate-600 bg-slate-950/20">
                                    <Activity className="w-12 h-12 mb-3 opacity-20" />
                                    <p className="text-sm font-medium opacity-50 px-8 text-center max-w-sm">
                                        Aggregated performance charts will appear here as more sales are attributed to this entity.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'commission rules' && (
                        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-bold text-white">Rule Hierarchy</h3>
                                <button className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-xl text-xs font-bold text-white transition-all shadow-lg shadow-violet-500/20">
                                    <Plus className="w-4 h-4" /> Define Rule
                                </button>
                            </div>
                            <div className="space-y-4">
                                {affiliate.rules.map(rule => (
                                    <div key={rule.rule_id} className="p-5 bg-slate-950/50 border border-white/5 rounded-2xl flex justify-between items-center group hover:border-violet-500/30 transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-violet-500/10 rounded-xl text-violet-400 group-hover:scale-110 transition-transform">
                                                <Settings className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-white font-bold">
                                                        {rule.commission_type} {rule.commission_type === 'Percentage' ? `${rule.rate}%` : `ETB ${rule.rate}`}
                                                    </p>
                                                    {rule.tier_id && <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md border border-white/5">{rule.tier_id} DEFAULT</span>}
                                                </div>
                                                <p className="text-xs text-slate-500">Effective since {new Date(rule.valid_from).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {rule.affiliate_id ? (
                                                <span className="text-[9px] font-black bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-1 rounded">ENTITY SPECIFIC</span>
                                            ) : (
                                                <span className="text-[9px] font-black bg-slate-800 text-slate-500 px-2 py-1 rounded">TIER RULE</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'ledger' && (
                        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-indigo-400" />
                                Financial Ledger
                            </h3>
                            <div className="overflow-hidden border border-white/5 rounded-2xl">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-slate-950/50 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5">
                                            <th className="px-6 py-4">Date</th>
                                            <th className="px-6 py-4">Type</th>
                                            <th className="px-6 py-4">Description</th>
                                            <th className="px-6 py-4 text-right">Amount</th>
                                            <th className="px-6 py-4 text-right">Balance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {affiliate.ledger?.map(entry => (
                                            <tr key={entry.entry_id} className="text-xs text-slate-300 hover:bg-white/5 transition-colors">
                                                <td className="px-6 py-4">{new Date(entry.created_at).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 font-bold">{entry.type}</td>
                                                <td className="px-6 py-4 text-slate-500">{entry.description}</td>
                                                <td className={`px-6 py-4 text-right font-bold ${entry.type === 'Credit' ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {entry.type === 'Credit' ? '+' : '-'} {entry.amount}
                                                </td>
                                                <td className="px-6 py-4 text-right text-white font-mono">{entry.balance_after}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {(!affiliate.ledger || affiliate.ledger.length === 0) && (
                                    <div className="py-20 text-center text-slate-600 italic text-sm">No ledger entries found. Unlocked commissions will appear here.</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="space-y-6">
                    {/* Exclusive Territory */}
                    <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 space-y-4">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Target className="w-5 h-5 text-violet-400" />
                            Territory
                        </h3>
                        <p className="text-sm text-slate-400">
                            {affiliate.territory || 'Unassigned / Global Partner'}
                        </p>
                    </div>

                    {/* Accounting & Risks */}
                    <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 space-y-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-amber-400" />
                            Risk Compliance
                        </h3>
                        <div className="space-y-4">
                            <ControlItem
                                icon={Lock}
                                label="Commissions Locked"
                                description="Auto-locked until refund window passes."
                                status="SYSTEM ENFORCED"
                            />
                            <ControlItem
                                icon={CheckCircle2}
                                label="Status"
                                description="Entity is active and generating sales."
                                status={affiliate.status.toUpperCase()}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const InfoItem = ({ label, value }) => (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
        <span className="text-xs text-slate-500 font-medium">{label}</span>
        <span className="text-xs text-white font-semibold">{value || 'N/A'}</span>
    </div>
);

const StatBox = ({ label, value, icon: Icon, color }) => (
    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 hover:scale-[1.02] transition-all group">
        <div className={`p-2 w-fit rounded-lg bg-${color}-500/10 mb-3 group-hover:scale-110 transition-transform`}>
            <Icon className={`w-4 h-4 text-${color}-400`} />
        </div>
        <p className="text-slate-500 text-[10px] mb-1 uppercase tracking-widest font-black">{label}</p>
        <p className="text-xl font-black text-white truncate">{value}</p>
    </div>
);

const ControlItem = ({ icon: Icon, label, description, status }) => (
    <div className="space-y-2">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-200 font-bold">{label}</span>
            </div>
            <span className="text-[9px] font-black text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase">{status}</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{description}</p>
    </div>
);

export default AffiliateDetailsPage;
