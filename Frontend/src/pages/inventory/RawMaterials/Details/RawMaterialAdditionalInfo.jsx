// pages/inventory/RawMaterials/Details/RawMaterialAdditionalInfo.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { Factory, Package, Calendar, Tag, FileText, Globe, Shield, Cpu } from 'lucide-react';

const InfoItem = ({ icon: Icon, label, value, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ delay }}
        viewport={{ once: true }}
        className="flex items-center justify-between p-5 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white dark:border-slate-800"
    >
        <div className="flex items-center gap-4">
            <div className="p-2.5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-xl">
                <Icon size={16} />
            </div>
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest italic">{label}</span>
        </div>
        <span className="text-xs font-black text-slate-900 dark:text-white uppercase italic tracking-tight">{value}</span>
    </motion.div>
);

const RawMaterialAdditionalInfo = ({ rawMaterial }) => {
    const shelfLife = rawMaterial.shelf_life
        ? new Date(rawMaterial.shelf_life).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        }).toUpperCase()
        : 'PERPETUAL STABILITY';

    return (
        <div className="space-y-8">
            {/* Narrative Block */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-8 rounded-[2.5rem] bg-slate-950 text-white relative overflow-hidden group shadow-2xl"
            >
                <div className="absolute top-[-30px] right-[-30px] p-20 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-blue-600 rounded-xl">
                        <FileText size={20} />
                    </div>
                    <span className="text-sm font-black uppercase italic tracking-widest">Component Narrative</span>
                </div>
                <p className="text-sm font-bold text-slate-400 leading-relaxed italic border-l-2 border-blue-500/50 pl-6 py-2">
                    {rawMaterial.description || 'Null narrative detected in registry. Subject requires manual essence definition.'}
                </p>
                <div className="mt-6 flex justify-end">
                    <div className="flex items-center gap-2 text-[8px] font-black text-blue-500 tracking-[0.3em] uppercase">
                        <Cpu size={12} className="animate-pulse" /> AI-SYNTHESIZED LOG
                    </div>
                </div>
            </motion.div>

            {/* Grid of details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoItem icon={Shield} label="TECHNICAL SPEC" value={rawMaterial.specifications || 'UNRESTRICTED'} delay={0.1} />
                <InfoItem icon={Globe} label="GEOSPATIAL SOURCE" value={rawMaterial.country_of_origin || 'GLOBAL ACCESS'} delay={0.3} />
                <InfoItem icon={Factory} label="INTERNAL CODE" value={rawMaterial.internal_code || 'SYST-DEFAULT'} delay={0.4} />
                <InfoItem icon={Package} label="UOM" value={rawMaterial.uom_name || rawMaterial.uom || 'N/A'} delay={0.5} />
            </div>
        </div>
    );
};

export default RawMaterialAdditionalInfo;