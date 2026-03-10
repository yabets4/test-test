// pages/PayrollManagement/CompensationSettingsPage.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import Table from '../../../components/ui/Table';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import usePayroll from '../hooks/usePayroll';

// Lucide React Icons
import {
    DollarSign, ArrowLeft, Settings, CreditCard, Percent, Maximize2, Plus, Edit, Trash2,
    AlertCircle, Save, BookText, Banknote, Landmark, Gift, Clock, PiggyBank, Scale, FileText,
    Info, TrendingDown, Briefcase, Building2, UserCircle, ShieldCheck
} from 'lucide-react';

const CompensationSettingsPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State for sections (Simplified for demo, in production these would come from specialized hooks)
    const [loanTypes, setLoanTypes] = useState([]);
    const [showLoanTypeModal, setShowLoanTypeModal] = useState(false);
    const [currentLoanType, setCurrentLoanType] = useState(null);

    const [bonusPolicies, setBonusPolicies] = useState([]);
    const [showBonusPolicyModal, setShowBonusPolicyModal] = useState(false);
    const [currentBonusPolicy, setCurrentBonusPolicy] = useState(null);

    const [overtimeRules, setOvertimeRules] = useState([]);
    const [showOvertimeRuleModal, setShowOvertimeRuleModal] = useState(false);
    const [currentOvertimeRule, setCurrentOvertimeRule] = useState(null);

    const [allowanceTypes, setAllowanceTypes] = useState([]);
    const [showAllowanceTypeModal, setShowAllowanceTypeModal] = useState(false);
    const [currentAllowanceType, setCurrentAllowanceType] = useState(null);

    const [salaryBands, setSalaryBands] = useState([]);
    const [showSalaryBandModal, setShowSalaryBandModal] = useState(false);
    const [currentSalaryBand, setCurrentSalaryBand] = useState(null);

    const [taxConfigurations, setTaxConfigurations] = useState([]);
    const [showTaxConfigurationModal, setShowTaxConfigurationModal] = useState(false);
    const [currentTaxConfiguration, setCurrentTaxConfiguration] = useState(null);

    const { fetchCompensation, upsertCompensation } = usePayroll();
    const [employeeIdInput, setEmployeeIdInput] = useState('');
    const [compLoading, setCompLoading] = useState(false);
    const [compError, setCompError] = useState(null);
    const [compForm, setCompForm] = useState({ baseSalary: '', payFrequency: '', bankName: '', bankAccount: '', payrollData: {} });

    // Mock data population
    useEffect(() => {
        setLoading(true);
        setTimeout(() => {
            setLoanTypes([
                { id: 'loan-001', name: 'Emergency Loan', interestRate: 5, maxAmount: 10000, description: 'Short-term loan for urgent needs.' },
                { id: 'loan-002', name: 'Housing Advance', interestRate: 3, maxAmount: 50000, description: 'Advance for housing-related expenses.' },
            ]);
            setBonusPolicies([
                { id: 'bonus-001', name: 'Annual Performance Bonus', type: 'Percentage', value: 10, criteria: 'Based on individual performance review', description: 'Awarded annually.' },
            ]);
            setOvertimeRules([
                { id: 'ot-001', name: 'Weekday Overtime', multiplier: 1.5, applicableHours: 'After 8 hours', description: 'Standard overtime.' },
            ]);
            setAllowanceTypes([
                { id: 'allow-001', name: 'Transport Allowance', type: 'Fixed Amount', value: 1500, description: 'Monthly commuting support.' },
            ]);
            setSalaryBands([
                { id: 'band-001', name: 'Junior Associate', grade: 'A1', minSalary: 15000, maxSalary: 25000, description: 'Entry level.' },
            ]);
            setTaxConfigurations([
                { id: 'tax-001', name: 'Income Tax', type: 'Slab', description: 'Progressive tax based on brackets.' },
            ]);
            setLoading(false);
        }, 500);
    }, []);

    const handleLoadCompensation = async () => {
        if (!employeeIdInput) {
            setCompError('Please enter an employee ID');
            return;
        }
        setCompLoading(true);
        setCompError(null);
        try {
            const res = await fetchCompensation(employeeIdInput);
            if (!res) {
                setCompError('No compensation record found for this employee');
                setCompForm({ baseSalary: '', payFrequency: '', bankName: '', bankAccount: '', payrollData: {} });
            } else {
                setCompForm({
                    baseSalary: res.baseSalary ?? res.base_salary ?? '',
                    payFrequency: res.payFrequency ?? res.pay_frequency ?? '',
                    bankName: res.bankName ?? res.bank_name ?? '',
                    bankAccount: res.bankAccount ?? res.bank_account ?? '',
                    payrollData: res.payrollData ?? res.payroll_data ?? {}
                });
            }
        } catch (err) {
            setCompError(err.message || 'Failed to load compensation');
        } finally {
            setCompLoading(false);
        }
    };

    const handleSaveCompensation = async () => {
        if (!employeeIdInput) {
            setCompError('Please enter an employee ID');
            return;
        }
        setCompLoading(true);
        setCompError(null);
        const body = {
            base_salary: Number(compForm.baseSalary || 0),
            pay_frequency: compForm.payFrequency || null,
            bank_name: compForm.bankName || null,
            bank_account: compForm.bankAccount || null,
            payroll_data: compForm.payrollData || {}
        };
        upsertCompensation.mutate({ employeeId: employeeIdInput, body }, {
            onSuccess: () => alert('Compensation settings updated successfully'),
            onError: (err) => setCompError(err.message || 'Failed to save compensation'),
            onSettled: () => setCompLoading(false)
        });
    };

    // Table Columns
    const loanColumns = [
        { header: 'Loan Product', accessor: 'name' },
        { header: 'Interest Rate', render: (row) => `${row.interestRate}%` },
        { header: 'Limit', render: (row) => `ETB ${row.maxAmount.toLocaleString()}` },
        {
            header: 'Actions',
            render: (row) => (
                <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => { setCurrentLoanType(row); setShowLoanTypeModal(true); }}><Edit size={14} /></Button>
                    <Button variant="danger" size="sm"><Trash2 size={14} /></Button>
                </div>
            )
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-6 lg:p-10 font-inter transition-colors duration-300">
            {/* Header */}
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div className="flex items-center gap-5">
                    <div className="p-4 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-500/20">
                        <Settings className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black tracking-tight">Compensation Architecture</h1>
                        <p className="text-slate-500 font-medium">Configure global payroll rules, salary structures, and benefit policies.</p>
                    </div>
                </div>
                <Link to="/hr/payroll">
                    <Button variant="secondary" className="flex items-center gap-2 pr-6">
                        <ArrowLeft size={20} /> Return to Payroll
                    </Button>
                </Link>
            </div>

            {loading ? (
                <div className="max-w-7xl mx-auto text-center py-20 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
                    <LoadingSpinner />
                    <p className="mt-4 text-slate-500 font-medium">Initializing configuration modules...</p>
                </div>
            ) : (
                <div className="max-w-7xl mx-auto space-y-10">

                    {/* Employee-Specific Override */}
                    <Card className="p-8 rounded-3xl shadow-2xl border-none bg-white dark:bg-slate-900 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 opacity-5">
                            <UserCircle size={120} />
                        </div>
                        <div className="flex items-center gap-3 mb-8">
                            <ShieldCheck className="text-indigo-600" size={28} />
                            <h2 className="text-2xl font-bold tracking-tight">Individual Compensation Overrides</h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-end">
                            <div className="lg:col-span-1">
                                <Input
                                    label="Employee Reference ID"
                                    placeholder="e.g. EMP-101"
                                    value={employeeIdInput}
                                    onChange={(e) => setEmployeeIdInput(e.target.value)}
                                />
                            </div>
                            <div className="lg:col-span-1 flex gap-2">
                                <Button variant="secondary" onClick={handleLoadCompensation} className="w-full">
                                    {compLoading ? 'Checking...' : 'Check Status'}
                                </Button>
                                <Button variant="primary" onClick={handleSaveCompensation} className="w-full flex items-center justify-center gap-2">
                                    <Save size={18} /> {compLoading ? 'Saving...' : 'Commit Changes'}
                                </Button>
                            </div>
                        </div>

                        {compError && (
                            <div className="mt-6 flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30">
                                <AlertCircle size={18} />
                                <span className="text-sm font-bold">{compError}</span>
                            </div>
                        )}

                        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <Input
                                label="Base Annual/Monthly Salary"
                                icon={<DollarSign size={16} />}
                                value={compForm.baseSalary}
                                onChange={(e) => setCompForm({ ...compForm, baseSalary: e.target.value })}
                            />
                            <Select
                                label="Disbursement Frequency"
                                options={[{ value: 'Monthly', label: 'Monthly' }, { value: 'Bi-Weekly', label: 'Bi-Weekly' }, { value: 'Weekly', label: 'Weekly' }]}
                                value={compForm.payFrequency}
                                onChange={(val) => setCompForm({ ...compForm, payFrequency: val })}
                            />
                            <Input
                                label="Target Institution (Bank)"
                                icon={<Building2 size={16} />}
                                value={compForm.bankName}
                                onChange={(e) => setCompForm({ ...compForm, bankName: e.target.value })}
                            />
                            <Input
                                label="Account Identification"
                                icon={<CreditCard size={16} />}
                                value={compForm.bankAccount}
                                onChange={(e) => setCompForm({ ...compForm, bankAccount: e.target.value })}
                            />
                        </div>
                    </Card>

                    {/* Global Rules Sections */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

                        {/* Loan Policies */}
                        <Card className="p-8 rounded-3xl shadow-xl border-none bg-white dark:bg-slate-900">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-xl font-bold flex items-center gap-3">
                                    <Banknote className="text-blue-500" />
                                    Employee Advance Policies
                                </h3>
                                <Button variant="secondary" size="sm" onClick={() => setShowLoanTypeModal(true)}>
                                    <Plus size={16} /> New Policy
                                </Button>
                            </div>
                            <Table columns={loanColumns} data={loanTypes} />
                        </Card>

                        {/* Salary Gradients */}
                        <Card className="p-8 rounded-3xl shadow-xl border-none bg-white dark:bg-slate-900">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-xl font-bold flex items-center gap-3">
                                    <Scale className="text-purple-500" />
                                    Structural Salary Bands
                                </h3>
                                <Button variant="secondary" size="sm">
                                    <Plus size={16} /> New Band
                                </Button>
                            </div>
                            <Table
                                columns={[
                                    { header: 'Band Name', accessor: 'name' },
                                    { header: 'Grade', accessor: 'grade' },
                                    { header: 'Range', render: (row) => `${row.minSalary.toLocaleString()} - ${row.maxSalary.toLocaleString()}` }
                                ]}
                                data={salaryBands}
                            />
                        </Card>

                        {/* Overtime & Premiums */}
                        <Card className="p-8 rounded-3xl shadow-xl border-none bg-white dark:bg-slate-900">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-xl font-bold flex items-center gap-3">
                                    <Clock className="text-orange-500" />
                                    Time-based Premium Rules
                                </h3>
                                <Button variant="secondary" size="sm">
                                    <Plus size={16} /> Add Rule
                                </Button>
                            </div>
                            <Table
                                columns={[
                                    { header: 'Condition', accessor: 'name' },
                                    { header: 'Premium Multiplier', render: (row) => <span className="text-orange-600 font-bold">x{row.multiplier}</span> },
                                ]}
                                data={overtimeRules}
                            />
                        </Card>

                        {/* Bonus & Recognition */}
                        <Card className="p-8 rounded-3xl shadow-xl border-none bg-white dark:bg-slate-900">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-xl font-bold flex items-center gap-3">
                                    <Gift className="text-pink-500" />
                                    Incentive & Bonus Matrix
                                </h3>
                                <Button variant="secondary" size="sm">
                                    <Plus size={16} /> New Incentive
                                </Button>
                            </div>
                            <Table
                                columns={[
                                    { header: 'Policy Name', accessor: 'name' },
                                    { header: 'Yield', render: (row) => row.type === 'Percentage' ? `${row.value}%` : `ETB ${row.value.toLocaleString()}` },
                                ]}
                                data={bonusPolicies}
                            />
                        </Card>

                    </div>
                </div>
            )}

            {/* Modals for management (Simplified implementation) */}
            <ModalWithForm
                isOpen={showLoanTypeModal}
                onClose={() => setShowLoanTypeModal(false)}
                onSubmit={() => setShowLoanTypeModal(false)}
                title="Configure Loan Product"
                fields={[
                    { name: 'name', label: 'Policy Designation', type: 'text', required: true, icon: BookText },
                    { name: 'interestRate', label: 'Annual Interest (%)', type: 'number', required: true, icon: Percent },
                    { name: 'maxAmount', label: 'Exposure Limit (ETB)', type: 'number', required: true, icon: Banknote },
                ]}
                formData={currentLoanType || {}}
            />
        </div>
    );
};

export default CompensationSettingsPage;
