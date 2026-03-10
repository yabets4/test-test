// pages/hr/EmployeeManagement/Details/AssignedAssets.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import Button from '../../../../components/ui/Button';
import { getAssetIcon } from './iconHelpers';
import { Wrench, FileText, Package, Cpu, ArrowRight, Zap, Target } from 'lucide-react';

const AssignedAssets = ({ assets, employeeId, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Operational Hardware"
            icon={<Cpu size={24} className="text-cyan-600 dark:text-cyan-400" />}
            noCard={noCard}
        >
            <div className="space-y-4">
                {assets && assets.length > 0 ? (
                    assets.map((asset, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-5 rounded-[2rem] bg-white/40 dark:bg-slate-900/40 border border-white dark:border-slate-800 flex items-center gap-5 transition-all duration-300 hover:border-cyan-500/50 hover:shadow-xl group"
                        >
                            <div className="p-4 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 transition-all group-hover:scale-110 group-hover:rotate-6 shadow-sm border border-cyan-500/5">
                                {getAssetIcon(asset.name) || <Package size={20} />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-slate-900 dark:text-white uppercase italic tracking-tight truncate leading-none mb-2">
                                    {asset.name}
                                </p>
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest italic">Serial:</span>
                                        <span className="text-[9px] font-mono font-bold text-slate-600 dark:text-slate-400">{asset.serialNumber || 'NON-SERIALIZED'}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-900/5 dark:bg-white/5 border border-slate-100 dark:border-slate-800">
                                        <Target size={10} className="text-cyan-500" />
                                        <span className="text-[9px] font-black uppercase text-slate-500 italic tracking-tighter">{asset.assignedDate}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <Zap size={14} className="text-cyan-500" />
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-50/20 dark:bg-slate-900/20 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-700">
                        <Package size={48} className="text-slate-300 dark:text-slate-600 mb-4 opacity-30" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">No Hardware Links Established</p>
                    </div>
                )}
            </div>

            <div className="mt-10">
                <Link to={`/tools/assignment-log/${employeeId}`} className="block">
                    <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic shadow-xl transition-all"
                    >
                        <FileText size={16} />
                        <span>Asset Deployment History</span>
                        <ArrowRight size={14} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </motion.button>
                </Link>
            </div>
        </EmployeeDetailsSection>
    );
};

export default AssignedAssets;
