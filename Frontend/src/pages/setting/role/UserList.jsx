import { motion } from 'framer-motion';
import { Users, ArrowRight, UserCog, Mail, Shield, ShieldCheck, Zap, Server } from 'lucide-react';

const UserList = ({ users, getUserRoles, onAssignRoles, onBack }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    className="relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-3xl p-10 md:p-14 rounded-[3.5rem] border border-white dark:border-slate-800 shadow-3xl shadow-indigo-500/5 transition-colors duration-500 overflow-hidden"
  >
    {/* Decorative Background Patterns */}
    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-[100px] -mr-64 -mt-64 pointer-events-none transition-transform group-hover:scale-125 duration-1000"></div>

    <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between mb-12 gap-8">
      <div>
        <div className="flex items-center gap-4 mb-3">
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Users size={24} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Neural Personnel
            </span>
          </h2>
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 italic border-l-2 border-blue-500/20 pl-4">
          Synchronizing authenticated identity nodes with the core mesh.
        </p>
      </div>

      <button
        onClick={onBack}
        className="flex items-center justify-center px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95 border border-transparent dark:border-slate-700 w-full lg:w-auto"
      >
        <ArrowRight size={18} className="rotate-180 mr-3" />
        Hub
      </button>
    </div>

    <div className="relative z-10 grid gap-5">
      {users.map((user, idx) => (
        <motion.div
          key={user.id}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="group relative flex flex-col md:flex-row items-start md:items-center justify-between p-8 bg-white/40 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] hover:border-blue-500/30 hover:bg-white dark:hover:bg-slate-800/40 transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-blue-500/5"
        >
          <div className="flex items-center gap-8 flex-1 min-w-0">
            <div className="hidden sm:flex h-20 w-20 rounded-[1.5rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-blue-600 transition-all duration-500 overflow-hidden relative ring-4 ring-slate-50 dark:ring-slate-800/50">
              <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                alt={user.name}
                className="w-full h-full object-cover p-1 relative z-10 group-hover:brightness-110"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {user.name}
                </h3>
                <div className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 text-[8px] font-black uppercase tracking-widest rounded-full border border-indigo-500/20 flex items-center gap-1">
                  <Server size={8} /> Node Active
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-slate-300 dark:text-slate-600" />
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate italic">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 mt-8 md:mt-0 md:ml-12 flex items-center gap-8">
            <div className="flex flex-wrap justify-end gap-2 max-w-[250px]">
              {(user.roles || []).map((role, rIdx) => (
                <span key={rIdx} className="px-3 py-1 rounded-xl bg-slate-50 dark:bg-slate-900 text-indigo-500 dark:text-indigo-400 text-[9px] font-black uppercase tracking-widest border border-slate-100 dark:border-slate-700 shadow-sm group-hover:border-indigo-500/20 transition-all">
                  {role}
                </span>
              ))}
              {(!user.roles || user.roles.length === 0) && (
                <span className="px-3 py-1 rounded-xl bg-rose-500/5 text-rose-500 text-[9px] font-black uppercase tracking-widest border border-rose-500/10 italic">
                  Access Pending
                </span>
              )}
            </div>

            <button
              onClick={() => onAssignRoles(user)}
              className="flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 dark:bg-blue-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl shadow-2xl shadow-indigo-500/20 hover:bg-blue-600 dark:hover:bg-blue-500 transition-all active:scale-95 border border-white/10"
            >
              <ShieldCheck size={18} />
              Protocol
            </button>
          </div>
        </motion.div>
      ))}
    </div>

    {/* Footer Status */}
    <div className="relative z-10 mt-12 flex items-center gap-3 justify-center">
      <Zap size={14} className="text-blue-500 animate-pulse" />
      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-[0.3em] italic">Identity Matrix Nodes: {users.length} | Pulse: Synchronized</p>
    </div>
  </motion.div>
);

export default UserList;
