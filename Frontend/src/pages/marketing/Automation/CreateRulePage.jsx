import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Zap,
    ArrowLeft,
    Save,
    Plus,
    X,
    Bell,
    Settings2
} from 'lucide-react';
import { useCreateAutomationRule, useMarketingIntegrationData } from '../../../hooks/useMarketing';

const CreateRulePage = () => {
    const navigate = useNavigate();
    const createRule = useCreateAutomationRule();
    const { data: integrationData } = useMarketingIntegrationData();

    const [formData, setFormData] = useState({
        name: '',
        trigger_type: 'LeadCreated',
        trigger_config: {},
        actions: [],
        is_active: true
    });

    const triggerTypes = [
        { id: 'LeadCreated', label: 'Lead Created', icon: Zap },
        { id: 'OrderCompleted', label: 'Order Completed', icon: Save },
        { id: 'Inactivity', label: 'User Inactivity', icon: Bell },
        { id: 'ReferralCompleted', label: 'Referral Completed', icon: Zap }
    ];

    const addAction = () => {
        setFormData(prev => ({
            ...prev,
            actions: [...prev.actions, { type: 'SendSMS', template_id: '', delay_days: 0 }]
        }));
    };

    const removeAction = (index) => {
        setFormData(prev => ({
            ...prev,
            actions: prev.actions.filter((_, i) => i !== index)
        }));
    };

    const updateAction = (index, field, value) => {
        const newActions = [...formData.actions];
        newActions[index] = { ...newActions[index], [field]: value };
        setFormData({ ...formData, actions: newActions });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createRule.mutateAsync(formData);
            navigate('/marketing/automation');
        } catch (err) {
            console.error('Failed to create rule:', err);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
                onClick={() => navigate('/marketing/automation')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Automation
            </button>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-amber-500 rounded-xl">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        Create Automation Rule
                    </h1>
                    <p className="text-slate-400 mt-2 text-lg">Set up triggers and actions for event-driven marketing.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-8 shadow-2xl">
                        <div className="space-y-4">
                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Rule Name</span>
                                <input
                                    type="text"
                                    required
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-amber-500/50 outline-none transition-all"
                                    placeholder="e.g. Welcome Series for New Leads"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </label>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Settings2 className="w-4 h-4 text-amber-400" />
                                When this happens... (Trigger)
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                {triggerTypes.map(trigger => (
                                    <button
                                        key={trigger.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, trigger_type: trigger.id })}
                                        className={`p-4 rounded-xl border text-left transition-all ${formData.trigger_type === trigger.id
                                            ? 'bg-amber-500/10 border-amber-500 text-white'
                                            : 'bg-slate-950/50 border-white/10 text-slate-400 hover:border-amber-500/50'
                                            }`}
                                    >
                                        <trigger.icon className={`w-5 h-5 mb-2 ${formData.trigger_type === trigger.id ? 'text-amber-400' : 'text-slate-600'}`} />
                                        <p className="text-sm font-bold">{trigger.label}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <div className="flex justify-between items-center">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Plus className="w-4 h-4 text-emerald-400" />
                                    ...Then do these actions
                                </h3>
                                <button
                                    type="button"
                                    onClick={addAction}
                                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                                >
                                    <Plus className="w-3 h-3" />
                                    Add Action
                                </button>
                            </div>

                            <div className="space-y-4">
                                {formData.actions.map((action, index) => (
                                    <div key={index} className="p-4 bg-slate-950/50 border border-white/10 rounded-xl space-y-4 animate-in slide-in-from-right-2 duration-300">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold text-slate-500 uppercase">Action #{index + 1}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeAction(index)}
                                                className="text-slate-600 hover:text-rose-400 transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Perform Action</label>
                                                <select
                                                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-emerald-500"
                                                    value={action.type}
                                                    onChange={e => updateAction(index, 'type', e.target.value)}
                                                >
                                                    <option value="SendSMS">Send SMS</option>
                                                    <option value="SendTelegram">Send Telegram</option>
                                                    <option value="AwardPoints">Award Loyalty Points</option>
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Wait (Days)</label>
                                                <input
                                                    type="number"
                                                    placeholder="0 = Instant"
                                                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-emerald-500"
                                                    value={action.delay_days}
                                                    onChange={e => updateAction(index, 'delay_days', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Message Template / Value</label>
                                            {(action.type === 'SendSMS' || action.type === 'SendTelegram') ? (
                                                <select
                                                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-emerald-500"
                                                    value={action.template_id}
                                                    onChange={e => updateAction(index, 'template_id', e.target.value)}
                                                    required
                                                >
                                                    <option value="">Select Message Template...</option>
                                                    {action.type === 'SendSMS' ? (
                                                        integrationData?.smsTemplates?.map(t => (
                                                            <option key={t.id} value={t.id}>{t.name}</option>
                                                        ))
                                                    ) : (
                                                        integrationData?.telegramTemplates?.map(t => (
                                                            <option key={t.id} value={t.id}>{t.name}</option>
                                                        ))
                                                    )}
                                                </select>
                                            ) : (
                                                <input
                                                    type="text"
                                                    placeholder="Value (e.g. 50 points)"
                                                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ring-emerald-500"
                                                    value={action.template_id}
                                                    onChange={e => updateAction(index, 'template_id', e.target.value)}
                                                />
                                            )}
                                            {action.delay_days > 0 && (
                                                <p className="text-[10px] text-amber-500 italic">This message will be sent {action.delay_days} days after the trigger occurs.</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {formData.actions.length === 0 && (
                                    <div className="py-8 text-center bg-slate-950/30 rounded-xl border border-dashed border-white/5">
                                        <p className="text-xs text-slate-600 italic">No actions defined for this rule.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-slate-400 uppercase">Rule Status</span>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.is_active ? 'bg-amber-500' : 'bg-slate-700'}`}
                            >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={createRule.isPending}
                        className="w-full py-4 bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-amber-500/30 disabled:opacity-50"
                    >
                        {createRule.isPending ? 'Creating...' : <><Save className="w-5 h-5" /> Activate Rule</>}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/marketing/automation')}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-sm font-medium transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateRulePage;
