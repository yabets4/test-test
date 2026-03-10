// pages/InventoryManagement/Details/RawMaterialDetailsHeader.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../../../../components/ui/Button';
import { ArrowLeft, Edit, Package, Hash, ExternalLink, Plus } from 'lucide-react';
import ReceiveBatchModal from '../components/ReceiveBatchModal';

const RawMaterialDetailsHeader = ({ rawMaterial }) => {
    const navigate = useNavigate();
    const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);

    return (
        <>
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8"
            >
                <div className="flex items-start gap-6">
                    <div className="p-5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2rem] text-white shadow-2xl ring-8 ring-blue-500/10">
                        <Package size={40} className="italic" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-[10px] font-black uppercase tracking-widest italic rounded-lg">
                                ACTIVE REGISTRY
                            </span>
                            <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                                <Hash size={10} /> {rawMaterial.raw_material_id}
                            </div>
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2">
                            {rawMaterial.name}
                        </h1>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em] italic flex items-center gap-2">
                            <ExternalLink size={14} className="text-blue-500" /> COORDINATE SYNC STATUS: NOMINAL
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4 w-full lg:w-auto">
                    <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsReceiveModalOpen(true)}
                        className="flex-1 lg:flex-none px-8 py-4 bg-emerald-500 text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl flex items-center justify-center gap-3 transition-all hover:bg-emerald-600"
                    >
                        <Plus size={18} /> Receive Stock
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate("/inventory/raw-materials")}
                        className="flex-1 lg:flex-none px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
                    >
                        <ArrowLeft size={18} className="text-blue-500" /> Terminal Exit
                    </motion.button>

                    <Link to={`/inventory/raw-materials/${rawMaterial.raw_material_id}/edit`} className="flex-1 lg:flex-none">
                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-full px-8 py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group"
                        >
                            <Edit size={18} className="text-blue-500 group-hover:rotate-12 transition-transform" /> Reconfig Subject
                        </motion.button>
                    </Link>
                </div>
            </motion.header>

            <ReceiveBatchModal
                isOpen={isReceiveModalOpen}
                onClose={() => setIsReceiveModalOpen(false)}
                rawMaterial={rawMaterial}
            />
        </>
    );
};

export default RawMaterialDetailsHeader;