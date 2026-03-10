// pages/InventoryManagement/RawMaterialMovementListPage.jsx

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useRawMaterialMovements } from '../hooks/useRawMaterialMovements';
import {
  Eye, PlusCircle, Factory, Calendar, Truck, User, Edit,
  Activity, Filter, Search, ArrowRightLeft, TrendingUp, TrendingDown,
  ArrowLeftRight, Package
} from 'lucide-react';
import Table from '../../../components/ui/Table';

const RawMaterialMovementListPage = () => {
  const navigate = useNavigate();
  const { data: movementsData, isLoading: movementsLoading } = useRawMaterialMovements();
  const movements = Array.isArray(movementsData) ? movementsData : (movementsData?.data ?? []);

  const getMovementData = (m) => {
    const id = m.movement_id ?? m._id ?? m.movementId ?? m.id ?? m.value ?? 'N/A';
    const materialName = m.material_name ?? m.name ?? m.rawMaterialName ?? m.raw_material_name ?? String(m.raw_material_id ?? m.rawMaterialId ?? id);
    const date = m.movementDate ?? m.movement_date ?? m.date ?? m.created_at ?? 'N/A';
    const type = (m.movementType ?? m.type ?? m.movement_type ?? 'N/A').toUpperCase();
    const quantity = m.quantity ?? m.qty ?? 'N/A';
    const from = m.fromLocation ?? m.from_location ?? m.source ?? 'N/A';
    const to = m.toLocation ?? m.to_location ?? m.destination ?? m.to_location ?? 'N/A';
    const responsible = m.responsiblePerson ?? m.responsible ?? m.responsible_person ?? 'N/A';

    const formattedDate = date !== 'N/A' && !isNaN(new Date(date).getTime())
      ? new Date(date).toLocaleDateString()
      : date;

    return { id, materialName, type, quantity, formattedDate, from, to, responsible };
  };

  const [filters, setFilters] = useState({
    material: '',
    type: '',
    fromDate: '',
    toDate: '',
    responsible: '',
  });

  const movementTypes = useMemo(() => {
    const set = new Set();
    (movements || []).forEach((m) => {
      const t = m.movementType ?? m.type ?? m.movement_type ?? '';
      if (t) set.add(String(t).toUpperCase());
    });
    return Array.from(set);
  }, [movements]);

  const filteredMovements = useMemo(() => {
    return (movements || []).filter((m) => {
      const d = getMovementData(m);
      if (filters.material && !d.materialName.toLowerCase().includes(filters.material.toLowerCase())) return false;
      if (filters.type && String(d.type).toUpperCase() !== String(filters.type).toUpperCase()) return false;
      if (filters.responsible && !String(d.responsible).toLowerCase().includes(filters.responsible.toLowerCase())) return false;

      if ((filters.fromDate || filters.toDate) && d.formattedDate) {
        const rawDate = m.movementDate ?? m.movement_date ?? m.date ?? m.created_at ?? null;
        const dt = rawDate ? new Date(rawDate) : (isNaN(Date.parse(d.formattedDate)) ? null : new Date(d.formattedDate));
        if (dt) {
          if (filters.fromDate) {
            const from = new Date(filters.fromDate);
            if (dt < from) return false;
          }
          if (filters.toDate) {
            const to = new Date(filters.toDate);
            to.setHours(23, 59, 59, 999);
            if (dt > to) return false;
          }
        }
      }
      return true;
    });
  }, [movements, filters]);

  const normalizedMovements = useMemo(() => {
    return (filteredMovements || []).map((m) => {
      const d = getMovementData(m);
      const rawDate = m.movementDate ?? m.movement_date ?? m.date ?? m.created_at ?? null;
      const date_iso = rawDate ? new Date(rawDate).toISOString() : '';
      return {
        ...m,
        id: d.id,
        material: d.materialName,
        type: d.type,
        quantity: d.quantity,
        date_iso,
        date: d.formattedDate,
        from: d.from,
        to: d.to,
        responsible: d.responsible,
      };
    });
  }, [filteredMovements]);

  const handleNavigateNew = () => navigate('/inventory/raw-materials/movements/new');
  const handleNavigateDetails = (id) => navigate(`/inventory/raw-materials/movements/${id}`);
  const handleNavigateEdit = (id) => navigate(`/inventory/raw-materials/movements/${id}/edit`);

  if (movementsLoading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
        <div className="relative mb-6">
          <div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
          <ArrowRightLeft className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Synchronizing Flux Grid...</p>
      </div>
    );
  }

  const MovementCard = ({ movement }) => {
    const { id, materialName, type, quantity, formattedDate, from, to, responsible } = getMovementData(movement);
    const isOut = type.includes('OUT') || type.includes('ISSUE');
    const isIn = type.includes('IN') || type.includes('RECEIPT');

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 shadow-xl group relative overflow-hidden"
      >
        <div className={`absolute top-0 right-0 w-32 h-32 ${isOut ? 'bg-rose-500/5' : isIn ? 'bg-emerald-500/5' : 'bg-blue-500/5'} blur-[50px] rounded-full pointer-events-none`} />

        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-1">TRACING ID: {id}</p>
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none group-hover:text-indigo-500 transition-colors">
              {materialName}
            </h3>
          </div>
          <div className={`p-4 ${isOut ? 'bg-rose-500' : isIn ? 'bg-emerald-500' : 'bg-slate-950 dark:bg-white'} text-white dark:text-slate-950 rounded-2xl shadow-xl flex flex-col items-center justify-center min-w-[80px]`}>
            <span className="text-xl font-black italic">{isOut ? '-' : isIn ? '+' : ''}{quantity}</span>
            <span className="text-[8px] font-black uppercase tracking-widest opacity-60">UNITS</span>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity size={14} className={isOut ? 'text-rose-500' : isIn ? 'text-emerald-500' : 'text-blue-500'} />
              <span className={`text-[10px] font-black uppercase tracking-widest italic ${isOut ? 'text-rose-500' : isIn ? 'text-emerald-500' : 'text-blue-500'}`}>{type}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-slate-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{formattedDate}</span>
            </div>
          </div>

          <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">FROM</span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 italic tracking-tight truncate max-w-[80px]">{from}</span>
            </div>
            <ArrowLeftRight size={14} className="text-slate-300" />
            <div className="flex flex-col text-right">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">TO</span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 italic tracking-tight truncate max-w-[80px]">{to}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-6 border-t border-slate-200 dark:border-slate-700/50">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleNavigateDetails(id)}
            className="flex-1 px-4 py-3 bg-white/60 dark:bg-slate-900/60 text-slate-900 dark:text-white text-[10px] font-black uppercase tracking-widest italic rounded-xl border border-white dark:border-slate-700 shadow-lg flex items-center justify-center gap-2"
          >
            <Eye size={14} className="text-indigo-500" /> Inspect
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleNavigateEdit(id)}
            className="px-4 py-3 bg-white/60 dark:bg-slate-900/60 text-slate-900 dark:text-white rounded-xl border border-white dark:border-slate-700 shadow-lg flex items-center justify-center"
          >
            <Edit size={14} className="text-slate-500" />
          </motion.button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                <ArrowRightLeft className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Flux <span className="text-indigo-600 dark:text-indigo-400">Archives</span>
              </h1>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Activity size={14} className="text-indigo-500" /> Temporal Movement Tracing & Audit Registry
            </p>
          </motion.div>

          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNavigateNew}
              className="w-full lg:w-auto px-10 py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group"
            >
              <PlusCircle size={20} className="group-hover:rotate-90 transition-all text-indigo-500" /> New Movement
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFilters({ material: '', type: '', fromDate: '', toDate: '', responsible: '' })}
              className="w-full px-8 py-5 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-500 font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
            >
              Scrub Filters
            </motion.button>
          </div>
        </header>

        {/* Filter Matrix */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl mb-12"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="relative group">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block ml-1">SUBJECT</label>
              <input
                type="text"
                value={filters.material}
                onChange={(e) => setFilters(prev => ({ ...prev, material: e.target.value }))}
                placeholder="IDENTIFIERScan..."
                className="w-full h-12 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-xl font-bold italic text-xs uppercase tracking-tight pl-10 focus:ring-4 ring-indigo-500/10 outline-none"
              />
              <Search className="absolute left-3 top-[38px] text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block ml-1">FLUX CLASS</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                className="w-full h-12 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-xl font-bold italic text-xs uppercase tracking-tight px-4 focus:ring-4 ring-indigo-500/10 outline-none"
              >
                <option value="">ALL VECTORS</option>
                {movementTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="relative group">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block ml-1">TEMPORAL START</label>
              <input
                type="date"
                value={filters.fromDate}
                onChange={(e) => setFilters(prev => ({ ...prev, fromDate: e.target.value }))}
                className="w-full h-12 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-xl font-bold italic text-xs uppercase tracking-tight px-4 focus:ring-4 ring-indigo-500/10 outline-none"
              />
            </div>
            <div className="relative group">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block ml-1">TEMPORAL END</label>
              <input
                type="date"
                value={filters.toDate}
                onChange={(e) => setFilters(prev => ({ ...prev, toDate: e.target.value }))}
                className="w-full h-12 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-xl font-bold italic text-xs uppercase tracking-tight px-4 focus:ring-4 ring-indigo-500/10 outline-none"
              />
            </div>
            <div className="relative group">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 block ml-1">CONTROLLER</label>
              <input
                type="text"
                value={filters.responsible}
                onChange={(e) => setFilters(prev => ({ ...prev, responsible: e.target.value }))}
                placeholder="PERS_ID..."
                className="w-full h-12 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-xl font-bold italic text-xs uppercase tracking-tight pl-10 focus:ring-4 ring-indigo-500/10 outline-none"
              />
              <User className="absolute left-3 top-[38px] text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl"
        >
          {filteredMovements.length === 0 ? (
            <div className="text-center py-32 flex flex-col items-center gap-8">
              <div className="p-10 bg-slate-100 dark:bg-slate-900/50 rounded-[3rem] text-slate-300 dark:text-slate-700">
                <Activity size={80} className="animate-pulse" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-2">Zero Vectors</h3>
                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] italic">No temporal traces detected in active grid</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  onClick={handleNavigateNew}
                  className="mt-8 px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs italic tracking-widest shadow-xl ring-8 ring-indigo-600/10"
                >
                  Initiate First Flux
                </motion.button>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile View */}
              <div className="lg:hidden space-y-6">
                {filteredMovements.map((m) => (
                  <MovementCard key={m.id ?? m._id ?? m.movementId} movement={m} />
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden lg:block overflow-x-auto">
                <Table
                  columns={[
                    {
                      header: 'Subject Designation',
                      accessor: 'material',
                      sortable: true,
                      render: (row) => (
                        <div className="flex items-center gap-3 py-2">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                            <Package size={16} />
                          </div>
                          <span className="font-black text-slate-950 dark:text-white uppercase italic tracking-tight">{row.material}</span>
                        </div>
                      )
                    },
                    {
                      header: 'Flux Vector',
                      accessor: 'type',
                      sortable: true,
                      render: (row) => {
                        const isOut = row.type.includes('OUT') || row.type.includes('ISSUE');
                        const isIn = row.type.includes('IN') || row.type.includes('RECEIPT');
                        return (
                          <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest italic border ${isOut ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : isIn ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>
                            {row.type}
                          </span>
                        );
                      }
                    },
                    {
                      header: 'Scalar Qty',
                      accessor: 'quantity',
                      render: (row) => <span className="text-sm font-black italic tracking-widest text-slate-900 dark:text-white">{row.quantity}</span>
                    },
                    {
                      header: 'Temporal Mark',
                      accessor: 'date_iso',
                      render: (row) => <span className="text-[10px] font-black text-slate-400 font-mono tracking-tighter uppercase italic">{row.date}</span>
                    },
                    {
                      header: 'Spatial Path',
                      accessor: 'from',
                      render: (row) => (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase italic truncate max-w-[80px]">{row.from}</span>
                          <ArrowLeftRight size={10} className="text-slate-300" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase italic truncate max-w-[80px]">{row.to}</span>
                        </div>
                      )
                    },
                    {
                      header: 'Protocol Auth',
                      accessor: 'responsible',
                      render: (row) => <span className="text-[10px] font-black text-slate-500 uppercase italic tracking-widest">{row.responsible}</span>
                    },
                    {
                      header: 'Actions',
                      accessor: 'actions',
                      render: (row) => (
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1, y: -2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleNavigateDetails(row.id)}
                            className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-indigo-500 shadow-lg"
                          >
                            <Eye size={16} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1, y: -2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleNavigateEdit(row.id)}
                            className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 shadow-lg"
                          >
                            <Edit size={16} />
                          </motion.button>
                        </div>
                      )
                    }
                  ]}
                  data={normalizedMovements}
                  onRowDoubleClick={(row) => handleNavigateDetails(row.id)}
                />
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default RawMaterialMovementListPage;