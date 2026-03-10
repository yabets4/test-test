// pages/hr/EmployeeManagement/Details/LeaveBalances.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import Button from '../../../../components/ui/Button';
import { getLeaveBalanceIcon } from './iconHelpers';
import { Plane, FileText, CalendarRange, Sparkles, Zap, ArrowRight } from 'lucide-react';

const LeaveBalances = ({ leaveBalances, employeeId, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Downtime Quota"
            icon={<Plane size={24} className="text-orange-600 dark:text-orange-400" />}
            noCard={noCard}
        >
            <div className="space-y-6">
                {leaveBalances && leaveBalances.length > 0 ? (
                    leaveBalances.map((leave, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-6 rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 border border-white dark:border-slate-800 transition-all duration-300 hover:border-orange-500/50 group"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 group-hover:bg-orange-500/20 shadow-sm border border-orange-500/5">
                                        {getLeaveBalanceIcon(leave.type) || <CalendarRange size={16} />}
                                    </div>
                                    <div>
                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 italic block mb-1">
                                            {leave.type}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-slate-900 dark:text-white uppercase italic tracking-widest px-2 py-0.5 rounded-lg bg-orange-500/5 border border-orange-500/10 underline underline-offset-4 decoration-orange-500/30">
                                                {leave.totalDays} ALLOCATED
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <Zap size={14} className="text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>

                            <div className="flex items-end gap-3 pl-2">
                                <p className="text-4xl font-black text-slate-950 dark:text-white font-mono italic tracking-tighter leading-none">
                                    {leave.remainingDays}
                                </p>
                                <div>
                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic leading-none mb-1">Credits</p>
                                    <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest leading-none">Available</p>
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-50/20 dark:bg-slate-900/20 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-700">
                        <CalendarRange size={48} className="text-slate-300 dark:text-slate-600 mb-4 opacity-30" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">No Quota Data Found</p>
                    </div>
                )}
            </div>

            <div className="mt-10">
                <Link to={`/hr/leave-request/${employeeId}`} className="block">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-orange-500 text-white font-black uppercase text-[10px] tracking-widest italic shadow-xl shadow-orange-500/20"
                    >
                        <Sparkles size={16} />
                        <span>Manifest Request Portal</span>
                        <ArrowRight size={14} className="ml-2" />
                    </motion.button>
                </Link>
            </div>
        </EmployeeDetailsSection>
    );
};

export default LeaveBalances;
