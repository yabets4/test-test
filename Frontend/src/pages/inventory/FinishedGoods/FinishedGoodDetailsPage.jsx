import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Edit, Package, AlertCircle, DollarSign, Factory, Clock, MapPin,
  Box, Users, Clipboard, Sparkles, Cpu, ShieldCheck, Hexagon, Activity
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';
import { useFinishedGood } from '../hooks/useFinishedGoods';

const InfoBlock = ({ icon: Icon, label, value, color = "blue", delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    viewport={{ once: true }}
    className="flex items-center gap-4 p-4 rounded-2xl bg-white/30 dark:bg-slate-900/30 border border-white/50 dark:border-slate-800/50 shadow-sm"
  >
    <div className={`p-3 bg-${color}-500/10 text-${color}-600 dark:text-${color}-400 rounded-xl`}>
      <Icon size={18} />
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic leading-none mb-1">{label}</p>
      <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tight">{value}</p>
    </div>
  </motion.div>
);

const MaterialBadge = ({ name, id, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, x: -10 }}
    whileInView={{ opacity: 1, x: 0 }}
    transition={{ delay }}
    viewport={{ once: true }}
    className="flex items-center justify-between p-4 rounded-2xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 group hover:border-indigo-500/50 transition-all"
  >
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors shadow-sm">
        <Box size={16} />
      </div>
      <div>
        <p className="text-xs font-black text-slate-900 dark:text-white uppercase italic tracking-tight">{name}</p>
        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">{id}</p>
      </div>
    </div>
    <ChevronRight size={14} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
  </motion.div>
);

const ChevronRight = ({ size, className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const FinishedGoodDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', type: '' });

  const { data: detailData, isLoading, error: queryError } = useFinishedGood(id);

  const finishedGood = useMemo(() => {
    return detailData?.data || detailData;
  }, [detailData]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <Activity className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Retrieving Asset Intelligence...</p>
      </div>
    );
  }

  if (queryError || !finishedGood || (isFinite(id) === false && !finishedGood.finished_product_id)) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 p-8 text-center">
        <div className="p-8 bg-rose-500/10 rounded-[3rem] border border-rose-500/20 mb-8">
          <AlertCircle size={48} className="text-rose-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Registry Query Refused</h2>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic max-w-sm leading-relaxed mb-8">
          The requested asset identifier could not be resolved within the local sector. It may have been decommissioned or moved.
        </p>
        <button
          onClick={() => navigate('/inventory/finished-goods')}
          className="px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl hover:scale-105 transition-all"
        >
          Return to Registry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-indigo-500/20 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -120, 0], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-blue-500/20 blur-[120px] rounded-full"
        />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <button
              onClick={() => navigate('/inventory/finished-goods')}
              className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest italic hover:text-indigo-500 transition-colors mb-6 group"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              Sector Registry
            </button>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                <Box className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Asset <span className="text-indigo-600 dark:text-indigo-400">Dossier</span>
              </h1>
            </div>
            <Sparkles size={14} className="text-indigo-500" /> Subject {finishedGood.sku || finishedGood.productCode}
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
            <button
              onClick={() => navigate(`/inventory/finished-goods/${id}/edit`)}
              className="px-10 py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group transition-all hover:scale-105 active:scale-95"
            >
              <Edit className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              Modify Parameters
            </button>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content Pane */}
          <div className="lg:col-span-8 space-y-12">
            {/* Subject Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700 shadow-2xl overflow-hidden relative group"
            >
              <div className="p-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="relative group/img">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-3xl opacity-0 group-hover/img:opacity-100 transition-opacity duration-700" />
                    <motion.img
                      initial={{ scale: 1.1, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      src={finishedGood.imageUrl || 'https://via.placeholder.com/400x400?text=No+Image'}
                      alt={finishedGood.product_name}
                      className="w-full h-[400px] object-cover rounded-[2rem] shadow-2xl relative z-10 transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                      <div className="px-3 py-1 bg-slate-950/80 backdrop-blur-md text-[8px] font-black text-white uppercase italic tracking-widest rounded-lg border border-white/20">
                        {finishedGood.category}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center">
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-6">
                      {finishedGood.product_name}
                    </h2>
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400 leading-relaxed italic mb-8 border-l-2 border-indigo-500 pl-6">
                      "{finishedGood.description}"
                    </p>
                    <div className="grid grid-cols-2 gap-6">
                      <InfoBlock icon={Package} label="Current Signal" value={`${finishedGood.quantity} Units`} color="indigo" />
                      <InfoBlock icon={Activity} label="Registry Status" value={finishedGood.quantity > finishedGood.min_stock_level ? 'NOMINAL' : 'CRITICAL'} color={finishedGood.quantity > finishedGood.min_stock_level ? 'emerald' : 'rose'} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-950/5 p-8 border-t border-white dark:border-slate-700/50">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="text-center md:text-left">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">Location Identifier</p>
                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2 justify-center md:justify-start">
                      <MapPin size={12} className="text-indigo-500" /> {finishedGood.location || 'UNASSIGNED'}
                    </p>
                  </div>
                  <div className="text-center md:text-left">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">Batch / Lot Signal</p>
                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2 justify-center md:justify-start">
                      <Layers size={12} className="text-indigo-500" /> {finishedGood.lot_number || 'GENERIC'}
                    </p>
                  </div>
                  <div className="text-center md:text-left">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">Safe Threshold</p>
                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2 justify-center md:justify-start font-mono">
                      <ShieldCheck size={12} className="text-emerald-500" /> {finishedGood.min_stock_level || '0'} U
                    </p>
                  </div>
                  <div className="text-center md:text-left">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">Internal Tracking</p>
                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight font-mono">
                      {finishedGood.serial_number || '#' + finishedGood.finished_product_id}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Financial Parameters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white dark:border-slate-700 shadow-xl"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                    <DollarSign size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Market Value</h3>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">${Number(finishedGood.selling_price ?? 0).toFixed(2)}</span>
                  <span className="text-xs font-bold text-slate-400 uppercase italic">Credit Units</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white dark:border-slate-700 shadow-xl"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl">
                    <Factory size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Execution Cost</h3>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">${Number(finishedGood.cost_price ?? 0).toFixed(2)}</span>
                  <span className="text-xs font-bold text-slate-400 uppercase italic">Credit Units</span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Sidebar Pane */}
          <div className="lg:col-span-4 space-y-10">
            {/* Raw Material Dependency Matrix */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-900 dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden text-white"
            >
              <div className="absolute top-0 right-0 p-12 bg-white/5 rounded-full blur-3xl" />
              <div className="flex items-center gap-4 mb-8 relative z-10">
                <div className="p-3 bg-white/10 text-indigo-400 rounded-2xl">
                  <Cpu size={20} />
                </div>
                <h3 className="text-xl font-black uppercase italic tracking-tighter">Dependency Matrix</h3>
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-6 relative z-10">Component Signature Requirements</p>
              <div className="space-y-4 relative z-10">
                {finishedGood.materialsUsed && Array.isArray(finishedGood.materialsUsed) ? (
                  finishedGood.materialsUsed.map((mat, idx) => (
                    <MaterialBadge key={idx} name={`Sub-Module ${idx + 1}`} id={mat} delay={idx * 0.1} />
                  ))
                ) : (
                  <p className="text-xs font-black text-slate-500 italic">No dependencies registered.</p>
                )}
              </div>
            </motion.div>

            {/* Quick Status Dossier */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white dark:border-slate-700 shadow-xl"
            >
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-6 border-b border-indigo-500/20 pb-4">
                Registry Feedback
              </h3>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                    <Hexagon size={16} />
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Last Update Signal</p>
                    <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic tracking-tight last-update">2023-10-24 14:30:00</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <Clipboard size={16} />
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Registry Authority</p>
                    <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic tracking-tight">LOGISTICS SEC-07</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/40 backdrop-blur-md" onClick={() => setModalOpen(false)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative z-10 w-full max-w-lg">
              <Alert
                type={modalContent.type}
                title={modalContent.title}
                message={modalContent.message}
                onClose={() => setModalOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FinishedGoodDetailsPage;