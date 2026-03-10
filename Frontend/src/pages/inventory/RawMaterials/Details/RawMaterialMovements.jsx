// pages/inventory/RawMaterials/Details/RawMaterialMovements.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { Clock, TrendingUp, TrendingDown, ClipboardList, AlertCircle, MoveRight } from 'lucide-react';

const RawMaterialMovements = ({ rawMaterialId, movements = [] }) => {
    const hasMovements = Array.isArray(movements) && movements.length > 0;

    const parseQty = (q) => {
        if (q === null || q === undefined || q === '') return 0;
        const n = Number(String(q).replace(/,/g, ''));
        return Number.isFinite(n) ? n : 0;
    };

    const totals = hasMovements
        ? movements.reduce(
            (acc, m) => {
                const t = (m.movement_type || '').toString().toLowerCase();
                const qty = parseQty(m.quantity);
                if (t.includes('inbound') || t.includes('receipt') || t.includes('receive') || t.includes('received')) {
                    acc.inbound += qty;
                } else if (t.includes('outbound') || t.includes('issue') || t.includes('issued') || t.includes('dispatch')) {
                    acc.outbound += qty;
                } else if (t.includes('adjust') || t.includes('correction')) {
                    acc.adjustments += qty;
                } else {
                    if (qty > 0) acc.inbound += qty; else acc.outbound += Math.abs(qty);
                }
                acc.count += 1;
                return acc;
            },
            { inbound: 0, outbound: 0, adjustments: 0, count: 0 }
        )
        : { inbound: 0, outbound: 0, adjustments: 0, count: 0 };

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4">
                <motion.div
                    whileHover={{ x: 5 }}
                    className="p-6 rounded-[2rem] bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between group"
                >
                    <div>
                        <p className="text-[10px] font-black text-emerald-500/60 uppercase tracking-widest italic mb-1">AGGREGATE INGRESS</p>
                        <h4 className="text-3xl font-black text-emerald-400 italic tracking-tighter">+{totals.inbound}</h4>
                    </div>
                    <div className="p-3 bg-emerald-500 text-slate-950 rounded-xl shadow-lg ring-4 ring-emerald-500/20 group-hover:rotate-12 transition-transform">
                        <TrendingUp size={20} />
                    </div>
                </motion.div>

                <motion.div
                    whileHover={{ x: 5 }}
                    className="p-6 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 flex items-center justify-between group"
                >
                    <div>
                        <p className="text-[10px] font-black text-rose-500/60 uppercase tracking-widest italic mb-1">AGGREGATE EGRESS</p>
                        <h4 className="text-3xl font-black text-rose-400 italic tracking-tighter">-{totals.outbound}</h4>
                    </div>
                    <div className="p-3 bg-rose-500 text-slate-950 rounded-xl shadow-lg ring-4 ring-rose-500/20 group-hover:-rotate-12 transition-transform">
                        <TrendingDown size={20} />
                    </div>
                </motion.div>

                <motion.div
                    whileHover={{ x: 5 }}
                    className="p-6 rounded-[2rem] bg-blue-500/10 border border-blue-500/20 flex items-center justify-between group"
                >
                    <div>
                        <p className="text-[10px] font-black text-blue-500/60 uppercase tracking-widest italic mb-1">SIGNAL COUNT</p>
                        <h4 className="text-3xl font-black text-blue-400 italic tracking-tighter">{totals.count}</h4>
                    </div>
                    <div className="p-3 bg-blue-500 text-slate-950 rounded-xl shadow-lg ring-4 ring-blue-500/20 group-hover:scale-110 transition-transform">
                        <Clock size={20} />
                    </div>
                </motion.div>
            </div>

            <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-2">
                    <ClipboardList size={14} className="text-white opacity-50" /> RECENT FLUX ACTIVITY
                </h4>

                {hasMovements ? (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {movements.map((m, idx) => {
                            const isOut = (m.movement_type || '').toLowerCase().includes('out') || (m.movement_type || '').toLowerCase().includes('issue');
                            const date = m.movement_date ? new Date(m.movement_date) : new Date(m.created_at || null);
                            const dateStr = isNaN(date) ? 'TIME-ERROR' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).toUpperCase();

                            return (
                                <motion.div
                                    key={m.movement_id ?? m.movementId ?? idx}
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all group"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-1.5 rounded-lg ${isOut ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                                                {isOut ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                                            </div>
                                            <span className={`text-[10px] font-black uppercase tracking-widest italic ${isOut ? 'text-rose-500' : 'text-emerald-500'}`}>
                                                {m.movement_type || 'CORRECTION'}
                                            </span>
                                        </div>
                                        <span className="text-[9px] font-black text-slate-500 font-mono tracking-tighter">{dateStr}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-slate-500 italic max-w-[80px] truncate">{m.from_location || 'ORIGIN'}</span>
                                            <MoveRight size={12} className="text-slate-700" />
                                            <span className="text-xs font-bold text-slate-300 italic max-w-[80px] truncate">{m.to_location || 'TARGET'}</span>
                                        </div>
                                        <span className="text-lg font-black italic tracking-tighter text-white">
                                            {isOut ? '-' : '+'}{m.quantity}
                                        </span>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic">RESP: {m.responsible_person || 'AUTO'}</span>
                                        <span className="text-[8px] font-black text-blue-500 cursor-pointer hover:underline">VERIFY COORDS</span>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-10 rounded-[2rem] border border-dashed border-white/10 flex flex-col items-center text-center"
                    >
                        <AlertCircle size={40} className="text-slate-800 mb-4" />
                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] italic">Zero Movement Traces Detected</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default RawMaterialMovements;