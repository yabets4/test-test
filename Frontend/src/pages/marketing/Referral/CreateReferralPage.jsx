import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Gift, ArrowLeft, Coins, CheckCircle2 } from 'lucide-react';
import { useCustomers } from '../../crm/hooks/useCustomers';
import { useCreateReferral } from '../../../hooks/useMarketing';
import Button from '../../../components/ui/Button';

const CreateReferralPage = () => {
    const navigate = useNavigate();
    const { data: customersResponse, isLoading: loadingCustomers } = useCustomers();
    const customers = customersResponse?.data || [];
    const createReferral = useCreateReferral();

    const [formData, setFormData] = useState({
        referrer_id: '',
        reward_type: 'Points',
        reward_value: '50',
        referral_code: ''
    });

    const [isSaving, setIsSaving] = useState(false);

    const generateCode = (customerId) => {
        if (!customerId) return '';
        const customer = customers.find(c => c.id === parseInt(customerId));
        const prefix = customer?.customer_id || 'REF';
        const random = Math.floor(1000 + Math.random() * 9000);
        return `${prefix}-${random}`;
    };

    const handleFieldChange = (name, value) => {
        setFormData(prev => {
            const updated = { ...prev, [name]: value };
            if (name === 'referrer_id' && !prev.referral_code) {
                updated.referral_code = generateCode(value);
            }
            return updated;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await createReferral.mutateAsync({
                referrer_id: formData.referrer_id,
                reward_type: formData.reward_type,
                reward_value: parseFloat(formData.reward_value),
                referral_code: formData.referral_code,
                status: 'Pending'
            });
            navigate('/marketing/referrals');
        } catch (error) {
            console.error('Failed to create referral:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4 mb-2">
                <button
                    onClick={() => navigate('/marketing/referrals')}
                    className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-white">Invite Customer</h1>
                    <p className="text-slate-400 text-sm">Create a new referral link for a customer.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <form onSubmit={handleSubmit} className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Select Referrer</label>
                                <select
                                    required
                                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-violet-500/50 transition-all"
                                    value={formData.referrer_id}
                                    onChange={(e) => handleFieldChange('referrer_id', e.target.value)}
                                >
                                    <option value="">Choose a customer...</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.name} ({c.customer_id})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Referral Code</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Auto-generated or custom..."
                                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-violet-500/50 transition-all"
                                    value={formData.referral_code}
                                    onChange={(e) => handleFieldChange('referral_code', e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Reward Type</label>
                                    <select
                                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-violet-500/50 transition-all"
                                        value={formData.reward_type}
                                        onChange={(e) => handleFieldChange('reward_type', e.target.value)}
                                    >
                                        <option value="Points">Loyalty Points</option>
                                        <option value="Discount">Fixed Discount</option>
                                        <option value="Cash">Cash Credit</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Reward Value</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 ring-violet-500/50 transition-all"
                                        value={formData.reward_value}
                                        onChange={(e) => handleFieldChange('reward_value', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 flex justify-end gap-3">
                            <Button variant="secondary" onClick={() => navigate('/marketing/referrals')}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="solid" disabled={isSaving}>
                                {isSaving ? 'Saving...' : 'Create Invitation'}
                            </Button>
                        </div>
                    </form>
                </div>

                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-violet-600/20 to-blue-600/20 border border-violet-500/20 rounded-2xl p-6">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Gift className="w-4 h-4 text-violet-400" />
                            How it works
                        </h3>
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">1</div>
                                <p className="text-xs text-slate-400 leading-relaxed">Select an existing customer to be the advocate.</p>
                            </div>
                            <div className="flex gap-3">
                                <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">2</div>
                                <p className="text-xs text-slate-400 leading-relaxed">Share the unique referral code with the customer.</p>
                            </div>
                            <div className="flex gap-3">
                                <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">3</div>
                                <p className="text-xs text-slate-400 leading-relaxed">When a new lead uses this code, the advocate earns points!</p>
                            </div>
                        </div>
                    </div>

                    {formData.referrer_id && (
                        <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-6 space-y-4">
                            <h3 className="text-sm font-bold text-white">Preview Reward</h3>
                            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
                                <Coins className="w-8 h-8 text-amber-400" />
                                <div>
                                    <p className="text-xl font-bold text-white">+{formData.reward_value}</p>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{formData.reward_type}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-bold uppercase">
                                <CheckCircle2 className="w-3 h-3" />
                                Ready to invite
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CreateReferralPage;
