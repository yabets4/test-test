import React, { useState } from 'react';
import { Plus, Edit, Trash2, Truck, Package, Clock, ShieldCheck, AlertCircle, ChevronDown, ChevronUp, RefreshCw, Scale } from 'lucide-react';
import {
    useDeliveryTerms,
    useCreateDeliveryTerm,
    useUpdateDeliveryTerm,
    useDeleteDeliveryTerm
} from './hooks/useTerms';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';

const DeliveryTermsSettings = () => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [expandedTerm, setExpandedTerm] = useState(null);
    const [formData, setFormData] = useState({
        term_code: '',
        term_name: '',
        description: '',
        lead_time_days: 0,
        partial_delivery_allowed: true,
        min_fill_rate_percentage: 100,
        delay_penalty_percentage: 0,
        claim_window_days: 7,
        is_active: true,
        is_default: false
    });
    const [alert, setAlert] = useState(null);

    const { data: terms, isLoading } = useDeliveryTerms();
    const createMutation = useCreateDeliveryTerm();
    const updateMutation = useUpdateDeliveryTerm();
    const deleteMutation = useDeleteDeliveryTerm();

    const resetForm = () => {
        setFormData({
            term_code: '',
            term_name: '',
            description: '',
            lead_time_days: 0,
            partial_delivery_allowed: true,
            min_fill_rate_percentage: 100,
            delay_penalty_percentage: 0,
            claim_window_days: 7,
            is_active: true,
            is_default: false
        });
        setEditingId(null);
    };

    const handleAdd = () => {
        resetForm();
        setIsAdding(true);
    };

    const handleEdit = (term) => {
        setFormData({
            term_code: term.term_code,
            term_name: term.term_name,
            description: term.description || '',
            lead_time_days: term.lead_time_days || 0,
            partial_delivery_allowed: term.partial_delivery_allowed,
            min_fill_rate_percentage: term.min_fill_rate_percentage || 100,
            delay_penalty_percentage: term.delay_penalty_percentage || 0,
            claim_window_days: term.claim_window_days || 7,
            is_active: term.is_active,
            is_default: term.is_default
        });
        setEditingId(term.delivery_term_id);
        setIsAdding(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = {
                ...formData,
                lead_time_days: parseInt(formData.lead_time_days),
                min_fill_rate_percentage: parseFloat(formData.min_fill_rate_percentage),
                delay_penalty_percentage: parseFloat(formData.delay_penalty_percentage),
                claim_window_days: parseInt(formData.claim_window_days)
            };

            if (editingId) {
                await updateMutation.mutateAsync({ id: editingId, data });
                setAlert({ type: 'success', title: 'Success', message: 'Delivery term updated successfully', autoHide: 3000 });
            } else {
                await createMutation.mutateAsync(data);
                setAlert({ type: 'success', title: 'Success', message: 'Delivery term created successfully', autoHide: 3000 });
            }
            resetForm();
            setIsAdding(false);
        } catch (error) {
            setAlert({ type: 'error', title: 'Error', message: error.response?.data?.message || 'Failed to save delivery term', autoHide: 5000 });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this delivery term?')) return;

        try {
            await deleteMutation.mutateAsync(id);
            setAlert({ type: 'success', title: 'Success', message: 'Delivery term deleted successfully', autoHide: 3000 });
        } catch (error) {
            setAlert({ type: 'error', title: 'Error', message: error.response?.data?.message || 'Failed to delete delivery term', autoHide: 5000 });
        }
    };

    if (isLoading) return <LoadingSpinner />;

    return (
        <div className="relative">
            {/* Gradient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 rounded-2xl blur-2xl opacity-10 dark:opacity-20"></div>

            <div className="relative backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                            <Truck className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                Simplified Shipping Rules
                            </h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Define how you ship and handle delays</p>
                        </div>
                    </div>
                    <Button
                        variant="primary"
                        icon={Plus}
                        onClick={handleAdd}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                        Add New Rule
                    </Button>
                </div>

                {/* Form */}
                {(isAdding || editingId) && (
                    <div className="mb-8 relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500 rounded-xl blur-xl opacity-20"></div>
                        <form onSubmit={handleSubmit} className="relative backdrop-blur-sm bg-gradient-to-br from-blue-50/80 to-indigo-50/80 dark:from-gray-800/80 dark:to-gray-900/80 rounded-xl border border-blue-200/50 dark:border-blue-700/50 p-6 shadow-xl">
                            <h3 className="text-lg font-bold text-blue-800 dark:text-blue-400 mb-4 flex items-center gap-2">
                                <Package size={20} />
                                {editingId ? 'Edit Shipping Rule' : 'New Shipping Rule'}
                            </h3>

                            {/* Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                        Shipping Code *
                                    </label>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-2 italic">International shortcode (e.g., FOB, EXW, CIF)</p>
                                    <input
                                        type="text"
                                        value={formData.term_code}
                                        onChange={(e) => setFormData({ ...formData, term_code: e.target.value.toUpperCase() })}
                                        className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 dark:text-white font-mono"
                                        placeholder="e.g., EXW"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                        Rule Name *
                                    </label>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-2 italic">A clear name for this shipping plan.</p>
                                    <input
                                        type="text"
                                        value={formData.term_name}
                                        onChange={(e) => setFormData({ ...formData, term_name: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 dark:text-white"
                                        placeholder="e.g., Local Delivery"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Shipping Logic */}
                            <div className="bg-white/40 dark:bg-gray-900/40 rounded-xl p-4 border border-blue-100 dark:border-blue-900/50 mb-6">
                                <div className="mb-4">
                                    <h4 className="text-sm font-bold text-blue-700 dark:text-blue-400 mb-1 flex items-center gap-2 uppercase tracking-wider">
                                        <RefreshCw size={16} />
                                        Scheduling & Availability
                                    </h4>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 italic">Rules for when to ship and how to handle split orders.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">
                                            Shipping Time (Days)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={formData.lead_time_days}
                                                onChange={(e) => setFormData({ ...formData, lead_time_days: e.target.value })}
                                                className="w-full pl-4 pr-12 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-blue-500 transition-all"
                                                min="0"
                                                title="Expected days from order to dispatch"
                                            />
                                            <Clock size={14} className="absolute right-3 top-3 text-gray-400" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">
                                            Order Completion (%)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.1"
                                                value={formData.min_fill_rate_percentage}
                                                onChange={(e) => setFormData({ ...formData, min_fill_rate_percentage: e.target.value })}
                                                className="w-full pl-4 pr-8 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-blue-500 transition-all"
                                                min="0"
                                                max="100"
                                                title="Ship only if at least this much of the order is ready"
                                            />
                                            <Scale size={14} className="absolute right-3 top-3 text-gray-400" />
                                        </div>
                                    </div>
                                    <div className="flex flex-col justify-end pb-2">
                                        <label className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={formData.partial_delivery_allowed}
                                                onChange={(e) => setFormData({ ...formData, partial_delivery_allowed: e.target.checked })}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                                            />
                                            <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-blue-600 transition-colors">
                                                Allow Partial Shipping?
                                            </span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Claims & Penalties */}
                            <div className="bg-white/40 dark:bg-gray-900/40 rounded-xl p-4 border border-purple-100 dark:border-purple-900/50 mb-6">
                                <div className="mb-4">
                                    <h4 className="text-sm font-bold text-purple-700 dark:text-purple-400 mb-1 flex items-center gap-2 uppercase tracking-wider">
                                        <ShieldCheck size={16} />
                                        Penalties & Protections
                                    </h4>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 italic">How to handle late deliveries and damaged items.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">
                                            Late Penalty (% per Day)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={formData.delay_penalty_percentage}
                                                onChange={(e) => setFormData({ ...formData, delay_penalty_percentage: e.target.value })}
                                                className="w-full pl-4 pr-12 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-blue-500 transition-all"
                                                min="0"
                                                title="Daily percentage paid back for late arrivals"
                                            />
                                            <span className="absolute right-3 top-2.5 text-xs text-gray-400">%</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">
                                            Issue Reporting Period (Days)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={formData.claim_window_days}
                                                onChange={(e) => setFormData({ ...formData, claim_window_days: e.target.value })}
                                                className="w-full pl-4 pr-12 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-blue-500 transition-all"
                                                min="0"
                                                title="Days after delivery allowed to report issues"
                                            />
                                            <span className="absolute right-3 top-2.5 text-xs text-gray-400">days</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    Notes / Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 dark:text-white resize-none"
                                    rows="2"
                                    placeholder="Add any extra notes about this shipping rule here..."
                                />
                            </div>

                            <div className="flex items-center gap-6 mb-8 bg-white/30 dark:bg-gray-900/30 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                                    />
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-blue-600 transition-colors">Rule is Active</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_default}
                                        onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                                    />
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-blue-600 transition-colors">Suggested by Default</span>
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
                                    className="px-8 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-50"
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
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-900/30 mb-4 animate-pulse">
                                <Truck className="w-10 h-10 text-blue-500" />
                            </div>
                            <h4 className="text-lg font-bold text-gray-900 dark:text-white">No Delivery Terms Yet</h4>
                            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mt-2 italic">
                                Define how goods are delivered and how delays are handled.
                            </p>
                        </div>
                    ) : (
                        terms?.map((term) => (
                            <div
                                key={term.delivery_term_id}
                                className={`relative group backdrop-blur-sm bg-white/60 dark:bg-gray-800/60 rounded-2xl border ${expandedTerm === term.delivery_term_id ? 'border-blue-500 shadow-xl' : 'border-gray-200/50 dark:border-gray-700/50 shadow-md'} p-0 overflow-hidden transition-all duration-300`}
                            >
                                <div className="p-5 flex justify-between items-center bg-white/40 dark:bg-gray-900/40">
                                    <div className="flex-1 cursor-pointer" onClick={() => setExpandedTerm(expandedTerm === term.delivery_term_id ? null : term.delivery_term_id)}>
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="px-2 py-1 text-xs font-black font-mono bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded">
                                                {term.term_code}
                                            </span>
                                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{term.term_name}</h3>
                                            {term.is_default && (
                                                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest bg-blue-500 text-white rounded-full">
                                                    Default
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-medium mt-1">
                                            <span className="flex items-center gap-1">
                                                <Clock size={12} className="text-blue-500" />
                                                {term.lead_time_days || 0} Lead Days
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Scale size={12} className="text-indigo-500" />
                                                {term.min_fill_rate_percentage}% Min Fill
                                            </span>
                                            {term.delay_penalty_percentage > 0 && (
                                                <span className="flex items-center gap-1 text-purple-600">
                                                    <ShieldCheck size={12} />
                                                    {term.delay_penalty_percentage}% Penalty/Day
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setExpandedTerm(expandedTerm === term.delivery_term_id ? null : term.delivery_term_id)}
                                            className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                                        >
                                            {expandedTerm === term.delivery_term_id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>
                                        <button
                                            onClick={() => handleEdit(term)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                                            title="Edit"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(term.delivery_term_id)}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                {expandedTerm === term.delivery_term_id && (
                                    <div className="p-5 border-t border-gray-100 dark:border-gray-700 bg-white/20 dark:bg-black/10 transition-all animate-in slide-in-from-top-2 duration-300">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div>
                                                <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1">
                                                    <RefreshCw size={10} /> Shipping Logic
                                                </h5>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Lead Time</span>
                                                        <span className="font-bold text-gray-900 dark:text-white">{term.lead_time_days || 0} Days</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Min. Fill Rate</span>
                                                        <span className="font-bold text-gray-900 dark:text-white">{term.min_fill_rate_percentage || 100}%</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Partial Shipments</span>
                                                        <span className={`font-bold ${term.partial_delivery_allowed ? 'text-emerald-500' : 'text-red-500'}`}>
                                                            {term.partial_delivery_allowed ? 'Allowed' : 'Blocked'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1">
                                                    <ShieldCheck size={10} /> Claims & Protection
                                                </h5>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Delay Penalty</span>
                                                        <span className="font-bold text-red-500">{term.delay_penalty_percentage || 0}% / Day</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-500">Claim Window</span>
                                                        <span className="font-bold text-gray-900 dark:text-white">{term.claim_window_days || 7} Days</span>
                                                    </div>
                                                    {term.description && (
                                                        <p className="mt-4 text-xs italic text-gray-500 dark:text-gray-400 leading-relaxed bg-white/50 dark:bg-black/20 p-2 rounded border border-gray-100 dark:border-gray-800">
                                                            {term.description}
                                                        </p>
                                                    )}
                                                </div>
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

export default DeliveryTermsSettings;

