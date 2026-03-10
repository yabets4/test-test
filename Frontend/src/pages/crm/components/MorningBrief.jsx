import React from 'react';
import { motion } from 'framer-motion';
import {
    Sparkles,
    TrendingUp,
    AlertCircle,
    ArrowRight,
    Layout
} from 'lucide-react';
const MorningBrief = ({ brief, loading }) => {
    if (loading) {
        // ... (loading state)
        return (
            <div className="mb-12 animate-pulse bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] p-10 border border-white/50 dark:border-slate-700">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
                <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-6"></div>
                <div className="grid grid-cols-3 gap-6">
                    <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                    <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                    <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                </div>
            </div>
        );
    }

    if (!brief) return null;

    const data = brief;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-12 relative group"
        >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-[2.5rem] blur-2xl dark:opacity-30"></div>

            <div className="relative bg-white/60 dark:bg-slate-800/50 backdrop-blur-3xl border border-white dark:border-slate-700 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl overflow-hidden">
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 p-12 opacity-5">
                    <Layout size={180} />
                </div>

                <div className="flex flex-col md:flex-row gap-10 items-start">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] font-mono italic bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                                Daily Revenue Brief
                            </span>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                            </span>
                        </div>

                        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight italic tracking-tighter mb-6">
                            "{data.narrative_text}"
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            <div className="p-5 rounded-3xl bg-white/40 dark:bg-slate-900/40 border border-white/50 dark:border-slate-700/50">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <TrendingUp size={12} className="text-emerald-500" /> Pipeline Health
                                </div>
                                <div className="text-xl font-black text-slate-800 dark:text-white font-mono italic">
                                    {data.pipeline_health.score}% <span className="text-emerald-500 text-xs ml-1">{data.pipeline_health.status}</span>
                                </div>
                            </div>

                            <div className="p-5 rounded-3xl bg-white/40 dark:bg-slate-900/40 border border-white/50 dark:border-slate-700/50">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <AlertCircle size={12} className="text-blue-500" /> Overnight Signal
                                </div>
                                <div className="text-sm font-black text-slate-800 dark:text-white italic">
                                    {data.overnight_changes}
                                </div>
                            </div>

                            <div className="p-5 rounded-3xl bg-blue-600 text-white shadow-xl shadow-blue-200 dark:shadow-none">
                                <div className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <Sparkles size={12} /> Progress to Target
                                </div>
                                <div className="text-xl font-black font-mono italic">
                                    {data.monthly_progress.percentage}%
                                </div>
                                <div className="text-[9px] font-bold text-blue-200 uppercase mt-1">
                                    Remaining: {data.monthly_progress.target_remaining}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default MorningBrief;
