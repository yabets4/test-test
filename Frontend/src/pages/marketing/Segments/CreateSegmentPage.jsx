import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    ArrowLeft,
    CheckCircle2,
    Save,
    Plus,
    X,
    Filter
} from 'lucide-react';
import { useCreateSegment, useMarketingIntegrationData } from '../../../hooks/useMarketing';

const CreateSegmentPage = () => {
    const navigate = useNavigate();
    const createSegment = useCreateSegment();
    const { data: integrationData } = useMarketingIntegrationData();

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        type: 'Dynamic',
        rules: []
    });

    const ruleFields = [
        { id: 'purchase_count', label: 'Total Purchases', category: 'CRM' },
        { id: 'total_spent', label: 'Total Revenue', category: 'CRM' },
        { id: 'last_order_days', label: 'Days since last order', category: 'CRM' },
        { id: 'location', label: 'Location (City)', category: 'CRM' },
        { id: 'points_balance', label: 'Loyalty Points', category: 'Loyalty' },
        { id: 'tier_level', label: 'Loyalty Tier', category: 'Loyalty' },
        { id: 'purchased_product_id', label: 'Purchased Product', category: 'Inventory' },
    ];

    const addRule = () => {
        setFormData(prev => ({
            ...prev,
            rules: [...prev.rules, { field: 'purchase_count', operator: '>', value: '' }]
        }));
    };

    const removeRule = (index) => {
        setFormData(prev => ({
            ...prev,
            rules: prev.rules.filter((_, i) => i !== index)
        }));
    };

    const updateRule = (index, field, value) => {
        const newRules = [...formData.rules];
        newRules[index] = { ...newRules[index], [field]: value };
        setFormData({ ...formData, rules: newRules });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createSegment.mutateAsync(formData);
            navigate('/marketing/segments');
        } catch (err) {
            console.error('Failed to create segment:', err);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
                onClick={() => navigate('/marketing/segments')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Segments
            </button>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-xl">
                            <Users className="w-6 h-6 text-white" />
                        </div>
                        Create New Segment
                    </h1>
                    <p className="text-slate-400 mt-2 text-lg">Group your customers for targeted marketing.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl">
                        <div className="space-y-4">
                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Segment Name</span>
                                <input
                                    type="text"
                                    required
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-blue-500/50 outline-none transition-all"
                                    placeholder="e.g. High Value Customers"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </label>

                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Description</span>
                                <textarea
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-blue-500/50 outline-none transition-all h-24"
                                    placeholder="Briefly describe what this segment represents..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </label>

                            <div className="flex items-center gap-4">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Type:</span>
                                <div className="flex bg-slate-950/50 p-1 rounded-xl border border-white/5">
                                    {['Dynamic', 'Static'].map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, type })}
                                            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${formData.type === type
                                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                                : 'text-slate-500 hover:text-white'
                                                }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {formData.type === 'Dynamic' && (
                            <div className="space-y-4 pt-6 border-t border-white/5">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <Filter className="w-4 h-4 text-blue-400" />
                                        Segmentation Rules
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={addRule}
                                        className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                                    >
                                        <Plus className="w-3 h-3" />
                                        Add Rule
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {formData.rules.map((rule, index) => (
                                        <div key={index} className="flex gap-3 items-center animate-in slide-in-from-right-2 duration-300">
                                            <select
                                                className="flex-1 bg-slate-950/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-blue-500"
                                                value={rule.field}
                                                onChange={e => updateRule(index, 'field', e.target.value)}
                                            >
                                                {['CRM', 'Loyalty', 'Inventory'].map(cat => (
                                                    <optgroup key={cat} label={cat}>
                                                        {ruleFields.filter(f => f.category === cat).map(f => (
                                                            <option key={f.id} value={f.id}>{f.label}</option>
                                                        ))}
                                                    </optgroup>
                                                ))}
                                            </select>
                                            <select
                                                className="w-24 bg-slate-950/50 border border-white/10 rounded-xl px-2 py-2 text-sm text-white outline-none focus:ring-1 ring-blue-500"
                                                value={rule.operator}
                                                onChange={e => updateRule(index, 'operator', e.target.value)}
                                            >
                                                <option value=">">&gt;</option>
                                                <option value="<">&lt;</option>
                                                <option value="=">=</option>
                                                <option value="contains">Contains</option>
                                            </select>

                                            {rule.field === 'purchased_product_id' ? (
                                                <select
                                                    className="flex-1 bg-slate-950/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-blue-500"
                                                    value={rule.value}
                                                    onChange={e => updateRule(index, 'value', e.target.value)}
                                                >
                                                    <option value="">Select Product...</option>
                                                    {integrationData?.products?.map(p => (
                                                        <option key={p.id} value={p.id}>{p.name}</option>
                                                    ))}
                                                </select>
                                            ) : rule.field === 'tier_level' ? (
                                                <select
                                                    className="flex-1 bg-slate-950/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-blue-500"
                                                    value={rule.value}
                                                    onChange={e => updateRule(index, 'value', e.target.value)}
                                                >
                                                    <option value="">Select Tier...</option>
                                                    <option value="Silver">Silver</option>
                                                    <option value="Gold">Gold</option>
                                                    <option value="Platinum">Platinum</option>
                                                </select>
                                            ) : (
                                                <input
                                                    type="text"
                                                    placeholder="Value"
                                                    className="flex-1 bg-slate-950/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-blue-500"
                                                    value={rule.value}
                                                    onChange={e => updateRule(index, 'value', e.target.value)}
                                                />
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => removeRule(index)}
                                                className="p-2 text-slate-600 hover:text-rose-400 transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    {formData.rules.length === 0 && (
                                        <div className="py-8 text-center bg-slate-950/30 rounded-xl border border-dashed border-white/5">
                                            <p className="text-xs text-slate-600 italic">No rules defined. All customers will be included.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl">
                        <div className="p-4 bg-blue-500/5 rounded-xl border border-blue-500/10">
                            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Segment Preview</h4>
                            <p className="text-sm text-slate-400">
                                {formData.type === 'Dynamic'
                                    ? 'Membership will update automatically as customer data changes.'
                                    : 'A fixed list of customers you\'ll add manually later.'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={createSegment.isPending}
                        className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-blue-500/30 disabled:opacity-50"
                    >
                        {createSegment.isPending ? 'Creating...' : <><Save className="w-5 h-5" /> Save Segment</>}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/marketing/segments')}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-sm font-medium transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateSegmentPage;
