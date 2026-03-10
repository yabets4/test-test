import React, { useState } from 'react';
import { User, Mail, Phone, Lock, UserPlus, Shield, Check, ArrowRight, ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAdminUsers } from '../hooks/useAdminUser';

const RoleCard = ({ role, isSelected, onSelect, isLoading }) => {
  const isSuperAdmin = role.name === 'super_admin';
  const isSubAdmin = role.name === 'sub_admin';

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => !isLoading && onSelect(role.name)}
      className={`relative flex-1 min-w-[140px] p-4 rounded-2xl border-2 transition-all cursor-pointer group ${isSelected
          ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-500'
        }`}
    >
      <div className={`p-2 w-10 h-10 rounded-xl mb-3 flex items-center justify-center transition-colors ${isSelected ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/30'
        }`}>
        {isSuperAdmin ? <ShieldCheck size={20} /> : isSubAdmin ? <Shield size={20} /> : <User size={20} />}
      </div>

      <h4 className="font-black text-xs uppercase tracking-widest">{role.name.replace('_', ' ')}</h4>
      <p className={`text-[10px] mt-1 font-medium ${isSelected ? 'text-indigo-100' : 'text-slate-500'}`}>
        {isSuperAdmin ? 'Full System Access' : isSubAdmin ? 'Restricted Admin' : 'Basic Permissions'}
      </p>

      {isSelected && (
        <div className="absolute top-3 right-3">
          <Check size={16} />
        </div>
      )}
    </motion.div>
  );
};

const CreateUserPage = () => {
  const { createUser, rolesQuery } = useAdminUsers();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: '',
  });
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.role) {
      setMessage({ type: 'error', text: 'Please select a system role.' });
      return;
    }

    createUser.mutate(formData, {
      onSuccess: () => {
        setMessage({ type: 'success', text: 'Identity created successfully!' });
        setFormData({ name: '', email: '', phone: '', password: '', role: '' });
        setTimeout(() => setMessage(null), 3000);
      },
      onError: (error) => {
        setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to initialize identity.' });
        setTimeout(() => setMessage(null), 5000);
      },
    });
  };

  const roles = rolesQuery.data || [];

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 page-transition flex items-center justify-center bg-slate-50 dark:bg-slate-950/50">
      <div className="max-w-2xl w-full space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">

        {/* Header Section */}
        <div className="text-center space-y-2">
          <div className="p-3 bg-indigo-600 dark:bg-indigo-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-indigo-200 dark:shadow-indigo-900/50 mb-4">
            <UserPlus size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Identity Provisioning
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Initialize a new administrative access layer</p>
        </div>

        {/* Main Form Panel */}
        <div className="glass-panel p-8 sm:p-10 relative overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

          <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
            {/* Identity Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Wickman"
                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-semibold placeholder:text-slate-400/50"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="j.wickman@nexus.sys"
                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-semibold placeholder:text-slate-400/50"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Contact String</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <Phone size={18} />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-semibold placeholder:text-slate-400/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Access Credential</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-semibold placeholder:text-slate-400/50"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1 flex items-center">
                  <Shield size={14} className="mr-2" />
                  System Authorization
                </label>
                {rolesQuery.isLoading && <div className="text-[10px] font-bold text-indigo-500 animate-pulse uppercase tracking-wider">Syncing Roles...</div>}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {roles.map((role) => (
                  <RoleCard
                    key={role.id || role.name}
                    role={role}
                    isSelected={formData.role === role.name}
                    onSelect={(val) => setFormData(p => ({ ...p, role: val }))}
                    isLoading={rolesQuery.isLoading}
                  />
                ))}
              </div>
            </div>

            {/* Action Area */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={createUser.isPending}
                className="w-full group relative flex items-center justify-center py-4 px-6 bg-gradient-to-r from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600 text-white font-black rounded-2xl hover:shadow-2xl hover:shadow-indigo-200 dark:hover:shadow-none transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                <AnimatePresence mode="wait">
                  {createUser.isPending ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center"
                    >
                      <div className="w-5 h-5 border-3 border-white/20 border-t-white rounded-full animate-spin mr-3" />
                      Authenticating Flow...
                    </motion.div>
                  ) : (
                    <motion.div
                      key="idle"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center"
                    >
                      Initialize New Identity
                      <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </form>
        </div>

        {/* Status Messages */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-4 rounded-2xl border flex items-center space-x-3 shadow-lg ${message.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400'
                  : 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400'
                }`}
            >
              <div className={`p-2 rounded-xl ${message.type === 'success' ? 'bg-emerald-100 dark:bg-emerald-950/50' : 'bg-rose-100 dark:bg-rose-950/50'}`}>
                {message.type === 'success' ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
              </div>
              <div className="flex-1">
                <p className="font-black text-xs uppercase tracking-widest">{message.type === 'success' ? 'Protocol Success' : 'System Interruption'}</p>
                <p className="text-sm font-semibold">{message.text}</p>
              </div>
              <button onClick={() => setMessage(null)} className="p-2 hover:bg-black/5 rounded-lg transition-colors">
                <ShieldCheck size={16} className="rotate-45" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <div className="flex items-center justify-center space-x-2 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em]">
          <Sparkles size={12} />
          <span>Secure Identity Provisioning Engine v4.0</span>
          <Sparkles size={12} />
        </div>
      </div>
    </div>
  );
};

export default CreateUserPage;
