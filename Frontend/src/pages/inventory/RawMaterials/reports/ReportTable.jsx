// pages/InventoryManagement/reports/ReportTable.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownCircle, ArrowUpCircle, ChevronsRightLeft, RefreshCcw, Package, Database, Activity, MapPin, Tag } from 'lucide-react';

const ReportTable = ({ reportType, reportData, loading }) => {
  if (loading) return (
    <div className="flex flex-col justify-center items-center h-64 gap-4">
      <div className="w-12 h-12 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-widest italic text-slate-500">Decrypting Logic Layers...</p>
    </div>
  );

  if (!reportData || reportData.length === 0) return (
    <div className="flex flex-col justify-center items-center h-64 gap-6 p-12 bg-slate-50/50 dark:bg-slate-900/50 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800">
      <Activity size={48} className="text-slate-200 dark:text-slate-800" />
      <div className="text-center">
        <h4 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em] italic mb-2">Zero Result Singularity</h4>
        <p className="text-[10px] font-bold text-slate-400/50 uppercase italic tracking-widest">Adjust filters to re-establish data stream</p>
      </div>
    </div>
  );

  return (
    <div className="overflow-x-auto custom-scrollbar">
      <table className="min-w-full border-separate border-spacing-y-3">
        <thead>
          <tr className="text-left">
            {reportType === 'stockSummary' && (
              <>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">DESIGNATION</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">CLASS</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">BALANCE</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">MIN_THRESHOLD</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">VALUATION</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">SPATIAL HUB</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic text-right">STATUS</th>
              </>
            )}

            {reportType === 'movementHistory' && (
              <>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">FLUX_ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">SUBJECT</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">VECTOR</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">MAGNITUDE</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">TEMPORAL</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">PATHWAY</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic text-right">AUTH_PROTOCOL</th>
              </>
            )}

            {reportType === 'lowStockAlerts' && (
              <>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">DESIGNATION</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">CLASS</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">BALANCE</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic text-right">STATUS</th>
              </>
            )}
          </tr>
        </thead>

        <tbody>
          {reportData.map((row, index) => (
            <motion.tr
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className="group"
            >
              {reportType === 'stockSummary' && (
                <>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl rounded-l-2xl border-y border-l border-white dark:border-slate-700/50">
                    <span className="font-mono text-[10px] font-black text-slate-400">{row.id}</span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg group-hover:rotate-6 transition-transform">
                        <Package size={14} />
                      </div>
                      <span className="font-black text-slate-950 dark:text-white uppercase italic tracking-tight">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{row.category}</span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="text-sm font-black italic">{row.currentStock} <span className="text-[9px] font-normal tracking-widest">{row.uom}</span></span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="font-mono text-xs text-slate-400 font-bold tracking-widest">{row.minStockLevel}</span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="font-black italic text-emerald-500 font-mono text-xs">${row.costPrice.toFixed(2)}</span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <MapPin size={12} className="text-slate-400" />
                      <span className="text-[10px] font-black text-slate-500 uppercase italic truncate max-w-[100px]">{row.location}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl rounded-r-2xl border-y border-r border-white dark:border-slate-700/50 text-right">
                    <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg border ${row.status === 'Low Stock' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                      {row.status}
                    </span>
                  </td>
                </>
              )}

              {reportType === 'movementHistory' && (
                <>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl rounded-l-2xl border-y border-l border-white dark:border-slate-700/50">
                    <span className="font-mono text-[10px] font-black text-slate-400">{row.id}</span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="font-black text-slate-950 dark:text-white uppercase italic tracking-tight">{row.rawMaterialName} <span className="text-[10px] text-slate-400 font-mono">#{row.rawMaterialId}</span></span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${row.movementType === 'Inbound' ? 'bg-emerald-500/20 text-emerald-500' : row.movementType === 'Outbound' ? 'bg-rose-500/20 text-rose-500' : 'bg-blue-500/20 text-blue-500'}`}>
                        {row.movementType === 'Inbound' && <ArrowDownCircle size={14} />}
                        {row.movementType === 'Outbound' && <ArrowUpCircle size={14} />}
                        {row.movementType === 'Transfer' && <ChevronsRightLeft size={14} />}
                        {row.movementType === 'Adjustment' && <RefreshCcw size={14} />}
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest italic">{row.movementType}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="font-black italic text-lg">{row.quantity} <span className="text-[9px] font-normal tracking-widest">{row.uom}</span></span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="text-[10px] font-black text-slate-400 font-mono tracking-tighter">{row.movementDate}</span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50">
                    <span className="text-[10px] font-black text-slate-500 uppercase italic leading-tight">
                      {row.fromLocation && row.toLocation && row.movementType === 'Transfer' ? `${row.fromLocation} -> ${row.toLocation}` :
                        row.fromLocation && row.movementType === 'Outbound' ? `FS_ORIGIN: ${row.fromLocation}` :
                          row.toLocation && row.movementType === 'Inbound' ? `FS_TARGET: ${row.toLocation}` : 'VECT_UNDEFINED'}
                    </span>
                  </td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl rounded-r-2xl border-y border-r border-white dark:border-slate-700/50 text-right">
                    <span className="text-[10px] font-black text-blue-500 bg-blue-500/10 px-3 py-1 rounded-lg border border-blue-500/20 uppercase tracking-widest italic">{row.responsiblePerson}</span>
                  </td>
                </>
              )}

              {reportType === 'lowStockAlerts' && (
                <>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl rounded-l-2xl border-y border-l border-white dark:border-slate-700/50 text-sm font-medium text-gray-900 dark:text-gray-100 font-mono">{row.id}</td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50 font-black uppercase italic tracking-tight text-slate-900 dark:text-white">{row.name}</td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">{row.category}</td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl border-y border-white dark:border-slate-700/50 font-black italic text-rose-500">{row.currentStock} <span className="text-[10px] font-normal text-slate-500">{row.uom}</span></td>
                  <td className="px-6 py-4 bg-white/40 dark:bg-slate-800/20 backdrop-blur-xl rounded-r-2xl border-y border-r border-white dark:border-slate-700/50 text-right">
                    <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg border bg-rose-500/10 text-rose-500 border-rose-500/20`}>
                      {row.status}
                    </span>
                  </td>
                </>
              )}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReportTable;
