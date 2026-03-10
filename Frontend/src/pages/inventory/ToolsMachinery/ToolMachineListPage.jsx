import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  SortAsc,
  SortDesc,
  Wrench,
  XCircle,
  CheckCircle,
  Filter,
  Sparkles,
  ChevronRight,
  Activity
} from 'lucide-react';
import { useTools, useDeleteTool } from '../../inventory/hooks/useToolsMachinery';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const ToolMachineListPage = () => {
  const navigate = useNavigate();
  const { data: toolsMachinery = [], isLoading: loading, isError, error: apiError } = useTools();
  const deleteToolMutation = useDeleteTool();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (apiError) {
      setError(apiError.message || 'Failed to load tools and machinery.');
    }
  }, [apiError]);

  const filteredAndSortedToolsMachinery = useMemo(() => {
    let sortableItems = [...toolsMachinery];
    if (searchTerm) {
      sortableItems = sortableItems.filter(item =>
        item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.asset_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.status?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (sortConfig.key.includes('Date')) {
          const dateA = aValue ? new Date(aValue) : null;
          const dateB = bValue ? new Date(bValue) : null;
          if (dateA && dateB) return sortConfig.direction === 'ascending' ? dateA - dateB : dateB - dateA;
          if (!dateA) return 1;
          if (!dateB) return -1;
        }
        if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [toolsMachinery, searchTerm, sortConfig]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const statusThemes = {
    'Operational': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
    'Under Maintenance': 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
    'Out of Service': 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
    'Retired': 'text-slate-500 bg-slate-500/10 border-slate-500/20 shadow-none'
  };

  const formatDate = (value) => {
    if (!value) return 'N/A';
    const cleaned = String(value).replace(/\[|\]/g, '');
    const d = new Date(cleaned);
    return isNaN(d) ? 'N/A' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isOverdue = (date) => {
    if (!date) return false;
    const cleaned = String(date).replace(/\[|\]/g, '');
    const d = new Date(cleaned);
    return !isNaN(d) && d < new Date();
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
      <div className="relative w-24 h-24 mb-6">
        <LoadingSpinner size="lg" className="text-blue-500" />
        <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
      </div>
      <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Syncing Asset Registry...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
      {/* Dynamic Background Assets */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-100/40 via-blue-50/20 to-transparent dark:from-blue-900/10 dark:via-transparent dark:to-transparent pointer-events-none z-0"></div>
      <div className="absolute top-[-10%] right-[-5%] w-[45%] h-[45%] rounded-full bg-blue-400/5 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[10%] left-[-10%] w-[35%] h-[35%] rounded-full bg-indigo-400/5 blur-[120px] pointer-events-none z-0"></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-7xl">

        {/* Header Module */}
        <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div className="flex items-center gap-6">
            <motion.div
              initial={{ rotate: -15, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              className="p-4 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-2xl shadow-blue-500/20 text-white ring-4 ring-blue-500/10"
            >
              <Wrench size={32} strokeWidth={2.5} />
            </motion.div>
            <div>
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2">
                Asset <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">Registry</span>
              </h1>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest italic border border-blue-200 dark:border-blue-800/50">
                  Tooling & Machinery
                </span>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic flex items-center gap-1">
                  <Activity size={10} className="text-emerald-500" /> System Active
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            <div className="relative w-full sm:w-80 group">
              <Search className="absolute inset-y-0 left-4 my-auto w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search Assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white dark:focus:bg-slate-800 transition-all font-bold italic text-sm placeholder:text-slate-400"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05, translateY: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/inventory/tools-machinery/new')}
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase text-xs tracking-widest italic flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 transition-all"
            >
              <Plus size={18} /> Add New Asset
            </motion.button>
          </div>
        </header>

        {/* Action Bar / Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Assets', value: toolsMachinery.length, icon: Wrench, color: 'blue' },
            { label: 'Operational', value: toolsMachinery.filter(t => t.status === 'Operational').length, icon: CheckCircle, color: 'emerald' },
            { label: 'In Service', value: toolsMachinery.filter(t => t.status === 'Under Maintenance').length, icon: Activity, color: 'amber' },
            { label: 'Offline', value: toolsMachinery.filter(t => t.status === 'Out of Service').length, icon: XCircle, color: 'rose' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/50 dark:border-slate-700 p-5 rounded-3xl shadow-lg border-b-4"
              style={{ borderBottomColor: `var(--tw-color-${stat.color}-500)` }}
            >
              <div className="flex justify-between items-start mb-2">
                <stat.icon size={18} className={`text-${stat.color}-500 opacity-60`} />
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{stat.label}</span>
              </div>
              <div className="text-2xl font-black text-slate-800 dark:text-white font-mono">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Asset Table Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/50 dark:bg-slate-800/30 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
        >
          {filteredAndSortedToolsMachinery.length === 0 ? (
            <div className="p-24 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 dark:bg-slate-700 rounded-3xl flex items-center justify-center opacity-40">
                <Search size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-300 dark:text-slate-600 uppercase italic tracking-widest">No Matches Discovered</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mt-2 italic">Refine your search parameters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700/50">
                    {[
                      { key: 'asset_id', label: 'ID' },
                      { key: 'name', label: 'Item Designation' },
                      { key: 'type', label: 'Classification' },
                      { key: 'status', label: 'Health Status' },
                      { key: 'location', label: 'Deployment' },
                      { key: 'next_maintenance_date', label: 'Sched. Maintenance' },
                    ].map((col) => (
                      <th
                        key={col.key}
                        onClick={() => requestSort(col.key)}
                        className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic cursor-pointer group hover:text-blue-500 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          {col.label}
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            {sortConfig.key === col.key ? (
                              sortConfig.direction === 'ascending' ? <SortAsc size={12} /> : <SortDesc size={12} />
                            ) : <Filter size={10} />}
                          </div>
                        </div>
                      </th>
                    ))}
                    <th className="px-8 py-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">Governance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-700/30">
                  <AnimatePresence>
                    {filteredAndSortedToolsMachinery.map((tool, idx) => {
                      const overdue = isOverdue(tool.next_maintenance_date);
                      return (
                        <motion.tr
                          key={tool.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group hover:bg-white/40 dark:hover:bg-slate-700/20 transition-all duration-300"
                        >
                          <td className="px-8 py-6">
                            <span className="font-mono text-[11px] font-black text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md border border-blue-500/20 shadow-sm shadow-blue-500/5">
                              {tool.asset_id}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex flex-col">
                              <span className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-tight leading-none mb-1 group-hover:text-blue-600 transition-colors">
                                {tool.name}
                              </span>
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic opacity-60">System Identified Node</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase italic">
                              {tool.type}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest italic rounded-full border border-current ${statusThemes[tool.status] || 'text-slate-400'}`}>
                              {tool.status}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-400 italic">
                              <MapPin size={12} className="text-slate-300" />
                              {tool.location}
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className={`text-[11px] font-black font-mono transition-transform group-hover:scale-105 origin-left ${overdue ? 'text-rose-600 bg-rose-500/10 px-2 py-1 rounded-md border border-rose-500/20 animate-pulse' : 'text-slate-500 dark:text-slate-400'}`}>
                              {formatDate(tool.next_maintenance_date)}
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                            <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => navigate(`/inventory/tools-machinery/${tool.id}`)}
                                className="p-2.5 bg-blue-500/10 text-blue-600 border border-blue-500/20 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-lg shadow-blue-500/5"
                                title="Expand Detailed Metrics"
                              >
                                <Eye size={16} />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => navigate(`/inventory/tools-machinery/${tool.id}/edit`)}
                                className="p-2.5 bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-lg shadow-indigo-500/5"
                                title="Calibrate Parameters"
                              >
                                <Edit size={16} />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                disabled={deleteToolMutation.isPending}
                                onClick={() => {
                                  if (window.confirm(`Decommission asset node "${tool.name}"? This action is irreversible.`)) {
                                    deleteToolMutation.mutate(tool.id);
                                  }
                                }}
                                className="p-2.5 bg-rose-500/10 text-rose-600 border border-rose-500/20 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-lg shadow-rose-500/5"
                                title="Terminate Asset Record"
                              >
                                {deleteToolMutation.isPending && deleteToolMutation.variables === tool.id ? <LoadingSpinner size="sm" /> : <Trash2 size={16} />}
                              </motion.button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}

          <div className="p-8 border-t border-slate-100 dark:border-slate-800/50 flex justify-between items-center bg-slate-50/30 dark:bg-slate-900/10">
            <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
              <Sparkles size={14} className="text-yellow-400" /> Registry Synced: {filteredAndSortedToolsMachinery.length} Nodes Discovered
            </div>
            <div className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">Operational Integrity Grid v4.0.2</div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

// Simple MapPin if missing from imports (some envs vary)
const MapPin = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

export default ToolMachineListPage;