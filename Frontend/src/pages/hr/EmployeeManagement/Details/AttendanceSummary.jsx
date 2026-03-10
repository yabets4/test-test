// pages/hr/EmployeeManagement/Details/AttendanceSummary.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import DetailItem from '../DetailItem';
import Button from '../../../../components/ui/Button';
import { ClipboardList, CalendarCheck, Clock, CalendarDays, FileText, Activity, Zap, TrendingUp } from 'lucide-react';

const AttendanceSummary = ({ attendance, employeeId, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Presence Velocity"
            icon={<Activity size={24} className="text-indigo-600 dark:text-indigo-400" />}
            noCard={noCard}
        >
            <div className="space-y-8">
                <DetailItem
                    icon={<CalendarCheck size={18} className="text-emerald-500" />}
                    label="Active Cycles (Monthly)"
                    value={`${attendance?.presentDays || 0} Epochs`}
                />
                <DetailItem
                    icon={<Clock size={18} className="text-amber-500" />}
                    label="Latency Occurrences"
                    value={`${attendance?.lateOccasions || 0} Events`}
                />
                <DetailItem
                    icon={<CalendarDays size={18} className="text-rose-500" />}
                    label="Dropped Connectivity"
                    value={`${attendance?.absentDays || 0} Cycles`}
                />
            </div>

            <div className="mt-12 bg-indigo-500/5 border border-indigo-500/10 p-6 rounded-[2rem] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-500/20 transition-all"></div>
                <div className="flex justify-between items-end relative z-10">
                    <div>
                        <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-1 italic">Consistency Rating</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-white font-mono italic">A-04</p>
                    </div>
                    <TrendingUp size={24} className="text-indigo-500 opacity-30" />
                </div>
            </div>

            <div className="mt-8">
                <Link to={`/attendance/log/${employeeId}`} className="block">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-black uppercase text-[10px] tracking-widest italic shadow-lg hover:border-indigo-500/50 transition-all"
                    >
                        <Zap size={16} className="text-indigo-500" />
                        <span>Synchronization Log</span>
                    </motion.button>
                </Link>
            </div>
        </EmployeeDetailsSection>
    );
};

export default AttendanceSummary;