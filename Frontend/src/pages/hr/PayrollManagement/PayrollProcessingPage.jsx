// pages/PayrollManagement/PayrollProcessingPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table'; // Assuming a reusable Table component
import usePayroll from '../hooks/usePayroll';

// Lucide React Icons
import {
    DollarSign, ArrowLeft, User, Calendar, Search, Filter, CheckCircle, XCircle,
    AlertCircle, ListChecks, FileText, TrendingUp, TrendingDown, Building2, ReceiptText // Added ReceiptText for payslip
} from 'lucide-react';

const PayrollProcessingPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEmployeeId, setFilterEmployeeId] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterPayPeriod, setFilterPayPeriod] = useState(
        new Date().toISOString().slice(0, 7) // default to current YYYY-MM
    );
    const [filterStatus, setFilterStatus] = useState('all'); // Default to show pending payrolls

    const { runsQuery, processMutation, usePreviewQuery } = usePayroll();
    const { data: previewData, isLoading: previewLoading, error: previewError } = usePreviewQuery(filterPayPeriod);

    const mockEmployeesForFilter = [
        { value: '', label: 'All Employees' },
        { value: 'emp-001', label: 'Aisha Demisse' },
        { value: 'emp-002', label: 'Tesfaye Gebre' },
        { value: 'emp-003', label: 'Sara Ali' },
        { value: 'emp-004', label: 'Kebede Worku' },

    ];

    const mockDepartmentsForFilter = [
        { value: '', label: 'All Departments' },
        { value: 'HR', label: 'Human Resources' },
        { value: 'IT', label: 'Information Technology' },
        { value: 'Operations', label: 'Operations' },
        { value: 'Finance', label: 'Finance' },
        { value: 'Sales', label: 'Sales' },
        { value: 'Marketing', label: 'Marketing' },
    ];

    const mockPayPeriods = [
        { value: '', label: 'Select Pay Period' },
        ...Array.from({ length: 6 }).map((_, i) => {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const val = d.toISOString().slice(0, 7);
            const lbl = d.toLocaleString('default', { month: 'long', year: 'numeric' });
            return { value: val, label: lbl };
        })
    ];

    const payrollStatuses = [
        { value: 'all', label: 'All Statuses' },
        { value: 'Pending', label: 'Pending' }
    ];

    const [payrolls, setPayrolls] = useState([]); // State to hold payroll entries

    useEffect(() => {
        setLoading(previewLoading);
        if (previewError) setError(previewError.message);

        if (previewData && previewData.entries) {
            const mapped = previewData.entries.map(r => ({
                id: r.employeeId,
                employee: { id: r.employeeId, name: r.employeeName, department: 'N/A' },
                payPeriod: { name: previewData.payPeriod },
                baseSalary: r.baseSalary,
                awolDays: r.awolDays,
                unpaidLeaveDays: r.unpaidLeaveDays,
                grossPay: r.grossPay,
                shiftBonus: r.shift_bonus || r.data?.shift_bonus || 0,
                deductions: {
                    tax: r.taxes,
                    standard: r.deductions,
                    loans: r.loanDeductions
                },
                netPay: r.netPay,
                status: 'Pending',
                originalData: r
            }));
            setPayrolls(mapped);
        } else {
            setPayrolls([]);
        }
    }, [previewData, previewLoading, previewError]);

    const filteredPayrolls = useMemo(() => {
        return payrolls.filter(entry => {
            const matchesSearchTerm = searchTerm.trim() === '' ||
                entry.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.payPeriod.name.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesEmployee = filterEmployeeId === '' || entry.employee.id === filterEmployeeId;
            const matchesDepartment = filterDepartment === '' || entry.employee.department === filterDepartment;
            const matchesPayPeriod = filterPayPeriod === '' || entry.payPeriod.name === filterPayPeriod;
            const matchesStatus = filterStatus === 'all' || entry.status === filterStatus;

            return matchesSearchTerm && matchesEmployee && matchesDepartment && matchesPayPeriod && matchesStatus;
        }).sort((a, b) => new Date(b.payPeriod.end) - new Date(a.payPeriod.end)); // Sort by pay period end date descending
    }, [payrolls, searchTerm, filterEmployeeId, filterDepartment, filterPayPeriod, filterStatus]);

    const getStatusClasses = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'Processed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            case 'Approved': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'Rejected': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };

    const handleProcessAll = () => {
        if (!filterPayPeriod) {
            setError("Please select a specific pay period to process.");
            return;
        }

        setLoading(true);
        setError(null);

        const payload = {
            payPeriod: filterPayPeriod,
            entries: payrolls.map(p => p.originalData)
        };

        processMutation.mutate(payload, {
            onSettled: () => setLoading(false),
            onSuccess: () => {
                // Typically you'd navigate back or clear the preview list
                setPayrolls([]);
                alert('Payroll run processed and posted successfully!');
            },
            onError: (err) => {
                setError(err.message || 'Failed to process payroll');
            }
        });
    };

    const handleGeneratePayslip = (payrollId) => {
        console.log(`Generating payslip for Payroll ID: ${payrollId}`);
        // In a real app, this would trigger a backend process to generate and potentially email the payslip.
    };

    const payrollTableColumns = [
        { header: 'Employee', accessor: 'employee.name' },
        { header: 'Base Salary', render: (row) => `ETB ${row.baseSalary.toLocaleString()}` },
        {
            header: 'Deductions (AWOL/Leave)',
            render: (row) => (
                <div className="flex flex-col text-red-600 font-medium">
                    <span>- ETB ${row.deductions.standard.toLocaleString()}</span>
                    <span className="text-[10px] text-gray-400 font-normal uppercase">
                        ({row.awolDays} AWOL, {row.unpaidLeaveDays} Leave)
                    </span>
                </div>
            )
        },
        {
            header: 'Shift Bonus',
            render: (row) => <span className="text-blue-600 font-medium">+ ETB {(row.shiftBonus || 0).toLocaleString()}</span>
        },
        {
            header: 'Loans',
            render: (row) => <span className="text-purple-600 font-medium">- ETB {(row.deductions.loans || 0).toLocaleString()}</span>
        },
        { header: 'Gross Pay', render: (row) => `ETB ${row.grossPay.toLocaleString()}` },
        { header: 'Tax (15%)', render: (row) => `ETB ${row.deductions.tax.toLocaleString()}` },
        { header: 'Net Pay', render: (row) => <span className="text-green-600 font-bold">ETB {row.netPay.toLocaleString()}</span> },
    ];

    // Calculate summary totals
    const summaryTotals = useMemo(() => {
        const initial = { totalGross: 0, totalDeductions: 0, totalNet: 0, totalLoans: 0, totalShiftBonus: 0 };
        return filteredPayrolls.reduce((acc, payroll) => {
            acc.totalGross += payroll.grossPay;
            acc.totalDeductions += (payroll.deductions.tax + payroll.deductions.standard);
            acc.totalLoans += (payroll.deductions.loans || 0);
            acc.totalShiftBonus += (payroll.shiftBonus || 0);
            acc.totalNet += payroll.netPay;
            return acc;
        }, initial);
    }, [filteredPayrolls]);

    const clearFilters = () => {
        setSearchTerm('');
        setFilterEmployeeId('');
        setFilterDepartment('');
        setFilterPayPeriod('');
        setFilterStatus('all'); // Reset to default pending
    };


    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50 dark:from-gray-900 dark:to-black text-gray-900 dark:text-gray-100 p-4 sm:p-6 lg:p-8 transition-colors duration-300 font-inter">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-6">
                <h1 className="text-4xl font-extrabold text-gray-900 dark:text-gray-100 flex items-center gap-4">
                    <DollarSign className="w-11 h-11 text-green-600 dark:text-green-400" /> Payroll Processing
                </h1>

            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Loading payroll data...</p>
                </div>
            )}

            {/* Error Alert */}
            {error && (
                <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-6 py-4 rounded-xl relative mb-6 shadow-md" role="alert">
                    <div className="flex items-center">
                        <AlertCircle className="mr-3 text-red-500 dark:text-red-300" size={24} />
                        <div>
                            <strong className="font-bold">Error!</strong>
                            <span className="block sm:inline ml-2">{error}</span>
                        </div>
                    </div>
                </div>
            )}

            {!loading && (
                <>
                    {/* Filter and Search Section */}
                    <Card className="p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 mb-10">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-3">
                            <Filter size={28} className="text-teal-600 dark:text-teal-400" /> Filter Payrolls
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            <Input
                                label="Search Payrolls"
                                name="searchTerm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by employee, period..."
                                icon={<Search size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Select
                                label="Filter by Employee"
                                name="filterEmployeeId"
                                options={mockEmployeesForFilter}
                                value={filterEmployeeId}
                                onChange={(value) => setFilterEmployeeId(value)}
                                icon={<User size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Select
                                label="Filter by Department"
                                name="filterDepartment"
                                options={mockDepartmentsForFilter}
                                value={filterDepartment}
                                onChange={(value) => setFilterDepartment(value)}
                                icon={<Building2 size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Select
                                label="Filter by Pay Period"
                                name="filterPayPeriod"
                                options={mockPayPeriods}
                                value={filterPayPeriod}
                                onChange={(value) => setFilterPayPeriod(value)}
                                icon={<Calendar size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Select
                                label="Filter by Status"
                                name="filterStatus"
                                options={payrollStatuses}
                                value={filterStatus}
                                onChange={(value) => setFilterStatus(value)}
                                icon={<Filter size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                        </div>
                        <div className="mt-6 text-right">
                            <Button
                                variant="secondary"
                                onClick={clearFilters}
                                className="px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600"
                            >
                                Clear Filters
                            </Button>
                        </div>
                    </Card>

                    {/* Payroll Summary Totals */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
                        <Card className="p-4 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center">
                            <DollarSign size={24} className="text-green-500 mb-2" />
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Gross Pay</h3>
                            <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">ETB {summaryTotals.totalGross.toLocaleString()}</p>
                        </Card>
                        <Card className="p-4 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center">
                            <TrendingUp size={24} className="text-blue-500 mb-2" />
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Shift Bonuses</h3>
                            <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">ETB {summaryTotals.totalShiftBonus.toLocaleString()}</p>
                        </Card>
                        <Card className="p-4 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center">
                            <CreditCard size={24} className="text-purple-500 mb-2" />
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Loan Repayments</h3>
                            <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">ETB {summaryTotals.totalLoans.toLocaleString()}</p>
                        </Card>
                        <Card className="p-4 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col items-center text-center border-l-4 border-l-red-500">
                            <TrendingDown size={24} className="text-red-500 mb-2" />
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Deductions</h3>
                            <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">ETB {summaryTotals.totalDeductions.toLocaleString()}</p>
                        </Card>
                        <Card className="p-4 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 bg-green-50 dark:bg-green-900/10 flex flex-col items-center text-center border-l-4 border-l-green-500">
                            <ReceiptText size={24} className="text-green-600 mb-2" />
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Net Pay</h3>
                            <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">ETB {summaryTotals.totalNet.toLocaleString()}</p>
                        </Card>
                    </div>

                    {/* Payroll List */}
                    <Card className="p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-3">
                                <ListChecks size={28} className="text-teal-600 dark:text-teal-400" /> Payroll Preview Entries
                            </h2>
                            {filteredPayrolls.length > 0 && (
                                <Button variant="primary" onClick={handleProcessAll} className="flex items-center gap-2">
                                    <CheckCircle size={20} /> Process & Post Payroll Run
                                </Button>
                            )}
                        </div>
                        {filteredPayrolls.length > 0 ? (
                            <div className="overflow-x-auto" > {/* Added for horizontal scrolling on small screens */}
                                <Table columns={payrollTableColumns} data={filteredPayrolls} />
                            </div>
                        ) : (
                            <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-lg font-medium">
                                <svg className="w-12 h-12 mx-auto mb-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                No payroll entries found matching your criteria.
                                <p className="text-sm mt-2">Adjust your filters or add new payroll entries.</p>
                            </div>
                        )}
                    </Card>
                </>
            )}
        </div>
    );
};

export default PayrollProcessingPage;
