import React, { useState } from 'react';
import {
    ShieldCheck,
    AlertTriangle,
    TrendingUp,
    Settings,
    Plus,
    ArrowRight,
    Target,
    BarChart3,
    Activity,
    Lock,
    Unlock,
    Info,
    Search,
    Filter,
    ArrowUpRight,
    ArrowDownRight,
    LayoutDashboard
} from 'lucide-react';
import { useMarginRules, useCreateMarginRule, useUpdateMarginRule, useDeleteMarginRule } from '../../hooks/usePricing';
import PageWrapper from '../../components/ui/PageWrapper';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const MarginControlDashboard = () => {
    const { data: rules, isLoading } = useMarginRules();
    const createRule = useCreateMarginRule();
    const updateRule = useUpdateMarginRule();
    const deleteRule = useDeleteMarginRule();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRule, setEditingRule] = useState(null);
    const [form, setForm] = useState({
        name: '',
        target_type: 'Global',
        target_id: '',
        min_margin_percent: 20,
        ideal_margin_percent: 35,
        auto_approve: true,
        status: 'Active'
    });

    const handleOpenModal = (rule = null) => {
        if (rule) {
            setEditingRule(rule);
            setForm({
                name: rule.name,
                target_type: rule.target_type,
                target_id: rule.target_id || '',
                min_margin_percent: rule.min_margin_percent,
                ideal_margin_percent: rule.ideal_margin_percent,
                auto_approve: rule.auto_approve,
                status: rule.status
            });
        } else {
            setEditingRule(null);
            setForm({
                name: '',
                target_type: 'Global',
                target_id: '',
                min_margin_percent: 20,
                ideal_margin_percent: 35,
                auto_approve: true,
                status: 'Active'
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingRule) {
            updateRule.mutate({ ruleId: editingRule.rule_id, data: form });
        } else {
            createRule.mutate(form);
        }
        setIsModalOpen(false);
    };

    if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="lg" /></div>;

    const stats = [
        { label: 'Avg. Group Margin', value: '28.4%', trend: '+2.1%', icon: TrendingUp, color: 'text-emerald-400' },
        { label: 'Rules Active', value: rules?.length || 0, trend: 'Enforced', icon: ShieldCheck, color: 'text-violet-400' },
        { label: 'Approval Required', value: '12', trend: 'Last 7 days', icon: AlertTriangle, color: 'text-amber-400' },
        { label: 'Profit Protection', value: '$42.5k', trend: 'Active', icon: Lock, color: 'text-blue-400' },
    ];

    return (
        <PageWrapper>
            <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <div className="flex items-center gap-2 text-violet-400 mb-2">
                            <LayoutDashboard className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Strategy Management</span>
                        </div>
                        <h1 className="text-5xl font-bold text-white tracking-tighter">
                            Pricing & <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">Margin Control</span>
                        </h1>
                        <p className="text-slate-400 mt-2 max-w-xl italic">
                            The centralized "Brain" of your pricing strategy. Configure thresholds that automatically validate quote profitability.
                        </p>
                    </div>
                    <button
                        onClick={() => handleOpenModal()}
                        className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl text-white font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-all shadow-lg shadow-violet-500/20 active:scale-95"
                    >
                        <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
                        Create New Rule
                    </button>
                </div>

                {/* Scorecards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {stats.map((stat, i) => (
                        <div key={i} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl p-6 hover:border-violet-500/20 transition-all group overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                                <stat.icon className="w-16 h-16 text-white" />
                            </div>
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-2xl bg-slate-800 ${stat.color}`}>
                                    <stat.icon className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{stat.trend}</span>
                            </div>
                            <div className="text-3xl font-black text-white mb-1">{stat.value}</div>
                            <div className="text-xs text-slate-500 uppercase tracking-widest font-black">{stat.label}</div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Active Rules List */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Active Enforcement Rules</h3>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600">
                                <Filter className="w-3 h-3" /> Filter: All Targets
                            </div>
                        </div>

                        {rules?.map((rule) => (
                            <div key={rule.rule_id} className="group flex items-center justify-between p-6 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl hover:border-violet-500/30 transition-all">
                                <div className="flex items-center gap-6">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-colors ${rule.target_type === 'Global' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' :
                                            rule.target_type === 'Category' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                                                'bg-violet-500/10 border-violet-500/20 text-violet-400'
                                        }`}>
                                        {rule.target_type === 'Global' ? <Globe className="w-6 h-6" /> :
                                            rule.target_type === 'Category' ? <Tag className="w-6 h-6" /> :
                                                <Search className="w-6 h-6" />}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white text-lg">{rule.name}</h4>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] text-slate-400 font-black uppercase tracking-wider border border-white/5">
                                                {rule.target_type}
                                            </span>
                                            {rule.target_id && (
                                                <span className="text-xs font-mono text-slate-500">ID: {rule.target_id}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-12">
                                    <div className="text-right">
                                        <div className="text-2xl font-black text-white">{rule.min_margin_percent}%</div>
                                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-500">Min Threshold</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-black text-violet-400">{rule.ideal_margin_percent}%</div>
                                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-500">Ideal Goal</div>
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleOpenModal(rule)}
                                            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-2xl transition-all border border-white/5"
                                        >
                                            <Settings className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => { if (window.confirm('Delete this rule?')) deleteRule.mutate(rule.rule_id); }}
                                            className="p-3 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500/60 hover:text-rose-500 rounded-2xl transition-all border border-rose-500/10"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Insights & Actions */}
                    <div className="space-y-6">
                        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 space-y-6 overflow-hidden relative group">
                            <div className="absolute top-0 right-0 p-8 opacity-5 -rotate-12 translate-x-4 -translate-y-4">
                                <TrendingUp className="w-32 h-32 text-white" />
                            </div>
                            <div className="flex items-center gap-3">
                                <Activity className="w-5 h-5 text-indigo-400" />
                                <h3 className="font-bold text-white uppercase tracking-widest text-xs">Margin Monitoring</h3>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed italic border-l-2 border-indigo-500/30 pl-4">
                                "Quotes falling below the specified minimum margin are automatically flagged and routed to the Finance team for approval."
                            </p>
                            <div className="space-y-4 pt-4">
                                <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                                    <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase tracking-wider mb-1">
                                        <ShieldCheck className="w-3 h-3" /> System Health
                                    </div>
                                    <div className="text-white text-sm font-medium">92% of deals meet strategy</div>
                                </div>
                                <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                                    <div className="flex items-center gap-2 text-amber-400 text-[10px] font-black uppercase tracking-wider mb-1">
                                        <AlertTriangle className="w-3 h-3" /> Recent Violations
                                    </div>
                                    <div className="text-white text-sm font-medium">4 quotes flagged today</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-3xl p-8 text-white relative overflow-hidden group shadow-2xl shadow-indigo-500/20">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                                <Lock className="w-32 h-32" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Zero Margin Leakage</h3>
                            <p className="text-indigo-100 text-sm leading-relaxed mb-6 opacity-80">
                                Your ERP now connects manufacturing reality directly to sales decisions. No more emotional discounts.
                            </p>
                            <button className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-indigo-50 transition-colors shadow-lg">
                                View Audit Logs <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* MODAL */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
                        <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                            <div className="p-8 border-b border-white/5">
                                <h3 className="text-2xl font-bold text-white tracking-tight">
                                    {editingRule ? 'Edit Margin Rule' : 'New Profit Protection Rule'}
                                </h3>
                                <p className="text-slate-400 text-sm mt-1">Define how strictly the system validates quote profitability.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Rule Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="e.g., Standard Manufacturing Guardrail"
                                        className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-violet-500/50 transition-all"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Target Type</label>
                                        <select
                                            value={form.target_type}
                                            onChange={(e) => setForm({ ...form, target_type: e.target.value })}
                                            className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-violet-500/50 transition-all appearance-none"
                                        >
                                            <option value="Global">Global Policy</option>
                                            <option value="Category">Product Category</option>
                                            <option value="Product">Specific Product</option>
                                            <option value="CustomerGroup">Customer Tier</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Min Margin (%)</label>
                                        <input
                                            type="number"
                                            required
                                            value={form.min_margin_percent}
                                            onChange={(e) => setForm({ ...form, min_margin_percent: e.target.value })}
                                            className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-violet-500/50 transition-all"
                                        />
                                    </div>
                                </div>

                                {form.target_type !== 'Global' && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Target Identifier (ID/Name)</label>
                                        <input
                                            type="text"
                                            required
                                            value={form.target_id}
                                            onChange={(e) => setForm({ ...form, target_id: e.target.value })}
                                            placeholder="Enter ID or Category Name"
                                            className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-violet-500/50 transition-all"
                                        />
                                    </div>
                                )}

                                <div className="flex items-center gap-4 p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl">
                                    <div className="flex-1">
                                        <div className="text-xs font-bold text-white mb-1">Automatic Approval</div>
                                        <div className="text-[10px] text-slate-500 leading-normal italic">
                                            If the quote's calculated margin exceeds the minimum threshold, no managerial sign-off is needed.
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, auto_approve: !form.auto_approve })}
                                        className={`w-14 h-8 rounded-full transition-all relative ${form.auto_approve ? 'bg-violet-600' : 'bg-slate-800'}`}
                                    >
                                        <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-all shadow-md ${form.auto_approve ? 'left-7' : 'left-1'}`} />
                                    </button>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="flex-1 px-8 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl text-slate-400 font-bold tracking-widest text-[10px] uppercase transition-all"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl text-white font-black tracking-widest text-[10px] uppercase hover:scale-105 transition-all shadow-lg active:scale-95"
                                    >
                                        {editingRule ? 'Update Policy' : 'Activate Policy'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </PageWrapper>
    );
};

export default MarginControlDashboard;

// Helper Icons
const Globe = (props) => <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>;
const Trash2 = (props) => <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>;
