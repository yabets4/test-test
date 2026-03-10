// pages/OnboardingManagement/OnboardingChecklistPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table';
import ModalWithForm from '../../../components/ui/modal';

import {
    ClipboardCheck, ArrowLeft, Plus, Edit, Trash2, Eye, User, Calendar, Search, Filter,
    CheckCircle, XCircle, Clock, FileText, Upload, Users, Briefcase, Building2,
    ListChecks, Info, AlertCircle, CreditCard
} from 'lucide-react';

import { useOnboardingTemplates, useOnboardingProcesses, useCreateOnboardingProcess, useUpdateOnboardingProcess, useDeleteOnboardingProcess, useUpdateOnboardingTaskStatus } from '../hooks/useOnboarding';
import { useEmployees } from '../hooks/useEmployees';

const OnboardingChecklistPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const [onboardingProcesses, setOnboardingProcesses] = useState([]);
    const [onboardingTemplates, setOnboardingTemplates] = useState([]);

    const { data: templatesRes, isLoading: loadingTemplates, refetch: refetchTemplates } = useOnboardingTemplates();
    const { data: processesRes, isLoading: loadingProcesses, refetch: refetchProcesses } = useOnboardingProcesses();
    const createProcess = useCreateOnboardingProcess();
    const updateProcess = useUpdateOnboardingProcess();
    const deleteProcessMut = useDeleteOnboardingProcess();
    const updateTaskStatus = useUpdateOnboardingTaskStatus();

    const [showProcessModal, setShowProcessModal] = useState(false);
    const [currentProcess, setCurrentProcess] = useState(null);
    const [modalMode, setModalMode] = useState('add');

    const { data: employeesRes } = useEmployees();
    const employees = Array.isArray(employeesRes) ? employeesRes : (Array.isArray(employeesRes?.data) ? employeesRes.data : []);

    const getEmployeeId = (emp) => emp?.id ?? emp?.employee_id ?? emp?.employeeId ?? emp?.user_id ?? emp?.uuid ?? emp?.emp_id ?? emp?.id_number ?? null;
    const getEmployeeLabel = (emp) => {
        if (!emp) return 'Unknown';
        if (emp.name) return emp.name;
        const first = emp.first_name ?? emp?.firstName ?? emp?.given_name ?? '';
        const last = emp.last_name ?? emp?.lastName ?? emp?.family_name ?? '';
        const full = `${first} ${last}`.trim();
        if (full) return full;
        if (emp.full_name) return emp.full_name;
        if (emp.fullName) return emp.fullName;
        if (emp.email) return emp.email;
        return 'Unknown';
    };

    const mockDepartments = [
        { value: 'all', label: 'All Departments' },
        { value: 'HR', label: 'Human Resources' },
        { value: 'IT', label: 'Information Technology' },
        { value: 'Operations', label: 'Operations' },
        { value: 'Finance', label: 'Finance' },
        { value: 'Sales', label: 'Sales' },
        { value: 'Marketing', label: 'Marketing' },
    ];

    const onboardingStatusOptions = [
        { value: 'all', label: 'All Statuses' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' },
        { value: 'overdue', label: 'Overdue' },
    ];

    useEffect(() => {
        setLoading(loadingTemplates || loadingProcesses);
        setError(null);
        if (templatesRes) {
            const templates = Array.isArray(templatesRes.data) ? templatesRes.data : (Array.isArray(templatesRes) ? templatesRes : []);
            setOnboardingTemplates(templates.length ? templates : []);
        }
        if (processesRes) {
            const procs = Array.isArray(processesRes.data) ? processesRes.data : (Array.isArray(processesRes) ? processesRes : []);
            setOnboardingProcesses(procs.length ? procs : []);
        }
    }, [templatesRes, processesRes, loadingTemplates, loadingProcesses]);

    const filteredProcesses = useMemo(() => {
        return onboardingProcesses.filter(process => {
            const matchesSearchTerm = searchTerm.trim() === '' ||
                process.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                process.tasks.some(task => task.name.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesDepartment = filterDepartment === 'all' || process.employee.department === filterDepartment;
            const matchesStatus = filterStatus === 'all' || process.status === filterStatus;

            return matchesSearchTerm && matchesDepartment && matchesStatus;
        }).sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }, [onboardingProcesses, searchTerm, filterDepartment, filterStatus]);

    const getStatusClasses = (status) => {
        switch (status) {
            case 'in_progress': return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700/50';
            case 'completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700/50';
            case 'overdue': return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700/50';
            case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700/50';
            default: return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-600';
        }
    };

    const getAssignedToIcon = (role) => {
        switch (role) {
            case 'HR': return <Users size={16} className="text-purple-500 dark:text-purple-400" />;
            case 'IT': return <Briefcase size={16} className="text-pink-500 dark:text-pink-400" />;
            case 'Manager': return <User size={16} className="text-orange-500 dark:text-orange-400" />;
            case 'Employee': return <User size={16} className="text-blue-500 dark:text-blue-400" />;
            case 'Finance': return <CreditCard size={16} className="text-emerald-500 dark:text-emerald-400" />;
            default: return <Info size={16} className="text-slate-400 dark:text-slate-500" />;
        }
    };

    const handleInitiateOnboarding = () => {
        setCurrentProcess(null);
        setModalMode('add');
        setShowProcessModal(true);
    };

    const navigate = useNavigate();
    const handleAddTemplate = () => navigate('/hr/onboarding/templates/new');
    const handleEditTemplate = (template) => navigate(`/hr/onboarding/templates/${template.id}/edit`);

    // ... (handleSaveProcess logic remains same but needs to use updated hooks/state)
    const handleSaveProcess = async (formData) => {
        setLoading(true);
        setError(null);
        try {
            const selectedEmployee = employees.find(emp => {
                const id = String(getEmployeeId(emp) ?? '');
                const val = String(formData.employeeId ?? '');
                return id && id === val;
            });
            const selectedTemplate = onboardingTemplates.find(tpl => String(tpl.id) === String(formData.templateId) || String(tpl.template_id) === String(formData.templateId));
            if (!selectedEmployee || !selectedTemplate) throw new Error('Selected employee or template not found.');

            const payload = {
                employee_id: selectedEmployee.id || selectedEmployee.employee_id,
                template_id: selectedTemplate.id,
                start_date: formData.startDate,
                status: 'in_progress'
            };

            if (modalMode === 'add') {
                await createProcess.mutateAsync(payload);
                alert('New onboarding process initiated successfully!');
            } else if (modalMode === 'edit' && currentProcess) {
                await updateProcess.mutateAsync({ id: currentProcess.id, data: payload });
                alert('Onboarding process updated successfully!');
            }
            setShowProcessModal(false);
            refetchProcesses && refetchProcesses();
        } catch (err) {
            setError(`Failed to save onboarding process. ${err.message || ''}`);
            console.error('Save process error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProcess = async (id) => {
        if (!window.confirm('Are you sure you want to delete this onboarding process? This cannot be undone.')) return;
        setLoading(true);
        setError(null);
        try {
            await deleteProcessMut.mutateAsync(id);
            alert('Onboarding process deleted.');
            refetchProcesses && refetchProcesses();
        } catch (err) {
            setError('Failed to delete process');
        } finally { setLoading(false); }
    };

    const handleDeleteTemplate = async (id) => {
        // Note: Template deletion is handled in TemplatePage usually, but if needed here add logic relative to template hooks
        // For now, assuming templates list view is read-only or navigates to edit page
        console.log('Delete template', id);
    };

    const handleUpdateTaskStatus = async (processId, taskId, newStatus) => {
        const process = onboardingProcesses.find(p => p.id === processId);
        if (newStatus === 'completed') {
            // Enforcement: Blocking Task Logic
            const taskIndex = process.tasks.findIndex(t => t.id === taskId);
            const currentTask = process.tasks[taskIndex];

            // If this task is NOT critical, we still check if any previous task is BLOCKING and incomplete
            const blockingIncomplete = process.tasks.slice(0, taskIndex).find(t => t.requires_blocking && t.status !== 'completed');

            if (blockingIncomplete) {
                alert(`Hardening Guard: Task "${currentTask.task_name || currentTask.name}" cannot be completed because a blocking dependency "${blockingIncomplete.task_name || blockingIncomplete.name}" is still pending.`);
                return;
            }
        }

        try {
            // Optimistic update
            setOnboardingProcesses(prev => prev.map(process => process.id === processId ? { ...process, tasks: process.tasks.map(t => t.id === taskId ? { ...t, status: newStatus, completed_at: newStatus === 'completed' ? new Date().toISOString() : null } : t) } : process));
            await updateTaskStatus.mutateAsync({ id: processId, taskId, status: newStatus });
            refetchProcesses && refetchProcesses();
        } catch (err) {
            console.error('Task status update failed', err);
            setError('Failed to update task status');
            refetchProcesses && refetchProcesses();
        }
    };

    const processFormFields = useMemo(() => {
        const fields = [
            {
                name: 'employeeId',
                label: 'New Employee',
                type: 'select',
                options: [{ value: '', label: 'Select Employee' }, ...employees.map(emp => ({ value: getEmployeeId(emp) ?? getEmployeeLabel(emp), label: getEmployeeLabel(emp) }))],
                required: true,
                placeholder: 'Select Employee',
                icon: User,
                readOnly: modalMode !== 'add',
            },
            {
                name: 'templateId',
                label: 'Onboarding Template',
                type: 'select',
                options: [{ value: '', label: 'Select Template' }, ...onboardingTemplates.map(tpl => ({ value: tpl.id, label: tpl.name }))],
                required: true,
                placeholder: 'Select Template',
                icon: FileText,
                readOnly: modalMode !== 'add',
            },
            {
                name: 'startDate',
                label: 'Start Date',
                type: 'date',
                required: true,
                icon: Calendar,
                readOnly: modalMode === 'view',
            },
        ];

        if (modalMode === 'view' || modalMode === 'edit') {
            fields.unshift(
                { name: 'employeeNameDisplay', label: 'Employee', type: 'text', readOnly: true, icon: User },
                { name: 'templateNameDisplay', label: 'Template Used', type: 'text', readOnly: true, icon: FileText },
                { name: 'statusDisplay', label: 'Overall Status', type: 'text', readOnly: true, icon: ClipboardCheck },
            );
        }

        return fields;
    }, [modalMode, onboardingTemplates]);

    const processModalFormData = useMemo(() => {
        if (!currentProcess) {
            return { employeeId: '', templateId: '', startDate: new Date().toISOString().slice(0, 10) };
        }
        const templateName = onboardingTemplates.find(tpl => tpl.id === currentProcess.templateId)?.name || 'Unknown Template';
        return {
            ...currentProcess,
            employeeId: currentProcess.employee.id,
            employeeNameDisplay: currentProcess.employee.name,
            templateNameDisplay: templateName,
            statusDisplay: currentProcess.status.replace(/_/g, ' ').toUpperCase(),
        };
    }, [currentProcess, onboardingTemplates]);

    const handleViewProcess = (process) => {
        setCurrentProcess(process);
        setModalMode('view');
        setShowProcessModal(true);
    };

    const handleEditProcess = (process) => {
        setCurrentProcess(process);
        setModalMode('edit');
        setShowProcessModal(true);
    };

    const onboardingProcessTableColumns = [
        { header: 'Employee', accessor: 'employee.name', className: 'dark:text-slate-200' },
        { header: 'Department', accessor: 'employee.department', className: 'dark:text-slate-300' },
        {
            header: 'Template Used',
            render: (row) => onboardingTemplates.find(tpl => tpl.id === row.templateId)?.name || 'N/A'
        },
        { header: 'Start Date', accessor: 'startDate', className: 'dark:text-slate-300' },
        {
            header: 'Progress',
            render: (row) => {
                const completed = row.tasks.filter(t => t.status === 'completed').length;
                const total = row.tasks.length;
                const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
                return (
                    <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                            <div className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full" style={{ width: `${percentage}%` }}></div>
                        </div>
                        <span className="text-xs font-medium text-gray-600 dark:text-slate-400">{completed}/{total}</span>
                    </div>
                )
            }
        },
        {
            header: 'Status',
            render: (row) => (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide border ${getStatusClasses(row.status)}`}>
                    {row.status.replace(/_/g, ' ')}
                </span>
            ),
        },
        {
            header: 'Actions',
            render: (row) => (
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => handleViewProcess(row)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        title="View"
                    >
                        <Eye size={18} />
                    </button>
                    <button
                        onClick={() => handleEditProcess(row)}
                        className="p-1.5 text-slate-500 hover:text-orange-600 hover:bg-orange-50 dark:text-slate-400 dark:hover:text-orange-400 dark:hover:bg-orange-900/30 rounded-lg transition-colors"
                        title="Edit"
                    >
                        <Edit size={18} />
                    </button>
                    <button
                        onClick={() => handleDeleteProcess(row.id)}
                        className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-100 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Delete"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            ),
        },
    ];

    const stats = useMemo(() => {
        const total = onboardingProcesses.length;
        const inProgress = onboardingProcesses.filter(p => p.status === 'in_progress').length;
        const completed = onboardingProcesses.filter(p => p.status === 'completed').length;
        const overdue = onboardingProcesses.filter(p => p.status === 'overdue').length;
        return { total, inProgress, completed, overdue };
    }, [onboardingProcesses]);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 selection:bg-blue-100 dark:selection:bg-blue-900 selection:text-blue-700 dark:selection:text-blue-200 transition-colors duration-300">
            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
            <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-blue-100 dark:bg-blue-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0"></div>
            <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-100 dark:bg-indigo-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-7xl">
                <header className="mb-10 animate-fade-in-down">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <motion.h1
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                            >
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                                    Onboarding Hub
                                </span>
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className="text-slate-500 dark:text-slate-400 mt-2 text-lg"
                            >
                                Streamline employee integration with automated checklists.
                            </motion.p>
                        </div>
                        <div className="flex gap-3">
                            <Link to="/dashboard">
                                <Button variant="secondary" className="bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow text-slate-700 dark:text-slate-300 rounded-xl px-5 py-2.5 transition-all">
                                    <div className="flex items-center gap-2">
                                        <ArrowLeft size={18} />
                                        <span>Back</span>
                                    </div>
                                </Button>
                            </Link>
                            <Button variant="primary" onClick={handleInitiateOnboarding} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all rounded-xl px-6 py-2.5 font-semibold border-0">
                                <div className="flex items-center gap-2">
                                    <Plus size={20} />
                                    <span>Initiate Onboarding</span>
                                </div>
                            </Button>
                        </div>
                    </div>
                </header>

                {!loading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
                    >
                        <StatsCard label="Total Hires" value={stats.total} icon={Briefcase} color="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
                        <StatsCard label="In Progress" value={stats.inProgress} icon={Clock} color="bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" />
                        <StatsCard label="Completed" value={stats.completed} icon={CheckCircle} color="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" />
                        <StatsCard label="Templates" value={onboardingTemplates.length} icon={FileText} color="bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
                    </motion.div>
                )}

                {!loading && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-2xl p-4 mb-8 sticky top-4 z-20"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                            <div className="md:col-span-6 lg:col-span-5 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by employee or task..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-500 transition-all outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400"
                                />
                            </div>
                            <div className="md:col-span-3 lg:col-span-3">
                                <div className="relative">
                                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                                    <select
                                        value={filterDepartment}
                                        onChange={(e) => setFilterDepartment(e.target.value)}
                                        className="w-full pl-10 pr-8 py-2.5 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-500 appearance-none text-slate-700 dark:text-slate-200 cursor-pointer"
                                    >
                                        {mockDepartments.map((dept, i) => (
                                            <option key={i} value={dept.value}>{dept.label}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-slate-400 flex flex-col gap-0.5">
                                        <svg width="8" height="4" viewBox="0 0 8 4" fill="currentColor"><path d="M4 0L0 4H8L4 0Z" /></svg>
                                        <svg width="8" height="4" viewBox="0 0 8 4" fill="currentColor"><path d="M4 4L8 0H0L4 4Z" /></svg>
                                    </div>
                                </div>
                            </div>
                            <div className="md:col-span-3 lg:col-span-3">
                                <div className="relative">
                                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                        className="w-full pl-10 pr-8 py-2.5 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-500 appearance-none text-slate-700 dark:text-slate-200 cursor-pointer"
                                    >
                                        {onboardingStatusOptions.map((opt, i) => (
                                            <option key={i} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-slate-400 flex flex-col gap-0.5">
                                        <svg width="8" height="4" viewBox="0 0 8 4" fill="currentColor"><path d="M4 0L0 4H8L4 0Z" /></svg>
                                        <svg width="8" height="4" viewBox="0 0 8 4" fill="currentColor"><path d="M4 4L8 0H0L4 4Z" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {loading && (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/50 dark:bg-slate-800/50 backdrop-blur rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <LoadingSpinner className="w-10 h-10 text-blue-600 mb-4" />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Loading details...</p>
                    </div>
                )}

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-6 py-4 rounded-2xl flex items-center shadow-sm mb-6"
                    >
                        <AlertCircle className="mr-3 shrink-0" size={24} />
                        <div>
                            <strong className="font-bold">Error encountered: </strong>
                            <span>{error}</span>
                        </div>
                    </motion.div>
                )}

                {!loading && (
                    <div className="space-y-10">
                        {/* Process List */}
                        <section>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    <ListChecks className="text-blue-600 dark:text-blue-400" size={24} />
                                    Active Processes
                                </h2>
                                <span className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-sm">
                                    {filteredProcesses.length} Active
                                </span>
                            </div>

                            {filteredProcesses.length > 0 ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.5 }}
                                    className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/40 dark:shadow-slate-900/40 border border-slate-100 dark:border-slate-700 overflow-hidden"
                                >
                                    <Table columns={onboardingProcessTableColumns} data={filteredProcesses} />
                                </motion.div>
                            ) : (
                                <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-900/50 mb-4">
                                        <Search className="text-slate-400" size={24} />
                                    </div>
                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No matching processes found</h3>
                                    <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">Try adjusting your filters or initiate a new onboarding process.</p>
                                </div>
                            )}
                        </section>

                        {/* Templates Section */}
                        <section>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    <FileText className="text-purple-600 dark:text-purple-400" size={24} />
                                    Templates
                                </h2>
                                <Button variant="secondary" onClick={handleAddTemplate} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
                                    <Plus size={16} /> New Template
                                </Button>
                            </div>

                            {onboardingTemplates.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {onboardingTemplates.map((template, idx) => (
                                        <motion.div
                                            key={template.id}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="group bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-lg shadow-slate-100 dark:shadow-slate-900/10 hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-slate-900/30 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                                <button onClick={() => handleEditTemplate(template)} className="p-1.5 bg-white dark:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-900/30 shadow-sm border border-slate-100 dark:border-slate-600" title="Edit">
                                                    <Edit size={14} />
                                                </button>
                                                <button onClick={() => handleDeleteTemplate(template.id)} className="p-1.5 bg-white dark:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-900/30 shadow-sm border border-slate-100 dark:border-slate-600" title="Delete">
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>

                                            <div className="flex items-start justify-between mb-4">
                                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                                    <FileText size={20} />
                                                </div>
                                            </div>

                                            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 pr-12">{template.name}</h3>
                                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 h-10">{template.description || "No description provided."}</p>

                                            <div className="flex items-center gap-4 text-xs font-medium text-slate-400 dark:text-slate-500 border-t border-slate-50 dark:border-slate-700 pt-4 mt-auto">
                                                <div className="flex items-center gap-1">
                                                    <ListChecks size={14} />
                                                    <span>{template.tasks.length} Steps</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Users size={14} />
                                                    <span>Mixed Teams</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                                    <p className="text-slate-500 dark:text-slate-400">No templates found. Create one to get started.</p>
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </main>

            <ModalWithForm
                isOpen={showProcessModal}
                onClose={() => setShowProcessModal(false)}
                onSubmit={handleSaveProcess}
                title={
                    modalMode === 'add' ? 'Initiate New Onboarding' :
                        modalMode === 'edit' ? 'Edit Process' :
                            'Process Details'
                }
                fields={processFormFields}
                formData={processModalFormData}
            >
                {modalMode === 'view' && currentProcess && (
                    <div className="mt-8">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <ListChecks size={20} className="text-blue-500" />
                                Checklist Progress
                            </h3>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
                                {currentProcess.tasks.filter(t => t.status === 'completed').length}/{currentProcess.tasks.length} Completed
                            </span>
                        </div>

                        {currentProcess.tasks.length > 0 ? (
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {currentProcess.tasks.map((task, idx) => {
                                    const isOverdue = task.status !== 'completed' && new Date(task.due_date) < new Date();
                                    return (
                                        <motion.div
                                            key={task.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className={`p-4 rounded-xl border transition-all ${task.status === 'completed'
                                                ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800'
                                                : isOverdue
                                                    ? 'bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800 shadow-sm'
                                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-700 shadow-sm'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-start gap-4">
                                                    <div className={`mt-1 p-2 rounded-lg ${task.status === 'completed' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30' : 'bg-slate-100 text-slate-500 dark:bg-slate-700'}`}>
                                                        {getAssignedToIcon(task.assigned_department_id || task.assignedTo)}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className={`font-semibold ${task.status === 'completed' ? 'text-emerald-900 dark:text-emerald-300 line-through' : 'text-slate-800 dark:text-slate-200'}`}>
                                                                {task.task_name || task.name}
                                                            </p>
                                                            {task.requires_blocking && (
                                                                <span className="text-[10px] bg-amber-100 text-amber-700 font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                                                                    <AlertCircle size={10} /> BLOCKING
                                                                </span>
                                                            )}
                                                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${task.priority_level === 'critical' ? 'bg-red-600 text-white' :
                                                                    task.priority_level === 'high' ? 'bg-red-100 text-red-700' :
                                                                        'bg-blue-100 text-blue-700'
                                                                }`}>
                                                                {task.priority_level || 'medium'}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-3 mt-1.5">
                                                            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                                                <Users size={12} /> {task.assigned_department_id || task.assignedTo}
                                                            </span>
                                                            <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-red-600 font-bold' : 'text-slate-50'}`}>
                                                                <Calendar size={12} /> SLA: {new Date(task.due_date).toLocaleDateString()}
                                                            </span>
                                                            {task.completed_at && (
                                                                <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                                    <CheckCircle size={12} /> Done: {new Date(task.completed_at).toLocaleDateString()}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-2 shrink-0">
                                                    {(modalMode !== 'view' || true) && (
                                                        <button
                                                            onClick={() => handleUpdateTaskStatus(currentProcess.id, task.id, task.status === 'completed' ? 'pending' : 'completed')}
                                                            className={`flex items-center justify-center w-8 h-8 rounded-full transition-all ${task.status === 'completed'
                                                                ? 'bg-emerald-100 text-emerald-600 hover:bg-slate-200 dark:bg-emerald-900/30'
                                                                : 'bg-slate-100 text-slate-300 hover:bg-emerald-100 hover:text-emerald-600 dark:bg-slate-700'
                                                                }`}
                                                            title={task.status === 'completed' ? 'Mark as Pending' : 'Mark as Completed'}
                                                        >
                                                            {task.status === 'completed' ? <CheckCircle size={18} /> : <div className="w-5 h-5 rounded-full border-2 border-current" />}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-8 bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                                <p className="text-slate-500 dark:text-slate-400">No tasks defined for this process.</p>
                            </div>
                        )}
                    </div>
                )}
            </ModalWithForm>
        </div>
    );
};

// Sub-component for Stats
const StatsCard = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 shadow-lg shadow-slate-100/50 dark:shadow-slate-900/30 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-300">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${color} bg-opacity-20`}>
            <Icon size={24} className="opacity-100" />
        </div>
        <div>
            <p className="text-slate-400 dark:text-slate-500 text-sm font-medium uppercase tracking-wider">{label}</p>
            <p className="text-3xl font-extrabold text-slate-800 dark:text-white">{value}</p>
        </div>
    </div>
);

export default OnboardingChecklistPage;
