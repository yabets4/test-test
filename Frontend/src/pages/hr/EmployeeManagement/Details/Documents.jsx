// pages/hr/EmployeeManagement/Details/Documents.jsx

import React from 'react';
import { motion } from 'framer-motion';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import { FileText, ClipboardCopy, ExternalLink, Shield, ArrowUpRight, Lock } from 'lucide-react';

const Documents = ({ documents, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Encrypted Archives"
            icon={<Shield size={24} className="text-teal-600 dark:text-teal-400" />}
            noCard={noCard}
        >
            <div className="space-y-4">
                {documents && documents.length > 0 ? (
                    documents.map((doc, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-center justify-between p-5 rounded-[2rem] bg-white/40 dark:bg-slate-900/40 border border-white dark:border-slate-800 transition-all duration-300 hover:border-teal-500/50 hover:shadow-xl group"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3.5 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 transition-all group-hover:bg-teal-500/20 shadow-sm border border-teal-500/5">
                                    <ClipboardCopy size={18} />
                                </div>
                                <div>
                                    <p className="text-xs font-black text-slate-800 dark:text-white uppercase italic tracking-tight leading-none mb-1.5 truncate max-w-[140px]">
                                        {doc.name || 'ANONYMOUS DATA'}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[8px] font-black uppercase tracking-widest text-teal-500 px-2 py-0.5 rounded-md bg-teal-500/10 border border-teal-500/10 italic">
                                            {doc.type || 'RAW'}
                                        </span>
                                        <Lock size={10} className="text-slate-300 dark:text-slate-600" />
                                    </div>
                                </div>
                            </div>
                            <a
                                href={doc.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-3 rounded-2xl bg-slate-900/5 dark:bg-white/5 text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 dark:hover:bg-blue-500/10 transition-all duration-300 group/link border border-slate-100 dark:border-slate-800"
                                title="Open Decrypted Stream"
                            >
                                <ArrowUpRight size={18} className="group-hover/link:rotate-45 transition-transform" />
                            </a>
                        </motion.div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-50/20 dark:bg-slate-900/20 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-700">
                        <FileText size={48} className="text-slate-300 dark:text-slate-600 mb-4 opacity-30" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">No Archived Transmission</p>
                    </div>
                )}
            </div>
        </EmployeeDetailsSection>
    );
};

export default Documents;