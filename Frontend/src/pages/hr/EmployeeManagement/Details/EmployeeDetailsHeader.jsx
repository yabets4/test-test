// pages/hr/EmployeeManagement/Details/EmployeeDetailsHeader.jsx

import React from 'react';
import { motion } from 'framer-motion';
import {
    Briefcase, Hash, CircleCheck, CircleX, Mail, Phone,
    TrendingUp, Building, User, Target, Shield, Sparkles, Fingerprint
} from 'lucide-react';

const EmployeeDetailsHeader = ({ employee }) => {
    const fullName = employee?.fullName || 'Identity Restricted';
    const jobTitle = employee?.jobTitle || 'Unassigned Role';
    const department = employee?.department || 'Sector Unknown';
    const employeeId = employee?.employeeId || 'ID-PENDING';
    const status = employee?.status || 'Inactive';
    const isActive = status.toLowerCase() === 'active';

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 relative"
        >
            {/* Main Header Card */}
            <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 md:p-12 rounded-[4rem] shadow-2xl relative overflow-hidden group">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] -mr-32 -mt-32 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 blur-[100px] -ml-32 -mb-32 pointer-events-none"></div>

                <div className="flex flex-col md:flex-row items-center md:items-start gap-12 relative z-10">
                    {/* Profile Photo */}
                    <div className="shrink-0 relative">
                        <div className="absolute inset-0 rounded-[3rem] bg-blue-500/20 blur-2xl animate-pulse scale-110"></div>
                        <div className="w-48 h-48 rounded-[3rem] overflow-hidden border-8 border-white dark:border-slate-800 shadow-2xl relative z-10 group-hover:scale-105 transition-transform duration-500 ease-out">
                            {employee?.profilePhoto ? (
                                <img
                                    src={employee.profilePhoto}
                                    alt={fullName}
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/200x200/F4F4F5/334155?text=NO+IMAGE'; }}
                                />
                            ) : (
                                <div className="w-full h-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-300">
                                    <User size={80} strokeWidth={1} />
                                </div>
                            )}
                        </div>
                        {isActive && (
                            <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-xl z-20 border border-emerald-500/20">
                                <div className="w-full h-full bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                                    <Sparkles size={16} />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Information Grid */}
                    <div className="flex-1 text-center md:text-left">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                            <div>
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-4">
                                    {fullName}
                                </h2>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                                    <span className="px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest border border-blue-500/20 italic flex items-center gap-2">
                                        <Briefcase size={12} /> {jobTitle}
                                    </span>
                                    <span className="px-4 py-1.5 rounded-full bg-slate-900/5 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest border border-slate-200 dark:border-slate-700 italic flex items-center gap-2">
                                        <Building size={12} /> {department}
                                    </span>
                                    <span className="px-4 py-1.5 rounded-full bg-slate-900/5 dark:bg-white/5 text-slate-400 text-[10px] font-black uppercase tracking-widest italic font-mono flex items-center gap-2">
                                        <Hash size={12} /> {employeeId}
                                    </span>
                                </div>
                            </div>

                            <div className={`
                                inline-flex items-center gap-3 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest italic border shadow-lg transition-all
                                ${isActive
                                    ? 'bg-emerald-500 text-white border-emerald-400 shadow-emerald-500/20'
                                    : 'bg-rose-500 text-white border-rose-400 shadow-rose-500/20'}
                            `}>
                                {isActive ? <CircleCheck size={16} /> : <CircleX size={16} />}
                                {status}
                            </div>
                        </div>

                        {/* Contact Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-8 border-t border-slate-200 dark:border-slate-700/50 pt-8">
                            <div className="flex items-center justify-center md:justify-start gap-4 p-4 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700 group/item hover:border-blue-500/50 transition-all">
                                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl text-blue-500 shadow-sm border border-slate-100 dark:border-slate-700">
                                    <Mail size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Primary Link</p>
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate italic">{employee?.email || 'OFFLINE'}</p>
                                </div>
                            </div>
                            <div className="flex items-center justify-center md:justify-start gap-4 p-4 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700 group/item hover:border-blue-500/50 transition-all">
                                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl text-indigo-500 shadow-sm border border-slate-100 dark:border-slate-700">
                                    <Phone size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Secure Voice</p>
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate italic">{employee?.phoneNumber || 'OFFLINE'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default EmployeeDetailsHeader;
