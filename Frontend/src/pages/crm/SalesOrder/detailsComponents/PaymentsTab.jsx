import React from 'react';
import { Receipt, DollarSign, Plus, Calendar, Clock, ArrowUpRight, Wallet, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentsTab({ orderData, onRecordPayment }) {
    const payments = orderData.payments || [];
    const totalPaid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const totalValue = Number(orderData.total_amount) || 0;
    const balance = totalValue - totalPaid;

    const formatCurrency = (val) => {
        return (Number(val) || 0).toLocaleString('en-ET', { style: 'currency', currency: 'ETB' });
    };

    return (
        <div className="space-y-8 min-h-[400px]">
            {/* Financial Health Snapshot */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    whileHover={{ y: -5 }}
                    className="p-6 rounded-[2rem] bg-indigo-500 text-white shadow-xl shadow-indigo-200 dark:shadow-none relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                        <DollarSign size={80} strokeWidth={3} />
                    </div>
                    <div className="relative z-10">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1 block">Contract Valuation</span>
                        <h4 className="text-3xl font-black italic tracking-tighter">{formatCurrency(totalValue)}</h4>
                    </div>
                </motion.div>

                <motion.div
                    whileHover={{ y: -5 }}
                    className="p-6 rounded-[2rem] bg-emerald-500 text-white shadow-xl shadow-emerald-200 dark:shadow-none relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                        <ShieldCheck size={80} strokeWidth={3} />
                    </div>
                    <div className="relative z-10">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1 block">Cleared Liquidity</span>
                        <h4 className="text-3xl font-black italic tracking-tighter">{formatCurrency(totalPaid)}</h4>
                    </div>
                </motion.div>

                <motion.div
                    whileHover={{ y: -5 }}
                    className={`p-6 rounded-[2rem] shadow-xl relative overflow-hidden group ${balance > 0 ? 'bg-white dark:bg-slate-800 border border-rose-100 dark:border-rose-900/30' : 'bg-white dark:bg-slate-800 border border-emerald-100 dark:border-emerald-900/30'}`}
                >
                    <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform ${balance > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                        <Wallet size={80} strokeWidth={3} />
                    </div>
                    <div className="relative z-10">
                        <span className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 block ${balance > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>Retention Balance</span>
                        <h4 className={`text-3xl font-black italic tracking-tighter ${balance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {formatCurrency(balance)}
                        </h4>
                    </div>
                </motion.div>
            </div>

            {/* Transaction Repository */}
            <section className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] border border-white/40 dark:border-slate-700/50 shadow-xl overflow-hidden">
                <div className="p-8 border-b border-white/20 dark:border-slate-700/50 flex justify-between items-center bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-500 text-white rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none">
                            <Receipt size={22} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Capital Flow Repository</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Validated Deposit Iterations</p>
                        </div>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onRecordPayment}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl shadow-xl shadow-blue-200 dark:shadow-none font-black uppercase text-[10px] tracking-[0.2em]"
                    >
                        <Plus size={16} /> Record Deposit
                    </motion.button>
                </div>

                <div className="p-8">
                    {payments.length === 0 ? (
                        <div className="py-20 text-center bg-slate-50/50 dark:bg-slate-950/30 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                            <DollarSign className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
                            <p className="text-slate-400 font-bold uppercase italic tracking-[0.2em] text-xs">No capital influx detected</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {payments.map((p, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="p-6 rounded-[2rem] bg-white/60 dark:bg-slate-800/60 border border-white/40 dark:border-slate-700/50 flex items-center justify-between group hover:border-indigo-400/50 transition-all duration-300 shadow-sm"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-sm">
                                            <Receipt size={24} />
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Iteration Ref: {p.id || `TX-${idx}`}</span>
                                            <div className="text-xl font-black text-slate-800 dark:text-white italic tracking-tighter leading-none">{formatCurrency(p.amount)}</div>
                                            <div className="flex items-center gap-4 mt-2">
                                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 uppercase tracking-wider italic">
                                                    <Calendar size={12} /> {p.date ? new Date(p.date).toLocaleDateString() : 'N/A'}
                                                </span>
                                                <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5 italic">
                                                    <Clock size={12} /> {p.method || 'Direct Transfer'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 text-slate-300 dark:text-slate-700">
                                        <ArrowUpRight size={24} />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}