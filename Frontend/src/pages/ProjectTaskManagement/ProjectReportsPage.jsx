import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart2,
    ArrowLeft,
    ClipboardList,
    CheckCircle,
    Clock,
    AlertCircle,
    DollarSign,
    TrendingUp,
    TrendingDown,
    Users,
    Calendar,
    Info,
    Sparkles,
    ChevronRight,
    Activity as ActivityIcon,
    PieChart,
    Layers,
    ArrowRight,
    Target
} from 'lucide-react';
import { useProjects } from './hooks/useProject';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const ProjectReportsPage = () => {
    const navigate = useNavigate();
    const projectsQuery = useProjects();
    const { isLoading: loading, isError, error: queryError } = projectsQuery;
    const error = isError ? queryError.message || 'Failed to load projects' : null;

    const projects = useMemo(() => {
        const raw = projectsQuery.data && (Array.isArray(projectsQuery.data) ? projectsQuery.data : (projectsQuery.data.data || projectsQuery.data.projects)) || [];
        if (!Array.isArray(raw)) return [];
        return raw.map(p => ({
            id: p.id || p.project_id,
            name: p.name || p.project_name,
            description: p.description || '',
            startDate: p.start_date ? p.start_date.slice(0, 10) : (p.startDate || ''),
            endDate: p.end_date ? p.end_date.slice(0, 10) : (p.endDate || ''),
            status: p.status || 'Unknown',
            manager: { name: p.manager_name || (p.manager && p.manager.name) || '' },
            department: p.department || '',
            budget: Number(p.budget) || 0,
            actualCost: Number(p.actual_cost) || Number(p.actualCost) || 0,
            progress: Number(p.progress) || 0,
            lastActivity: p.last_activity_date || p.updatedAt || p.updated_at || 'Recently'
        }));
    }, [projectsQuery.data]);

    const overallSummary = useMemo(() => {
        const totalProjects = projects.length;
        const activeProjects = projects.filter(p => p.status === 'Active').length;
        const completedProjects = projects.filter(p => p.status === 'Completed').length;
        const onHoldProjects = projects.filter(p => p.status === 'On Hold').length;
        const overdueProjects = projects.filter(p => new Date(p.endDate) < new Date() && p.status !== 'Completed').length;

        const totalProgressSum = projects.reduce((sum, p) => sum + p.progress, 0);
        const averageProgress = totalProjects > 0 ? (totalProgressSum / totalProjects).toFixed(1) : 0;

        const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
        const totalActualCost = projects.reduce((sum, p) => sum + p.actualCost, 0);
        const overallVariance = totalBudget - totalActualCost;

        return {
            totalProjects,
            activeProjects,
            completedProjects,
            onHoldProjects,
            overdueProjects,
            averageProgress,
            totalBudget,
            totalActualCost,
            overallVariance,
        };
    }, [projects]);

    const projectStatusDistribution = useMemo(() => {
        const distribution = {};
        projects.forEach(p => {
            distribution[p.status] = (distribution[p.status] || 0) + 1;
        });
        return Object.entries(distribution).map(([status, count]) => ({ status, count }));
    }, [projects]);

    const statusThemes = {
        'Active': 'text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.2)]',
        'Completed': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
        'On Hold': 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
        'Overdue': 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
        'Unknown': 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
            <div className="relative w-24 h-24 mb-6">
                <LoadingSpinner size="lg" className="text-purple-500" />
                <div className="absolute inset-0 bg-purple-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
            </div>
            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Synthesizing Analytics...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-8">
            <div className="max-w-md w-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 p-10 rounded-[2.5rem] shadow-2xl text-center">
                <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-rose-500 border border-rose-500/20">
                    <AlertCircle size={40} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Ingestion Failed</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8 uppercase tracking-widest leading-relaxed">
                    {error || "Analytics grid offline."}
                </p>
                <button onClick={() => navigate('/dashboard')} className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic hover:scale-[1.02] active:scale-[0.98] transition-all">
                    Return to Nexus
                </button>
            </div>
        </div>
    );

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
                            <BarChart2 size={36} strokeWidth={2.5} />
                        </motion.div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-black uppercase tracking-widest border border-purple-500/20 font-mono italic">
                                    Strategic Intelligence
                                </span>
                                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-black uppercase tracking-widest italic">
                                    Vector Analysis: Active
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-3">
                                Analytics <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-500 text-glow-purple">Engine</span>
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2">
                                    <ActivityIcon size={12} className="text-purple-500" /> Multi-Project Consensus Grid
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/dashboard')}
                            className="flex-1 lg:flex-none px-8 py-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 transition-all shadow-xl"
                        >
                            <ArrowLeft size={16} /> Dashboard
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05, translateY: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => window.print()}
                            className="flex-1 lg:flex-none px-8 py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 transition-all shadow-xl"
                        >
                            <Info size={16} /> Summary Export
                        </motion.button>
                    </div>
                </header>

                {/* KPI Hub */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Total Operations', value: overallSummary.totalProjects, icon: ClipboardList, color: 'blue' },
                        { label: 'Active Pipeline', value: overallSummary.activeProjects, icon: Clock, color: 'indigo' },
                        { label: 'Completed Missions', value: overallSummary.completedProjects, icon: CheckCircle, color: 'emerald' },
                        { label: 'Collective Velocity', value: `${overallSummary.averageProgress}%`, icon: TrendingUp, color: 'purple' },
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
                                    LIVE FEED
                                </span>
                            </div>
                            <div className="text-4xl font-black text-slate-900 dark:text-white font-mono italic tracking-tighter mb-2">{stat.value}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{stat.label}</div>
                        </motion.div>
                    ))}
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Tactical Distro */}
                    <div className="lg:col-span-1 space-y-8">
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-10 flex items-center gap-3">
                                <PieChart size={20} className="text-purple-500" /> Status Distribution
                            </h3>

                            <div className="space-y-4">
                                {projectStatusDistribution.length > 0 ? (
                                    projectStatusDistribution.map((item, index) => (
                                        <div key={index} className="flex justify-between items-center p-4 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${item.status === 'Active' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : item.status === 'Completed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-400'}`}></div>
                                                <p className="text-[11px] font-black uppercase text-slate-600 dark:text-slate-300 tracking-widest italic">{item.status}</p>
                                            </div>
                                            <span className={`px-4 py-1 rounded-full text-xs font-black font-mono ${statusThemes[item.status] || statusThemes['Unknown']}`}>
                                                {item.count}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center py-10 text-[10px] font-black text-slate-400 uppercase tracking-widest italic animate-pulse">Scanning Grid...</p>
                                )}
                            </div>

                            <div className="mt-12 p-8 rounded-[2.5rem] bg-indigo-600 text-white shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-white/20 blur-3xl"></div>
                                <div className="relative z-10 flex items-baseline gap-2">
                                    <span className="text-4xl font-black italic">{overallSummary.overdueProjects}</span>
                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Overdue Vectors</span>
                                </div>
                                <p className="text-[9px] font-medium uppercase tracking-widest mt-2 opacity-50 italic">Corrective actions required immediately</p>
                            </div>
                        </section>

                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-6 flex items-center gap-3">
                                <ActivityIcon size={20} className="text-emerald-500" /> Recent Activity Log
                            </h3>
                            <div className="space-y-4">
                                {projects.slice(0, 5).map((project, i) => (
                                    <div key={i} className="relative pl-6 pb-6 last:pb-0 border-l border-slate-200 dark:border-slate-700">
                                        <div className="absolute top-0 left-0 -ml-[5px] w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">{project.lastActivity}</div>
                                        <div className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase italic truncate">{project.name}: Status Sync</div>
                                        <p className="text-[9px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-tight mt-1 truncate">Synchronized by {project.manager.name}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Right: Operational Grid */}
                    <div className="lg:col-span-2 space-y-8">
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[3rem] shadow-2xl overflow-hidden">
                            <header className="p-8 border-b border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-2xl">
                                        <Layers size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Fiscal Performance Registry</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic italic">Budget vs. Actual Capital Deployment</p>
                                    </div>
                                </div>
                            </header>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/50 dark:bg-slate-900/50">
                                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700">Operation Objective</th>
                                            <th className="p-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700">Budget (ETB)</th>
                                            <th className="p-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700">Actual (ETB)</th>
                                            <th className="p-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest italic border-b border-slate-100 dark:border-slate-700">Variance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 font-mono">
                                        {projects.map((project, idx) => {
                                            const variance = project.budget - project.actualCost;
                                            return (
                                                <motion.tr
                                                    key={project.id}
                                                    initial={{ opacity: 0, x: 10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
                                                >
                                                    <td className="p-6">
                                                        <Link to={`/projects/${project.id}/details`} className="font-black text-slate-800 dark:text-slate-200 uppercase italic tracking-tight text-xs hover:text-blue-500 transition-all">
                                                            {project.name}
                                                        </Link>
                                                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic mt-1">{project.department}</div>
                                                    </td>
                                                    <td className="p-6 text-right text-xs font-black text-slate-700 dark:text-slate-300">
                                                        {project.budget.toLocaleString()}
                                                    </td>
                                                    <td className="p-6 text-right text-xs font-black text-slate-700 dark:text-slate-300">
                                                        {project.actualCost.toLocaleString()}
                                                    </td>
                                                    <td className={`p-6 text-right text-xs font-black italic ${variance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                        {variance >= 0 ? '+' : ''}{variance.toLocaleString()}
                                                    </td>
                                                </motion.tr>
                                            );
                                        })}
                                        <tr className="bg-slate-900 text-white border-t-4 border-indigo-600/50 shadow-2xl">
                                            <td className="p-8 text-sm font-black uppercase italic tracking-widest">Aggregate Totals</td>
                                            <td className="p-8 text-right text-sm font-black font-mono italic">{overallSummary.totalBudget.toLocaleString()}</td>
                                            <td className="p-8 text-right text-sm font-black font-mono italic">{overallSummary.totalActualCost.toLocaleString()}</td>
                                            <td className={`p-8 text-right text-sm font-black font-mono italic ${overallSummary.overallVariance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {overallSummary.overallVariance >= 0 ? '+' : ''}{overallSummary.overallVariance.toLocaleString()}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                            <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                                <div className="space-y-4 text-center md:text-left">
                                    <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-3xl w-fit mx-auto md:mx-0">
                                        <Target size={32} />
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Operational Maturity</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] italic max-w-sm">Calculated consensus of progress vectors across all active mission segments.</p>
                                </div>
                                <div className="relative w-48 h-48 flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle
                                            cx="96" cy="96" r="80"
                                            fill="none" stroke="currentColor" strokeWidth="12"
                                            className="text-slate-100 dark:text-slate-900/50"
                                        />
                                        <motion.circle
                                            initial={{ strokeDashoffset: 502 }}
                                            animate={{ strokeDashoffset: 502 - (502 * overallSummary.averageProgress) / 100 }}
                                            transition={{ duration: 2, ease: "easeOut" }}
                                            cx="96" cy="96" r="80"
                                            fill="none" stroke="currentColor" strokeWidth="12"
                                            strokeDasharray="502"
                                            className="text-indigo-600"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-4xl font-black text-slate-900 dark:text-white font-mono italic">{overallSummary.averageProgress}%</span>
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">Grid Consensus</span>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                <footer className="mt-16 flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-8">
                    <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                        <Sparkles size={14} className="text-yellow-400" /> Data Coherence Verified: Intelligence Phase Secure
                    </div>
                    <div className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">Deployment Intelligence v1.12.0-XT</div>
                </footer>
            </main>
        </div>
    );
};

export default ProjectReportsPage;
