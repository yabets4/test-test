import React, { useState, useMemo } from 'react';
import {
    LayoutDashboard, Users, Target, Rocket, ShieldAlert, Scale,
    Sparkles, RefreshCcw, ChevronRight, AlertTriangle, CheckCircle2,
    Info, ExternalLink, Zap, BrainCircuit, Workflow, TrendingUp,
    Briefcase, UserPlus, FileText, Landmark, Clock, Settings, FileSearch, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import usePyco from './hooks/usePyco';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const PycoDashboard = () => {
    const [activeTab, setActiveTab] = useState('pycopilot');
    const {
        masterAuditQuery,
        orgAlignQuery,
        performanceBoostQuery,
        onboardOptimizeQuery,
        compFairQuery,
        riskGuardQuery
    } = usePyco();

    const tabs = [
        { id: 'pycopilot', label: 'PycoPilot', icon: LayoutDashboard, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/30' },
        { id: 'pycoalign', label: 'PycoAlign', icon: Workflow, color: 'text-teal-500', bg: 'bg-teal-50 dark:bg-teal-950/30' },
        { id: 'pycoboost', label: 'PycoBoost', icon: Target, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/30' },
        { id: 'pyconboard', label: 'PycoOnboard', icon: Rocket, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
        { id: 'pycofair', label: 'PycoFair', icon: Scale, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/30' },
        { id: 'pycoguard', label: 'PycoGuard', icon: ShieldAlert, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/30' },
    ];

    const renderEmptyState = (agentName) => (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-full mb-4">
                <BrainCircuit size={48} className="opacity-20" />
            </div>
            <p className="font-black uppercase tracking-widest text-xs">Awaiting Agent Input</p>
            <p className="text-[10px] mt-1 opacity-50 italic">Process live HR signals to generate prescriptions for {agentName}.</p>
        </div>
    );

    const renderPrescriptionCard = (title, prescription, agentColor) => {
        if (!prescription || prescription.error) return renderEmptyState(title);

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                {/* Header Score */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-4 bg-white dark:bg-slate-900 border-none shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confidence Score</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{prescription.confidence || 85}%</p>
                        </div>
                        <div className={`p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500`}>
                            <Sparkles size={20} />
                        </div>
                    </Card>
                    <Card className="p-4 bg-white dark:bg-slate-900 border-none shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Impact level</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white uppercase">{prescription.impact_level || 'High'}</p>
                        </div>
                        <div className={`p-3 rounded-xl bg-orange-50 dark:bg-orange-950/30 text-orange-500`}>
                            <TrendingUp size={20} />
                        </div>
                    </Card>
                    <Card className="p-4 bg-white dark:bg-slate-900 border-none shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Est. ROI</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{prescription.roi || '+12.4%'}</p>
                        </div>
                        <div className={`p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500`}>
                            <Zap size={20} />
                        </div>
                    </Card>
                </div>

                {/* Main Prescription */}
                <Card className="bg-white dark:bg-slate-900 border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
                    <div className={`p-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex justify-between items-center`}>
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-2xl bg-white/10 backdrop-blur-md`}>
                                <FileSearch size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-black tracking-tight">{title} Analysis Report</h3>
                                <p className="text-[10px] opacity-70 uppercase tracking-widest font-bold">Prescriptive Actions & Rationale</p>
                            </div>
                        </div>
                        <Button variant="secondary" className="bg-white/10 border-white/20 hover:bg-white/20 text-white py-2 px-4 rounded-xl text-xs font-bold">
                            APPROVE ALL ACTIONS
                        </Button>
                    </div>

                    <div className="p-8 space-y-8">
                        {/* Recommendations */}
                        <div className="space-y-4">
                            <h4 className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                                <Zap size={14} className="text-yellow-500" /> Prescribed Actions
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Array.isArray(prescription.actions) ? prescription.actions.map((action, idx) => (
                                    <div key={idx} className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 transition-all group">
                                        <div className="flex justify-between items-start mb-3">
                                            <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${action.priority === 'urgent' ? 'bg-rose-50 text-rose-500 dark:bg-rose-900/30' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                                                }`}>
                                                {action.priority || 'standard'}
                                            </span>
                                            <button className="text-slate-400 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <ChevronRight size={16} />
                                            </button>
                                        </div>
                                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{action.title || action}</p>
                                        <p className="text-xs text-slate-500 mt-2 font-medium leading-relaxed">{action.description || action.rationale}</p>
                                    </div>
                                )) : (
                                    <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                                        <p className="text-xs text-slate-500 font-medium italic">General Prescription: {JSON.stringify(prescription.actions || prescription.prescription)}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Risks & Mitigation */}
                        {prescription.risks && (
                            <div className="p-6 bg-rose-50/50 dark:bg-rose-950/10 rounded-3xl border border-rose-100/50 dark:border-rose-900/20">
                                <h4 className="flex items-center gap-2 text-xs font-black text-rose-500 uppercase tracking-widest mb-4">
                                    <ShieldAlert size={14} /> Critical Risk Flags
                                </h4>
                                <div className="space-y-3">
                                    {Array.isArray(prescription.risks) ? prescription.risks.map((risk, idx) => (
                                        <div key={idx} className="flex items-start gap-3">
                                            <div className="mt-1"><AlertTriangle size={14} className="text-rose-500" /></div>
                                            <p className="text-xs text-rose-700 dark:text-rose-400 font-bold leading-relaxed">{risk}</p>
                                        </div>
                                    )) : (
                                        <p className="text-xs text-rose-700 dark:text-rose-400 font-bold">{JSON.stringify(prescription.risks)}</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </Card>
            </motion.div>
        );
    };

    const renderTaskStatusList = (tasks) => (
        <div className="space-y-3">
            {tasks.map((task, idx) => (
                <div key={idx} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500">
                            <Clock size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-bold">{task.task_name}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{task.employee_name} • {task.sla_days}d SLA</p>
                        </div>
                    </div>
                    <span className="text-[10px] font-black text-amber-500 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 rounded-full uppercase tracking-widest border border-amber-200/50">
                        {task.status}
                    </span>
                </div>
            ))}
        </div>
    );

    return (
        <div className="min-h-screen bg-[#fcfcfd] dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 font-inter">
            {/* Header */}
            <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div className="flex items-center gap-6">
                    <div className="p-5 bg-gradient-to-br from-orange-500 to-rose-500 rounded-3xl shadow-2xl shadow-orange-500/30 transform hover:scale-105 transition-all">
                        <BrainCircuit className="w-10 h-10 text-white" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-black tracking-tight italic">PYCO<span className="text-orange-500 not-italic">SUITE</span></h1>
                            <span className="px-3 py-1 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-full text-[10px] font-black tracking-[0.2em] uppercase">Enterprise AI</span>
                        </div>
                        <p className="text-slate-500 font-medium uppercase text-xs tracking-[0.25em] mt-1">Prescriptive Workforce Strategist</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Master Audit Syncing...</span>
                    </div>
                    <Button
                        onClick={() => masterAuditQuery.refetch()}
                        className="p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-xl shadow-indigo-500/20 active:scale-95 transition-all"
                    >
                        <RefreshCcw size={20} className={masterAuditQuery.isFetching ? 'animate-spin' : ''} />
                    </Button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Navigation Rail */}
                    <div className="lg:col-span-3 space-y-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 ml-4">Agent Interface</p>
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-4 p-4 rounded-3xl transition-all duration-300 group relative ${activeTab === tab.id
                                        ? 'bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-black/40 text-slate-900 dark:text-white'
                                        : 'text-slate-400 hover:bg-white/50 dark:hover:bg-slate-900/50 hover:text-slate-600'
                                    }`}
                            >
                                <div className={`p-3 rounded-2xl transition-colors ${activeTab === tab.id ? tab.bg : 'bg-slate-100 dark:bg-slate-800/50'}`}>
                                    <tab.icon size={20} className={activeTab === tab.id ? tab.color : ''} />
                                </div>
                                <div className="text-left">
                                    <p className="text-sm font-black tracking-tight">{tab.label}</p>
                                    <p className="text-[9px] font-bold opacity-50 uppercase tracking-widest mt-0.5">
                                        {tab.id === 'pycopilot' ? 'Orchestrator' : 'Specialized Agent'}
                                    </p>
                                </div>
                                {activeTab === tab.id && (
                                    <motion.div layoutId="tab-active" className="absolute right-4 w-1.5 h-6 bg-slate-900 dark:bg-white rounded-full" />
                                )}
                            </button>
                        ))}

                        <div className="mt-12 p-6 bg-indigo-600 rounded-[2rem] text-white relative overflow-hidden group border-none shadow-2xl shadow-indigo-500/40">
                            <Zap size={64} className="absolute -bottom-4 -right-4 opacity-10 group-hover:scale-125 transition-transform duration-700" />
                            <h4 className="text-sm font-black mb-2 flex items-center gap-2">
                                <ShieldCheck size={16} /> Advanced Insights
                            </h4>
                            <p className="text-[11px] opacity-80 font-medium leading-relaxed">AI Agents are scanning 423 signals across HR, Payroll, and Performance modules.</p>
                            <Button className="mt-5 w-full bg-white text-indigo-600 hover:bg-indigo-50 border-none py-3 text-[10px] font-black uppercase tracking-widest rounded-xl">
                                VIEW LOGS
                            </Button>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="lg:col-span-9">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-8"
                            >
                                {activeTab === 'pycopilot' && (
                                    <>
                                        {/* Master Pilot High Level Analysis */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Card className="p-8 bg-gradient-to-br from-orange-500 to-orange-600 text-white border-none shadow-2xl shadow-orange-500/20 rounded-[2.5rem] relative overflow-hidden group">
                                                <BrainCircuit size={140} className="absolute top-0 right-0 opacity-10 -rotate-12 translate-x-1/4 -translate-y-1/4 group-hover:rotate-0 transition-transform duration-700" />
                                                <div className="relative z-10">
                                                    <h3 className="text-2xl font-black italic tracking-tight mb-2">MASTER STRATEGY</h3>
                                                    <p className="text-xs font-bold opacity-80 uppercase tracking-widest mb-6">Current Workforce Optimization Status</p>
                                                    <div className="flex items-center gap-4 mb-8">
                                                        <div className="text-5xl font-black tabular-nums tracking-tighter">84</div>
                                                        <div className="h-10 w-px bg-white/20" />
                                                        <div>
                                                            <p className="text-[10px] font-black uppercase tracking-widest">Efficiency</p>
                                                            <p className="text-[10px] font-black opacity-60 uppercase tracking-widest">+4.2% THIS WEEK</p>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm font-medium leading-relaxed opacity-90 max-w-sm">
                                                        Workforce density is currently optimal. Shift to retention efforts in Engineering teams to mitigate predicted October attrition clusters.
                                                    </p>
                                                </div>
                                            </Card>

                                            <Card className="p-0 bg-white dark:bg-slate-900 border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
                                                <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20">
                                                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                                        <Clock size={14} className="text-indigo-500" /> Critical Bottlenecks
                                                    </h4>
                                                    <span className="px-2 py-0.5 bg-rose-50 text-rose-500 rounded-lg text-[9px] font-black tracking-widest">3 URGENT</span>
                                                </div>
                                                <div className="p-6 max-h-[280px] overflow-y-auto">
                                                    <div className="space-y-4">
                                                        <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                            <div className="p-2 bg-rose-50 text-rose-500 rounded-xl"><Scale size={18} /></div>
                                                            <div>
                                                                <p className="text-xs font-black text-slate-900 dark:text-white">Pay Equity Conflict Detected</p>
                                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Engineering • Dept Budget Check</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                            <div className="p-2 bg-amber-50 text-amber-500 rounded-xl"><Workflow size={18} /></div>
                                                            <div>
                                                                <p className="text-xs font-black text-slate-900 dark:text-white">Manager Overload (Span of 12)</p>
                                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Sales Operations • 2 Alerts</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Card>
                                        </div>

                                        {renderPrescriptionCard('PycoPilot General Audit', masterAuditQuery.data?.data, 'orange')}
                                    </>
                                )}

                                {activeTab === 'pycoalign' && renderPrescriptionCard('PycoAlign Org Structure', orgAlignQuery.data?.data, 'teal')}
                                {activeTab === 'pycoboost' && renderPrescriptionCard('PycoBoost Performance', performanceBoostQuery().data?.data, 'orange')}
                                {activeTab === 'pyconboard' && renderPrescriptionCard('PycoOnboard Optimizer', onboardOptimizeQuery.data?.data, 'indigo')}
                                {activeTab === 'pycofair' && renderPrescriptionCard('PycoFair Compensation', compFairQuery.data?.data, 'purple')}
                                {activeTab === 'pycoguard' && renderPrescriptionCard('PycoGuard Risk Control', riskGuardQuery.data?.data, 'rose')}

                                {activeTab !== 'pycopilot' && (masterAuditQuery.isLoading || orgAlignQuery.isLoading) && (
                                    <div className="py-20 text-center">
                                        <LoadingSpinner />
                                        <p className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Consulting Agents...</p>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PycoDashboard;
