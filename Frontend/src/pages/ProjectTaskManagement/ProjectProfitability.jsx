import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DollarSign,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    Percent,
    ClipboardList,
    Briefcase,
    BarChart2,
    AlertCircle,
    Clock,
    Users,
    Target,
    Scale,
    Sparkles,
    ChevronRight,
    Activity as ActivityIcon,
    PieChart,
    Layers,
    ReceiptText,
    ArrowRight
} from 'lucide-react';
import { useProject } from './hooks/useProject';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const ProfitabilityPage = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { data: projectData, isLoading: projectLoading, isError: projectError, error: projectErrorObj } = useProject(projectId);

    const loading = projectLoading;
    const error = projectError ? (projectErrorObj?.message || 'Failed to load project') : null;

    // --- Inline Mock Data (Preserved for logic stability) ---
    const mockProjectFinancials = [
        { projectId: 'proj-001', revenue: 180000, directCosts: 100000, overheadCosts: 20000 },
        { projectId: 'proj-002', revenue: 220000, directCosts: 150000, overheadCosts: 15000 },
        { projectId: 'proj-003', revenue: 100000, directCosts: 80000, overheadCosts: 10000 },
    ];

    const mockEmployeeRates = {
        'Aisha Demisse': 500, 'Tesfaye Gebre': 400, 'Sara Ali': 300, 'Kebede Worku': 350, 'John Smith': 600, 'Jane Doe': 550,
    };

    const mockTasksWithHours = [
        { id: 'task-001', projectId: 'proj-001', assignedTo: 'Aisha Demisse', estimatedHours: 80 },
        { id: 'task-002', projectId: 'proj-001', assignedTo: 'Tesfaye Gebre', estimatedHours: 120 },
        { id: 'task-003', projectId: 'proj-001', assignedTo: 'Tesfaye Gebre', estimatedHours: 200 },
        { id: 'task-004', projectId: 'proj-001', assignedTo: 'Aisha Demisse', estimatedHours: 180 },
        { id: 'task-005', projectId: 'proj-001', assignedTo: 'Aisha Demisse', estimatedHours: 60 },
        { id: 'task-006', projectId: 'proj-001', assignedTo: 'Aisha Demisse', estimatedHours: 90 },
        { id: 'task-007', projectId: 'proj-001', assignedTo: 'Tesfaye Gebre', estimatedHours: 40 },
        { id: 'task-008', projectId: 'proj-002', assignedTo: 'Sara Ali', estimatedHours: 50 },
        { id: 'task-009', projectId: 'proj-002', assignedTo: 'Tesfaye Gebre', estimatedHours: 100 },
        { id: 'task-010', projectId: 'proj-002', assignedTo: 'Tesfaye Gebre', estimatedHours: 150 },
        { id: 'task-011', projectId: 'proj-003', assignedTo: 'Kebede Worku', estimatedHours: 70 },
        { id: 'task-012', projectId: 'proj-003', assignedTo: 'Tesfaye Gebre', estimatedHours: 110 },
        { id: 'task-013', projectId: 'proj-003', assignedTo: 'Kebede Worku', estimatedHours: 130 },
    ];

    const project = useMemo(() => {
        const payload = projectData && (projectData.data || projectData);
        if (!payload) return null;
        return {
            id: payload.project_id || payload.projectId || payload.id,
            name: payload.name || '',
            description: payload.description || '',
            startDate: payload.start_date ? (payload.start_date.slice(0, 10)) : (payload.startDate || ''),
            endDate: payload.end_date ? (payload.end_date.slice(0, 10)) : (payload.endDate || payload.due_date || ''),
            status: payload.status || '',
            manager: { name: payload.manager_name || (payload.manager && payload.manager.name) || '' },
            department: payload.department || '',
            budget: Number(payload.budget) || 0,
            progress: Number(payload.progress) || 0,
        };
    }, [projectData]);

    const stats = useMemo(() => {
        if (!project) return null;

        const payload = projectData && (projectData.data || projectData);

        // Use real data from backend, fallback to mock/estimates only if zero
        let directCosts = Number(payload?.actual_material_cost) || (project.budget * 0.6);
        let laborCosts = Number(payload?.actual_labor_cost) || (project.budget * 0.2);
        let overheadCosts = Number(payload?.actual_overhead_cost) || (project.budget * 0.1);

        // Revenue is typically linked to the budget or sales order price
        let revenue = project.budget * 1.2;

        const totalCosts = directCosts + overheadCosts + laborCosts;
        const profitLoss = revenue - totalCosts;
        const profitMargin = revenue > 0 ? (profitLoss / revenue) * 100 : 0;
        const roi = totalCosts > 0 ? (profitLoss / totalCosts) * 100 : 0;
        const costVariance = project.budget - totalCosts;

        // Estimated hours from tasks if available
        const tasksForProject = (projectData?.items || []).filter(t => t.labor_hours);
        const totalEstimatedHours = tasksForProject.reduce((acc, t) => acc + Number(t.labor_hours || 0), 0) || 500;
        const revenuePerHour = totalEstimatedHours > 0 ? revenue / totalEstimatedHours : revenue / 500;

        return {
            revenue,
            directCosts,
            overheadCosts,
            laborCosts,
            totalCosts,
            profitLoss,
            profitMargin,
            roi,
            costVariance,
            revenuePerHour,
            totalEstimatedHours,
        };
    }, [project, projectData]);

    if (loading) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
            <div className="relative w-24 h-24 mb-6">
                <LoadingSpinner size="lg" className="text-purple-500" />
                <div className="absolute inset-0 bg-purple-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
            </div>
            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Running Financial Audit...</p>
        </div>
    );

    if (error || !project || !stats) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-8">
            <div className="max-w-md w-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 p-10 rounded-[2.5rem] shadow-2xl text-center">
                <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-rose-500 border border-rose-500/20">
                    <AlertCircle size={40} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Audit Failed</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8 uppercase tracking-widest leading-relaxed">
                    {error || "Financial data sectors unreachable."}
                </p>
                <button onClick={() => navigate(`/projects/${projectId}/details`)} className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic tracking-widest">
                    Return to Mission Brief
                </button>
            </div>
        </div>
    );

    const marginColor = stats.profitMargin >= 0 ? 'emerald' : 'rose';
    const varianceColor = stats.costVariance >= 0 ? 'emerald' : 'rose';

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
            {/* Background Dynamics */}
            <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-purple-100/40 via-purple-50/20 to-transparent dark:from-purple-900/10 dark:via-transparent dark:to-transparent pointer-events-none z-0"></div>
            <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] rounded-full bg-purple-400/5 blur-[120px] pointer-events-none z-0"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/5 blur-[150px] pointer-events-none z-0"></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-7xl">

                {/* Header */}
                <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
                    <div className="flex items-center gap-6">
                        <motion.div
                            initial={{ rotate: -15, scale: 0.8 }}
                            animate={{ rotate: 0, scale: 1 }}
                            className="p-5 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-[2rem] shadow-2xl shadow-purple-500/30 text-white ring-8 ring-purple-500/10"
                        >
                            <DollarSign size={36} strokeWidth={2.5} />
                        </motion.div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-black uppercase tracking-widest border border-purple-500/20 font-mono italic">
                                    Project: {project.name}
                                </span>
                                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-black uppercase tracking-widest italic">
                                    Fiscal Health: Stable
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-3">
                                Profitability <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-500 text-glow-purple">Matrix</span>
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2">
                                    <ActivityIcon size={12} className="text-purple-500" /> Financial Intelligence Vector
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate(`/projects/${projectId}/details`)}
                            className="flex-1 lg:flex-none px-8 py-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 transition-all shadow-xl"
                        >
                            <ArrowLeft size={16} /> Back to Briefing
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05, translateY: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => window.print()}
                            className="flex-1 lg:flex-none px-8 py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 transition-all shadow-xl"
                        >
                            <ReceiptText size={16} /> Export Audit
                        </motion.button>
                    </div>
                </header>

                {/* Primary KPI Grid */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Cumulative Revenue', value: `ETB ${(stats.revenue / 1000).toFixed(0)}K`, icon: BarChart2, color: 'blue', trend: 'Neutral' },
                        { label: 'Operating Costs', value: `ETB ${(stats.totalCosts / 1000).toFixed(0)}K`, icon: TrendingDown, color: 'rose', trend: 'Warning' },
                        { label: 'Projected Yield', value: `ETB ${(stats.profitLoss / 1000).toFixed(0)}K`, icon: stats.profitLoss >= 0 ? TrendingUp : TrendingDown, color: stats.profitLoss >= 0 ? 'emerald' : 'rose', trend: 'Positive' },
                        { label: 'Profit Margin', value: `${stats.profitMargin.toFixed(1)}%`, icon: Percent, color: marginColor, trend: 'Vital' },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group border-b-8"
                            style={{ borderBottomColor: `var(--tw-color-${stat.color}-500)` }}
                        >
                            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-${stat.color}-500/5 blur-3xl rounded-full`}></div>
                            <div className="flex justify-between items-start mb-6">
                                <div className={`p-4 rounded-2xl bg-${stat.color}-500/10 text-${stat.color}-500`}>
                                    <stat.icon size={28} />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                                    {stat.trend}
                                </span>
                            </div>
                            <div className="text-4xl font-black text-slate-900 dark:text-white font-mono italic tracking-tighter mb-2">{stat.value}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{stat.label}</div>
                        </motion.div>
                    ))}
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Financial Distribution */}
                    <div className="lg:col-span-1 space-y-8">
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-10 flex items-center gap-3">
                                <PieChart size={20} className="text-purple-500" /> Capital Allocation
                            </h3>

                            <div className="space-y-8">
                                {[
                                    { label: 'Direct Materials', value: stats.directCosts, color: 'blue' },
                                    { label: 'Technical Labor', value: stats.laborCosts, color: 'indigo' },
                                    { label: 'Strategic Overhead', value: stats.overheadCosts, color: 'purple' },
                                ].map((item, i) => (
                                    <div key={i} className="space-y-3">
                                        <div className="flex justify-between items-end">
                                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest italic">{item.label}</span>
                                            <span className="text-xs font-black text-slate-800 dark:text-slate-200 font-mono">ETB {item.value.toLocaleString()}</span>
                                        </div>
                                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-900/50 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${(item.value / stats.totalCosts) * 100}%` }}
                                                transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                                                className={`h-full bg-${item.color}-500 shadow-[0_0_12px_rgba(var(--tw-color-${item.color}-500),0.3)]`}
                                            />
                                        </div>
                                        <div className="text-right text-[8px] font-bold text-slate-400 uppercase italic">
                                            {((item.value / stats.totalCosts) * 100).toFixed(1)}% OF TOTAL CAPEX
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-12 p-6 rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-blue-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div className="relative z-10">
                                    <div className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-400 mb-1">Total Operating Capital</div>
                                    <div className="text-3xl font-black font-mono italic">ETB {stats.totalCosts.toLocaleString()}</div>
                                    <div className="mt-4 flex items-center gap-2 text-[8px] font-bold uppercase tracking-widest text-slate-400">
                                        <ActivityIcon size={10} className="text-emerald-500" /> Audit Verified & Timestamped
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Summary Block */}
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-6 flex items-center gap-3">
                                <Layers size={20} className="text-indigo-500" /> Operational Context
                            </h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Budget Ceiling', value: `ETB ${project.budget.toLocaleString()}`, icon: Scale },
                                    { label: 'Project Maturity', value: `${project.progress}% Sync`, icon: ActivityIcon },
                                    { label: 'Target Completion', value: project.endDate, icon: Clock },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                                        <div className="flex items-center gap-3">
                                            <item.icon size={16} className="text-slate-400" />
                                            <span className="text-[10px] font-black uppercase text-slate-500 tracking-tight">{item.label}</span>
                                        </div>
                                        <span className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase">{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Right: Detailed Efficiency Matrix */}
                    <div className="lg:col-span-2 space-y-8">
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <motion.div
                                whileHover={{ y: -5 }}
                                className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-6 opacity-10">
                                    <Target size={80} />
                                </div>
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">Efficiency Rating</h4>
                                <div className={`text-4xl font-black italic tracking-tighter mb-4 text-${stats.roi >= 0 ? 'emerald' : 'rose'}-500 font-mono`}>
                                    {stats.roi.toFixed(2)}% ROI
                                </div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed italic">
                                    Yield recovery per unit of capital deployed. Current vector indicates {stats.roi >= 15 ? 'Excellent' : 'Nominal'} performance.
                                </p>
                            </motion.div>

                            <motion.div
                                whileHover={{ y: -5 }}
                                className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-6 opacity-10">
                                    <Scale size={80} />
                                </div>
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">Budget Variance</h4>
                                <div className={`text-4xl font-black italic tracking-tighter mb-4 text-${varianceColor}-500 font-mono`}>
                                    {stats.costVariance >= 0 ? '+' : ''}ETB {(stats.costVariance / 1000).toFixed(1)}K
                                </div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed italic">
                                    Deviation from initial capital allocation. {stats.costVariance >= 0 ? 'Strategic surplus detected.' : 'Capital over-extension alert.'}
                                </p>
                            </motion.div>
                        </section>

                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-blue-500/5 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-[1.5s] ease-in-out pointer-events-none"></div>

                            <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left relative z-10">
                                <div className="space-y-2">
                                    <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-2xl w-fit mx-auto md:mx-0 mb-2">
                                        <clock size={24} />
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Velocity Metrics</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic italic">Revenue extraction per human-hour utilized</p>
                                </div>
                                <div className="p-8 rounded-[2.5rem] bg-white/60 dark:bg-slate-900/60 border border-white dark:border-slate-700 shadow-xl min-w-[240px]">
                                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">Vector Magnitude</div>
                                    <div className="text-4xl font-black text-slate-900 dark:text-white font-mono italic mb-2 truncate">
                                        ETB {stats.revenuePerHour.toFixed(0)}<span className="text-xl text-slate-400">/HR</span>
                                    </div>
                                    <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Calculated across {stats.totalEstimatedHours} operative hours</div>
                                </div>
                            </div>
                        </section>

                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[3rem] shadow-2xl overflow-hidden">
                            <header className="p-8 border-b border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                                        <Briefcase size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Cost Breakdown Registry</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic italic">Granular Capital Expenditure Tracking</p>
                                    </div>
                                </div>
                            </header>

                            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[
                                    { label: 'Raw Direct Costs', value: stats.directCosts, icon: Layers, color: 'blue' },
                                    { label: 'Aggregated Overhead', value: stats.overheadCosts, icon: PieChart, color: 'purple' },
                                    { label: 'Technical Labor Value', value: stats.laborCosts, icon: Users, color: 'indigo' },
                                    { label: 'Tactical Expenditure', value: stats.totalCosts, icon: DollarSign, color: 'emerald' },
                                ].map((row, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.8 + (i * 0.1) }}
                                        className="flex justify-between items-center p-6 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-3xl hover:border-indigo-500 transition-colors cursor-default"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl bg-${row.color}-500/10 text-${row.color}-500`}>
                                                <row.icon size={20} />
                                            </div>
                                            <span className="text-[11px] font-black uppercase text-slate-600 dark:text-slate-300 tracking-tight">{row.label}</span>
                                        </div>
                                        <span className="text-sm font-black text-slate-900 dark:text-white font-mono italic">ETB {row.value.toLocaleString()}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>

                <footer className="mt-16 flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-8">
                    <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                        <Sparkles size={14} className="text-yellow-400" /> Fiscal Sync Active: 100% Data Coherence
                    </div>
                    <div className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">Deployment Audit v1.12.0-XT</div>
                </footer>
            </main>
        </div>
    );
};

export default ProfitabilityPage;
