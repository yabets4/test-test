import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Archive, Shield, Database, LayoutDashboard, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCompanyExport } from '../../../hooks/useCompanyExport';
import { useCompany } from '../../../hooks/useCompany';

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const TenantMigrationPage = () => {
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [format, setFormat] = useState('zip');
  const { downloadFile, exportCompany } = useCompanyExport();
  const { companiesQuery } = useCompany();
  const companies = companiesQuery.data?.data || companiesQuery.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCompanyId) return;

    const selected = companies.find(
      (c) => c.company_id === selectedCompanyId || c.id === selectedCompanyId
    );
    const company_name = selected?.company_name || selected?.name || '';

    try {
      await downloadFile({ company_name, company_id: selectedCompanyId, format });
      setSelectedCompanyId('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0c10] text-slate-900 dark:text-slate-100 py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 dark:bg-indigo-500/20 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 dark:bg-blue-500/20 blur-[100px] rounded-full" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-2xl w-full mx-auto relative z-10"
      >


        <div className="p-1 md:p-12 rounded-[48px] border border-slate-200 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl shadow-2xl relative overflow-hidden">
          {/* Header Section */}
          <div className="relative mb-12 text-center">
            <motion.div
              variants={itemVariants}
              className="flex justify-center mb-6"
            >
              <div className="relative p-6 rounded-3xl bg-indigo-600 dark:bg-indigo-500 text-white shadow-2xl shadow-indigo-500/40">
                <Globe className="w-10 h-10" />
                <div className="absolute -top-2 -right-2 p-2 rounded-xl bg-emerald-500 text-white shadow-lg">
                  <Shield className="w-4 h-4" />
                </div>
              </div>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white italic uppercase tracking-tighter mb-4"
            >
              Bridge <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-400 dark:to-blue-400">Handshake</span>
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="text-slate-500 dark:text-slate-400 font-medium text-lg leading-relaxed max-w-sm mx-auto"
            >
              Initiate a high-fidelity data extraction. All tenant modules will be archived into a secure Zipped CSV bundle.
            </motion.p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <motion.div variants={itemVariants}>
              <label htmlFor="company-select" className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-3 ml-2">
                Tenant Designation
              </label>
              <div className="relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Database className="w-5 h-5" />
                </div>
                {companiesQuery.isLoading ? (
                  <div className="block w-full rounded-2xl bg-slate-100 dark:bg-slate-800/50 text-slate-900 dark:text-white border-none p-5 pl-14 placeholder-slate-400 font-black text-sm">Loading tenants...</div>
                ) : companiesQuery.error ? (
                  <div className="block w-full rounded-2xl bg-slate-100 dark:bg-slate-800/50 text-red-600 p-5 pl-14">Failed to load tenants</div>
                ) : (
                  <select
                    id="company-select"
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    className="block w-full rounded-2xl bg-slate-100 dark:bg-slate-800/50 text-slate-900 dark:text-white border-none focus:ring-2 focus:ring-indigo-500 p-5 pl-14 placeholder-slate-400 dark:placeholder-slate-600 font-black uppercase tracking-widest text-sm transition-all shadow-inner"
                    required
                  >
                    <option value="">SELECT COMPANY...</option>
                    {companies.map((company) => (
                      <option key={company.company_id || company.id} value={company.company_id || company.id}>
                        {company.company_name || company.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                className={`p-6 rounded-3xl border-2 transition-all cursor-pointer relative overflow-hidden group ${format === 'zip' ? 'bg-indigo-600/10 border-indigo-600' : 'bg-slate-50 dark:bg-slate-800/30 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                onClick={() => setFormat('zip')}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl ${format === 'zip' ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
                    <Archive className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className={`text-xs font-black uppercase tracking-widest ${format === 'zip' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>Zipped Bundle</h4>
                    <p className="text-[10px] font-medium text-slate-500 mt-0.5">Full multi-table CSV</p>
                  </div>
                </div>
              </div>

              <div
                className={`p-6 rounded-3xl border-2 transition-all cursor-pointer relative overflow-hidden opacity-50 cursor-not-allowed ${format === 'pdf' ? 'bg-indigo-600/10 border-indigo-600' : 'bg-slate-50 dark:bg-slate-800/30 border-transparent'}`}
                title="PDF is legacy. Use Zipped Bundle for parity."
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-500`}>
                    <LayoutDashboard className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Legacy PDF</h4>
                    <p className="text-[10px] font-medium text-slate-500 mt-0.5">Flat surface report</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={exportCompany.isPending}
              className="w-full flex items-center justify-center py-6 px-4 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl hover:bg-indigo-500 dark:hover:bg-indigo-400 transition-all shadow-[0_20px_40px_-15px_rgba(79,70,229,0.4)] font-black uppercase tracking-[0.2em] text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exportCompany.isPending ? (
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Synchronizing...</span>
                </div>
              ) : (
                <div className="flex items-center">
                  <Send size={18} className="mr-3" />
                  <span>Initiate Secure Extraction</span>
                </div>
              )}
            </motion.button>
          </form>

          {/* Security Banner */}
          <motion.div
            variants={itemVariants}
            className="mt-12 p-6 rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-start space-x-4"
          >
            <div className="p-2 bg-emerald-500/10 text-emerald-600 rounded-lg">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Encryption Active</p>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed">
                All data payloads are encrypted at rest before extraction. The Zipped CSV engine ensures 100% data parity between source and payload.
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default TenantMigrationPage;
