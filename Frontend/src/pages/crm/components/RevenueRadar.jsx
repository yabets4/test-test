import React from 'react';
import { motion } from 'framer-motion';
import {
    Zap,
    ArrowRight,
    Target,
    TrendingUp,
    DollarSign,
    Users
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

const RadarLeadCard = ({ lead, rank }) => {
    const navigate = useNavigate();
    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className="group relative bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 
                       dark:border-slate-700/50 rounded-3xl p-6 shadow-xl hover:bg-white/60 transition-all duration-300"
        >
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black italic shadow-lg">
                        #{rank}
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-slate-900 dark:text-white leading-tight underline decoration-blue-500/30">
                            {lead.full_name || lead.name}
                        </h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {lead.type} · Conversion Target
                        </p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-1 font-mono">
                        Lead Score
                    </div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white italic tracking-tighter">
                        {lead.lead_score}%
                    </div>
                </div>
            </div>

            <div className="bg-blue-50/50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100/50 dark:border-blue-800/50 mb-4">
                <div className="flex items-center gap-2 mb-2">
                    <Zap size={14} className="text-blue-500" />
                    <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">Immediate Pulse</span>
                </div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300 italic">
                    {lead.lead_score >= 80 ? "Critical priority: high-value buyer detected. Strike now." :
                        "Nurturing phase: build trust through consistent expert advice."}
                </p>
            </div>

            <button
                onClick={() => navigate(`/crm/lead/details/${lead.id || lead.lead_id}`)}
                className="w-full flex items-center justify-between px-6 py-3 bg-white dark:bg-slate-700 
                               text-slate-900 dark:text-white rounded-2xl font-black uppercase tracking-tighter 
                               text-xs italic border-2 border-slate-100 dark:border-slate-600 group-hover:border-blue-500 transition-all"
            >
                <span>View Strategic Profile</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
        </motion.div>
    );
};

const RevenueRadar = ({ leads = [] }) => {
    // Top 3 leads by score
    const topLeads = leads
        .filter(l => l.lead_score > 0)
        .sort((a, b) => b.lead_score - a.lead_score)
        .slice(0, 3);

    return (
        <section className="mt-16 relative">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-indigo-500 text-white rounded-2xl shadow-xl animate-pulse">
                    <Target size={24} />
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <TrendingUp size={16} className="text-indigo-500" />
                        <h2 className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.4em] font-mono italic">
                            Revenue Radar
                        </h2>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                        High-Signal Radar
                    </h1>
                </div>
            </div>

            {topLeads.length === 0 ? (
                <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] p-12 text-center border font-bold italic text-slate-400 uppercase tracking-widest">
                    Radar scanning for signals... No high-priority leads detected.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {topLeads.map((lead, idx) => (
                        <RadarLeadCard key={lead.id} lead={lead} rank={idx + 1} />
                    ))}
                </div>
            )}

            <footer className="mt-10 p-6 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-3xl border border-indigo-100/30 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-black">
                                <Users size={12} />
                            </div>
                        ))}
                    </div>
                    <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-widest italic">
                        {leads.length} total participants in current cycle
                    </p>
                </div>
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black italic uppercase text-[10px] tracking-widest">
                    Scan Frequency: Every 6 Hours <Zap size={10} fill="currentColor" />
                </div>
            </footer>
        </section>
    );
};

export default RevenueRadar;
