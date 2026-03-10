import React from 'react';
import { History, Info, CheckCircle, DollarSign, Factory, Hammer, Palette, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const iconMap = {
    CheckCircle,
    DollarSign,
    Factory,
    Hammer,
    Palette,
    Info,
};

export default function TimelineTab({ orderData }) {
    const timeline = orderData.timeline || [];

    return (
        <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md p-8 sm:p-10 rounded-[2.5rem] border border-white/40 dark:border-slate-700/50 shadow-2xl overflow-hidden relative">
            {/* Visual Accents */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-400/10 blur-[100px] pointer-events-none"></div>

            <div className="flex items-center gap-3 mb-10 relative z-10">
                <div className="p-3 bg-teal-500 text-white rounded-2xl shadow-lg shadow-teal-200 dark:shadow-none">
                    <History size={22} />
                </div>
                <div>
                    <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Activity Progression</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Lifecycle Engagement Logs</p>
                </div>
            </div>

            {timeline.length === 0 ? (
                <div className="py-20 text-center relative z-10 bg-slate-50/50 dark:bg-slate-950/30 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                    <Clock className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold uppercase italic tracking-[0.2em] text-xs">No progression checkpoints recorded</p>
                </div>
            ) : (
                <div className="relative pl-8 sm:pl-12 pt-4 relative z-10">
                    {/* Vertical Track */}
                    <div className="absolute left-0 sm:left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-teal-500/50 via-slate-200/50 to-transparent dark:via-slate-700/50 dark:from-teal-500/30 rounded-full" />

                    <ul className="space-y-12">
                        {timeline.map((event, index) => {
                            const Icon = iconMap[event.icon] || Info;
                            return (
                                <motion.li
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="relative group"
                                >
                                    {/* Timeline Hub */}
                                    <div className="absolute -left-10 sm:-left-6 top-1 flex items-center justify-center w-5 h-5 rounded-full bg-white dark:bg-slate-800 border-2 border-teal-500 shadow-lg z-20 group-hover:scale-125 transition-transform duration-300">
                                        <Icon className="w-2.5 h-2.5 text-teal-600 dark:text-teal-400" />
                                    </div>

                                    <div className="p-6 rounded-3xl bg-white/60 dark:bg-slate-800/60 border border-white/40 dark:border-slate-700/50 shadow-sm group-hover:shadow-md group-hover:border-teal-400/50 transition-all duration-300">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-2 py-0.5 rounded-md">
                                                {event.date}
                                            </span>
                                        </div>
                                        <p className="text-base font-bold text-slate-800 dark:text-slate-100 italic tracking-tight uppercase leading-tight">
                                            {event.event}
                                        </p>
                                        {event.description && (
                                            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed italic border-l-2 border-slate-100 dark:border-slate-700 pl-4 py-1">
                                                {event.description}
                                            </p>
                                        )}
                                    </div>
                                </motion.li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}