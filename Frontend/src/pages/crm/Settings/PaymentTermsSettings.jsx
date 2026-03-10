import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Check, X, DollarSign, AlertCircle, Clock, Percent, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import {
    usePaymentTerms,
    useCreatePaymentTerm,
    useUpdatePaymentTerm,
    useDeletePaymentTerm
} from './hooks/useTerms';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';

const PaymentTermsSettings = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [expandedTerm, setExpandedTerm] = useState(null);
    const [formData, setFormData] = useState({
        term_name: '',
        description: '',
        days: '',
        late_fee_percentage: 0,
        grace_period_days: 0,
        dispute_window_days: 0,
        is_active: true,
        is_default: false,
        milestones: []
    });
    const [alert, setAlert] = useState(null);

    const { data: terms, isLoading } = usePaymentTerms();
    const createMutation = useCreatePaymentTerm();
    const updateMutation = useUpdatePaymentTerm();
    const deleteMutation = useDeletePaymentTerm();

    const resetForm = () => {
        setFormData({
            term_name: '',
            description: '',
            days: '',
            late_fee_percentage: 0,
            grace_period_days: 0,
            dispute_window_days: 0,
            is_active: true,
            is_default: false,
            milestones: []
        });
        setEditingId(null);
    };

    const handleAdd = () => {
        resetForm();
        setIsAdding(true);
    };

    const handleEdit = (term) => {
        setFormData({
            term_name: term.term_name,
            description: term.description || '',
            days: term.days || '',
            late_fee_percentage: term.late_fee_percentage || 0,
            grace_period_days: term.grace_period_days || 0,
            dispute_window_days: term.dispute_window_days || 0,
            is_active: term.is_active,
            is_default: term.is_default,
            milestones: term.milestones || []
        });
        setEditingId(term.payment_term_id);
        setIsAdding(false);
    };

    const handleAddMilestone = () => {
        const totalPct = formData.milestones.reduce((sum, m) => sum + parseFloat(m.percentage || 0), 0);
        const remainingPct = Math.max(0, 100 - totalPct);

        setFormData({
            ...formData,
            milestones: [
                ...formData.milestones,
                {
                    milestone_name: '',
                    percentage: remainingPct > 0 ? remainingPct : 0,
                    days_offset: 0,
                    trigger_event: 'ORDER_DATE',
                    description: ''
                }
            ]
        });
    };

    const handleRemoveMilestone = (index) => {
        const newMilestones = [...formData.milestones];
        newMilestones.splice(index, 1);
        setFormData({ ...formData, milestones: newMilestones });
    };

    const handleUpdateMilestone = (index, field, value) => {
        const newMilestones = [...formData.milestones];
        newMilestones[index] = { ...newMilestones[index], [field]: value };
        setFormData({ ...formData, milestones: newMilestones });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (formData.milestones.length > 0) {
            const totalPct = formData.milestones.reduce((sum, m) => sum + parseFloat(m.percentage || 0), 0);
            if (Math.abs(totalPct - 100) > 0.01) {
                setAlert({ type: 'error', title: 'Invalid Milestones', message: `Total percentage must equal 100%. Current total: ${totalPct}%`, autoHide: 5000 });
                return;
            }
        }

        try {
            const data = {
                ...formData,
                days: formData.days ? parseInt(formData.days) : null,
                late_fee_percentage: parseFloat(formData.late_fee_percentage),
                grace_period_days: parseInt(formData.grace_period_days),
                dispute_window_days: parseInt(formData.dispute_window_days),
                milestones: formData.milestones.map(m => ({
                    ...m,
                    percentage: parseFloat(m.percentage),
                    days_offset: parseInt(m.days_offset)
                }))
            };

            if (editingId) {
                await updateMutation.mutateAsync({ id: editingId, data });
                setAlert({ type: 'success', title: 'Success', message: 'Payment term updated successfully', autoHide: 3000 });
            } else {
                await createMutation.mutateAsync(data);
                setAlert({ type: 'success', title: 'Success', message: 'Payment term created successfully', autoHide: 3000 });
            }
            resetForm();
            setIsAdding(false);
        } catch (error) {
            setAlert({ type: 'error', title: 'Error', message: error.response?.data?.message || 'Failed to save payment term', autoHide: 5000 });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this payment term?')) return;

        try {
            await deleteMutation.mutateAsync(id);
            setAlert({ type: 'success', title: 'Success', message: 'Payment term deleted successfully', autoHide: 3000 });
        } catch (error) {
            setAlert({ type: 'error', title: 'Error', message: error.response?.data?.message || 'Failed to delete payment term', autoHide: 5000 });
        }
    };

    if (isLoading) return <LoadingSpinner />;

    return (
        <div className="relative">
            {/* Gradient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 rounded-2xl blur-2xl opacity-10 dark:opacity-20"></div>

            <div className="relative backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg">
                            <DollarSign className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                                Simplified Payment Rules
                            </h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Define how and when you get paid</p>
                        </div>
                    </div>
                    <Button
                        variant="primary"
                        icon={Plus}
                        onClick={handleAdd}
                        className="px-4 py-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                        Add New Rule
                    </Button>
                </div>

                {/* Form */}
                {(isAdding || editingId) && (
                    <div className="mb-8 relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 rounded-xl blur-xl opacity-20"></div>
                        <form onSubmit={handleSubmit} className="relative backdrop-blur-sm bg-gradient-to-br from-emerald-50/80 to-teal-50/80 dark:from-gray-800/80 dark:to-gray-900/80 rounded-xl border border-emerald-200/50 dark:border-emerald-700/50 p-6 shadow-xl">
                            <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-400 mb-4 flex items-center gap-2">
                                <DollarSign size={20} />
                                {editingId ? 'Edit Payment Rule' : 'New Payment Rule'}
                            </h3>

                            {/* Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                        Rule Name *
                                    </label>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-2 italic">A clear name for this payment plan (e.g., Pay in Full, 3-Parts Plan)</p>
                                    <input
                                        type="text"
                                        value={formData.term_name}
                                        onChange={(e) => setFormData({ ...formData, term_name: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-gray-900 dark:text-white"
                                        placeholder="e.g., Net 30, 30/70 Plan"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                        Payment Due (Days)
                                    </label>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-2 italic">Standard days until payment is expected.</p>
                                    <input
                                        type="number"
                                        value={formData.days}
                                        onChange={(e) => setFormData({ ...formData, days: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-gray-900 dark:text-white"
                                        placeholder="e.g., 30"
                                        min="0"
                                    />
                                </div>
                            </div>

                            {/* Automation & Fees */}
                            <div className="bg-white/40 dark:bg-gray-900/40 rounded-xl p-4 border border-teal-100 dark:border-teal-900/50 mb-6">
                                <div className="mb-4">
                                    <h4 className="text-sm font-bold text-teal-700 dark:text-teal-400 mb-1 flex items-center gap-2 uppercase tracking-wider">
                                        <ShieldCheck size={16} />
                                        Automatic Penalty Rules
                                    </h4>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 italic">Settings to handle overdue payments and questioning invoices.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">
                                            Penalty Rate (%)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={formData.late_fee_percentage}
                                                onChange={(e) => setFormData({ ...formData, late_fee_percentage: e.target.value })}
                                                className="w-full pl-4 pr-8 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-emerald-500 transition-all"
                                                title="Daily/Monthly percentage added to late invoices"
                                            />
                                            <Percent size={14} className="absolute right-3 top-3 text-gray-400" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">
                                            Extra Wait Time (Days)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={formData.grace_period_days}
                                                onChange={(e) => setFormData({ ...formData, grace_period_days: e.target.value })}
                                                className="w-full pl-4 pr-12 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-emerald-500 transition-all"
                                                title="Extra days allowed before the penalty starts"
                                            />
                                            <span className="absolute right-3 top-2.5 text-xs text-gray-400">days</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">
                                            Questioning Time (Days)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={formData.dispute_window_days}
                                                onChange={(e) => setFormData({ ...formData, dispute_window_days: e.target.value })}
                                                className="w-full pl-4 pr-12 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-emerald-500 transition-all"
                                                title="Days allowed to report invoice issues"
                                            />
                                            <span className="absolute right-3 top-2.5 text-xs text-gray-400">days</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Milestones */}
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-1">
                                    <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2 uppercase tracking-wider">
                                        <Clock size={16} />
                                        Split Payment Plan (Installments)
                                    </h4>
                                    <button
                                        type="button"
                                        onClick={handleAddMilestone}
                                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 dark:bg-emerald-900/20 transition-all"
                                    >
                                        <Plus size={14} /> Add Installment
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-4 italic">Break the payment into parts based on specific events like Delivery or Order date.</p>

                                {formData.milestones.length === 0 ? (
                                    <div className="text-center py-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 text-sm">
                                        No splits added. The full amount will be due in "Payment Due (Days)".
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {formData.milestones.map((milestone, idx) => (
                                            <div key={idx} className="flex flex-wrap md:flex-nowrap items-end gap-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                                                <div className="flex-1 min-w-[150px]">
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Installment Name</label>
                                                    <input
                                                        type="text"
                                                        value={milestone.milestone_name}
                                                        onChange={(e) => handleUpdateMilestone(idx, 'milestone_name', e.target.value)}
                                                        className="w-full px-2 py-1.5 text-sm rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                                                        placeholder="e.g., Down Payment"
                                                        required
                                                    />
                                                </div>
                                                <div className="w-24">
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">% of Total</label>
                                                    <input
                                                        type="number"
                                                        value={milestone.percentage}
                                                        onChange={(e) => handleUpdateMilestone(idx, 'percentage', e.target.value)}
                                                        className="w-full px-2 py-1.5 text-sm rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                                                        required
                                                    />
                                                </div>
                                                <div className="w-24">
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Days After</label>
                                                    <input
                                                        type="number"
                                                        value={milestone.days_offset}
                                                        onChange={(e) => handleUpdateMilestone(idx, 'days_offset', e.target.value)}
                                                        className="w-full px-2 py-1.5 text-sm rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                                                        required
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-[120px]">
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">When to Start?</label>
                                                    <select
                                                        value={milestone.trigger_event}
                                                        onChange={(e) => handleUpdateMilestone(idx, 'trigger_event', e.target.value)}
                                                        className="w-full px-2 py-1.5 text-sm rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                                                    >
                                                        <option value="ORDER_DATE">Order Date</option>
                                                        <option value="DELIVERY_DATE">Delivery Date</option>
                                                        <option value="INVOICE_DATE">Invoice Date</option>
                                                    </select>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveMilestone(idx)}
                                                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                        <div className="flex justify-between items-center px-2 py-1">
                                            <span className={`text-xs font-bold ${Math.abs(formData.milestones.reduce((s, m) => s + parseFloat(m.percentage || 0), 0) - 100) < 0.01 ? 'text-emerald-600' : 'text-red-500'}`}>
                                                Sum of Split Parts: {formData.milestones.reduce((s, m) => s + parseFloat(m.percentage || 0), 0)}%
                                            </span>
                                            {Math.abs(formData.milestones.reduce((s, m) => s + parseFloat(m.percentage || 0), 0) - 100) > 0.01 && (
                                                <span className="text-[10px] text-red-400 italic font-medium">* Parts must add up to exactly 100%</span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    Notes / Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-gray-900 dark:text-white resize-none"
                                    rows="2"
                                    placeholder="Add any extra notes about this payment rule here..."
                                />
                            </div>

                            <div className="flex items-center gap-6 mb-8 bg-white/30 dark:bg-gray-900/30 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                                    />
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-emerald-600 transition-colors">Rule is Active</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_default}
                                        onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                                    />
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-emerald-600 transition-colors">Suggested by Default</span>
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => {
                                        resetForm();
                                        setIsAdding(false);
                                    }}
                                    className="px-6 py-2 rounded-xl text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={createMutation.isPending || updateMutation.isPending}
                                    className="px-8 py-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 text-white font-bold rounded-xl shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50"
                                >
                                    {editingId ? 'Save Changes' : 'Create Rule'}
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Terms List */}
                <div className="space-y-4">
                    {terms?.length === 0 ? (
                        <div className="text-center py-16 bg-white/50 dark:bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/30 mb-4 animate-pulse">
                                <DollarSign className="w-10 h-10 text-emerald-500" />
                            </div>
                            <h4 className="text-lg font-bold text-gray-900 dark:text-white">No Rules Defined</h4>
                            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mt-2 italic">
                                Ready to simplify your finances? Click "Add New Rule" to start.
                            </p>
                        </div>
                    ) : (
                        terms?.map((term) => (
                            <div
                                key={term.payment_term_id}
                                className={`relative group backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 rounded-2xl border ${expandedTerm === term.payment_term_id ? 'border-emerald-500 shadow-xl' : 'border-gray-200/50 dark:border-gray-700/50 shadow-md'} p-0 overflow-hidden transition-all duration-300`}
                            >
                                <div className="p-5 flex justify-between items-center bg-white/40 dark:bg-gray-900/40">
                                    <div className="flex-1 cursor-pointer" onClick={() => setExpandedTerm(expandedTerm === term.payment_term_id ? null : term.payment_term_id)}>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{term.term_name}</h3>
                                            {term.is_default && (
                                                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest bg-emerald-500 text-white rounded-full">
                                                    Default
                                                </span>
                                            )}
                                            {!term.is_active && (
                                                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400 rounded-full">
                                                    Inactive
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-medium">
                                            {term.days && (
                                                <span className="flex items-center gap-1">
                                                    <Clock size={12} className="text-emerald-500" />
                                                    {term.days} Days
                                                </span>
                                            )}
                                            {term.late_fee_percentage > 0 && (
                                                <span className="flex items-center gap-1 text-red-500">
                                                    <Percent size={12} />
                                                    {term.late_fee_percentage}% Late Fee
                                                </span>
                                            )}
                                            {term.milestones?.length > 0 && (
                                                <span className="flex items-center gap-1 text-purple-600">
                                                    <ShieldCheck size={12} />
                                                    {term.milestones.length} Milestones
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setExpandedTerm(expandedTerm === term.payment_term_id ? null : term.payment_term_id)}
                                            className="p-2 text-gray-400 hover:text-emerald-500 transition-colors"
                                        >
                                            {expandedTerm === term.payment_term_id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>
                                        <button
                                            onClick={() => handleEdit(term)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                                            title="Edit"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(term.payment_term_id)}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                {expandedTerm === term.payment_term_id && (
                                    <div className="p-5 border-t border-gray-100 dark:border-gray-700 bg-white/20 dark:bg-black/10 transition-all animate-in slide-in-from-top-2 duration-300">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div>
                                                <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1">
                                                    <ShieldCheck size={10} /> Automation Rules
                                                </h5>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Late Fee</span>
                                                        <span className="font-bold text-gray-900 dark:text-white">{term.late_fee_percentage || 0}%</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Grace Period</span>
                                                        <span className="font-bold text-gray-900 dark:text-white">{term.grace_period_days || 0} Days</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Dispute Window</span>
                                                        <span className="font-bold text-gray-900 dark:text-white">{term.dispute_window_days || 0} Days</span>
                                                    </div>
                                                    {term.description && (
                                                        <p className="mt-4 text-xs italic text-gray-500 dark:text-gray-400 leading-relaxed bg-white/50 dark:bg-black/20 p-2 rounded border border-gray-100 dark:border-gray-800">
                                                            {term.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div>
                                                <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1">
                                                    <Clock size={10} /> Payment Milestones
                                                </h5>
                                                {term.milestones?.length > 0 ? (
                                                    <div className="space-y-2">
                                                        {term.milestones.map((m, idx) => (
                                                            <div key={idx} className="flex items-center gap-3 p-2 bg-emerald-50/50 dark:bg-emerald-900/10 rounded border border-emerald-100/50 dark:border-emerald-800/30">
                                                                <div className="w-10 h-10 flex items-center justify-center font-bold text-emerald-600 bg-white dark:bg-gray-800 rounded-full text-xs shadow-sm">
                                                                    {Math.round(m.percentage)}%
                                                                </div>
                                                                <div className="flex-1">
                                                                    <div className="text-sm font-bold text-gray-800 dark:text-gray-200">{m.milestone_name}</div>
                                                                    <div className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                                                        {m.days_offset} days after {m.trigger_event.toLowerCase().replace('_', ' ')}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-xs text-gray-400 italic py-4 text-center bg-gray-50/50 dark:bg-black/10 rounded">
                                                        No split milestones defined.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
            {alert && <Alert {...alert} onClose={() => setAlert(null)} />}
        </div>
    );
};

export default PaymentTermsSettings;

