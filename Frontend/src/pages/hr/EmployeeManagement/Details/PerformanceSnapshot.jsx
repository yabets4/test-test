// pages/hr/EmployeeManagement/Details/PerformanceSnapshot.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import DetailItem from '../DetailItem.jsx';
import Button from '../../../../components/ui/Button';
import { Star, Calendar, Gauge, Megaphone, BookText, Zap, Award, Target } from 'lucide-react';

const PerformanceSnapshot = ({ performance, employeeId, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Performance Hub"
            icon={<Target size={24} className="text-rose-600 dark:text-rose-400" />}
            noCard={noCard}
        >
            <div className="space-y-8">
                <DetailItem
                    icon={<Calendar size={18} className="text-blue-500" />}
                    label="Last Review Sync"
                    value={performance?.lastReviewDate || 'WINDOW NOT OPENED'}
                />
                <DetailItem
                    icon={<Gauge size={18} className="text-emerald-500" />}
                    label="Operational Integrity"
                    value={performance?.overallRating || 'DATA PENDING'}
                />
                <DetailItem
                    icon={<Megaphone size={18} className="text-amber-500" />}
                    label="Social Ingress (30d)"
                    value={`${performance?.feedbackCountLast30Days || 0} Recent Mentions`}
                />
            </div>

            <div className="mt-12 bg-rose-500/5 border border-rose-500/10 p-6 rounded-[2rem] relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-32 h-32 bg-rose-500/10 blur-3xl -ml-16 -mt-16 group-hover:bg-rose-500/20 transition-all"></div>
                <div className="flex justify-between items-center relative z-10">
                    <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-md border border-slate-100 dark:border-slate-800 text-amber-500">
                        <Award size={24} />
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1 italic">Identity Status</p>
                        <p className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Gold Tier</p>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <Link to={`/performance/reviews/${employeeId}`} className="block">
                    <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic shadow-xl transition-all"
                    >
                        <Zap size={16} className="text-rose-500" />
                        <span>Intelligence Dossier</span>
                    </motion.button>
                </Link>
            </div>
        </EmployeeDetailsSection>
    );
};

export default PerformanceSnapshot;