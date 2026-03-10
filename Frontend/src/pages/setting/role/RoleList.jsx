import { motion } from 'framer-motion';
import { Plus, X, Pencil, ArrowRight, Shield, ShieldAlert, Trash2, Settings, Zap } from 'lucide-react';

const RoleList = ({ roles, onEdit, onDelete, onAdd, onBack }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-3xl p-10 md:p-14 rounded-[3.5rem] border border-white dark:border-slate-800 shadow-3xl shadow-indigo-500/5 transition-colors duration-500 overflow-hidden"
  >
    {/* Decorative Background Glow */}
    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-[100px] -mr-48 -mt-48 pointer-events-none"></div>

    <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between mb-12 gap-8">
      <div>
        <div className="flex items-center gap-4 mb-3">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Shield size={24} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-400 dark:to-blue-400">
              Security Registries
            </span>
          </h2>
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 italic border-l-2 border-indigo-500/20 pl-4">
          Definitive governance protocols for the enterprise mainframe.
        </p>
      </div>

      <div className="flex items-center gap-4 w-full lg:w-auto">
        <button
          onClick={onBack}
          className="flex-1 lg:flex-none flex items-center justify-center px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95 border border-transparent dark:border-slate-700"
        >
          <ArrowRight size={18} className="rotate-180 mr-3" />
          Hub
        </button>
        <button
          onClick={onAdd}
          className="flex-1 lg:flex-none flex items-center justify-center px-10 py-4 bg-slate-900 dark:bg-indigo-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl shadow-2xl shadow-indigo-500/20 hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-all active:scale-95 border border-transparent dark:border-white/10"
        >
          <Plus size={18} className="mr-3" />
          Provision Role
        </button>
      </div>
    </div>

    <div className="relative z-10 grid gap-5">
      {roles.map((role, idx) => (
        <motion.div
          key={role.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="group relative flex flex-col md:flex-row items-start md:items-center justify-between p-8 bg-white/40 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] hover:border-indigo-500/30 hover:bg-white dark:hover:bg-slate-800/40 transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 group"
        >
          <div className="flex items-center gap-8 flex-1 min-w-0">
            <div className="hidden sm:flex h-16 w-16 rounded-[1.5rem] bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800/50 items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-inner group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 animate-pulse-slow">
              <ShieldAlert size={28} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {role.name}
                </h3>
                <div className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase tracking-widest rounded-full border border-emerald-500/20">Active</div>
              </div>
              <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate italic max-w-xl">
                {role.description || "System default governance matrix without custom description."}
              </p>
            </div>
          </div>

          <div className="flex-shrink-0 mt-8 md:mt-0 md:ml-12 flex items-center gap-4">
            <button
              onClick={() => onEdit(role)}
              className="group/btn p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-indigo-500 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all duration-300 shadow-sm"
              title="Calibration"
            >
              <Settings size={20} className="group-hover/btn:rotate-90 transition-transform duration-500" />
            </button>
            <button
              onClick={() => onDelete(role.id)}
              className="group/btn p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-rose-500 hover:bg-rose-500 hover:text-white hover:border-rose-400 transition-all duration-300 shadow-sm"
              title="Decommission"
            >
              <Trash2 size={20} className="group-hover/btn:scale-110 group-hover/btn:-rotate-6 transition-transform" />
            </button>
          </div>
        </motion.div>
      ))}
    </div>

    {/* Footer Status */}
    <div className="relative z-10 mt-12 flex items-center gap-3 justify-center">
      <Zap size={14} className="text-amber-500 animate-pulse" />
      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-[0.3em] italic">Encrypted Database Link: Established (AES-256)</p>
    </div>
  </motion.div>
);

export default RoleList;
