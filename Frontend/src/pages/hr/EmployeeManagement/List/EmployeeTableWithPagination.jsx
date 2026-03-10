// pages/hr/EmployeeManagement/List/EmployeeTableWithPagination.jsx

import React from 'react';
import { Eye, Edit, PowerOff, Power, AlertCircle, Mail, Phone, Hash, TrendingUp, ShieldAlert, Cpu, ArrowRightLeft, ArrowUpRight } from 'lucide-react';
import Button from '../../../../components/ui/Button';
import Table from '../../../../components/ui/Table';
import Pagination from '../../../../components/ui/Pagination';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../../../components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';

const EmployeeStatusBadge = ({ status }) => {
    const variants = {
        active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        inactive: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
        'on-leave': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        terminated: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
        default: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    };

    const displayStatus = status ? status.toUpperCase().replace('-', ' ') : 'UNKNOWN';
    const classes = variants[status] || variants.default;

    return (
        <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest italic rounded-full border ${classes} shadow-sm`}>
            {displayStatus}
        </span>
    );
};

const EmployeeCard = ({ employee, confirmAction, onPromote }) => {
    const navigate = useNavigate();
    const isTerminated = employee.status === 'terminated';
    const isInactive = employee.status === 'inactive';
    const toggleIcon = isInactive ? Power : PowerOff;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 rounded-[2.5rem] bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-2xl relative overflow-hidden group"
        >
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {employee.name || 'Unidentified Unit'}
                    </h3>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">{employee.job_title || 'N/A'}</span>
                        {employee.job_level_name && (
                            <span className="px-2 py-0.5 bg-blue-500/5 border border-blue-500/20 text-blue-500 text-[8px] font-black rounded-lg uppercase tracking-tighter">
                                {employee.job_level_name}
                            </span>
                        )}
                    </div>
                </div>
                <EmployeeStatusBadge status={employee.status} />
            </div>

            <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl text-slate-400">
                        <Hash size={14} />
                    </div>
                    <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Employee Node</p>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono italic">#{employee.employee_id}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl text-blue-500/70">
                        <Mail size={14} />
                    </div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate italic">{employee.email || 'N/A'}</p>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-3 pt-6 border-t border-slate-200 dark:border-slate-700/50">
                <button
                    onClick={() => navigate(`/hr/employees/${employee.employee_id}`)}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-blue-500/50 transition-all shadow-sm"
                >
                    <Eye size={16} className="text-blue-500 mb-1" />
                    <span className="text-[8px] font-black uppercase text-slate-400 italic">View</span>
                </button>
                <button
                    onClick={() => navigate(`/hr/employees/edit/${employee.employee_id}`)}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-indigo-500/50 transition-all shadow-sm"
                >
                    <Edit size={16} className="text-indigo-500 mb-1" />
                    <span className="text-[8px] font-black uppercase text-slate-400 italic">Edit</span>
                </button>
                <button
                    disabled={isTerminated}
                    onClick={() => confirmAction(employee)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 transition-all shadow-sm ${isInactive ? 'hover:border-emerald-500/50' : 'hover:border-rose-500/50'}`}
                >
                    {isInactive ? <Power size={16} className="text-emerald-500 mb-1" /> : <PowerOff size={16} className="text-rose-500 mb-1" />}
                    <span className="text-[8px] font-black uppercase text-slate-400 italic">{isInactive ? 'On' : 'Off'}</span>
                </button>
                <button
                    disabled={isTerminated || isInactive || !employee.job_level_id}
                    onClick={() => onPromote(employee)}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-amber-500/50 disabled:opacity-30 transition-all shadow-sm"
                >
                    <TrendingUp size={16} className="text-amber-500 mb-1" />
                    <span className="text-[8px] font-black uppercase text-slate-400 italic">Boost</span>
                </button>
            </div>
        </motion.div>
    );
}

const EmployeeTableWithPagination = ({
    employees,
    loading,
    error,
    currentPage,
    totalPages,
    onPageChange,
    confirmAction,
    onPromote,
}) => {
    const navigate = useNavigate();

    const employeeTableColumns = [
        {
            header: 'Personnel Identification',
            accessor: 'name',
            render: (row) => (
                <div className="flex items-center gap-4 py-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black italic shadow-lg">
                        {row.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                        <Link to={`/hr/employees/${row.employee_id}`} className="block text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter hover:text-blue-500 transition-colors">
                            {row.name}
                        </Link>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">#{row.employee_id}</span>
                    </div>
                </div>
            )
        },
        {
            header: 'Operational Class',
            accessor: 'job_title',
            className: 'hidden xl:table-cell',
            render: (row) => (
                <div>
                    <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase italic tracking-tight">{row.job_title || 'Unassigned'}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">{row.department || 'Sector Unknown'}</p>
                </div>
            )
        },
        {
            header: 'Access Tier',
            accessor: 'job_level_name',
            className: 'hidden sm:table-cell',
            render: (row) => (
                <span className="px-2.5 py-1 bg-slate-900/5 dark:bg-white/5 border border-slate-200 dark:border-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-400 rounded-lg italic tracking-widest">
                    {row.job_level_name || 'T-0'}
                </span>
            )
        },
        {
            header: 'Signal Status',
            render: (employee) => <EmployeeStatusBadge status={employee.status} />,
            className: 'w-40'
        },
        {
            header: 'Terminal Actions',
            className: 'w-32',
            render: (employee) => {
                const isTerminated = employee.status === 'terminated';
                const isInactive = employee.status === 'inactive';
                const toggleIcon = isInactive ? Power : PowerOff;

                return (
                    <div className="flex items-center space-x-2 justify-end py-2">
                        <motion.button
                            whileHover={{ scale: 1.1, y: -2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => navigate(`/hr/employees/${employee.employee_id}`)}
                            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-blue-500 shadow-lg"
                        >
                            <Eye size={16} />
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.1, y: -2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => navigate(`/hr/employees/edit/${employee.employee_id}`)}
                            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-indigo-500 transition-all shadow-sm"
                        >
                            <Edit size={16} />
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.1, y: -2 }}
                            whileTap={{ scale: 0.9 }}
                            disabled={isTerminated}
                            onClick={() => confirmAction(employee)}
                            className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 transition-all shadow-sm ${isInactive ? 'text-emerald-500 hover:text-emerald-600' : 'text-rose-500 hover:text-rose-600'}`}
                        >
                            {isInactive ? <Power size={16} /> : <PowerOff size={16} />}
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.1, y: -2 }}
                            whileTap={{ scale: 0.9 }}
                            disabled={isTerminated || isInactive || !employee.job_level_id}
                            onClick={() => onPromote(employee)}
                            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-amber-500 disabled:opacity-20 transition-all shadow-sm"
                        >
                            <TrendingUp size={16} />
                        </motion.button>
                    </div>
                );
            }
        },
    ];

    return (
        <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl relative overflow-hidden group">
            {loading ? (
                <div className="text-center py-24 flex flex-col items-center gap-6">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                        <Cpu size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 italic">Synchronizing Registry...</p>
                </div>
            ) : error ? (
                <div className="p-12 text-center text-rose-500 flex flex-col items-center gap-4">
                    <ShieldAlert size={48} className="opacity-50" />
                    <div>
                        <p className="text-sm font-black uppercase tracking-widest italic mb-1">Signal Interruption</p>
                        <p className="text-xs font-bold opacity-70">{error.message || 'Fatal Exception Encountered'}</p>
                    </div>
                </div>
            ) : employees.length === 0 ? (
                <div className="text-center py-24 flex flex-col items-center gap-6">
                    <div className="p-6 bg-slate-900/5 dark:bg-white/5 rounded-[2rem] text-slate-300 dark:text-slate-600">
                        <Cpu size={64} />
                    </div>
                    <div>
                        <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-1">Zero Results</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase italic tracking-[0.2em]">No Active Personnel Found in Local Node</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* Desktop View */}
                    <div className='hidden sm:block overflow-x-auto'>
                        <Table
                            columns={employeeTableColumns}
                            data={employees}
                            className="w-full text-slate-700 dark:text-slate-300"
                        />
                    </div>

                    {/* Mobile Card View */}
                    <div className='sm:hidden p-6 space-y-6'>
                        {employees.map(employee => (
                            <EmployeeCard key={employee.employee_id} employee={employee} confirmAction={confirmAction} onPromote={onPromote} />
                        ))}
                    </div>

                    <div className="p-8 border-t border-slate-200 dark:border-slate-700/50 bg-slate-50/30 dark:bg-slate-900/30">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default EmployeeTableWithPagination;