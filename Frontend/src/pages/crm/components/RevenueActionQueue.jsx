import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Phone,
    Mail,
    Calendar,
    TrendingUp,
    AlertCircle,
    CheckCircle2,
    Clock,
    MoreVertical,
    Zap,
    ArrowRight,
    DollarSign,
    Shield
} from 'lucide-react';

const ActionCard = ({ action, onComplete, onDismiss, onSnooze }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const getUrgencyStyles = (level) => {
        switch (level) {
            case 'critical': return 'border-l-rose-500 shadow-rose-200/20';
            case 'high': return 'border-l-amber-500 shadow-amber-200/20';
            case 'normal': return 'border-l-blue-500 shadow-blue-200/20';
            default: return 'border-l-emerald-500 shadow-emerald-200/20';
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'CALL_NOW': return <Phone size={20} className="text-blue-500" />;
            case 'FOLLOW_UP': return <Mail size={20} className="text-indigo-500" />;
            case 'QUOTE_NUDGE': return <Clock size={20} className="text-amber-500" />;
            default: return <Zap size={20} className="text-emerald-500" />;
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`relative mb-4 overflow-hidden rounded-3xl border-l-[12px] ${getUrgencyStyles(action.urgency_level)} 
                        bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/50 
                        shadow-2xl shadow-slate-200/50 transition-all duration-300 hover:shadow-3xl hover:bg-white/60`}
        >
            <div className="p-6 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="flex justify-between items-start gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/50 dark:bg-slate-700/50 rounded-2xl shadow-inner">
                            {getIcon(action.action_type)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full 
                                    ${action.urgency_level === 'critical' ? 'bg-rose-100 text-rose-600' :
                                        action.urgency_level === 'high' ? 'bg-amber-100 text-amber-600' :
                                            'bg-blue-100 text-blue-600'}`}>
                                    {action.urgency_level}
                                </span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                                    ETB {parseFloat(action.deal_value).toLocaleString()}
                                </span>
                            </div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                                {action.headline}
                            </h3>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 italic">
                                {action.reason}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col items-end">
                        <div className="text-right">
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">Impact Result</div>
                            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono italic">
                                +ETB {parseFloat(action.erv_score).toLocaleString()}
                            </div>
                        </div>
                        <button className="mt-4 p-2 text-slate-400 hover:text-blue-500 transition-colors">
                            <MoreVertical size={20} />
                        </button>
                    </div>
                </div>

                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="mt-6 pt-6 border-t border-slate-200/50 dark:border-slate-700/50"
                        >
                            <div className="bg-blue-50/50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100/50 dark:border-blue-800/50 mb-6">
                                <h4 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <Shield size={14} /> Intelligence instruction
                                </h4>
                                <p className="text-base text-slate-700 dark:text-slate-300 font-medium leading-relaxed italic">
                                    {action.instruction}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onComplete(action.id); }}
                                    className="flex-1 min-w-[140px] bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-2xl 
                                             font-black uppercase tracking-tighter text-sm italic shadow-lg shadow-blue-200 
                                             flex items-center justify-center gap-2 transition-all active:scale-95"
                                >
                                    <CheckCircle2 size={18} /> Mark as Executed
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDismiss(action.id, 'dismissed'); }}
                                    className="flex-1 min-w-[140px] bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 
                                             text-slate-600 dark:text-slate-300 px-6 py-4 rounded-2xl font-black uppercase tracking-tighter 
                                             text-sm italic flex items-center justify-center gap-2 transition-all hover:bg-slate-50 active:scale-95"
                                >
                                    <AlertCircle size={18} /> Dismiss Action
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onSnooze(action.id); }}
                                    className="p-4 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-2xl 
                                             hover:bg-slate-200 transition-colors"
                                >
                                    <Clock size={20} />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

const RevenueActionQueue = ({ actions = [], loading, onComplete, onDismiss, onSnooze, onRefresh }) => {
    const totalPotential = actions.reduce((sum, a) => sum + parseFloat(a.erv_score || 0), 0);

    return (
        <section className="relative">
            {/* Header Section */}
            <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <TrendingUp className="text-blue-500" size={24} />
                        <h2 className="text-sm font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.3em] font-mono italic">
                            Revenue Action Engine
                        </h2>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                        Sales Brain List
                    </h1>
                </div>

                <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-3xl p-6 border border-white dark:border-slate-700 shadow-xl text-right">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Daily Potential</div>
                    <div className="text-3xl font-black text-blue-600 dark:text-blue-400 italic tracking-tighter">
                        ETB {totalPotential.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 mt-1 uppercase">
                        {actions.length} High-Impact Actions Pending
                    </div>
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center p-20">
                    <Zap className="text-blue-500 animate-pulse" size={48} />
                </div>
            ) : actions.length === 0 ? (
                <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] p-20 text-center border border-white/50 dark:border-slate-700">
                    <Zap className="w-16 h-16 mx-auto text-slate-300 mb-6" />
                    <h3 className="text-2xl font-black text-slate-400 uppercase italic tracking-tighter">Queue Exhausted</h3>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">All revenue actions for today are complete</p>
                    <button
                        onClick={onRefresh}
                        className="mt-8 px-8 py-3 bg-blue-600 text-white rounded-full font-black uppercase tracking-widest text-xs italic transition-all hover:scale-110 active:scale-95 shadow-xl shadow-blue-200"
                    >
                        Sync New Opportunities
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {actions.map((action, index) => (
                            <ActionCard
                                key={action.id}
                                action={action}
                                onComplete={onComplete}
                                onDismiss={onDismiss}
                                onSnooze={onSnooze}
                            />
                        ))}
                    </AnimatePresence>

                    <footer className="mt-12 flex justify-center">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-px h-12 bg-gradient-to-b from-blue-500 to-transparent"></div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic"> End of Intelligence Queue </div>
                        </div>
                    </footer>
                </div>
            )}
        </section>
    );
};

export default RevenueActionQueue;
