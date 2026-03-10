// pages/hr/EmployeeManagement/Details/EmployeeDetailsSection.jsx

import React from 'react';
import { motion } from 'framer-motion';

const EmployeeDetailsSection = ({ title, icon, children, className = '', noCard = false }) => {
    if (noCard) {
        return (
            <div className={`space-y-6 ${className}`}>
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 text-slate-500 shadow-sm">
                        {icon}
                    </div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none">
                        {title}
                    </h3>
                </div>
                {children}
            </div>
        );
    }

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden ${className}`}
        >
            <div className="flex items-center gap-4 mb-10">
                <div className="p-3.5 bg-slate-900/5 dark:bg-white/5 rounded-2xl text-slate-600 dark:text-slate-300">
                    {icon}
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none">
                    {title}
                </h3>
            </div>
            <div className="relative z-10">
                {children}
            </div>
        </motion.section>
    );
};

export default EmployeeDetailsSection;