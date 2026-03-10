import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Ticket,
    ArrowLeft,
    Save,
    Calendar,
    Settings,
    Percent,
    DollarSign,
    CheckCircle2
} from 'lucide-react';
import { useCreateCoupon } from '../../../hooks/useMarketing';

const CreateCouponPage = () => {
    const navigate = useNavigate();
    const createCoupon = useCreateCoupon();
    const [formData, setFormData] = useState({
        code: '',
        discount_type: 'Percentage',
        discount_value: '',
        valid_from: '',
        valid_until: '',
        usage_limit: '',
        min_purchase_amount: '',
        is_active: true
    });

    const validateForm = () => {
        const now = new Date();
        now.setHours(0, 0, 0, 0); // Reset time part for date comparison

        if (new Date(formData.valid_from) < now) {
            alert("Start date cannot be in the past.");
            return false;
        }

        if (new Date(formData.valid_until) <= new Date(formData.valid_from)) {
            alert("End date must be after start date.");
            return false;
        }

        if (parseFloat(formData.discount_value) <= 0) {
            alert("Discount value must be greater than 0.");
            return false;
        }

        if (formData.discount_type === 'Percentage' && parseFloat(formData.discount_value) > 99) {
            alert("Percentage discount cannot exceed 99%.");
            return false;
        }

        if (formData.min_purchase_amount && parseFloat(formData.min_purchase_amount) < 0) {
            alert("Minimum purchase amount cannot be negative.");
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            await createCoupon.mutateAsync(formData);
            navigate('/marketing/coupons');
        } catch (err) {
            console.error('Failed to create coupon:', err);
            alert("Failed to create coupon: " + err.message);
        }
    };


    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
                onClick={() => navigate('/marketing/coupons')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Coupons
            </button>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-emerald-600 rounded-xl">
                            <Ticket className="w-6 h-6 text-white" />
                        </div>
                        Create New Coupon
                    </h1>
                    <p className="text-slate-400 mt-2 text-lg">Define discounts and usage rules for your promotion.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-8 shadow-2xl">
                        <div className="space-y-4">
                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Coupon Code</span>
                                <input
                                    type="text"
                                    required
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white font-mono uppercase tracking-widest focus:ring-2 ring-emerald-500/50 outline-none transition-all"
                                    placeholder="e.g. SUMMER26"
                                    value={formData.code}
                                    onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                />
                            </label>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Type</span>
                                    <div className="flex bg-slate-950/50 p-1 rounded-xl border border-white/5">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, discount_type: 'Percentage' })}
                                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${formData.discount_type === 'Percentage'
                                                ? 'bg-emerald-600 text-white'
                                                : 'text-slate-500 hover:text-white'
                                                }`}
                                        >
                                            <Percent className="w-4 h-4" />
                                            Percentage
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, discount_type: 'Fixed' })}
                                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${formData.discount_type === 'Fixed'
                                                ? 'bg-emerald-600 text-white'
                                                : 'text-slate-500 hover:text-white'
                                                }`}
                                        >
                                            <DollarSign className="w-4 h-4" />
                                            Fixed
                                        </button>
                                    </div>
                                </div>
                                <label className="block">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Value</span>
                                    <input
                                        type="number"
                                        required
                                        className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 ring-emerald-500/50 outline-none"
                                        placeholder={formData.discount_type === 'Percentage' ? 'e.g. 10' : 'e.g. 50.00'}
                                        value={formData.discount_value}
                                        onChange={e => setFormData({ ...formData, discount_value: e.target.value })}
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Settings className="w-4 h-4 text-emerald-400" />
                                Usage Limits
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <label className="block group/help">
                                    <div className="flex items-center gap-1.5 mb-1.5">
                                        <span className="text-xs text-slate-500">Global Usage Limit</span>
                                        <div className="relative">
                                            <div className="p-1 rounded-full hover:bg-white/10 cursor-help transition-colors">
                                                <span className="text-[10px] font-bold text-slate-500 border border-slate-600 rounded-full w-3.5 h-3.5 flex items-center justify-center">?</span>
                                            </div>
                                            {/* Tooltip */}
                                            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 p-2 bg-slate-900 border border-white/10 rounded-lg text-[10px] text-slate-300 shadow-xl opacity-0 invisible group-hover/help:opacity-100 group-hover/help:visible transition-all z-10 pointer-events-none">
                                                Total number of times this coupon can be redeemed by ALL customers combined.
                                                <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 bg-slate-900 border-r border-b border-white/10 rotate-45 transform -translate-y-1"></div>
                                            </div>
                                        </div>
                                    </div>
                                    <input
                                        type="number"
                                        min="1"
                                        className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 ring-emerald-500/50 outline-none"
                                        placeholder="No limit"
                                        value={formData.usage_limit}
                                        onChange={e => setFormData({ ...formData, usage_limit: e.target.value })}
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-xs text-slate-500">Min Purchase Amount ($)</span>
                                    <input
                                        type="number"
                                        className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 ring-emerald-500/50 outline-none"
                                        placeholder="0.00"
                                        value={formData.min_purchase_amount}
                                        onChange={e => setFormData({ ...formData, min_purchase_amount: e.target.value })}
                                    />
                                </label>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-emerald-400 mb-2">
                                <Calendar className="w-5 h-5" />
                                <span className="text-sm font-bold uppercase tracking-widest">Validity</span>
                            </div>
                            <label className="block">
                                <span className="text-xs text-slate-500">Starts On</span>
                                <input
                                    type="date"
                                    required
                                    className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 ring-emerald-500/50 outline-none"
                                    value={formData.valid_from}
                                    onChange={e => setFormData({ ...formData, valid_from: e.target.value })}
                                />
                            </label>
                            <label className="block">
                                <span className="text-xs text-slate-500">Expires On</span>
                                <input
                                    type="date"
                                    required
                                    className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 ring-emerald-500/50 outline-none"
                                    value={formData.valid_until}
                                    onChange={e => setFormData({ ...formData, valid_until: e.target.value })}
                                />
                            </label>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={createCoupon.isPending}
                        className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-emerald-500/30 disabled:opacity-50"
                    >
                        {createCoupon.isPending ? 'Creating...' : <><Save className="w-5 h-5" /> Generate Coupon</>}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/marketing/coupons')}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-sm font-medium transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateCouponPage;
