// pages/hr/EmployeeManagement/Details/EmergencyContacts.jsx

import React from 'react';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import { HeartHandshake, User, Phone, ShieldAlert, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const EmergencyContacts = ({ contacts }) => {
    return (
        <EmployeeDetailsSection
            title="Emergency Extraction"
            icon={<ShieldAlert size={24} className="text-rose-600 dark:text-rose-400" />}
        >
            {contacts && contacts.length > 0 ? (
                <div className="space-y-6">
                    {contacts.map((contact, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative p-6 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:border-rose-500/50 hover:shadow-xl hover:shadow-rose-500/5"
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400 group-hover:text-rose-500 transition-colors">
                                    <User size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tight truncate">
                                        {contact.name || 'Protocol Unknown'}
                                    </p>
                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 italic">
                                        {contact.relationship || 'Unspecified Relation'}
                                    </p>
                                </div>
                                <div className="p-2 bg-rose-500/10 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Zap size={12} />
                                </div>
                            </div>

                            <div className="flex items-center gap-3 pl-14">
                                <div className="p-1 rounded-md bg-rose-500/10 text-rose-500">
                                    <Phone size={12} strokeWidth={3} />
                                </div>
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 italic tracking-widest">{contact.phone || 'NO FREQUENCY'}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-50/30 dark:bg-slate-900/30 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-700">
                    <HeartHandshake size={48} className="text-slate-300 dark:text-slate-600 mb-4 opacity-30" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">No Support Vectors Active</p>
                </div>
            )}
        </EmployeeDetailsSection>
    );
};

export default EmergencyContacts;