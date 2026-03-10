import { useState } from 'react';
import { Database, Download, RefreshCw, AlertTriangle, ShieldCheck, HardDrive, LayoutDashboard, CloudLightning, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BackupTable from '../components/BackupTable';
import { useDataMigration } from '../../../hooks/useDataMigration';
import { useDashboardStats } from '../../../hooks/useDashboardStats';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
};

function DataMigrationPage() {
  const { backups, isLoading, createBackup, downloadBackup } = useDataMigration();
  const { data: statsData, isLoading: statsLoading, error: statsError } = useDashboardStats();
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateBackup = async () => {
    setIsCreating(true);
    try {
      await createBackup.mutateAsync();
    } catch (err) {
      console.error('Backup creation failed:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDownload = async (backupId) => {
    try {
      await downloadBackup(backupId);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Failed to download backup file.');
    }
  };

  const handleRestore = (backupId) => {
    if (window.confirm(`Are you sure you want to restore system state from backup ${backupId}? This action cannot be undone.`)) {
      console.log(`Restoring from backup: ${backupId}`);
    }
  };

  return (
    <div className="relative min-h-screen p-8 overflow-hidden transition-colors duration-500">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-[100px] -z-10" />
      <div className="absolute top-[20%] right-[10%] w-[15%] h-[15%] bg-rose-500/5 dark:bg-rose-500/10 rounded-full blur-[80px] -z-10" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-10 max-w-7xl mx-auto relative z-10"
      >
        {/* Header Section */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-white/5">
          <div>
            <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold tracking-widest text-xs uppercase mb-2">
              <Activity className="w-4 h-4" />
              <span>System Utilities</span>
            </div>
            <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none italic">
              DATA <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-400 dark:from-indigo-400 dark:to-indigo-200 uppercase not-italic">Migration</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-4 text-lg max-w-xl font-medium">
              Enterprise-grade backup orchestration and data recovery suite for high-availability systems.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCreateBackup}
            disabled={isCreating}
            className={`group relative overflow-hidden flex items-center space-x-3 px-8 py-4 rounded-2xl font-black transition-all shadow-xl ${isCreating
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              : 'bg-indigo-600 dark:bg-white text-white dark:text-slate-900 hover:shadow-indigo-500/25 dark:hover:shadow-white/10'
              }`}
          >
            {/* Shimmer Effect */}
            <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 dark:via-white/40 to-transparent pointer-events-none" />

            {isCreating ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Database className="w-5 h-5" />
            )}
            <span className="uppercase tracking-tighter">
              {isCreating ? 'Engine Synchronizing...' : 'Create Master Backup'}
            </span>
          </motion.button>
        </motion.div>

        {/* Stats Grid (driven by backend) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statsLoading ? (
            [0, 1, 2].map((i) => (
              <motion.div key={i} variants={itemVariants} className="p-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] backdrop-blur-xl shadow-sm dark:shadow-2xl animate-pulse" />
            ))
          ) : statsError ? (
            <div className="col-span-3 p-6 rounded-3xl border border-rose-200 bg-rose-50 text-rose-700">Failed to load stats</div>
          ) : (
            (() => {
              const stats = statsData?.data || statsData || {};
              const grid = [
                { label: 'System Health', value: stats.systemHealth || 'Unknown', icon: ShieldCheck, color: 'emerald' },
                { label: 'Storage Consumption', value: stats.storageConsumption || '—', icon: HardDrive, color: 'indigo' },
                { label: 'API Volume', value: stats.apiCallVolume || '—', icon: CloudLightning, color: 'rose' },
              ];

              return grid.map((stat, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  whileHover={{ y: -5, borderColor: 'rgba(79, 70, 229, 0.2)' }}
                  style={{ borderColor: 'rgba(226,232,240,1)' }}
                  className="group p-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] backdrop-blur-xl shadow-sm dark:shadow-2xl transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-4 rounded-2xl bg-${stat.color}-500/10 text-${stat.color}-600 dark:text-${stat.color}-400 group-hover:bg-${stat.color}-500/20 transition-all shadow-inner`}>
                      <stat.icon className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-500 dark:text-slate-500 uppercase tracking-[0.2em]">{stat.label}</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">{stat.value}</p>
                    </div>
                  </div>
                </motion.div>
              ));
            })()
          )}
        </div>

        {/* Table Section */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="h-[2px] w-8 bg-indigo-600 dark:bg-indigo-500 rounded-full" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Version History</h2>
            <div className="flex-grow h-[1px] bg-slate-200 dark:bg-white/5" />
            <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-400/20">
              {backups.length} ACTIVE RELEASES
            </span>
          </div>

          <BackupTable
            backups={backups}
            onDownload={handleDownload}
            onRestore={handleRestore}
            isLoading={isLoading}
          />
        </motion.div>

        {/* Bottom Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
          <motion.div
            variants={itemVariants}
            className="lg:col-span-2 group p-10 rounded-[40px] border border-slate-200 dark:border-white/10 bg-gradient-to-br from-indigo-500/5 dark:from-indigo-500/10 via-transparent to-transparent backdrop-blur-3xl shadow-sm dark:shadow-3xl relative overflow-hidden"
          >
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] dark:opacity-5">
              <Download className="w-64 h-64 -rotate-12 dark:text-white" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center space-x-4 mb-8">
                <div className="p-4 rounded-2xl bg-indigo-600 dark:bg-indigo-500 text-white shadow-indigo-500/40 shadow-lg">
                  <Download className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white italic uppercase tracking-tighter">Bridge Export</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-10 max-w-lg font-medium">
                Produce enterprise-grade, auditable snapshots optimized for cross-platform migrations and regulatory compliance. The Bridge engine enforces end-to-end data integrity and schema fidelity, delivering audit-ready exports with deterministic parity between source systems and payloads.
              </p>
              {/* Secure handshake action removed — preserved panel text only */}
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="p-10 rounded-[40px] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-slate-900/40 backdrop-blur-2xl flex flex-col justify-between items-center text-center shadow-inner"
          >
            <div className="space-y-6">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-indigo-500/20 dark:bg-indigo-500/30 blur-2xl rounded-full scale-150" />
                <div className="relative p-6 rounded-full bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 ring-1 ring-slate-200 dark:ring-white/10 shadow-sm">
                  <Database className="w-12 h-12" />
                </div>
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 dark:text-white italic tracking-tighter uppercase">Ghost Schedules</h4>
                <p className="text-slate-500 dark:text-slate-500 mt-3 font-medium leading-snug">
                  Automated background sync active.<br />
                  <span className="text-indigo-600 dark:text-indigo-400/80 font-bold tracking-widest text-[10px] uppercase">Next Cycle: 02:00 AM UTC</span>
                </p>
              </div>
            </div>

            <div className="w-full h-[1px] bg-slate-200 dark:bg-white/5 my-6" />
            {/* Access Core Settings button removed as it was unused */}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default DataMigrationPage;
