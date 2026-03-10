import React, { useState } from 'react';
import {useNavigate } from 'react-router-dom';
import {
    Zap,
    Plus,
    Play,
    Pause,
    Trash2,
    Settings,
    Layout,
    ArrowRight,
    MessageSquare,
    Mail,
    Smartphone,
    ToggleLeft,
    ToggleRight
} from 'lucide-react';
import { useAutomationRules, useDeleteAutomationRule } from '../../../hooks/useMarketing';

const AutomationRules = () => {
    const navigate = useNavigate();
    const { data: rules, isLoading } = useAutomationRules();
    const deleteMutation = useDeleteAutomationRule();

    const getTriggerIcon = (type) => {
        switch (type?.toLowerCase()) {
            case 'event': return <Zap className="w-4 h-4 text-amber-400" />;
            case 'schedule': return <Smartphone className="w-4 h-4 text-blue-400" />;
            default: return <ToggleRight className="w-4 h-4 text-violet-400" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Marketing Automation</h1>
                    <p className="text-slate-400">Set up automatic responses to customer events.</p>
                </div>
                <button
                    onClick={() => navigate('/marketing/automation/create')}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-600 rounded-lg text-white font-medium hover:scale-105 transition-all shadow-lg shadow-violet-500/20"
                >
                    <Plus className="w-4 h-4" />
                    Create Rule
                </button>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-slate-900/40 animate-pulse rounded-xl border border-white/5" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {rules?.map((rule) => (
                        <div key={rule.rule_id} className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-slate-900/60 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex-1 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="px-3 py-1 bg-violet-500/10 text-violet-400 text-[10px] font-bold uppercase tracking-widest rounded-full border border-violet-500/20">
                                            {rule.status}
                                        </div>
                                        <h3 className="text-xl font-bold text-white group-hover:text-violet-400 transition-colors uppercase tracking-tight">{rule.name}</h3>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 md:gap-6">
                                        <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl">
                                            {getTriggerIcon(rule.trigger_type)}
                                            <div>
                                                <p className="text-[10px] text-slate-500 font-bold uppercase">Trigger</p>
                                                <p className="text-sm text-slate-300 font-medium">{rule.trigger_config?.event || 'Schedule'}</p>
                                            </div>
                                        </div>

                                        <ArrowRight className="w-4 h-4 text-slate-700 hidden md:block" />

                                        <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl">
                                            <div className="p-1.5 bg-blue-500/10 rounded-lg">
                                                <MessageSquare className="w-4 h-4 text-blue-400" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 font-bold uppercase">Action</p>
                                                <p className="text-sm text-slate-300 font-medium">Send SMS Template</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 self-end md:self-center">
                                    <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-slate-300 transition-all border border-white/5">
                                        {rule.status === 'Active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        {rule.status === 'Active' ? 'Pause' : 'Activate'}
                                    </button>
                                    <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all">
                                        <Settings className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => deleteMutation.mutate(rule.rule_id)}
                                        className="p-2 hover:bg-rose-500/10 rounded-lg text-slate-500 hover:text-rose-400 transition-all"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {rules?.length === 0 && (
                        <div className="py-20 text-center bg-slate-900/20 rounded-2xl border border-dashed border-white/10">
                            <Zap className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-white font-bold text-xl uppercase tracking-tight">Fuel your growth with automation</h3>
                            <p className="text-slate-500 max-w-sm mx-auto mt-2">Set up smart rules to engage customers while you sleep.</p>
                            <button className="mt-8 px-8 py-3 bg-gradient-to-r from-violet-600 to-blue-600 text-white rounded-xl font-bold transition-all shadow-xl shadow-violet-500/20">
                                New Automation Rule
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AutomationRules;
