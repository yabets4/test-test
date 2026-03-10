// pages/hr/EmployeeManagement/Details/PayrollSummary.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import DetailItem from '../DetailItem';
import Button from '../../../../components/ui/Button';
import { Wallet, Banknote, Clock, Home, ReceiptText, ShieldCheck, DollarSign, ArrowRight } from 'lucide-react';

const PayrollSummary = ({ payroll, employeeId }) => {
    return (
        <EmployeeDetailsSection
            title="Fiscal Compensation Grid"
            icon={<DollarSign size={24} className="text-emerald-600 dark:text-emerald-400" />}
            className="lg:col-span-3"
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 bg-white/20 dark:bg-slate-900/20 p-10 rounded-[3.5rem] border border-white dark:border-slate-800 shadow-inner">
                <DetailItem
                    icon={<Banknote size={18} className="text-emerald-500" />}
                    label="Current Base Yield"
                    value={`ETB ${payroll?.baseSalary?.toLocaleString() || 'RESTRICTED'}`}
                />
                <DetailItem
                    icon={<Clock size={18} className="text-blue-500" />}
                    label="Disbursement Cycle"
                    value={payroll?.payFrequency || 'MONTHLY SYNC'}
                />
                <DetailItem
                    icon={<Home size={18} className="text-purple-500" />}
                    label="Creditor Node"
                    value={payroll?.bankAccount || 'NODE NOT SPECIFIED'}
                />
            </div>

            <div className="mt-12 flex flex-col md:flex-row justify-between items-center gap-8 bg-gradient-to-br from-emerald-950 to-indigo-950 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[100px] -mr-32 -mt-32"></div>

                <div className="flex items-center gap-6 relative z-10">
                    <div className="p-5 bg-emerald-500/20 text-emerald-400 rounded-3xl border border-emerald-500/20 transition-all group-hover:scale-110 shadow-lg">
                        <ShieldCheck size={32} />
                    </div>
                    <div>
                        <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-1">Fiscal Identity Verified</h4>
                        <p className="text-[10px] font-bold text-emerald-400/60 uppercase tracking-[0.3em] italic">Compliant with Module VIII Protocols</p>
                    </div>
                </div>

                <Link to={`/hr/payroll/view/${employeeId}`} className="relative z-10 w-full md:w-auto">
                    <motion.button
                        whileHover={{ scale: 1.05, x: 5 }}
                        whileTap={{ scale: 0.95 }}
                        className="w-full md:w-auto px-10 py-5 rounded-[2rem] bg-white text-slate-950 font-black uppercase text-xs tracking-widest italic flex items-center justify-center gap-3 shadow-2xl shadow-emerald-500/20"
                    >
                        <ReceiptText size={18} />
                        Explore Ledger
                        <ArrowRight size={16} />
                    </motion.button>
                </Link>
            </div>
        </EmployeeDetailsSection>
    );
};

export default PayrollSummary;