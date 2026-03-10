import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, User, CheckCircle2, ShieldAlert, Sparkles, UserPlus } from 'lucide-react';

const UserRoleModal = ({ user, roles, onSave, onClose }) => {
  const [selectedRoleIds, setSelectedRoleIds] = useState(user.roles || []);

  const handleToggleRole = (roleName) => {
    setSelectedRoleIds(prev =>
      prev.includes(roleName) ? prev.filter(r => r !== roleName) : [...prev, roleName]
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl w-full max-w-xl overflow-hidden border border-slate-200 dark:border-slate-800"
      >
        <div className="flex flex-col max-h-[85vh]">
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-500" />
                <div className="relative p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-lg ring-1 ring-slate-200/50 dark:ring-slate-700">
                  <UserPlus size={24} className="text-blue-500" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  Access Configuration
                </h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                  Privilege Assignment for <span className="text-indigo-500">{user.name}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-all font-black text-xs uppercase"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/20">
            <div className="grid gap-3">
              {roles.map((role, idx) => {
                const isSelected = selectedRoleIds.includes(role.name);
                return (
                  <motion.div
                    key={role.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => handleToggleRole(role.name)}
                    className={`group cursor-pointer flex items-center justify-between p-5 rounded-2xl border-2 transition-all duration-300 ${isSelected
                      ? 'bg-blue-500/10 border-blue-500/50 shadow-lg shadow-blue-500/10'
                      : 'bg-white dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 hover:border-blue-500/30'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2.5 rounded-xl border transition-colors ${isSelected
                        ? 'bg-blue-500 text-white border-blue-400 shadow-inner'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}>
                        <ShieldCheck size={18} />
                      </div>
                      <div>
                        <span className={`text-sm font-black uppercase tracking-tight transition-colors ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'
                          }`}>
                          {role.name}
                        </span>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5 truncate max-w-[200px] italic">
                          {role.description || "Authorized access protocol."}
                        </p>
                      </div>
                    </div>

                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isSelected
                      ? 'bg-blue-500 border-blue-400 scale-110'
                      : 'bg-transparent border-slate-300 dark:border-slate-600'
                      }`}>
                      {isSelected && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-md sticky bottom-0 z-20">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-yellow-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Security Clearance Level Finalized</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200/50 dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => onSave(user.user_id || user.id, selectedRoleIds)}
                className="px-8 py-3 bg-blue-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-500/30 hover:bg-blue-50 transition-all active:scale-95 border border-blue-400/30"
              >
                Apply Protocols
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default UserRoleModal;
