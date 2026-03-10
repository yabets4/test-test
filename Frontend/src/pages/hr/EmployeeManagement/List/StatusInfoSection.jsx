// pages/hr/EmployeeManagement/List/StatusInfoSection.jsx

import React from 'react';
import { Eye, Edit, PowerOff, Cpu, Network, Terminal } from 'lucide-react';
import { motion } from 'framer-motion';

const StatusInfoSection = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 p-10 mb-12 shadow-2xl relative overflow-hidden"
    >
      <div className="flex items-center gap-4 mb-10">
        <div className="p-3 bg-teal-500/10 text-teal-500 rounded-2xl border border-teal-500/20 shadow-sm">
          <Terminal size={24} />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">
            System Protocol Documentation
          </h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Operational Logic & Terminal Commands</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 pb-2">
            <Cpu size={18} className="text-slate-400" />
            <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] italic">Personnel Status Matrix</h4>
          </div>
          <ul className="space-y-4">
            <li className="flex items-start gap-4 group">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 group-hover:scale-150 transition-transform"></div>
              <div>
                <span className="block text-[10px] font-black text-emerald-500 uppercase italic tracking-widest">Operational (Active)</span>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 italic">Full spectrum system access. Active deployment status.</p>
              </div>
            </li>
            <li className="flex items-start gap-4 group">
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 group-hover:scale-150 transition-transform"></div>
              <div>
                <span className="block text-[10px] font-black text-rose-500 uppercase italic tracking-widest">Standby (Inactive)</span>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 italic">Access revoked. Personnel on cold storage status.</p>
              </div>
            </li>
            <li className="flex items-start gap-4 group">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 group-hover:scale-150 transition-transform"></div>
              <div>
                <span className="block text-[10px] font-black text-amber-500 uppercase italic tracking-widest">Recall (On Leave)</span>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 italic">Temporary withdrawal. Retention of core access codes.</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 pb-2">
            <Network size={18} className="text-slate-400" />
            <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] italic">Terminal Authority Actions</h4>
          </div>
          <ul className="space-y-4">
            <li className="flex items-center gap-4 group">
              <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl group-hover:bg-blue-500/10 transition-colors">
                <Eye size={14} className="text-blue-500" />
              </div>
              <div>
                <span className="block text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase italic tracking-widest">Dossier Access</span>
                <p className="text-[11px] font-bold text-slate-500 italic">Deep scan of personnel identity and history.</p>
              </div>
            </li>
            <li className="flex items-center gap-4 group">
              <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl group-hover:bg-indigo-500/10 transition-colors">
                <Edit size={14} className="text-indigo-500" />
              </div>
              <div>
                <span className="block text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase italic tracking-widest">Config Override</span>
                <p className="text-[11px] font-bold text-slate-500 italic">Modify core parameters and credentials.</p>
              </div>
            </li>
            <li className="flex items-center gap-4 group">
              <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl group-hover:bg-rose-500/10 transition-colors">
                <PowerOff size={14} className="text-rose-500" />
              </div>
              <div>
                <span className="block text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase italic tracking-widest">Signal Terminate</span>
                <p className="text-[11px] font-bold text-slate-500 italic">Instant deactivation of all system credentials.</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
};

export default StatusInfoSection;