
import React from 'react';
import { motion } from 'framer-motion';
import { Tag, Ruler, Warehouse, Box, DollarSign, MapPin, Truck, ShieldCheck, Activity } from 'lucide-react';

const getStockStatus = (free, reorder) => {
    if (free === null || reorder === null) {
        return { text: 'UNCHECKED', className: 'text-slate-400 bg-slate-100 dark:bg-slate-800 border-slate-200' };
    }
    if (parseFloat(free) <= parseFloat(reorder)) {
        return { text: 'CRITICAL LOW', className: 'text-rose-500 bg-rose-500/10 border-rose-500/20' };
    }
    return { text: 'STABLE SUPPLY', className: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' };
};

const InfoItem = ({ icon: Icon, label, value, className = '', uom, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay }}
        className="flex items-start p-3 rounded-[2rem] bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800 hover:border-blue-500/30 transition-all group"
    >
        <div className="p-1 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 mr-5 group-hover:rotate-6 transition-transform">
            <Icon size={20} className="text-blue-600 dark:text-blue-400" />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic mb-1">{label}</p>
            <div className="flex items-baseline gap-2 flex-wrap">
                <span className={`text-base font-black uppercase italic tracking-tight ${className}`}>
                    {value}
                </span>
                {uom && <span className="text-[10px] font-black text-slate-400 tracking-widest whitespace-nowrap">{uom}</span>}
            </div>
        </div>
    </motion.div>
);

const RawMaterialCoreInfo = ({ rawMaterial }) => {
    const stockStatus = getStockStatus(rawMaterial.free_stock, rawMaterial.reorder_point);

    return (
        <div className="space-y-8">
            {/* Image Preview Block */}
            {rawMaterial.image_url && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative group w-full aspect-[21/9] rounded-[2.5rem] overflow-hidden bg-slate-900/5 dark:bg-white/5 border border-white dark:border-slate-700 flex items-center justify-center p-8"
                >
                    <img
                        src={rawMaterial.image_url}
                        alt={rawMaterial.name}
                        className="w-auto h-full max-w-[80%] object-contain rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-700"
                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/800x288/4F46E5/FFFFFF?text=MATERIAL+TRACING+ERROR'; }}
                    />
                    <div className="absolute bottom-6 left-6 px-4 py-2 bg-slate-950/80 backdrop-blur-xl rounded-xl border border-white/10 flex items-center gap-2">
                        <Activity size={12} className="text-blue-500" />
                        <span className="text-[8px] font-black text-white uppercase tracking-widest italic">VISUAL SCAN VERIFIED</span>
                    </div>
                </motion.div>
            )}

            {/* Critical Metrics Hub */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="p-8 bg-slate-950 text-white rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden group"
                >
                    <div className="absolute top-[-20px] right-[-20px] p-10 bg-blue-600/10 rounded-full group-hover:scale-110 transition-transform" />
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-blue-600 rounded-2xl shadow-xl">
                            <Warehouse size={24} />
                        </div>
                        <span className={`px-4 py-1.5 text-[9px] font-black rounded-full border tracking-widest ${stockStatus.className}`}>
                            {stockStatus.text}
                        </span>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] italic mb-1">FREE STOCK (AVAIL)</p>
                        <div className="flex items-baseline gap-3">
                            <h3 className="text-4xl font-black italic tracking-tighter">{rawMaterial.free_stock ?? '0'}</h3>
                            <span className="text-sm font-black text-blue-500 uppercase tracking-widest">{rawMaterial.uom_name || rawMaterial.uom || 'UNITS'}</span>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="p-8 bg-white dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 shadow-2xl group"
                >
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl border border-emerald-500/20">
                            <DollarSign size={24} />
                        </div>
                        <div className="text-right">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic mb-1">CURRENCY: ETB</p>
                            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[9px] font-black rounded-lg border border-emerald-500/20 tracking-tighter">AVG RECENT RATE</span>
                        </div>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-1">AVG VALUATION</p>
                        <h3 className="text-3xl font-black italic tracking-tighter text-emerald-600 font-mono">
                            {parseFloat(rawMaterial.avg_cost)?.toFixed(2) || '0.00'}
                        </h3>
                    </div>
                </motion.div>
            </div>

            {/* Core Info Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <InfoItem icon={Tag} label="REGISTRY CLASS" value={rawMaterial.category_name || rawMaterial.category_id || 'GENERAL'} delay={0.1} />
                <InfoItem icon={Box} label="TOTAL STOCK" value={rawMaterial.current_stock ?? '0'} uom={rawMaterial.uom_name || rawMaterial.uom} delay={0.15} />
                <InfoItem icon={Ruler} label="SCALE STANDARD" value={rawMaterial.uom_name || rawMaterial.uom || 'N/A'} delay={0.2} />
                <InfoItem icon={ShieldCheck} label="REORDER POINT" value={rawMaterial.reorder_point ?? '0'} uom={rawMaterial.uom_name || rawMaterial.uom} delay={0.3} />
                <InfoItem icon={Activity} label="REORDER QTY" value={rawMaterial.reorder_quantity ?? '0'} uom={rawMaterial.uom_name || rawMaterial.uom} delay={0.4} />
                <InfoItem icon={Truck} label="PRIMARY SOURCE" value={rawMaterial.supplier_name || rawMaterial.supplier_id || 'DIRECT SCAN'} delay={0.5} />
                <InfoItem icon={Activity} label="INTEGRITY STATUS" value="NOMINAL" className="text-blue-500" delay={0.6} />
            </div>
        </div>
    );
};

export default RawMaterialCoreInfo;