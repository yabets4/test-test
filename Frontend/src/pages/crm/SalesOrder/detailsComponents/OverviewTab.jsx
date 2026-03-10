import React from 'react';
import { Package, MapPin, ClipboardList, DollarSign, Tag, Info } from 'lucide-react';
import { motion } from 'framer-motion';

export default function OverviewTab({ orderData }) {
    const items = orderData.orderItems || [];
    const subtotal = items.reduce((acc, item) => acc + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0), 0);
    const couponDiscount = Number(orderData.coupon_discount_amount || 0);
    const totalOrderValue = Math.max(0, subtotal - couponDiscount);

    const formatCurrency = (val) => {
        return (Number(val) || 0).toLocaleString('en-ET', { style: 'currency', currency: 'ETB' });
    };

    return (
        <div className="space-y-8">
            {/* Item Breakdown Card */}
            <section className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] border border-white/40 dark:border-slate-700/50 overflow-hidden shadow-xl">
                <div className="p-8 border-b border-white/20 dark:border-slate-700/50 flex justify-between items-center bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-500 text-white rounded-2xl shadow-lg shadow-blue-200 dark:shadow-none">
                            <Package size={22} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Inventory Architecture</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Itemized Fulfilment Breakdown</p>
                        </div>
                    </div>
                    <div className="hidden sm:block text-right">
                        {couponDiscount > 0 && (
                            <div className="mb-1">
                                <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block">Discount Applied</span>
                                <span className="text-sm font-black text-rose-500 italic tracking-tighter">-{formatCurrency(couponDiscount)}</span>
                            </div>
                        )}
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Total Valuation</span>
                        <span className="text-2xl font-black text-blue-600 dark:text-blue-400 italic tracking-tighter">{formatCurrency(totalOrderValue)}</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                                <th className="py-6 px-8">Nomenclature</th>
                                <th className="py-6 px-8 text-center font-mono">Qty</th>
                                <th className="py-6 px-8 text-right font-mono">Unit Cost</th>
                                <th className="py-6 px-8 text-right font-mono">Aggregate</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/50 dark:divide-slate-700/50 text-sm">
                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-slate-400 font-bold uppercase italic tracking-widest">No items synchronized</td>
                                </tr>
                            ) : (
                                items.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors group">
                                        <td className="py-6 px-8 font-bold italic text-slate-700 dark:text-slate-200">{item.product_name || item.name || 'Generic Item'}</td>
                                        <td className="py-6 px-8 text-center font-bold text-slate-500 tabular-nums">{item.quantity}</td>
                                        <td className="py-6 px-8 text-right font-medium text-slate-500 tabular-nums">{formatCurrency(item.unit_price)}</td>
                                        <td className="py-6 px-8 text-right font-black text-blue-600 dark:text-blue-400 tabular-nums">{formatCurrency((item.quantity || 0) * (item.unit_price || 0))}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Logistics & Intelligence Detail */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Logistics Card */}
                <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/40 dark:border-slate-700/50 shadow-xl"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-200 dark:shadow-none">
                            <MapPin size={22} />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Logistics Protocol</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/40 dark:bg-slate-900/30 border border-white/40 dark:border-slate-700/50">
                            <div className="flex-1 min-w-0">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Fulfilment Address</span>
                                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 italic">{orderData.delivery_address || 'Operating Headquarters'}</span>
                            </div>
                        </div>
                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/40 dark:bg-slate-900/30 border border-white/40 dark:border-slate-700/50">
                            <div className="flex-1 min-w-0">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Project Oversight</span>
                                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 italic">{orderData.project_manager || 'Lead Fulfillment Officer'}</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Intelligence Card */}
                <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/40 dark:border-slate-700/50 shadow-xl"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-orange-500 text-white rounded-2xl shadow-lg shadow-orange-200 dark:shadow-none">
                            <ClipboardList size={22} />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Operational Intelligence</h3>
                    </div>

                    <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800 min-h-[120px]">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Engagement Specifics</span>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed italic">
                            {orderData.special_instructions || 'Standard fulfilment protocols applied. No specialized procedural shifts recorded for this engagement layer.'}
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}