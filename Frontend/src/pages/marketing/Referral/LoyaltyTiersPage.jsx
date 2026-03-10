import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Trophy, ArrowLeft, Edit2, Plus, Info, Star } from 'lucide-react';
import { useLoyaltyTiers, useUpdateLoyaltyTier } from '../../../hooks/useMarketing';
import Button from '../../../components/ui/Button';

const LoyaltyTiersPage = () => {
    const navigate = useNavigate();
    const { data: tiers, isLoading } = useLoyaltyTiers();
    const updateTier = useUpdateLoyaltyTier();

    const [editingTier, setEditingTier] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        min_points: '',
        benefits: '',
        multiplier: '1.0'
    });

    const handleEdit = (tier) => {
        setEditingTier(tier);
        setFormData({
            name: tier.name,
            min_points: tier.min_points,
            benefits: tier.benefits || '',
            multiplier: tier.multiplier || '1.0'
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateTier.mutateAsync(formData);
            setEditingTier(null);
        } catch (error) {
            console.error('Failed to update tier:', error);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/marketing/referrals')}
                        className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Loyalty Tiers</h1>
                        <p className="text-slate-400 text-sm">Configure reward levels for your customers.</p>
                    </div>
                </div>
                <Button variant="solid" onClick={() => handleEdit({ name: '', min_points: 0, benefits: '', multiplier: 1.0 })}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Tier
                </Button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {tiers?.map((tier) => (
                        <div key={tier.name} className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-violet-500/30 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all">
                                <Trophy className="w-20 h-20 text-white" />
                            </div>

                            <div className="flex justify-between items-start mb-6">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <Star className={`w-4 h-4 ${tier.name === 'Gold' ? 'text-amber-400' :
                                                tier.name === 'Silver' ? 'text-slate-300' : 'text-orange-400'
                                            }`} />
                                        <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                                    </div>
                                    <p className="text-sm text-slate-400">Requires {tier.min_points} points</p>
                                </div>
                                <button
                                    onClick={() => handleEdit(tier)}
                                    className="p-2 hover:bg-white/10 rounded-lg text-slate-500 hover:text-white transition-all"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Point Multiplier</p>
                                    <p className="text-xl font-bold text-violet-400">{tier.multiplier}x</p>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Benefits</p>
                                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                                        {tier.benefits || 'No benefits defined.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div>
                    {editingTier ? (
                        <form onSubmit={handleSubmit} className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 sticky top-8 animate-in fade-in slide-in-from-right-4 duration-300">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                                {editingTier.name ? `Edit ${editingTier.name}` : 'Create Tier'}
                            </h2>
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Tier Name</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Min Points</label>
                                        <input
                                            required
                                            type="number"
                                            className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                            value={formData.min_points}
                                            onChange={(e) => setFormData({ ...formData, min_points: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Multiplier</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                            value={formData.multiplier}
                                            onChange={(e) => setFormData({ ...formData, multiplier: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Benefits</label>
                                    <textarea
                                        rows={4}
                                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                        value={formData.benefits}
                                        onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <Button variant="secondary" className="flex-1" onClick={() => setEditingTier(null)}>Cancel</Button>
                                <Button type="submit" variant="solid" className="flex-1">Save Tier</Button>
                            </div>
                        </form>
                    ) : (
                        <div className="bg-violet-600/10 border border-violet-500/20 rounded-2xl p-8 text-center space-y-4">
                            <div className="w-12 h-12 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center mx-auto mb-2">
                                <Info className="w-6 h-6" />
                            </div>
                            <h3 className="text-white font-bold">Tier Management</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                Define multiple tiers to incentivize customer loyalty. Customers are automatically moved to higher tiers as they earn more points.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoyaltyTiersPage;
