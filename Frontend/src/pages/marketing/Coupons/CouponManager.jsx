import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Ticket,
    Plus,
    Search,
    Trash2,
    Calendar,
    Clock,
    CheckCircle2,
    XCircle,
    Copy,
    Power
} from 'lucide-react';
import { useCoupons, useUpdateCoupon, useDeleteCoupon } from '../../../hooks/useMarketing';

const CouponManager = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const { data: coupons, isLoading } = useCoupons();
    const updateCoupon = useUpdateCoupon();
    const deleteCoupon = useDeleteCoupon();

    const getDiscountDisplay = (coupon) => {
        if (coupon.discount_type === 'Percentage') return `${coupon.discount_value}% OFF`;
        return `$${coupon.discount_value} OFF`;
    };

    const isExpired = (expiry) => {
        if (!expiry) return false;
        return new Date(expiry) < new Date();
    };

    const isSoldOut = (coupon) => {
        return coupon.usage_limit && (coupon.used_count || 0) >= coupon.usage_limit;
    };

    const getStatusParams = (coupon) => {
        if (!coupon.is_active) return { color: 'bg-slate-500/10 text-slate-400', icon: <Power className="w-3 h-3" />, text: 'Inactive' };
        if (isSoldOut(coupon)) return { color: 'bg-amber-500/10 text-amber-500', icon: <XCircle className="w-3 h-3" />, text: 'Limit Reached' };
        if (isExpired(coupon.valid_until)) return { color: 'bg-rose-500/10 text-rose-500', icon: <Clock className="w-3 h-3" />, text: 'Expired' };
        return { color: 'bg-emerald-500/10 text-emerald-500', icon: <CheckCircle2 className="w-3 h-3" />, text: 'Active' };
    };

    const handleDeactivate = (coupon) => {
        if (window.confirm(`Are you sure you want to ${coupon.is_active ? 'deactivate' : 'activate'} this coupon?`)) {
            updateCoupon.mutate({
                id: coupon.coupon_id,
                data: { is_active: !coupon.is_active }
            });
        }
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this coupon?')) {
            deleteCoupon.mutate(id);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Promotion & Coupons</h1>
                    <p className="text-slate-400">Create discount codes and track their usage.</p>
                </div>
                <button
                    onClick={() => navigate('/marketing/coupons/create')}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-600 rounded-lg text-white font-medium hover:scale-105 transition-all shadow-lg shadow-violet-500/20"
                >
                    <Plus className="w-4 h-4" />
                    New Coupon
                </button>
            </div>

            <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search coupon codes..."
                        className="w-full bg-slate-800/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 ring-violet-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-48 bg-slate-900/40 animate-pulse rounded-2xl border border-white/5" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {coupons?.filter(c => c.code.toLowerCase().includes(searchTerm.toLowerCase())).map((coupon) => {
                        const status = getStatusParams(coupon);
                        return (
                            <div key={coupon.coupon_id} className={`relative group bg-slate-900/40 backdrop-blur-xl border ${!coupon.is_active ? 'border-slate-800 opacity-75' : 'border-white/10'} rounded-2xl p-6 hover:border-violet-500/50 transition-all`}>
                                {/* Ticket edge effect */}
                                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-8 bg-slate-950 rounded-full border border-white/10" />
                                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-8 bg-slate-950 rounded-full border border-white/10" />

                                <div className="flex justify-between items-start mb-4">
                                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${status.color}`}>
                                        {status.icon}
                                        {status.text}
                                    </div>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => handleDeactivate(coupon)}
                                            className={`p-1.5 rounded-lg transition-colors ${coupon.is_active ? 'text-emerald-500 hover:bg-emerald-500/10' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                                            title={coupon.is_active ? "Deactivate Coupon" : "Activate Coupon"}
                                        >
                                            <Power className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(coupon.coupon_id)}
                                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                                            title="Delete Coupon"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="text-center mb-6">
                                    <div className="inline-flex items-center gap-2 bg-white/5 border border-dashed border-white/20 px-4 py-2 rounded-lg mb-2 relative group/code">
                                        <span className="text-xl font-mono font-bold text-white tracking-widest uppercase">{coupon.code}</span>
                                        <Copy className="w-3 h-3 text-slate-500 group-hover/code:text-violet-400 cursor-pointer" />
                                    </div>
                                    <h3 className={`text-2xl font-black bg-gradient-to-r ${coupon.is_active ? 'from-violet-400 to-blue-400' : 'from-slate-500 to-slate-400'} bg-clip-text text-transparent`}>
                                        {getDiscountDisplay(coupon)}
                                    </h3>
                                </div>

                                <div className="space-y-4 border-t border-white/5 pt-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Usage</span>
                                            <span className="text-slate-300 font-medium">
                                                {coupon.used_count || 0} / {coupon.usage_limit || '∞'}
                                            </span>
                                        </div>
                                        {/* Usage Progress Bar */}
                                        {coupon.usage_limit ? (
                                            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${(coupon.used_count / coupon.usage_limit) >= 1 ? 'bg-rose-500' :
                                                        (coupon.used_count / coupon.usage_limit) >= 0.8 ? 'bg-amber-500' : 'bg-emerald-500'
                                                        }`}
                                                    style={{ width: `${Math.min(((coupon.used_count || 0) / coupon.usage_limit) * 100, 100)}%` }}
                                                />
                                            </div>
                                        ) : (
                                            <div className="h-1.5 w-full bg-emerald-500/20 rounded-full overflow-hidden">
                                                <div className="h-full bg-emerald-500/40 w-full animate-pulse" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Valid Until</span>
                                        <span className="text-slate-300 font-medium">{coupon.valid_until ? new Date(coupon.valid_until).toLocaleDateString() : 'Forever'}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {coupons?.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-slate-900/20 rounded-2xl border border-dashed border-white/10">
                            <Ticket className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-white font-bold text-xl uppercase tracking-tighter">No active promotions</h3>
                            <p className="text-slate-500 mt-2">Create exclusive discount codes to drive more sales.</p>
                            <button className="mt-8 px-8 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold transition-all">
                                Generate First Coupon
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CouponManager;
