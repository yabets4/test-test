// pages/InventoryManagement/RawMaterialMovementDetailsPage.jsx

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useRawMaterialMovement } from '../hooks/useRawMaterialMovements';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronsRightLeft,
  Calendar,
  Package,
  User,
  MapPin,
  AlertTriangle,
  ArrowLeft,
  Tag,
  Hash,
  Ruler,
  FileText,
  Edit,
  Activity,
  Zap,
  MoveRight,
  ShieldCheck,
  Cpu
} from 'lucide-react';

const RawMaterialMovementDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: movementData, isLoading: movementLoading, isError, error } = useRawMaterialMovement(id);
  const movement = movementData?.data ?? movementData ?? null;

  const LABELS = {
    movement_id: 'Flux ID',
    movementId: 'Flux ID',
    id: 'Flux ID',
    movement_type: 'Vector Class',
    movementType: 'Vector Class',
    raw_material_id: 'Subject Hash',
    rawMaterialId: 'Subject Hash',
    material_name: 'Designation',
    name: 'Designation',
    quantity: 'Magnitude',
    qty: 'Magnitude',
    movement_date: 'Temporal Mark',
    movementDate: 'Temporal Mark',
    from_location: 'Origin Hub',
    fromLocation: 'Origin Hub',
    to_location: 'Target Hub',
    toLocation: 'Target Hub',
    responsible_person: 'Authority',
    responsiblePerson: 'Authority',
    notes: 'Signal Log',
    comment: 'Signal Log',
    supplier: 'Source Entity',
    source_document: 'Ref Document',
    destination_document: 'Target Document',
    department_or_project: 'Entity Node',
    adjustment_type: 'Polarity',
    adjustment_reason: 'Logic Assertion',
    created_at: 'Commit Time',
    unit_of_measure: 'Scale Unit',
    uom: 'Scale Unit',
  };

  const getMovementData = (m) => {
    const movementId = m.id ?? m.movement_id ?? m._id ?? m.movementId ?? 'N/A';
    const materialName = m.material_name ?? m.name ?? m.rawMaterialName ?? m.raw_material_name ?? String(m.raw_material_id ?? m.rawMaterialId ?? movementId);
    const type = (m.movementType ?? m.type ?? m.movement_type ?? 'TRANSFER').toUpperCase();
    const quantity = m.quantity ?? m.qty ?? 'N/A';
    const dateRaw = m.movementDate ?? m.movement_date ?? m.date ?? m.created_at ?? 'N/A';
    const from = m.fromLocation ?? m.from_location ?? m.source ?? 'ORIGIN';
    const to = m.toLocation ?? m.to_location ?? m.destination ?? 'TARGET';
    const responsible = m.responsiblePerson ?? m.responsible ?? m.responsible_person ?? 'AUTO';
    const notes = m.notes ?? m.comment ?? '';

    const formattedDate = dateRaw !== 'N/A' && !isNaN(new Date(dateRaw).getTime())
      ? new Date(dateRaw).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).toUpperCase()
      : dateRaw;

    let IconComponent;
    let colorClass;
    let bgClass;

    if (type.includes('IN') || type.includes('RECEIPT')) {
      IconComponent = ArrowDownCircle;
      colorClass = 'text-emerald-500';
      bgClass = 'bg-emerald-500/10 border-emerald-500/20';
    } else if (type.includes('OUT') || type.includes('ISSUE')) {
      IconComponent = ArrowUpCircle;
      colorClass = 'text-rose-500';
      bgClass = 'bg-rose-500/10 border-rose-500/20';
    } else {
      IconComponent = ChevronsRightLeft;
      colorClass = 'text-blue-500';
      bgClass = 'bg-blue-500/10 border-blue-500/20';
    }

    return {
      movementId, materialName, type, quantity, formattedDate, from, to, responsible, notes, IconComponent, colorClass, bgClass
    };
  };

  const formatFieldValue = (key, value) => {
    if (value === null || value === undefined) return null;
    if (/date|_at$/i.test(key) && !isNaN(new Date(value).getTime())) {
      return new Date(value).toLocaleString().toUpperCase();
    }
    return String(value).toUpperCase();
  };

  const guessIcon = (key) => {
    const k = key.toLowerCase();
    if (k.includes('date') || k.includes('_at')) return Calendar;
    if (k.includes('location') || k.includes('source') || k.includes('destination')) return MapPin;
    if (k.includes('material') || k.includes('raw') || k.includes('item')) return Package;
    if (k.includes('respons')) return User;
    if (k.includes('document') || k.includes('reason')) return FileText;
    if (k.includes('qty') || k.includes('quantity')) return Hash;
    if (k.includes('type') || k.includes('uom') || k.includes('unit')) return Ruler;
    if (k.includes('id')) return Tag;
    return Activity;
  };

  if (movementLoading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
        <div className="relative mb-6">
          <div className="w-20 h-20 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
          <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Isolating Flux Singularity...</p>
      </div>
    );
  }

  if (isError || !movement) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="p-12 bg-rose-500/5 backdrop-blur-3xl rounded-[3rem] border border-rose-500/10 text-center max-w-lg shadow-2xl"
        >
          <AlertTriangle className="w-20 h-20 text-rose-500 mx-auto mb-6 opacity-50" />
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Signal Severed</h2>
          <p className="text-sm font-bold text-slate-500 italic mb-8 uppercase tracking-widest">{error?.message || "Flux trace ID is inaccessible in current grid state."}</p>
          <Button onClick={() => navigate('/inventory/raw-materials/movements')} className="w-full px-8 py-4 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs italic tracking-widest ">
            <ArrowLeft size={18} className="mr-2" /> Return to Archives
          </Button>
        </motion.div>
      </div>
    );
  }

  const {
    movementId, materialName, type, quantity, formattedDate, from, to, responsible, notes, IconComponent, colorClass, bgClass
  } = getMovementData(movement);

  const getSortedMovementKeys = (m) => {
    const preferred = [
      'material_name', 'name', 'quantity', 'qty', 'unit_of_measure', 'uom', 'movement_date', 'movementDate',
      'from_location', 'fromLocation', 'to_location', 'toLocation', 'responsible_person', 'responsiblePerson',
      'supplier', 'source_document', 'destination_document', 'department_or_project', 'adjustment_type', 'adjustment_reason',
      'created_at'
    ];
    const keys = [];
    preferred.forEach((k) => {
      if (m.hasOwnProperty(k) && m[k] !== null && m[k] !== undefined && m[k] !== '' && !keys.includes(k)) {
        keys.push(k);
      }
    });
    return keys.filter(k =>
      !['movement_id', 'movementId', 'id', 'movement_type', 'movementType', 'type', 'notes', 'comment', 'material_name', 'name', 'quantity', 'qty'].includes(k)
    );
  };

  const sortedKeys = getSortedMovementKeys(movement);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto space-y-12">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div className="flex items-start gap-6">
            <div className={`p-5 ${bgClass} rounded-[2rem] ${colorClass} shadow-2xl ring-8 ring-white/5`}>
              <IconComponent size={40} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 ${bgClass} ${colorClass} text-[10px] font-black uppercase tracking-widest italic rounded-lg border`}>
                  {type} EVENT
                </span>
                <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                  <Hash size={10} /> {movementId}
                </div>
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2">
                {materialName}
              </h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em] italic flex items-center gap-2 pl-1">
                <Calendar size={14} className="text-blue-500" /> {formattedDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full lg:w-auto">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(-1)}
              className="flex-1 lg:flex-none px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-500 font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
            >
              <ArrowLeft size={18} /> BACK
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(`/inventory/raw-materials/movements/${id}/edit`)}
              className="flex-1 lg:flex-none px-8 py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group"
            >
              <Edit size={18} className="text-indigo-500 group-hover:rotate-12 transition-transform" /> RECALIBRATE
            </motion.button>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-12 items-start">
          {/* Magnitude Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="xl:col-span-1"
          >
            <Card className="p-10 bg-slate-950 text-white rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-[-20px] right-[-20px] p-10 bg-blue-600/10 rounded-full group-hover:scale-110 transition-transform" />

              <div className="flex justify-between items-start mb-8 pb-8 border-b border-white/10">
                <div className="p-3 bg-blue-600 rounded-2xl shadow-xl">
                  <Activity size={24} />
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic mb-1">AUTHORITY</p>
                  <p className="text-xs font-black italic uppercase text-blue-400">{responsible}</p>
                </div>
              </div>

              <div className="mb-10">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] italic mb-2">SCALAR MAGNITUDE</p>
                <div className="flex items-baseline gap-3">
                  <h3 className={`text-6xl font-black italic tracking-tighter ${type.includes('OUT') ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {type.includes('OUT') ? '-' : '+'}{quantity}
                  </h3>
                  <span className="text-sm font-black text-slate-500 uppercase tracking-widest">{movement.uom || movement.unit_of_measure || 'UNITS'}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex-1 text-center">
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">ORIGIN</p>
                  <p className="text-[10px] font-black italic truncate">{from}</p>
                </div>
                <MoveRight size={16} className="text-slate-700" />
                <div className="flex-1 text-center">
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">TARGET</p>
                  <p className="text-[10px] font-black italic truncate">{to}</p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Matrix Details */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="xl:col-span-2 space-y-8"
          >
            <Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none" />

              <div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
                <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg ring-4 ring-indigo-600/10">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Vector Matrix</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Discrete Evidence Layers</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {sortedKeys.map((k, idx) => {
                  const raw = movement[k];
                  const label = LABELS[k] ?? k.replace(/_/g, ' ').toUpperCase();
                  const value = formatFieldValue(k, raw);
                  const Icon = guessIcon(k);
                  if (value === null) return null;

                  return (
                    <motion.div
                      key={k}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + idx * 0.05 }}
                      className="p-6 rounded-[2rem] bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 transition-all group flex items-start gap-4"
                    >
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-lg group-hover:rotate-6 transition-transform flex-shrink-0">
                        <Icon size={16} className="text-indigo-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic mb-1">{label}</p>
                        <p className="text-xs font-black text-slate-900 dark:text-white italic tracking-tight truncate">{value}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </Card>

            {/* Log Narrative */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-10 bg-slate-950 text-white rounded-[3rem] border border-white/10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-[-30px] right-[-30px] p-20 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="flex items-center gap-4 mb-8">
                  <div className="p-2.5 bg-indigo-600 rounded-xl">
                    <FileText size={20} />
                  </div>
                  <span className="text-sm font-black uppercase italic tracking-widest">Signal Log Narrative</span>
                </div>

                <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5 shadow-inner">
                  <p className="text-sm font-bold text-slate-400 leading-relaxed italic border-l-2 border-indigo-500/50 pl-6 py-2">
                    {notes && notes.trim() !== '' ? notes : 'Null signal log detected. Event occurred without nominal annotation.'}
                  </p>
                </div>

                <div className="mt-8 flex justify-end">
                  <div className="flex items-center gap-2 text-[8px] font-black text-indigo-500 tracking-[0.3em] uppercase">
                    <Cpu size={12} className="animate-pulse" /> GRID-SYNTHESISED_AUDIT
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default RawMaterialMovementDetailsPage;