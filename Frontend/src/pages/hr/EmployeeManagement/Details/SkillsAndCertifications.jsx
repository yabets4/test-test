// pages/hr/EmployeeManagement/Details/SkillsAndCertifications.jsx

import React from 'react';
import { motion } from 'framer-motion';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import { Lightbulb, ClipboardList, Award, CheckCircle2, Calendar, UserCheck, Cpu, Zap, Sparkles } from 'lucide-react';

const SkillsAndCertifications = ({ skills, certifications, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Expertise Intelligence"
            icon={<Cpu size={24} className="text-amber-600 dark:text-amber-400" />}
            noCard={noCard}
        >
            <div className="mb-12">
                <header className="flex justify-between items-center mb-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 flex items-center gap-3 italic">
                        <ClipboardList size={16} className="text-blue-500" /> Technical Capabilities
                    </h4>
                    <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-[8px] font-black uppercase tracking-widest italic border border-blue-500/20">
                        {skills ? skills.length : 0} Nodes
                    </span>
                </header>

                {skills && skills.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                        {skills.map((skill, index) => (
                            <motion.span
                                key={index}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="px-5 py-2.5 rounded-[1.5rem] bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-100 dark:border-slate-800 text-[11px] font-black text-slate-700 dark:text-slate-300 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/5 flex items-center gap-2.5 italic uppercase tracking-tight"
                            >
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                {skill}
                            </motion.span>
                        ))}
                    </div>
                ) : (
                    <div className="p-8 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-700 text-center">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">No Active Capability Logs</p>
                    </div>
                )}
            </div>

            <div>
                <header className="flex justify-between items-center mb-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 flex items-center gap-3 italic">
                        <Award size={16} className="text-amber-500" /> Formal Endorsements
                    </h4>
                    <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-[8px] font-black uppercase tracking-widest italic border border-amber-500/20">
                        Verified Access
                    </span>
                </header>

                {certifications && certifications.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {certifications.map((cert, index) => {
                            const isExpired = cert.expiryDate && new Date(cert.expiryDate) < new Date();
                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="p-6 rounded-[2.5rem] bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 flex flex-col justify-between gap-6 transition-all duration-300 hover:border-amber-500/50"
                                >
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tight leading-tight">{cert.name}</p>
                                            <div className={`p-2 rounded-xl ${isExpired ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                                <ShieldCheck size={16} />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2.5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 italic">
                                            <UserCheck size={14} className="text-amber-500" />
                                            {cert.issuedBy || 'System Root'}
                                        </div>
                                    </div>

                                    <div className={`flex items-center justify-between px-4 py-2 rounded-xl ${isExpired ? 'bg-rose-500/5 border border-rose-500/10 text-rose-500' : 'bg-blue-500/5 border border-blue-500/10 text-blue-500'}`}>
                                        <div className="flex items-center gap-2 text-[9px] font-black uppercase italic tracking-widest">
                                            <Calendar size={14} />
                                            {isExpired ? 'Protocol Lapsed' : 'Access Active'}
                                        </div>
                                        <span className="text-[10px] font-mono font-bold">{cert.expiryDate || 'PERPETUAL'}</span>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="p-8 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-700 text-center">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">No Encrypted Certifications</p>
                    </div>
                )}
            </div>
        </EmployeeDetailsSection>
    );
};

export default SkillsAndCertifications;
const ShieldCheck = ({ size, className }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
    </svg>
);
