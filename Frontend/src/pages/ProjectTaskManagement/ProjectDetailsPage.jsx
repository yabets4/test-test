import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ClipboardList,
    ArrowLeft,
    User,
    Calendar,
    DollarSign,
    Briefcase,
    Building2,
    TrendingUp,
    Edit,
    Users,
    Plus,
    Eye,
    ListChecks,
    Info,
    AlertCircle,
    GanttChartSquare,
    LayoutDashboard,
    Kanban,
    FileText,
    Link as LinkIcon,
    CheckCircle,
    XCircle,
    Wrench,
    Package,
    BarChart3,
    Clock,
    ReceiptText,
    Calculator,
    ChevronRight,
    Sparkles,
    Activity as ActivityIcon,
    ArrowRight
} from 'lucide-react';
import { useProject } from './hooks/useProject';
import { useTasks } from './hooks/useTask';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const ProjectDetailsPage = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);

    const { data: projectData, isLoading: isProjectLoading, isError: isProjectError, error: projectError } = useProject(projectId);
    const { data: tasksData, isLoading: isTasksLoading, isError: isTasksError, error: tasksError } = useTasks(projectId);

    useEffect(() => {
        if (isProjectError) return;
        if (!projectData) return;

        const raw = (projectData && projectData.data) ? projectData.data : projectData;

        const normalizedProject = {
            id: raw.project_id || raw.projectId || raw.id,
            name: raw.name || '',
            type: raw.type || '',
            customer: raw.customer_name || raw.lead_name || raw.customer || '',
            description: raw.description || '',
            startDate: raw.start_date ? raw.start_date.slice(0, 10) : (raw.startDate || ''),
            endDate: raw.due_date ? raw.due_date.slice(0, 10) : (raw.endDate || ''),
            status: raw.status || 'Active',
            manager: { id: raw.manager_id || '', name: raw.manager_name || '' },
            department: raw.department || '',
            budget: Number(raw.budget) || 0,
            actualLaborCost: Number(raw.actual_labor_cost || raw.actualLaborCost || 0),
            actualOverheadCost: Number(raw.actual_overhead_cost || raw.actualOverheadCost || 0),
            actualMaterialCost: Number(raw.actual_material_cost || raw.actualMaterialCost || 0),
            actualCost: Number(raw.actual_labor_cost || 0) + Number(raw.actual_overhead_cost || 0) + Number(raw.actual_material_cost || 0) || Number(raw.actual_cost || 0),
            attachments: raw.project_uploaded_files || raw.attachments || [],
            progress: Number(raw.progress) || 0,
        };

        setProject(normalizedProject);
    }, [projectData, isProjectLoading, isProjectError, projectError, projectId]);

    const normalizedTasks = useMemo(() => {
        const raw = (tasksData && tasksData.data) ? tasksData.data : tasksData;
        const itemsRaw = raw || [];
        return (itemsRaw || []).map(it => ({
            id: it.id || it.item_id || it.itemId,
            projectId: project?.id || projectId,
            name: it.name || it.title || '',
            assignedTo: it.assignee_id || it.assignee || '',
            status: it.status || 'Not Started',
            priority: it.priority || 'Medium',
            startDate: it.start_date ? it.start_date.slice(0, 10) : (it.startDate || ''),
            endDate: it.due_date ? it.due_date.slice(0, 10) : (it.dueDate || ''),
            progress: Number(it.progress) || 0,
            description: it.description || '',
            qcRequired: !!it.qc_required || !!it.qcRequired,
            qcResult: it.qc_result || it.qcResult || '',
            laborHours: Number(it.labor_hours || it.laborHours || 0),
            materialCosts: Number(it.material_costs || it.materialCosts || 0),
            incentive: Number(it.incentive || 0),
            penalty: Number(it.penalty || 0),
            difficultyMultiplier: Number(it.difficulty_multiplier || it.difficultyMultiplier || 1.0),
            toolsUsed: it.tools || it.tools_used || it.toolsUsed || [],
            materialsUsed: it.materials || it.materials_used || it.materialsUsed || [],
            reworkOfTaskId: it.rework_of_task_id || it.reworkOfTaskId || null,
        }));
    }, [tasksData, project, projectId]);

    const loading = isProjectLoading || isTasksLoading;
    const error = isProjectError ? (projectError?.message || 'Failed to load project') : (isTasksError ? (tasksError?.message || 'Failed to load tasks') : null);

    const aggregatedData = useMemo(() => {
        if (!normalizedTasks.length) {
            return {
                totalLaborHours: 0,
                totalMaterialCosts: 0,
                totalIncentives: 0,
                totalPenalties: 0,
                tasksRequiringQC: 0,
                tasksFailedQC: 0,
                tasksWithRework: 0,
                totalToolsUsed: 0,
                totalMaterialsConsumed: 0,
                totalTaskCost: 0,
            };
        }

        let totalLaborHours = 0;
        let totalMaterialCosts = 0;
        let totalIncentives = 0;
        let totalPenalties = 0;
        let tasksRequiringQC = 0;
        let tasksFailedQC = 0;
        let tasksWithRework = 0;
        let totalToolsUsed = 0;
        let totalMaterialsConsumed = 0;

        normalizedTasks.forEach(task => {
            totalLaborHours += task.laborHours || 0;
            totalMaterialCosts += task.materialCosts || 0;
            totalIncentives += task.incentive || 0;
            totalPenalties += task.penalty || 0;

            if (task.qcRequired) tasksRequiringQC++;
            if (task.qcResult === 'Fail') tasksFailedQC++;
            if (task.reworkOfTaskId) tasksWithRework++;

            totalToolsUsed += task.toolsUsed?.length || 0;
            totalMaterialsConsumed += task.materialsUsed?.length || 0;
        });

        const totalTaskCost = totalIncentives + totalMaterialCosts;

        return {
            totalLaborHours,
            totalMaterialCosts,
            totalIncentives,
            totalPenalties,
            tasksRequiringQC,
            tasksFailedQC,
            tasksWithRework,
            totalToolsUsed,
            totalMaterialsConsumed,
            totalTaskCost,
        };
    }, [normalizedTasks]);

    const statusThemes = {
        'Active': 'text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.2)]',
        'In Progress': 'text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.2)]',
        'Completed': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
        'On Hold': 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
        'Paused': 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
        'Canceled': 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
        'Blocked': 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
        'Not Started': 'text-slate-400 bg-slate-400/10 border-slate-400/20',
        'To Do': 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
            <div className="relative w-24 h-24 mb-6">
                <LoadingSpinner size="lg" className="text-blue-500" />
                <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
            </div>
            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Deploying Mission Briefing...</p>
        </div>
    );

    if (error || !project) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-8">
            <div className="max-w-md w-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 p-10 rounded-[2.5rem] shadow-2xl text-center">
                <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-rose-500 border border-rose-500/20">
                    <AlertCircle size={40} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Sync Failure</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8 uppercase tracking-widest leading-relaxed">
                    {error || "Target project data unavailable in current sector."}
                </p>
                <button onClick={() => navigate('/projects')} className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic hover:scale-[1.02] active:scale-[0.98] transition-transform">
                    Return to Registry
                </button>
            </div>
        </div>
    );

    const profitability = project.budget - project.actualCost;
    const profitabilityClass = profitability >= 0 ? 'text-emerald-500' : 'text-rose-500';

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
            {/* Background Dynamics */}
            <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-blue-100/40 via-blue-50/20 to-transparent dark:from-blue-900/10 dark:via-transparent dark:to-transparent pointer-events-none z-0"></div>
            <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-400/5 blur-[120px] pointer-events-none z-0"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-400/5 blur-[150px] pointer-events-none z-0"></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-7xl">

                {/* Hero Header */}
                <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
                    <div className="flex items-center gap-6">
                        <motion.div
                            initial={{ rotate: -15, scale: 0.8 }}
                            animate={{ rotate: 0, scale: 1 }}
                            className="p-5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-[2rem] shadow-2xl shadow-blue-500/30 text-white ring-8 ring-blue-500/10"
                        >
                            <ClipboardList size={36} strokeWidth={2.5} />
                        </motion.div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest border border-blue-500/20 font-mono italic">
                                    Project ID: {project.id}
                                </span>
                                <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest italic border ${statusThemes[project.status]}`}>
                                    {project.status}
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-3">
                                {project.name}
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2">
                                    <ActivityIcon size={12} className="text-indigo-500" /> Operational Overview
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/projects')}
                            className="p-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 text-slate-500 hover:text-blue-600 transition-colors shadow-xl"
                        >
                            <ArrowLeft size={20} />
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05, translateY: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate(`/projects/${project.id}/edit`)}
                            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase text-xs tracking-widest italic shadow-xl shadow-blue-500/20 flex items-center gap-3"
                        >
                            <Edit size={18} /> Modify Project
                        </motion.button>
                    </div>
                </header>

                {/* Tactical Shortcuts Row */}
                <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Gantt Engine', icon: GanttChartSquare, path: `/projects/${project.id}/gantt`, color: 'teal' },
                        { label: 'Kanban Grid', icon: Kanban, path: `/projects/${project.id}/kanban`, color: 'orange' },
                        { label: 'Analytics', icon: LayoutDashboard, path: `/projects/${project.id}/reports`, color: 'purple' },
                        { label: 'Financials', icon: BarChart3, path: `/projects/${project.id}/profit`, color: 'indigo' },
                    ].map((tool, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i }}
                            whileHover={{ y: -5, scale: 1.02 }}
                            onClick={() => navigate(tool.path)}
                            className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700/50 p-6 rounded-[2rem] shadow-xl cursor-pointer group flex flex-col items-center text-center relative overflow-hidden"
                        >
                            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-${tool.color}-500/5 blur-3xl rounded-full group-hover:scale-150 transition-transform duration-500`}></div>
                            <div className={`p-4 rounded-2xl bg-${tool.color}-500/10 text-${tool.color}-500 mb-4 group-hover:scale-110 group-hover:bg-${tool.color}-500 group-hover:text-white transition-all duration-300 ring-4 ring-transparent group-hover:ring-${tool.color}-500/20`}>
                                <tool.icon size={28} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                                {tool.label}
                            </span>
                        </motion.div>
                    ))}
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Project Identity & Specs */}
                    <div className="lg:col-span-1 space-y-8">
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-8 flex items-center gap-3">
                                <Info size={20} className="text-blue-500" /> Core Identity
                            </h3>
                            <div className="space-y-6">
                                {[
                                    { label: 'Operation Type', value: project.type, icon: Briefcase, color: 'indigo' },
                                    { label: 'Client / Target', value: project.customer, icon: Users, color: 'emerald' },
                                    { label: 'Lead Manager', value: project.manager.name, icon: User, color: 'blue' },
                                    { label: 'Department', value: project.department, icon: Building2, color: 'purple' },
                                    { label: 'Deployment', value: project.startDate, icon: Calendar, color: 'rose' },
                                    { label: 'Completion', value: project.endDate, icon: Clock, color: 'amber' },
                                ].map((spec, i) => (
                                    <div key={i} className="flex items-center gap-4 group">
                                        <div className={`p-2.5 rounded-xl bg-${spec.color}-500/10 text-${spec.color}-500 border border-${spec.color}-500/20`}>
                                            <spec.icon size={16} />
                                        </div>
                                        <div>
                                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">{spec.label}</div>
                                            <div className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase truncate max-w-[180px] group-hover:text-blue-500 transition-colors">
                                                {spec.value || "Not Specified"}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-700/50">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic mb-3">Objective Narrative</div>
                                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed italic border-l-4 border-blue-500/30 pl-4 py-1">
                                    {project.description || "No mission description provided."}
                                </p>
                            </div>
                        </section>

                        {/* Attachments */}
                        {project.attachments && project.attachments.length > 0 && (
                            <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-6 flex items-center gap-3">
                                    <LinkIcon size={20} className="text-indigo-500" /> Tactical Data
                                </h3>
                                <div className="space-y-3">
                                    {project.attachments.map((file, i) => (
                                        <a
                                            key={i}
                                            href={file.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 hover:border-blue-500 group transition-all"
                                        >
                                            <div className="flex items-center gap-3 truncate">
                                                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                                                    <FileText size={16} />
                                                </div>
                                                <span className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-300 truncate tracking-tight">{file.name}</span>
                                            </div>
                                            <ArrowRight size={14} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                        </a>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Right Column: Dashboards & Tasks */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Summary Status Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3.5rem] shadow-2xl border-b-8 border-b-emerald-500/50">
                                <header className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Financial Integrity</h3>
                                        <div className="text-3xl font-black text-slate-900 dark:text-white font-mono italic">
                                            ETB {(project.budget / 1000).toFixed(1)}K
                                        </div>
                                    </div>
                                    <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                                        <DollarSign size={24} />
                                    </div>
                                </header>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest italic">
                                        <span className="text-slate-400">Mission Profitability</span>
                                        <span className={profitabilityClass}>ETB {profitability.toLocaleString()}</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-900/50 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]`}
                                            style={{ width: `${Math.min(100, (project.actualCost / project.budget) * 100)}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase italic">
                                        <span>Actual: ETB {project.actualCost.toLocaleString()}</span>
                                        <span>Utilization: {((project.actualCost / project.budget) * 100).toFixed(1)}%</span>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3.5rem] shadow-2xl border-b-8 border-b-blue-500/50">
                                <header className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Mission Logistics</h3>
                                        <div className="text-3xl font-black text-slate-900 dark:text-white font-mono italic">
                                            {project.progress}% <span className="text-slate-400 text-sm">SYNC</span>
                                        </div>
                                    </div>
                                    <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl">
                                        <TrendingUp size={24} />
                                    </div>
                                </header>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest italic">
                                        <span className="text-slate-400">Technical Progress</span>
                                        <span className="text-blue-500">{project.progress}% Complete</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-900/50 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${project.progress}%` }}
                                            transition={{ duration: 1 }}
                                            className="h-full bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.3)]"
                                        />
                                    </div>
                                    <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase italic">
                                        <span>{normalizedTasks.length} Sub-Tasks Defined</span>
                                        <span>Vector Alignment: Stable</span>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Task Registry */}
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[3rem] shadow-2xl overflow-hidden">
                            <header className="p-8 border-b border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl">
                                        <ListChecks size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Sub-Task Registry</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic italic">Directives & Execution Status</p>
                                    </div>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate(`/projects/${project.id}/tasks/new`)}
                                    className="px-6 py-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-black uppercase text-[10px] tracking-widest italic flex items-center gap-2 hover:bg-blue-600 hover:text-white transition-all shadow-lg"
                                >
                                    <Plus size={14} /> New Directive
                                </motion.button>
                            </header>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/50 dark:bg-slate-900/50">
                                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700">Objective / Agent</th>
                                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700">Timeline</th>
                                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700 text-center">QC</th>
                                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700">Progress</th>
                                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                        {normalizedTasks.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="p-20 text-center">
                                                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-4 opacity-30 mt-4">
                                                        <ActivityIcon size={32} />
                                                    </div>
                                                    <p className="text-[11px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest italic">No Directives Issued For This Operation</p>
                                                </td>
                                            </tr>
                                        ) : (
                                            normalizedTasks.map((task, idx) => (
                                                <motion.tr
                                                    key={task.id}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
                                                >
                                                    <td className="p-6">
                                                        <div className="font-black text-slate-800 dark:text-slate-200 uppercase italic tracking-tight text-xs mb-1 truncate max-w-[200px]">{task.name}</div>
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                                                <User size={8} className="text-slate-500" />
                                                            </div>
                                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{task.assignedTo || "Unassigned"}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-6">
                                                        <div className="font-mono text-[10px] font-black text-slate-600 dark:text-slate-400 mb-1">{task.endDate}</div>
                                                        <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest italic border ${statusThemes[task.status]}`}>
                                                            {task.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-6 text-center">
                                                        <div className="flex justify-center">
                                                            {task.qcRequired ? (
                                                                task.qcResult === 'Pass' ? <CheckCircle size={18} className="text-emerald-500" /> :
                                                                    task.qcResult === 'Fail' ? <XCircle size={18} className="text-rose-500" /> :
                                                                        <Info size={18} className="text-amber-500" />
                                                            ) : (
                                                                <span className="text-slate-300 dark:text-slate-800 font-mono">-</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="p-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden min-w-[60px]">
                                                                <div
                                                                    className="h-full bg-blue-500"
                                                                    style={{ width: `${task.progress}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-[10px] font-black text-blue-500 font-mono italic">{task.progress}%</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-6 text-right">
                                                        <motion.button
                                                            whileHover={{ scale: 1.1 }}
                                                            whileTap={{ scale: 0.9 }}
                                                            onClick={() => navigate(`/projects/${projectId}/tasks/${task.id}/details`)}
                                                            className="p-2.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-lg"
                                                        >
                                                            <Eye size={14} />
                                                        </motion.button>
                                                    </td>
                                                </motion.tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Quality & Resource Distribution */}
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-6">Quality Control Log</h4>
                                <div className="space-y-4">
                                    {[
                                        { label: 'QC Verification Required', value: aggregatedData.tasksRequiringQC, icon: CheckCircle, color: 'blue' },
                                        { label: 'Verification Failures', value: aggregatedData.tasksFailedQC, icon: XCircle, color: 'rose' },
                                        { label: 'Rework Vector Detected', value: aggregatedData.tasksWithRework, icon: AlertCircle, color: 'amber' },
                                    ].map((stat, i) => (
                                        <div key={i} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100/50 dark:border-slate-700/50">
                                            <div className="flex items-center gap-3">
                                                <stat.icon size={16} className={`text-${stat.color}-500`} />
                                                <span className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 tracking-tight">{stat.label}</span>
                                            </div>
                                            <span className="text-sm font-black text-slate-900 dark:text-white font-mono">{stat.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-6">Resource Allocation</h4>
                                <div className="space-y-4">
                                    {[
                                        { label: 'Sub-Total Labor Volume', value: `${aggregatedData.totalLaborHours} HRS`, icon: Users, color: 'indigo' },
                                        { label: 'Material Consumption', value: `ETB ${aggregatedData.totalMaterialCosts.toLocaleString()}`, icon: Package, color: 'teal' },
                                        { label: 'Active Tool Reservation', value: aggregatedData.totalToolsUsed, icon: Wrench, color: 'purple' },
                                    ].map((stat, i) => (
                                        <div key={i} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100/50 dark:border-slate-700/50">
                                            <div className="flex items-center gap-3">
                                                <stat.icon size={16} className={`text-${stat.color}-500`} />
                                                <span className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 tracking-tight">{stat.label}</span>
                                            </div>
                                            <span className="text-sm font-black text-slate-900 dark:text-white font-mono">
                                                {stat.value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                <footer className="mt-16 flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-8">
                    <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                        <Sparkles size={14} className="text-yellow-400" /> Operational Context Active: Data Integrity Phase IV
                    </div>
                    <div className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">Deployment Details v1.12.0-XT</div>
                </footer>
            </main>
        </div>
    );
};

export default ProjectDetailsPage;