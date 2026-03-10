import React from 'react';
import { Download, RefreshCw, FileText, Database, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const tableVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const rowVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

function BackupTable({ backups = [], onDownload, onRestore, isLoading }) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[32px] animate-pulse">
        <div className="relative">
          <Database className="w-16 h-16 text-slate-300 dark:text-slate-700" />
          <RefreshCw className="w-6 h-6 text-indigo-500 absolute -bottom-1 -right-1 animate-spin" />
        </div>
        <div className="space-y-3 flex flex-col items-center">
          <div className="h-4 w-64 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
          <div className="h-3 w-40 bg-slate-100 dark:bg-slate-900 rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-[32px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] backdrop-blur-3xl shadow-sm dark:shadow-3xl">
      <div className="overflow-x-auto min-w-full">
        <motion.table
          variants={tableVariants}
          initial="hidden"
          animate="visible"
          className="w-full text-left border-collapse"
        >
          <thead>
            <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/5">
              <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Signature</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Temporal Marker</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Integrity</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Payload</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.03]">
            <AnimatePresence>
              {backups.length > 0 ? (
                backups.map((backup) => (
                  <motion.tr
                    key={backup.id}
                    variants={rowVariants}
                    layout
                    className="group hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-all duration-300"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-500/20 group-hover:scale-110 transition-all border border-indigo-500/10">
                          <FileText className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-black text-slate-900 dark:text-slate-200 tracking-tighter uppercase">{backup.id}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">
                          {new Date(backup.timestamp).toLocaleDateString()}
                        </span>
                        <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
                          {new Date(backup.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-lg transition-all ${backup.status === 'Completed'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 animate-pulse'
                        }`}>
                        {backup.status === 'Completed' && <ShieldCheck className="w-3 h-3 mr-2" />}
                        {backup.status}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-mono text-xs font-black text-indigo-700 dark:text-indigo-300 py-1 px-2 rounded-md bg-indigo-500/5">{backup.fileSize || backup.file_size}</span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end space-x-3 opacity-100 translate-x-0 transition-all">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onDownload(backup.id)}
                          className="p-3 rounded-2xl bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-all border border-slate-200 dark:border-white/5"
                          title="Download Extract"
                        >
                          <Download className="w-5 h-5" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onRestore(backup.id)}
                          className="p-3 rounded-2xl bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-all border border-slate-200 dark:border-white/5"
                          title="Trigger Restoration"
                        >
                          <RefreshCw className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <motion.tr variants={rowVariants}>
                  <td colSpan="5" className="px-8 py-32 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="relative">
                        <Database className="w-20 h-20 text-slate-300 dark:text-slate-800 opacity-20" />
                        <div className="absolute inset-0 bg-indigo-500/10 dark:bg-indigo-500/20 blur-[40px] rounded-full" />
                      </div>
                      <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-xs">No synchronization history found.</p>
                    </div>
                  </td>
                </motion.tr>
              )}
            </AnimatePresence>
          </tbody>
        </motion.table>
      </div>
    </div>
  );
}

export default BackupTable;
