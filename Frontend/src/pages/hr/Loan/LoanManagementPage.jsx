import React, { useState, useMemo, useEffect } from 'react';
import {
    PlusCircle, Trash2, AlertCircle, CalendarDays, Wallet, TrendingUp, TrendingDown,
    Landmark, X, FileText, Banknote, Clock, DollarSign, List, Info, CheckCircle2,
    Hourglass, CircleSlash, User, Filter, Search, ChevronRight, Calculator, ShieldCheck, History, Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useLoans from '../hooks/useLoans';
import { useEmployees } from '../hooks/useEmployees';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table';
import ModalWithForm from '../../../components/ui/modal';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';

const formatCurrency = (amount) => {
    return `ETB ${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const LoanManagementPage = () => {
    const [statusFilter, setStatusFilter] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLoan, setSelectedLoan] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);

    const {
        loansQuery,
        requestLoanMutation,
        approveLoanMutation,
        rejectLoanMutation,
        useInstallments
    } = useLoans(statusFilter);

    const { data: employeesData } = useEmployees();
    const employees = employeesData?.data || employeesData || [];

    const [newLoan, setNewLoan] = useState({
        employee_id: '',
        principal_amount: '',
        interest_rate: '0',
        repayment_method: 'fixed_installment',
        installment_amount: '',
        repayment_policy: 'defer_if_insufficient',
        start_date: '',
        end_date: '',
        purpose: ''
    });

    const filteredLoans = useMemo(() => {
        if (!loansQuery.data) return [];
        const data = Array.isArray(loansQuery.data) ? loansQuery.data : (loansQuery.data.data || []);
        return data.filter(l =>
            (l.employee_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (l.employee_id || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [loansQuery.data, searchQuery]);

    // Analytics
    const stats = useMemo(() => {
        const data = Array.isArray(loansQuery.data) ? loansQuery.data : (loansQuery.data.data || []);
        const active = data.filter(l => l.status === 'active');
        const pending = data.filter(l => l.status === 'pending');
        return {
            totalActive: active.reduce((sum, l) => sum + Number(l.remaining_balance), 0),
            pendingCount: pending.length,
            activeCount: active.length,
            totalDisbursed: data.reduce((sum, l) => sum + Number(l.principal_amount), 0)
        };
    }, [loansQuery.data]);

    const handleRequestLoan = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        try {
            await requestLoanMutation.mutateAsync({
                employeeId: newLoan.employee_id,
                body: {
                    ...newLoan,
                    principal_amount: parseFloat(newLoan.principal_amount),
                    installment_amount: parseFloat(newLoan.installment_amount),
                    interest_rate: parseFloat(newLoan.interest_rate || 0)
                }
            });
            setShowAddModal(false);
            setNewLoan({
                employee_id: '', principal_amount: '', interest_rate: '0',
                repayment_method: 'fixed_installment', installment_amount: '',
                repayment_policy: 'defer_if_insufficient', start_date: '', end_date: '', purpose: ''
            });
        } catch (err) {
            console.error('Failed to request loan:', err);
        }
    };

    const handleApprove = async (loanId) => {
        if (window.confirm('Are you sure you want to APPROVE this loan request? This will initiate the disbursement process.')) {
            await approveLoanMutation.mutateAsync(loanId);
        }
    };

    const handleReject = async (loanId) => {
        if (window.confirm('Are you sure you want to REJECT this loan request?')) {
            await rejectLoanMutation.mutateAsync(loanId);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'active': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50';
            case 'pending': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50';
            case 'closed': return 'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-400 border border-slate-200 dark:border-slate-700/50';
            case 'defaulted': return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50';
            default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
        }
    };

    const columns = [
        {
            header: 'Employee',
            render: (row) => (
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-800/50">
                        {row.employee_name?.[0] || 'E'}
                    </div>
                    <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">{row.employee_name}</div>
                        <div className="text-[10px] text-slate-500 font-mono uppercase tracking-tighter">{row.employee_id}</div>
                    </div>
                </div>
            )
        },
        {
            header: 'Financials',
            render: (row) => (
                <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{formatCurrency(row.principal_amount)}</div>
                    <div className="text-[10px] text-slate-500 font-medium">BAL: {formatCurrency(row.remaining_balance)}</div>
                </div>
            )
        },
        {
            header: 'Repayment',
            render: (row) => (
                <div>
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {formatCurrency(row.installment_amount)} / <span className="text-[10px] opacity-70 uppercase">Cycle</span>
                    </div>
                    <div className="text-[10px] text-indigo-500 font-bold uppercase tracking-tight">
                        {row.repayment_method?.replace('_', ' ')}
                    </div>
                </div>
            )
        },
        {
            header: 'Timeline',
            render: (row) => (
                <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                        <CalendarDays size={12} className="text-indigo-500" />
                        START: {new Date(row.start_date).toLocaleDateString()}
                    </div>
                    {row.end_date && (
                        <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                            <Clock size={10} />
                            END: {new Date(row.end_date).toLocaleDateString()}
                        </div>
                    )}
                </div>
            )
        },
        {
            header: 'Status',
            render: (row) => (
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusStyle(row.status)}`}>
                    {row.status}
                </span>
            )
        },
        {
            header: 'Operations',
            render: (row) => (
                <div className="flex items-center gap-2">
                    {row.status === 'pending' && (
                        <>
                            <Button
                                variant="primary"
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-[10px] py-1 px-3 h-8 shadow-lg shadow-emerald-500/20"
                                onClick={() => handleApprove(row.id)}
                            >
                                <CheckCircle2 size={14} className="mr-1" /> Approve
                            </Button>
                            <Button
                                variant="danger"
                                size="sm"
                                className="text-[10px] py-1 px-3 h-8"
                                onClick={() => handleReject(row.id)}
                            >
                                <CircleSlash size={14} className="mr-1" /> Reject
                            </Button>
                        </>
                    )}
                    <Button
                        variant="secondary"
                        size="sm"
                        className="h-8 w-8 p-0 flex items-center justify-center rounded-lg"
                        onClick={() => setSelectedLoan(row)}
                    >
                        <ChevronRight size={16} />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-6 lg:p-8 font-inter transition-colors duration-500">
            {/* Header */}
            <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div className="flex items-center gap-5">
                    <div className="p-4 bg-indigo-600 rounded-2xl shadow-2xl shadow-indigo-500/30 transform hover:scale-110 transition-transform duration-300">
                        <Landmark className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3 italic">
                            LOAN <span className="text-indigo-600 dark:text-indigo-400 not-italic">COMMAND</span>
                        </h1>
                        <p className="text-slate-500 font-medium uppercase text-xs tracking-[0.2em]">Employee Credit & Liability Matrix</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <Button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-xl shadow-indigo-500/20 transition-all active:scale-95 group font-bold"
                    >
                        <PlusCircle size={20} className="group-hover:rotate-90 transition-transform duration-500" />
                        INITIATE NEW LOAN
                    </Button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto space-y-10">
                {/* Analytics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        label="Portfolio Balance"
                        value={formatCurrency(stats.totalActive)}
                        icon={<Wallet className="text-indigo-600" />}
                        description="Currently held by employees"
                    />
                    <StatCard
                        label="Active Contracts"
                        value={stats.activeCount}
                        icon={<TrendingUp className="text-emerald-600" />}
                        description="Approved recurring payments"
                    />
                    <StatCard
                        label="Awaiting Audit"
                        value={stats.pendingCount}
                        icon={<Hourglass className="text-amber-500" />}
                        description="Requests needing attention"
                        trend={stats.pendingCount > 0 ? "ATTENTION" : null}
                    />
                    <StatCard
                        label="Total Lent"
                        value={formatCurrency(stats.totalDisbursed)}
                        icon={<Calculator className="text-slate-600" />}
                        description="All-time principal volume"
                    />
                </div>

                {/* Filters & Search */}
                <Card className="p-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-white dark:border-slate-800 rounded-3xl shadow-sm">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Scan by Employee Name or ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-6 py-4 bg-white dark:bg-slate-950 border-none rounded-2xl shadow-inner focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
                            />
                        </div>
                        <div className="w-full md:w-64">
                            <Select
                                name="statusFilter"
                                options={[
                                    { value: '', label: 'All Protocols' },
                                    { value: 'active', label: 'Active Service' },
                                    { value: 'pending', label: 'Pending Audit' },
                                    { value: 'closed', label: 'Closed/Terminated' },
                                    { value: 'defaulted', label: 'Blacklisted/Default' }
                                ]}
                                value={statusFilter}
                                onChange={(val) => setStatusFilter(val)}
                                className="h-full rounded-2xl border-none shadow-inner"
                            />
                        </div>
                    </div>
                </Card>

                {/* Main Table */}
                <Card className="rounded-3xl shadow-2xl border-none bg-white dark:bg-slate-900 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                        <ShieldCheck size={120} />
                    </div>
                    {loansQuery.isLoading ? (
                        <div className="py-24 text-center">
                            <LoadingSpinner />
                            <p className="mt-4 text-slate-500 animate-pulse font-bold tracking-widest text-xs uppercase">Decrypting Ledger...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table columns={columns} data={filteredLoans} />
                        </div>
                    )}
                </Card>
            </main>

            {/* Repayment Detail Modal */}
            <AnimatePresence>
                {selectedLoan && (
                    <RepaymentModal
                        loan={selectedLoan}
                        onClose={() => setSelectedLoan(null)}
                        useInstallments={useInstallments}
                    />
                )}
            </AnimatePresence>

            {/* Add Loan Modal */}
            <ModalWithForm
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSubmit={handleRequestLoan}
                title="Initiate Credit Contract"
                fields={[
                    {
                        name: 'employee_id',
                        label: 'SELECT RECIPIENT',
                        type: 'select',
                        required: true,
                        icon: User,
                        options: employees.map(e => ({ value: e.employee_id, label: `${e.name} (${e.employee_id})` }))
                    },
                    { name: 'principal_amount', label: 'PRINCIPAL VOLUME (ETB)', type: 'number', required: true, icon: Banknote },
                    { name: 'installment_amount', label: 'PERIODIC INSTALLMENT (ETB)', type: 'number', required: true, icon: DollarSign },
                    { name: 'interest_rate', label: 'ANNUAL PERCENTAGE RATE (%)', type: 'number', icon: TrendingUp },
                    { name: 'start_date', label: 'AMORTIZATION START DATE', type: 'date', required: true, icon: CalendarDays },
                    {
                        name: 'repayment_method',
                        label: 'DISBURSEMENT LOGIC',
                        type: 'select',
                        required: true,
                        icon: Settings,
                        options: [
                            { value: 'fixed_installment', label: 'Fixed Periodic Installment' },
                            { value: 'percentage_of_salary', label: 'Dynamic Percentage of Payroll' }
                        ]
                    },
                    { name: 'purpose', label: 'CONTRACTUAL PURPOSE', type: 'text', icon: FileText },
                ]}
                formData={newLoan}
                setFormData={setNewLoan}
                className="max-w-2xl"
            />
        </div>
    );
};

const StatCard = ({ label, value, icon, description, trend }) => (
    <Card className="p-6 bg-white dark:bg-slate-900 border-none shadow-xl shadow-slate-200/50 dark:shadow-black/20 rounded-3xl overflow-hidden relative group hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors duration-500">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-700">
            {icon}
        </div>
        <div className="relative z-10">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{label}</h3>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">{value}</p>
            {trend && (
                <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-rose-500 bg-rose-50 dark:bg-rose-900/40 px-3 py-1 rounded-full w-fit border border-rose-100 dark:border-rose-900/50">
                    <AlertCircle size={10} /> {trend}
                </div>
            )}
            {!trend && description && (
                <p className="mt-4 text-[10px] text-slate-400 font-medium italic">{description}</p>
            )}
        </div>
    </Card>
);

const RepaymentModal = ({ loan, onClose, useInstallments }) => {
    const { data: installments, isLoading } = useInstallments(loan.id);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xl flex items-center justify-center z-50 p-4"
        >
            <motion.div
                initial={{ scale: 0.9, y: 50, rotateX: 20 }}
                animate={{ scale: 1, y: 0, rotateX: 0 }}
                exit={{ scale: 0.9, y: 50, rotateX: 20 }}
                className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 w-full max-w-4xl max-h-[90vh] overflow-hidden relative border border-white/20"
            >
                <div className="flex justify-between items-center mb-10">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl text-indigo-600">
                            <History size={28} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black tracking-tight">{loan.employee_name}</h2>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Amortization History & Projections</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-slate-400 hover:text-rose-500 rounded-2xl transition-all"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <SummaryItem label="Original Principal" value={formatCurrency(loan.principal_amount)} />
                    <SummaryItem label="Settled to Date" value={formatCurrency(Number(loan.principal_amount) - Number(loan.remaining_balance))} color="text-emerald-500" />
                    <SummaryItem label="Outstanding Net" value={formatCurrency(loan.remaining_balance)} color="text-rose-500" />
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 rounded-[2rem] p-6 h-[400px] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-inner">
                    {isLoading ? (
                        <div className="h-full flex flex-col items-center justify-center opacity-50">
                            <LoadingSpinner />
                            <p className="mt-4 text-xs font-black tracking-widest uppercase">Fetching Transaction Ledger...</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {installments?.length > 0 ? (
                                installments.map((inst, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center font-black text-slate-400">
                                                {idx + 1}
                                            </div>
                                            <div>
                                                <div className="font-black text-slate-900 dark:text-slate-100">{formatCurrency(inst.installment_amount)}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{new Date(inst.paid_at).toDateString()}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${inst.status === 'paid' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30' : 'bg-rose-50 text-rose-600'
                                                }`}>
                                                {inst.status}
                                            </span>
                                            <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center opacity-30">
                                                <FileText size={14} />
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                                    <CircleSlash size={48} className="opacity-20 mb-4" />
                                    <p className="text-sm font-bold uppercase tracking-widest">Zero Repayment Activity Detected</p>
                                    <p className="text-[10px] opacity-70 mt-1 italic">First installment scheduled for the next payroll cycle.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

const SummaryItem = ({ label, value, color = "text-slate-900 dark:text-white" }) => (
    <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-inner">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className={`text-xl font-black ${color} tabular-nums`}>{value}</p>
    </div>
);

export default LoanManagementPage;
