import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Edit,
  Wrench,
  Factory,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Tag,
  DollarSign,
  Clipboard,
  Hash,
  User,
  Settings,
  Clock,
  Info,
  Image as ImageIcon,
  ShieldCheck,
  Cpu,
  History,
  Box,
  ChevronRight,
  Zap
} from 'lucide-react';
import { useTool } from '../../inventory/hooks/useToolsMachinery';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const ToolMachineDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: apiData, isLoading, isError, error: apiError } = useTool(id);
  const [toolMachine, setToolMachine] = useState(null);

  useEffect(() => {
    if (apiData) {
      setToolMachine({
        id: apiData.id,
        assetId: apiData.asset_id,
        name: apiData.name,
        type: apiData.type,
        serialNumber: apiData.serial_number,
        manufacturer: apiData.manufacturer,
        modelNumber: apiData.model_number,
        purchaseDate: apiData.purchase_date ? apiData.purchase_date.split('T')[0] : null,
        cost: apiData.cost,
        status: apiData.status,
        location: apiData.location,
        lastMaintenanceDate: apiData.last_maintenance_date ? apiData.last_maintenance_date.split('T')[0] : null,
        nextMaintenanceDate: apiData.next_maintenance_date ? apiData.next_maintenance_date.split('T')[0] : null,
        assignedTo: apiData.assigned_to,
        notes: apiData.notes,
        imageUrl: apiData.image_src || apiData.image_url,
      });
    }
  }, [apiData]);

  const statusThemes = {
    'Operational': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.2)]',
    'Under Maintenance': 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.2)]',
    'Out of Service': 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.2)]',
    'Retired': 'text-slate-500 bg-slate-500/10 border-slate-500/20 shadow-none'
  };

  const isMaintenanceOverdue = (date) => {
    if (!date) return false;
    const d = new Date(date);
    return !isNaN(d) && d < new Date();
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
      <div className="relative w-24 h-24 mb-6">
        <LoadingSpinner size="lg" className="text-blue-500" />
        <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
      </div>
      <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Accessing Secure Node...</p>
    </div>
  );

  if (isError || !toolMachine) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-12 text-center">
        <div className="p-6 bg-rose-500/10 rounded-3xl border border-rose-500/20 mb-8">
          <XCircle size={48} className="text-rose-500 animate-bounce" />
        </div>
        <h2 className="text-3xl font-black text-rose-800 dark:text-rose-400 uppercase italic tracking-tighter mb-4">Node Corruption Detected</h2>
        <p className="text-slate-500 max-w-md mx-auto mb-10 font-bold italic leading-relaxed uppercase text-xs tracking-widest">{apiError?.message || 'Access denied or node nonexistent.'}</p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/inventory/tools-machinery')}
          className="px-8 py-4 bg-slate-800 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black uppercase text-xs tracking-[0.2em] italic flex items-center gap-3 shadow-2xl"
        >
          <ArrowLeft size={18} /> Return to Hub
        </motion.button>
      </div>
    );
  }

  const sections = [
    {
      title: 'Technical Specification',
      icon: Cpu,
      color: 'blue',
      items: [
        { label: 'Serial ID', value: toolMachine.serialNumber, icon: Hash },
        { label: 'Manufacturer', value: toolMachine.manufacturer, icon: Factory },
        { label: 'Model Ref', value: toolMachine.modelNumber, icon: Settings },
        { label: 'Asset Identifier', value: toolMachine.assetId, icon: Tag },
      ]
    },
    {
      title: 'Economic Data',
      icon: DollarSign,
      color: 'indigo',
      items: [
        { label: 'Acquisition Date', value: toolMachine.purchaseDate, icon: Calendar },
        { label: 'Acquisition Cost', value: toolMachine.cost ? `$${Number(toolMachine.cost).toLocaleString()}` : null, icon: DollarSign },
        { label: 'Assignee Node', value: toolMachine.assignedTo, icon: User },
        { label: 'Current Sector', value: toolMachine.location, icon: MapPin },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-24 overflow-hidden">
      {/* Premium Background Assets */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-blue-100/30 to-transparent dark:from-slate-800/40 pointer-events-none z-0"></div>
      <div className="absolute top-[-5%] right-[10%] w-[50%] h-[50%] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none z-0"></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-6xl">

        {/* Navigation & Utilities */}
        <div className="flex justify-between items-center mb-10">
          <motion.button
            whileHover={{ x: -5, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/inventory/tools-machinery')}
            className="p-4 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 rounded-2xl shadow-xl text-slate-500 hover:text-blue-500 transition-colors flex items-center gap-3"
          >
            <ArrowLeft size={20} />
          </motion.button>
          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(`/inventory/tools-machinery/${id}/edit`)}
              className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-xl shadow-blue-500/20 flex items-center gap-3"
            >
              <Edit size={18} /> Modify Node
            </motion.button>
          </div>
        </div>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-12">

          {/* Asset Visual Hub */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-5 relative group"
          >
            <div className="absolute -inset-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[3rem] opacity-20 blur-2xl group-hover:opacity-30 transition-opacity"></div>
            <div className="relative bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 rounded-[3rem] p-6 shadow-2xl overflow-hidden aspect-square flex items-center justify-center group">
              {toolMachine.imageUrl ? (
                <motion.img
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  src={toolMachine.imageUrl}
                  alt={toolMachine.name}
                  className="w-full h-full object-cover rounded-[2rem] shadow-inner transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex flex-col items-center gap-4 opacity-20 group-hover:opacity-30 transition-opacity">
                  <ImageIcon size={120} />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] italic">Visual Data Missing</span>
                </div>
              )}
              <div className="absolute top-8 left-8 flex items-center gap-3">
                <div className="p-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl shadow-xl ring-1 ring-white/20">
                  <Wrench size={18} className="text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Asset Header Hub */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-7 space-y-8"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] italic border ${statusThemes[toolMachine.status] || 'text-slate-400 border-slate-200'}`}>
                  {toolMachine.status}
                </span>
                <div className="h-0.5 w-12 bg-slate-200 dark:bg-slate-700"></div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest italic tracking-[0.2em]">Operational Pulse Active</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-tight mb-4">
                {toolMachine.name}
              </h1>
              <div className="flex flex-wrap gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                <span className="flex items-center gap-2 group hover:text-blue-500 transition-colors">
                  <Tag size={14} className="group-hover:text-blue-500" /> {toolMachine.type}
                </span>
                <span className="text-slate-200 dark:text-slate-800">|</span>
                <span className="flex items-center gap-2 group hover:text-indigo-500 transition-colors">
                  <MapPin size={14} className="group-hover:text-indigo-500" /> {toolMachine.location}
                </span>
              </div>
            </div>

            {/* Maintenance Quick Look */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-3xl backdrop-blur-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <CheckCircle size={48} />
                </div>
                <div className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2 italic">
                  <History size={12} /> Last Verified Check
                </div>
                <div className="text-xl font-mono font-black text-emerald-700 dark:text-emerald-300 italic">{toolMachine.lastMaintenanceDate || 'NODATA'}</div>
              </div>
              <div className={`p-6 border rounded-3xl backdrop-blur-sm relative overflow-hidden group ${isMaintenanceOverdue(toolMachine.nextMaintenanceDate) ? 'bg-rose-500/10 border-rose-500/20 animate-pulse' : 'bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20'}`}>
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Clock size={48} />
                </div>
                <div className={`text-[9px] font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-2 italic ${isMaintenanceOverdue(toolMachine.nextMaintenanceDate) ? 'text-rose-600 dark:text-rose-400' : 'text-blue-600 dark:text-blue-400'}`}>
                  <Zap size={12} /> {isMaintenanceOverdue(toolMachine.nextMaintenanceDate) ? 'System Overdue Alert' : 'Next Scheduled Sync'}
                </div>
                <div className={`text-xl font-mono font-black italic ${isMaintenanceOverdue(toolMachine.nextMaintenanceDate) ? 'text-rose-700 dark:text-rose-300' : 'text-blue-700 dark:text-blue-300'}`}>
                  {toolMachine.nextMaintenanceDate || 'UNSCHEDULED'}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {sections.map((section, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + (idx * 0.1) }}
              className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 rounded-[2.5rem] p-10 shadow-2xl"
            >
              <div className="flex items-center gap-4 mb-10 border-b border-slate-100 dark:border-slate-700/50 pb-6">
                <div className={`p-3 rounded-2xl bg-${section.color}-500 text-white shadow-xl shadow-${section.color}-500/20`}>
                  <section.icon size={22} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">{section.title}</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Registry Data Layer</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
                {section.items.map((item, i) => (
                  <div key={i} className="group">
                    <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">
                      <item.icon size={12} className="group-hover:text-blue-500 transition-colors" /> {item.label}
                    </div>
                    <div className="text-sm font-black text-slate-700 dark:text-slate-300 italic truncate tracking-tight">{item.value || 'N/A'}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Narrative / Notes Block */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -tr-10"></div>
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-2xl text-slate-500">
              <Clipboard size={22} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Operational Narrative</h3>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Freeform Annotation Space</p>
            </div>
          </div>
          <div className="bg-slate-50/50 dark:bg-slate-900/50 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 italic font-medium leading-relaxed text-sm">
            {toolMachine.notes || 'No operational markers discovered for this asset node. System logs are pending manual entry.'}
          </div>

          <div className="mt-10 flex flex-wrap gap-8 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500" /> Data Integrity: Verified
            </div>
            <div className="flex items-center gap-2">
              <Box size={14} className="text-blue-500" /> Source: Physical Asset Database
            </div>
            <div className="flex items-center gap-2 ml-auto opacity-50">
              ID: {toolMachine.id}
            </div>
          </div>
        </motion.div>

      </main>
    </div>
  );
};

export default ToolMachineDetailsPage;