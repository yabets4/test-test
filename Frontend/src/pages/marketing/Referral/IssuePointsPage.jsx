import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coins, History, ArrowLeft, Search, PlusCircle, User, Calendar } from 'lucide-react';
import { useCustomers } from '../../crm/hooks/useCustomers';
import { useAllLoyaltyTransactions, useIssuePoints } from '../../../hooks/useMarketing';
import Button from '../../../components/ui/Button';

const IssuePointsPage = () => {
    const navigate = useNavigate();
    const { data: customersResponse } = useCustomers();
    const customers = customersResponse?.data || [];
    const { data: transactions, isLoading: loadingDocs } = useAllLoyaltyTransactions();
    const issuePoints = useIssuePoints();

    const [formData, setFormData] = useState({
        customer_id: '',
        points: '',
        type: 'Earned',
        reference_type: 'Manual',
        reason: ''
    });

    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await issuePoints.mutateAsync({
                customer_id: formData.customer_id,
                points: parseInt(formData.points),
                type: formData.type,
                reference_type: formData.reference_type,
                reference_id: null // Manual adjustment doesn't have a ref id
            });
            setFormData({
                customer_id: '',
                points: '',
                type: 'Earned',
                reference_type: 'Manual',
                reason: ''
            });
        } catch (error) {
            console.error('Failed to issue points:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4 mb-2">
                <button
                    onClick={() => navigate('/marketing/referrals')}
                    className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-white">Loyalty Points</h1>
                    <p className="text-slate-400 text-sm">Issue or deduct points manually for customers.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <form onSubmit={handleSubmit} className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 sticky top-8">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <PlusCircle className="w-5 h-5 text-emerald-400" />
                            Issue Points
                        </h2>

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Customer</label>
                                <select
                                    required
                                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                    value={formData.customer_id}
                                    onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                                >
                                    <option value="">Choose a customer...</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Action</label>
                                    <select
                                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="Earned">Credit (+)</option>
                                        <option value="Redeemed">Debit (-)</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Points</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                        value={formData.points}
                                        onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Reason (Optional)</label>
                                <textarea
                                    rows={3}
                                    className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:ring-2 ring-emerald-500/50"
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                />
                            </div>
                        </div>

                        <Button type="submit" variant="solid" className="w-full" disabled={isSaving}>
                            {isSaving ? 'Processing...' : 'Apply Points'}
                        </Button>
                    </form>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <History className="w-5 h-5 text-violet-400" />
                                Transaction Audit Log
                            </h2>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input type="text" placeholder="Search..." className="bg-slate-800/50 border border-white/10 rounded-lg pl-9 pr-4 py-1.5 text-sm" />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-white/5 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Points</th>
                                        <th className="px-6 py-4">Type</th>
                                        <th className="px-6 py-4">Reference</th>
                                        <th className="px-6 py-4">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {transactions?.map((t, i) => (
                                        <tr key={i} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                                        <User className="w-4 h-4 text-slate-400" />
                                                    </div>
                                                    <span className="text-sm text-white font-medium">{t.customer_name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={`text-sm font-bold ${t.type === 'Earned' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                    {t.type === 'Earned' ? '+' : '-'}{t.points}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase">{t.type}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-xs text-slate-400">{t.reference_type}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-slate-500">
                                                    <Calendar className="w-3 h-3" />
                                                    <span className="text-xs">{new Date(t.created_at).toLocaleDateString()}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {!transactions?.length && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-slate-500 italic">No transactions found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IssuePointsPage;
