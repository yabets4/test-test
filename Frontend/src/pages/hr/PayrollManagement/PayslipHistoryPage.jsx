// pages/PayrollManagement/PayslipHistoryPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table';
import usePayroll from '../hooks/usePayroll';

// Lucide React Icons
import {
    FileText, ArrowLeft, User, Calendar, Filter, AlertCircle, Download, DollarSign, ListChecks,
    Eye, History, TrendingUp, TrendingDown, ReceiptText
} from 'lucide-react';

const PayslipHistoryPage = () => {
    const { employeeId } = useParams();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterYear, setFilterYear] = useState('all');
    const [filterPayPeriod, setFilterPayPeriod] = useState('all');

    const { payslipsQuery } = usePayroll();

    const sourcePayslips = useMemo(() => {
        if (!payslipsQuery?.data || !Array.isArray(payslipsQuery.data)) return [];

        return payslipsQuery.data
            .filter(p => String(p.employee_id || p.employeeId) === String(employeeId))
            .map(p => {
                const payPeriodName = p.pay_period || p.payPeriod || '';
                const year = payPeriodName ? payPeriodName.slice(0, 4) : (p.created_at ? p.created_at.slice(0, 4) : 'N/A');

                return {
                    id: p.id,
                    employee: {
                        id: p.employee_id || p.employeeId,
                        name: p.data?.employee?.name || (`Employee ${p.employee_id || ''}`)
                    },
                    payPeriod: {
                        name: payPeriodName,
                        year: year
                    },
                    grossPay: Number(p.gross_pay || p.grossPay || 0),
                    deductions: Number(p.taxes || 0) + Number(p.data?.deduction_amount || 0) + Number(p.data?.loan_deductions || 0),
                    netPay: Number(p.net_pay || p.netPay || 0),
                    issueDate: p.created_at ? new Date(p.created_at).toLocaleDateString() : 'N/A'
                };
            });
    }, [payslipsQuery?.data, employeeId]);

    const yearsOptions = useMemo(() => {
        const years = new Set(sourcePayslips.map(p => p.payPeriod.year).filter(y => y !== 'N/A'));
        return [{ value: 'all', label: 'All Years' }, ...Array.from(years).sort((a, b) => b - a).map(year => ({ value: String(year), label: String(year) }))];
    }, [sourcePayslips]);

    const payPeriodsOptions = useMemo(() => {
        const periods = new Set(sourcePayslips.map(p => p.payPeriod.name));
        return [{ value: 'all', label: 'All Periods' }, ...Array.from(periods).map(period => ({ value: period, label: period }))];
    }, [sourcePayslips]);

    const [employeeName, setEmployeeName] = useState('Employee');

    useEffect(() => {
        if (sourcePayslips.length > 0) {
            setEmployeeName(sourcePayslips[0].employee.name);
            setLoading(false);
        } else if (!payslipsQuery.isLoading) {
            setLoading(false);
        }
    }, [sourcePayslips, payslipsQuery.isLoading]);

    const filteredPayslips = useMemo(() => {
        return sourcePayslips.filter(payslip => {
            const matchesYear = filterYear === 'all' || payslip.payPeriod.year === filterYear;
            const matchesPayPeriod = filterPayPeriod === 'all' || payslip.payPeriod.name === filterPayPeriod;
            return matchesYear && matchesPayPeriod;
        }).sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate));
    }, [sourcePayslips, filterYear, filterPayPeriod]);

    const summaryStats = useMemo(() => {
        return filteredPayslips.reduce((acc, p) => ({
            totalNet: acc.totalNet + p.netPay,
            count: acc.count + 1,
            avgNet: (acc.totalNet + p.netPay) / (acc.count + 1)
        }), { totalNet: 0, count: 0, avgNet: 0 });
    }, [filteredPayslips]);

    const payslipTableColumns = [
        {
            header: 'Pay Period',
            render: (row) => (
                <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-gray-400" />
                    <span className="font-semibold">{row.payPeriod.name}</span>
                </div>
            )
        },
        { header: 'Issue Date', accessor: 'issueDate' },
        {
            header: 'Gross Pay',
            render: (row) => <span className="font-medium text-gray-700 dark:text-gray-300">ETB {row.grossPay.toLocaleString()}</span>
        },
        {
            header: 'Deductions',
            render: (row) => <span className="text-red-500 font-medium">- ETB {row.deductions.toLocaleString()}</span>
        },
        {
            header: 'Net Pay',
            render: (row) => <span className="text-green-600 font-bold">ETB {row.netPay.toLocaleString()}</span>
        },
        {
            header: 'Actions',
            render: (row) => (
                <Link to={`/hr/payroll/view/${row.id}`}>
                    <Button variant="primary" size="sm" className="flex items-center gap-2">
                        <Eye size={16} /> View Details
                    </Button>
                </Link>
            ),
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 text-slate-900 dark:text-slate-100 p-4 sm:p-6 lg:p-8 font-inter transition-colors duration-500">
            {/* Header */}
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20">
                        <History className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight">Payslip History</h1>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Archive for <span className="text-indigo-600 dark:text-indigo-400">{employeeName}</span></p>
                    </div>
                </div>
                <Link to="/hr/employees">
                    <Button variant="secondary" className="group flex items-center gap-2 pr-6">
                        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Directory
                    </Button>
                </Link>
            </div>

            {loading && (
                <div className="max-w-7xl mx-auto text-center py-24 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 animate-pulse">Retrieving historical records...</p>
                </div>
            )}

            {!loading && (
                <div className="max-w-7xl mx-auto space-y-8">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="p-6 bg-white dark:bg-slate-800 border-none shadow-xl shadow-slate-200/50 dark:shadow-black/20 rounded-3xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <ReceiptText size={80} className="text-indigo-600" />
                            </div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Total Records</h3>
                            <p className="text-4xl font-black text-slate-900 dark:text-white">{summaryStats.count}</p>
                            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full w-fit">
                                <ListChecks size={14} /> ALL TIME RECORDED
                            </div>
                        </Card>
                        <Card className="p-6 bg-white dark:bg-slate-800 border-none shadow-xl shadow-slate-200/50 dark:shadow-black/20 rounded-3xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <TrendingUp size={80} className="text-green-600" />
                            </div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Average Net Pay</h3>
                            <p className="text-4xl font-black text-slate-900 dark:text-white">ETB {Math.round(summaryStats.avgNet).toLocaleString()}</p>
                            <p className="mt-4 text-xs text-slate-500 font-medium italic">Calculated across selected periods</p>
                        </Card>
                        <Card className="p-6 bg-gradient-to-br from-indigo-600 to-purple-700 border-none shadow-xl shadow-indigo-200 dark:shadow-black/40 rounded-3xl overflow-hidden relative text-white">
                            <div className="absolute top-0 right-0 p-4 opacity-20">
                                <DollarSign size={80} />
                            </div>
                            <h3 className="text-sm font-bold opacity-70 uppercase tracking-widest mb-1">Total Net Disbursed</h3>
                            <p className="text-4xl font-black">ETB {summaryStats.totalNet.toLocaleString()}</p>
                            <div className="mt-4 flex items-center gap-2 text-xs font-bold bg-white/20 backdrop-blur-md px-3 py-1 rounded-full w-fit">
                                <CheckCircle size={14} className="text-green-300" /> CUMULATIVE EARNINGS
                            </div>
                        </Card>
                    </div>

                    {/* Filter Bar */}
                    <Card className="p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/20 dark:border-slate-700/50 rounded-2xl shadow-lg">
                        <div className="flex flex-col md:flex-row gap-4 items-center">
                            <div className="flex items-center gap-2 px-4 text-slate-400">
                                <Filter size={20} />
                                <span className="text-sm font-bold uppercase tracking-tighter">Filters</span>
                            </div>
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                                <Select
                                    name="filterYear"
                                    options={yearsOptions}
                                    value={filterYear}
                                    onChange={(val) => setFilterYear(val)}
                                    className="bg-transparent border-slate-200 dark:border-slate-700 rounded-xl"
                                />
                                <Select
                                    name="filterPayPeriod"
                                    options={payPeriodsOptions}
                                    value={filterPayPeriod}
                                    onChange={(val) => setFilterPayPeriod(val)}
                                    className="bg-transparent border-slate-200 dark:border-slate-700 rounded-xl"
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Content Table */}
                    <Card className="bg-white dark:bg-slate-800 border-none shadow-2xl rounded-3xl overflow-hidden">
                        <div className="p-8 border-b border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <h2 className="text-xl font-bold flex items-center gap-3">
                                <ReceiptText className="text-indigo-600" />
                                Historical Records List
                            </h2>
                            <div className="flex gap-2">
                                <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs font-bold text-slate-500 uppercase">
                                    {filteredPayslips.length} Entries Found
                                </span>
                            </div>
                        </div>

                        {filteredPayslips.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table columns={payslipTableColumns} data={filteredPayslips} />
                            </div>
                        ) : (
                            <div className="py-24 text-center">
                                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <AlertCircle size={40} className="text-slate-300" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-400">No payslips found</h3>
                                <p className="text-slate-500 max-w-xs mx-auto mt-2 text-sm">We couldn't find any historical records matching your current filter criteria.</p>
                            </div>
                        )}
                    </Card>
                </div>
            )}
        </div>
    );
};

// Helper Icon for cumulative stats
const CheckCircle = ({ size, className }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);

export default PayslipHistoryPage;
