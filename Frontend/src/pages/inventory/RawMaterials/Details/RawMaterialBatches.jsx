import React from 'react';
import { motion } from 'framer-motion';
import { Box, Calendar, MapPin, DollarSign, Activity, AlertCircle } from 'lucide-react';

const RawMaterialBatches = ({ batches = [] }) => {
    if (!batches || batches.length === 0) {
        return (
            <div className="py-12 text-center flex flex-col items-center gap-4 opacity-40">
                <Box size={40} />
                <p className="text-[10px] font-black uppercase tracking-widest italic">No live batches detected in registry</p>
            </div>
        );
    }

    const formatCurrency = (val) => `ETB ${parseFloat(val).toFixed(2)}`;
    const formatDate = (val) => new Date(val).toISOString().slice(0, 10);

    return (
        <div className="space-y-4">
            {batches.map((batch, index) => (
                <motion.div
                    key={batch.batch_id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-6 bg-white/5 dark:bg-slate-900/50 rounded-2xl border border-white/10 hover:border-blue-500/30 transition-all group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Database size={40} className="text-blue-500" />
                    </div>

                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic mb-1">Lot: {batch.lot_number || 'UNLABELED'}</p>
                            <h4 className="text-sm font-black text-white uppercase italic tracking-tighter leading-none">{batch.batch_id}</h4>
                        </div>
                        <div className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest italic border ${batch.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                batch.status === 'quarantine' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                    'bg-slate-500/10 text-slate-400 border-slate-500/20'
                            }`}>
                            {batch.status}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <Activity size={12} className="text-blue-500" />
                                <span className="text-xs font-black text-white italic">{batch.quantity_available} <span className="opacity-40 text-[8px] uppercase tracking-tighter">Units Avail</span></span>
                            </div>
                            <div className="flex items-center gap-2">
                                <DollarSign size={12} className="text-emerald-500" />
                                <span className="text-xs font-black text-emerald-400 font-mono italic">{formatCurrency(batch.unit_cost)}</span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <MapPin size={12} className="text-rose-500" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase italic truncate">{batch.location_name || 'Warehouse A'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar size={12} className="text-amber-500" />
                                <span className="text-[10px] font-bold text-slate-400 italic">{batch.received_date ? formatDate(batch.received_date) : 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    {batch.quantity_reserved > 0 && (
                        <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2">
                            <AlertCircle size={12} className="text-blue-400 animate-pulse" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-blue-400 italic">
                                {batch.quantity_reserved} units reserved for production
                            </span>
                        </div>
                    )}
                </motion.div>
            ))}
        </div>
    );
};

import { Database } from 'lucide-react';
export default RawMaterialBatches;
