import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Settings, User, Database, ShoppingCart, List, CreditCard, Truck, Factory, Layers,
  Search, Shield, Info, CheckCircle2, ChevronDown, Lock
} from 'lucide-react';

const RoleModal = ({ role, permissions, onSave, onClose }) => {
  const [roleData, setRoleData] = useState(role || { name: '', description: '', permissions: [] });
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedModules, setExpandedModules] = useState(Object.keys(permissions));

  const handleCheckboxChange = (permission) => {
    setRoleData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission],
    }));
  };

  const toggleModule = (module) => {
    setExpandedModules(prev =>
      prev.includes(module) ? prev.filter(m => m !== module) : [...prev, module]
    );
  };

  const filteredModules = Object.entries(permissions).filter(([moduleName, perms]) =>
    moduleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    perms.some(perm => perm.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const moduleIcons = {
    'System & Admin': Settings,
    'CRM': User,
    'Inventory': Database,
    'Sales': ShoppingCart,
    'Project Management': List,
    'Finance': CreditCard,
    'Shipping & Logistics': Truck,
    'Manufacturing': Factory,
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
        className="relative bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 dark:border-slate-800"
      >
        <div className="flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500">
                <Shield size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  {role ? 'Refine Protocol' : 'Issue New Directive'}
                </h3>
                <p className="text-[10px] font-black pointer-events-none text-slate-400 uppercase tracking-widest italic">
                  Security Role Configuration Engine
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-10 py-8 space-y-10 custom-scrollbar">
            {/* Core Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  <Info size={12} />
                  Role Designation
                </label>
                <div className="relative group">
                  <input
                    type="text"
                    className="w-full pl-6 pr-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-bold placeholder:text-slate-400 dark:placeholder:text-slate-600"
                    value={roleData.name}
                    onChange={(e) => setRoleData({ ...roleData, name: e.target.value })}
                    placeholder="e.g., COMMAND_DIRECTOR_X"
                  />
                  <div className="absolute top-1/2 -right-1 w-1 h-6 bg-indigo-500 rounded-full -translate-y-1/2 opacity-0 group-focus-within:opacity-100 transition-opacity" />
                </div>
              </div>
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  <Database size={12} />
                  Abstract Objective
                </label>
                <textarea
                  className="w-full pl-6 pr-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-bold placeholder:text-slate-400 dark:placeholder:text-slate-600 resize-none"
                  rows="1"
                  value={roleData.description}
                  onChange={(e) => setRoleData({ ...roleData, description: e.target.value })}
                  placeholder="Define the scope of this security tier..."
                />
              </div>
            </div>

            {/* Permissions Section */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 flex items-center gap-2">
                  <Lock size={12} />
                  Permission Matrix
                </h4>
                <div className="relative w-full sm:w-64">
                  <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-indigo-500/20 text-xs font-bold transition-all"
                    placeholder="Filter protocols..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4">
                {filteredModules.map(([module, perms]) => {
                  const Icon = moduleIcons[module] || Layers;
                  const isExpanded = expandedModules.includes(module);
                  const selectedCount = perms.filter(p => roleData.permissions.includes(p)).length;

                  return (
                    <motion.div
                      key={module}
                      layout
                      className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-[1.5rem] overflow-hidden transition-all duration-300 hover:border-indigo-500/20"
                    >
                      <button
                        onClick={() => toggleModule(module)}
                        className="w-full flex items-center justify-between p-5 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm ${selectedCount > 0 ? "text-indigo-500" : "text-slate-400"}`}>
                            <Icon size={18} />
                          </div>
                          <div className="text-left">
                            <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{module}</span>
                            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                              {selectedCount} / {perms.length} Active Protocols
                            </p>
                          </div>
                        </div>
                        <ChevronDown size={18} className={`text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-white/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800"
                          >
                            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {perms.map(perm => (
                                <label
                                  key={perm}
                                  className={`group/perm flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-300 border ${roleData.permissions.includes(perm)
                                      ? 'bg-indigo-500/5 border-indigo-500/20'
                                      : 'bg-transparent border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
                                    }`}
                                >
                                  <div className="relative">
                                    <input
                                      type="checkbox"
                                      className="sr-only peer"
                                      checked={roleData.permissions.includes(perm)}
                                      onChange={() => handleCheckboxChange(perm)}
                                    />
                                    <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 peer-checked:bg-indigo-600 peer-checked:border-indigo-600 transition-all flex items-center justify-center">
                                      <CheckCircle2 size={12} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                                    </div>
                                  </div>
                                  <span className={`text-[11px] font-bold lowercase tracking-wide transition-colors ${roleData.permissions.includes(perm) ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 group-hover/perm:text-slate-700'
                                    }`}>
                                    {perm}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-10 py-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-md sticky bottom-0 z-20">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)] animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ready for Deployment</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-8 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95 border border-slate-200/50 dark:border-slate-700"
              >
                Abort
              </button>
              <button
                onClick={() => onSave(roleData)}
                disabled={!roleData.name}
                className="px-10 py-3.5 bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-500/30 hover:bg-indigo-500 transition-all active:scale-95 border border-indigo-400/30"
              >
                Commit Changes
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RoleModal;
