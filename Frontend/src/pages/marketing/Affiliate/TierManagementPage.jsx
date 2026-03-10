import React, { useState } from 'react';
import {
    Trophy,
    Plus,
    Trash2,
    Edit2,
    Save,
    X,
    ChevronRight,
    ArrowLeft,
    TrendingUp,
    Settings,
    Palette,
    DollarSign,
    Target
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    useAffiliateTiers,
    useCreateAffiliateTier,
    useUpdateAffiliateTier,
    useDeleteAffiliateTier
} from '../../../hooks/useMarketing';

const TierManagementPage = () => {
    const { data: tiers, isLoading } = useAffiliateTiers();
    const createTier = useCreateAffiliateTier();
    const updateTier = useUpdateAffiliateTier();
    const deleteTier = useDeleteAffiliateTier();

    const [editingTier, setEditingTier] = useState(null);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        commission_rate: 0,
        min_sales_threshold: 0,
        color_code: 'violet',
        description: ''
    });

    const handleSave = async () => {
        try {
            if (editingTier) {
                await updateTier.mutateAsync({ id: editingTier.tier_id, data: formData });
            } else {
                await createTier.mutateAsync(formData);
            }
            setEditingTier(null);
            setIsAdding(false);
            setFormData({ name: '', commission_rate: 0, min_sales_threshold: 0, color_code: 'violet', description: '' });
        } catch (err) {
            console.error(err);
        }
    };

    const startEdit = (tier) => {
        setEditingTier(tier);
        setFormData({
            name: tier.name,
            commission_rate: tier.commission_rate,
            min_sales_threshold: tier.min_sales_threshold,
            color_code: tier.color_code,
            description: tier.description
        });
        setIsAdding(false);
    };

    const colors = [
        { name: 'Violet', value: 'violet', bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/20' },
        { name: 'Emerald', value: 'emerald', bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/20' },
        { name: 'Amber', value: 'amber', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/20' },
        { name: 'Rose', value: 'rose', bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/20' },
        { name: 'Blue', value: 'blue', bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/20' },
        { name: 'Slate', value: 'slate', bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/20' },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-purple-600/10 to-fuchsia-600/10 rounded-3xl blur-3xl" />
                <div className="relative bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <Link to="/marketing/affiliates" className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
                                <ArrowLeft className="w-5 h-5 text-slate-400" />
                            </Link>
                            <div className="p-2 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-xl">
                                <Trophy className="w-6 h-6 text-violet-400" />
                            </div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-violet-100 to-fuchsia-100 bg-clip-text text-transparent">
                                Tier Management
                            </h1>
                        </div>
                        <p className="text-slate-400 text-lg ml-14 max-w-xl">
                            Define your performance tiers and incentive structures for the sales network.
                        </p>
                    </div>
                    <button
                        onClick={() => { setIsAdding(true); setEditingTier(null); }}
                        className="group relative px-8 py-4 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-2xl font-bold text-white shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 overflow-hidden shrink-0"
                    >
                        <span className="relative flex items-center gap-3 text-lg">
                            <Plus className="w-5 h-5" />
                            Create New Tier
                        </span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List Section */}
                <div className="lg:col-span-2 space-y-6">
                    {tiers?.map((tier) => {
                        const config = colors.find(c => c.value === tier.color_code) || colors[0];
                        return (
                            <div key={tier.tier_id} className="group relative bg-slate-900/40 border border-white/5 rounded-3xl p-6 hover:border-violet-500/30 transition-all duration-500">
                                <div className="flex items-center justify-between gap-6">
                                    <div className={`p-4 ${config.bg} rounded-2xl border ${config.border}`}>
                                        <Trophy className={`w-8 h-8 ${config.text}`} />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <h3 className="text-xl font-bold text-white group-hover:text-violet-300 transition-colors">
                                            {tier.name}
                                        </h3>
                                        <p className="text-sm text-slate-500 font-medium">
                                            {tier.description || 'No description provided.'}
                                        </p>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <div className="text-2xl font-black text-white">
                                            {tier.commission_rate}%
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Commission</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => startEdit(tier)}
                                            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => deleteTier.mutate(tier.tier_id)}
                                            className="p-3 bg-rose-500/5 hover:bg-rose-500/10 rounded-xl text-rose-500 transition-all"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2 text-xs text-slate-500">
                                            <Target className="w-4 h-4" />
                                            Required Sales: <span className="text-white font-bold">ETB {parseFloat(tier.min_sales_threshold).toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${config.text.replace('text', 'bg')}`} />
                                        <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{config.name} Theme</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {(!tiers || tiers.length === 0) && !isLoading && (
                        <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 border border-dashed border-white/10 rounded-3xl">
                            <Trophy className="w-12 h-12 text-slate-600 mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">No tiers defined</h3>
                            <p className="text-slate-500 text-center max-w-sm">
                                Create your first sales tier to start organizing your partners by performance.
                            </p>
                        </div>
                    )}
                </div>

                {/* Form Section */}
                {(isAdding || editingTier) && (
                    <div className="space-y-6 animate-in slide-in-from-right duration-500 sticky top-8">
                        <div className="bg-slate-900/60 backdrop-blur-xl border border-violet-500/20 rounded-3xl p-8 space-y-8">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                    <Settings className="w-6 h-6 text-violet-400" />
                                    {editingTier ? 'Edit Tier' : 'New Tier'}
                                </h2>
                                <button onClick={() => { setIsAdding(false); setEditingTier(null); }} className="text-slate-500 hover:text-white transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">Tier Name</label>
                                    <input
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                        placeholder="e.g. Platinum Founders"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Commission %</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={formData.commission_rate}
                                                onChange={e => setFormData({ ...formData, commission_rate: e.target.value })}
                                                className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                            />
                                            <DollarSign className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Sales Threshold</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={formData.min_sales_threshold}
                                                onChange={e => setFormData({ ...formData, min_sales_threshold: e.target.value })}
                                                className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                            />
                                            <TrendingUp className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                        <Palette className="w-4 h-4" />
                                        Brand Color
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {colors.map(c => (
                                            <button
                                                key={c.value}
                                                onClick={() => setFormData({ ...formData, color_code: c.value })}
                                                className={`w-10 h-10 rounded-lg transition-all ${c.bg} border ${formData.color_code === c.value ? 'ring-2 ring-offset-2 ring-offset-slate-950 ring-white' : 'border-white/5 opacity-50 hover:opacity-100 hover:scale-105'}`}
                                                title={c.name}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">Description</label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all resize-none"
                                        placeholder="Explain the perks or requirements..."
                                    />
                                </div>

                                <button
                                    onClick={handleSave}
                                    className="w-full py-4 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl shadow-lg shadow-violet-600/20 transition-all flex items-center justify-center gap-2"
                                >
                                    <Save className="w-5 h-5" />
                                    {editingTier ? 'Update Tier' : 'Save New Tier'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TierManagementPage;
