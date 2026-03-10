import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarCheck,
  Plus,
  Search,
  Wrench,
  Calendar,
  User,
  DollarSign,
  Edit,
  Trash2,
  CheckSquare,
  Clock,
  XCircle,
  Tag,
  Filter,
  Activity,
  ChevronRight,
  Sparkles,
  Zap,
  Box,
  AlertTriangle
} from 'lucide-react';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';

// --- Mock Data (Kept for prototype stability as requested) ---
const mockToolsMachinery = [
  { id: 'TLM001', name: 'CNC Milling Machine (XYZ-Pro)' },
  { id: 'TLM002', name: 'Heavy Duty Drill Press' },
  { id: 'TLM003', name: 'Universal Testing Machine' },
  { id: 'TLM004', name: 'Electric Forklift (Warehouse)' },
  { id: 'TLM005', name: 'MIG Welder (Portable)' },
];

let mockToolMaintenanceRecords = [
  { id: 'TMR001', toolMachineId: 'TLM001', maintenanceType: 'Preventive', scheduledDate: '2025-06-01', completionDate: null, status: 'Scheduled', performedBy: 'Maintenance Team A', cost: null, notes: 'Annual routine maintenance.' },
  { id: 'TMR002', toolMachineId: 'TLM002', maintenanceType: 'Inspection', scheduledDate: '2025-07-20', completionDate: null, status: 'Scheduled', performedBy: 'John Doe', cost: null, notes: 'Pre-emptive check before heavy use period.' },
  { id: 'TMR003', toolMachineId: 'TLM003', maintenanceType: 'Calibration', scheduledDate: '2025-06-10', completionDate: '2025-06-10', status: 'Completed', performedBy: 'External Vendor (CalibrateX)', cost: 1200.00, notes: 'Full calibration and certification performed.' },
  { id: 'TMR004', toolMachineId: 'TLM004', maintenanceType: 'Preventive', scheduledDate: '2025-07-01', completionDate: '2025-07-01', status: 'Completed', performedBy: 'Maintenance Team B', cost: 350.00, notes: 'Oil change, fluid check, tire inspection.' },
  { id: 'TMR005', toolMachineId: 'TLM005', maintenanceType: 'Corrective', scheduledDate: '2025-07-14', completionDate: null, status: 'Scheduled', performedBy: 'Jane Smith', cost: null, notes: 'Welding wire feeder issue reported.' },
  { id: 'TMR006', toolMachineId: 'TLM001', maintenanceType: 'Corrective', scheduledDate: '2025-07-15', completionDate: null, status: 'In Progress', performedBy: 'Maintenance Team A', cost: null, notes: 'Addressing minor spindle vibration.' }
];

const maintenanceStatuses = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Scheduled', label: 'Scheduled' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Overdue', label: 'Overdue' },
  { value: 'Cancelled', label: 'Cancelled' },
];

const maintenanceTypes = [
  { value: 'Preventive', label: 'Preventive' },
  { value: 'Corrective', label: 'Corrective' },
  { value: 'Calibration', label: 'Calibration' },
  { value: 'Inspection', label: 'Inspection' },
  { value: 'Upgrade', label: 'Upgrade' },
  { value: 'Other', label: 'Other' },
];

const ToolMaintenancePage = () => {
  const navigate = useNavigate();
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [formSubmitting, setFormSubmitting] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);

  const fetchMaintenanceRecords = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const enriched = mockToolMaintenanceRecords.map(record => {
        const tool = mockToolsMachinery.find(tm => tm.id === record.toolMachineId);
        let status = record.status;
        const scheduled = record.scheduledDate ? new Date(record.scheduledDate) : null;
        if (scheduled && (status === 'Scheduled' || status === 'In Progress') && scheduled < today) {
          status = 'Overdue';
        }
        return { ...record, toolMachineName: tool ? tool.name : 'Unknown Asset', status };
      });
      setMaintenanceRecords(enriched);
    } catch (err) {
      setError('Maintenance stream interrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMaintenanceRecords(); }, []);

  const filteredRecords = useMemo(() => {
    let filtered = [...maintenanceRecords];
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      filtered = filtered.filter(r => r.toolMachineName.toLowerCase().includes(s) || r.performedBy?.toLowerCase().includes(s) || r.notes?.toLowerCase().includes(s));
    }
    if (filterStatus !== 'All') filtered = filtered.filter(r => r.status === filterStatus);
    if (filterDateFrom) filtered = filtered.filter(r => new Date(r.scheduledDate) >= new Date(filterDateFrom));
    if (filterDateTo) filtered = filtered.filter(r => new Date(r.scheduledDate) <= new Date(filterDateTo));
    return filtered.sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));
  }, [maintenanceRecords, searchTerm, filterStatus, filterDateFrom, filterDateTo]);

  const statusThemes = {
    'Scheduled': 'text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.2)]',
    'In Progress': 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
    'Completed': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
    'Overdue': 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.2)] animate-pulse',
    'Cancelled': 'text-slate-500 bg-slate-500/10 border-slate-500/20 shadow-none'
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    await new Promise(r => setTimeout(r, 1000));
    if (currentRecord.id) {
      const idx = mockToolMaintenanceRecords.findIndex(r => r.id === currentRecord.id);
      mockToolMaintenanceRecords[idx] = { ...currentRecord };
    } else {
      mockToolMaintenanceRecords.push({ ...currentRecord, id: `TMR${Math.random().toString().slice(2, 5)}` });
    }
    fetchMaintenanceRecords();
    setIsFormModalOpen(false);
    setFormSubmitting(false);
  };

  if (loading && !formSubmitting) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
      <div className="relative w-24 h-24 mb-6">
        <LoadingSpinner size="lg" className="text-indigo-500" />
        <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
      </div>
      <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Syncing Maintenance Logs...</p>
    </div>
  );

  const inputStyles = "w-full px-4 py-3 rounded-xl bg-white/40 dark:bg-slate-900/40 border border-white dark:border-slate-700/50 backdrop-blur-md text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold italic text-xs";
  const labelStyles = "text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 pl-1 mb-1.5 flex items-center gap-2";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-100/30 to-transparent dark:from-slate-800/40 pointer-events-none z-0"></div>
      <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-400/5 blur-[120px] pointer-events-none z-0"></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-7xl">

        {/* Header Block */}
        <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div className="flex items-center gap-6">
            <motion.div
              initial={{ rotate: -10, scale: 0.9 }}
              animate={{ rotate: 0, scale: 1 }}
              className="p-4 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl shadow-xl text-white ring-4 ring-indigo-500/10"
            >
              <CalendarCheck size={30} strokeWidth={2.5} />
            </motion.div>
            <div>
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2">
                Service <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-500">Timeline</span>
              </h1>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/30 text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest italic border border-indigo-200 dark:border-indigo-800/50">
                  Maintenance Ops
                </span>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic flex items-center gap-1">
                  <Activity size={10} className="text-blue-500" /> Lifecycle Monitoring
                </span>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05, translateY: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setCurrentRecord({ toolMachineId: '', maintenanceType: '', scheduledDate: '', status: 'Scheduled', performedBy: '', notes: '' }); setIsFormModalOpen(true); }}
            className="w-full lg:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3"
          >
            <Plus size={18} /> Schedule Maintenance
          </motion.button>
        </header>

        {/* Filter Glass Layer */}
        <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700/50 rounded-[2rem] p-6 mb-10 shadow-xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          <div>
            <label className={labelStyles}><Search size={12} /> Asset Lookup</label>
            <div className="relative group">
              <Search className="absolute inset-y-0 left-3 my-auto w-3.5 h-3.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Type tool or person..." className={`${inputStyles} pl-10`} />
            </div>
          </div>
          <div>
            <label className={labelStyles}><Filter size={12} /> Status Phase</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={inputStyles}>
              {maintenanceStatuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className={labelStyles}><Calendar size={12} /> Date Horizon</label>
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className={inputStyles} />
              <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className={inputStyles} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setSearchTerm(''); setFilterStatus('All'); setFilterDateFrom(''); setFilterDateTo(''); }} className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 font-black uppercase text-[10px] tracking-widest italic hover:bg-slate-200 transition-all">Reset</button>
          </div>
        </div>

        {/* Logs Table Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/50 dark:bg-slate-800/30 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[2.5rem] shadow-2xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700/50">
                  {['Event ID', 'Target Asset', 'Category', 'Execution Date', 'Status', 'Personnel', 'Governance'].map((h, i) => (
                    <th key={i} className={`px-8 py-6 text-left text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] italic ${h === 'Governance' ? 'text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-700/30">
                <AnimatePresence>
                  {filteredRecords.map((record, idx) => (
                    <motion.tr
                      key={record.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group hover:bg-white/40 dark:hover:bg-slate-700/20 transition-all duration-300"
                    >
                      <td className="px-8 py-6">
                        <span className="font-mono text-[10px] font-black text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded-md border border-indigo-500/20">{record.id}</span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-500 group-hover:bg-indigo-500/10 transition-all">
                            <Wrench size={14} />
                          </div>
                          <span className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-tight truncate max-w-[150px]">{record.toolMachineName}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-[11px] font-bold text-slate-500 uppercase italic">{record.maintenanceType}</td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="text-[11px] font-black font-mono text-slate-700 dark:text-slate-300">{record.scheduledDate}</span>
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5 opacity-60 italic">Scheduled Sync</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest italic rounded-full border border-current ${statusThemes[record.status] || 'text-slate-400'}`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2 group/person">
                          <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 border border-white dark:border-slate-600 flex items-center justify-center overflow-hidden">
                            <User size={10} className="text-slate-400" />
                          </div>
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 italic">{record.performedBy || 'Unassigned'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                          {record.status !== 'Completed' && (
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-lg shadow-emerald-500/5">
                              <CheckSquare size={16} />
                            </motion.button>
                          )}
                          <motion.button onClick={() => { setCurrentRecord({ ...record }); setIsFormModalOpen(true); }} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-lg shadow-indigo-500/5">
                            <Edit size={16} />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-2 bg-rose-500/10 text-rose-600 border border-rose-500/20 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-lg shadow-rose-500/5">
                            <Trash2 size={16} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          <div className="p-8 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center bg-slate-50/30 dark:bg-slate-900/10">
            <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest italic font-mono">
              <Zap size={14} className="text-amber-400" /> ACTIVE EVENT STREAM: {filteredRecords.length} NODES IDENTIFIED
            </div>
            <div className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">Maintenance Grid v9.1.0-STABLE</div>
          </div>
        </motion.div>

      </main>

      {/* Modal Re-Skin */}
      <ModalWithForm
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={currentRecord?.id ? `Modifying Log: ${currentRecord.id}` : 'Scheduling New Event'}
      >
        <AnimatePresence>
          {currentRecord && (
            <form onSubmit={handleFormSubmit} className="space-y-6 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelStyles}><Wrench size={12} /> Target Asset</label>
                  <select name="toolMachineId" value={currentRecord.toolMachineId} onChange={e => setCurrentRecord({ ...currentRecord, toolMachineId: e.target.value })} className={inputStyles}>
                    <option value="">Identify Asset Node</option>
                    {mockToolsMachinery.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyles}><Tag size={12} /> Event classification</label>
                  <select name="maintenanceType" value={currentRecord.maintenanceType} onChange={e => setCurrentRecord({ ...currentRecord, maintenanceType: e.target.value })} className={inputStyles}>
                    <option value="">Specify Protocol</option>
                    {maintenanceTypes.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyles}><Calendar size={12} /> Scheduled Horizon</label>
                  <input type="date" value={currentRecord.scheduledDate} onChange={e => setCurrentRecord({ ...currentRecord, scheduledDate: e.target.value })} className={inputStyles} />
                </div>
                <div>
                  <label className={labelStyles}><Activity size={12} /> Sync Status</label>
                  <select value={currentRecord.status} onChange={e => setCurrentRecord({ ...currentRecord, status: e.target.value })} className={inputStyles}>
                    {maintenanceStatuses.filter(s => s.value !== 'All').map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelStyles}><Clipboard size={12} /> Technical Markers</label>
                <textarea value={currentRecord.notes} onChange={e => setCurrentRecord({ ...currentRecord, notes: e.target.value })} rows="3" className={`${inputStyles} resize-none`} placeholder="Enter event details or diagnostic markers..." />
              </div>
              <div className="flex gap-4 pt-4">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={formSubmitting} className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-xl flex items-center justify-center gap-3">
                  {formSubmitting ? <LoadingSpinner size="sm" /> : <SaveIcon size={18} />}
                  {currentRecord.id ? 'Authorize Re-Calibration' : 'Execute Schedule'}
                </motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={() => setIsFormModalOpen(false)} className="w-1/3 py-4 bg-slate-100 dark:bg-slate-700 text-slate-500 font-black uppercase text-xs tracking-widest italic rounded-2xl">Abort</motion.button>
              </div>
            </form>
          )}
        </AnimatePresence>
      </ModalWithForm>

    </div>
  );
};

const SaveIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>
);

export default ToolMaintenancePage;