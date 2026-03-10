import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ClipboardList,
    Plus,
    Edit,
    Eye,
    Search,
    Filter,
    CheckCircle,
    User as UserIcon,
    ListChecks,
    Trash2,
    AlertCircle,
    Users,
    Calendar,
    DollarSign,
    Briefcase,
    Building2,
    TrendingUp,
    Clock,
    ArrowRight,
    ChevronRight,
    Sparkles,
    Activity as ActivityIcon
} from 'lucide-react';
import { useProjects } from './hooks/useProject';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const ProjectListPage = () => {
    const navigate = useNavigate();
    const { data: projectsData, isLoading: loading, isError, error: projectsError } = useProjects();

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDepartment, setFilterDepartment] = useState('all');
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        if (!projectsData) return;
        const raw = Array.isArray(projectsData) ? projectsData : (projectsData.data || projectsData);
        const normalize = (p) => ({
            id: p.project_id || p.projectId || p.id,
            name: p.name || '',
            type: p.type || '',
            customer: p.customer_name || p.lead_name || p.customer || '',
            description: p.description || '',
            startDate: p.start_date ? p.start_date.slice(0, 10) : (p.startDate || ''),
            endDate: p.due_date ? p.due_date.slice(0, 10) : (p.endDate || ''),
            status: p.status || 'Active',
            manager: { id: p.manager_id || (p.manager && p.manager.id) || '', name: p.manager_name || (p.manager && p.manager.name) || '' },
            department: p.department || '',
            budget: Number(p.budget) || 0,
            progress: Number(p.progress) || 0,
        });

        try {
            const normalized = (raw || []).map(normalize);
            setProjects(normalized);
        } catch (e) {
            setProjects([]);
        }
    }, [projectsData]);

    const filteredProjects = useMemo(() => {
        return projects.filter(project => {
            const matchesSearch = searchTerm.trim() === '' ||
                project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                project.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                project.manager?.name?.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = filterStatus === 'all' || project.status === filterStatus;
            const matchesDepartment = filterDepartment === 'all' || project.department === filterDepartment;

            return matchesSearch && matchesStatus && matchesDepartment;
        }).sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }, [projects, searchTerm, filterStatus, filterDepartment]);

    const statusThemes = {
        'Active': 'text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.2)]',
        'Completed': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
        'On Hold': 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
        'Canceled': 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
    };

    const stats = useMemo(() => ({
        total: projects.length,
        active: projects.filter(p => p.status === 'Active').length,
        completed: projects.filter(p => p.status === 'Completed').length,
        budget: projects.reduce((sum, p) => sum + p.budget, 0),
    }), [projects]);

    const departments = ['Marketing', 'HR', 'IT', 'Finance', 'Operations'];

    if (loading) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
            <div className="relative w-24 h-24 mb-6">
                <LoadingSpinner size="lg" className="text-blue-500" />
                <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
            </div>
            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Syncing Project Pipeline...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
            {/* Background Dynamics */}
            <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-100/40 via-blue-50/20 to-transparent dark:from-blue-900/10 dark:via-transparent dark:to-transparent pointer-events-none z-0"></div>
            <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] rounded-full bg-blue-400/5 blur-[120px] pointer-events-none z-0"></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-7xl">

                {/* Header Section */}
                <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                    <div className="flex items-center gap-6">
                        <motion.div
                            initial={{ rotate: -15, scale: 0.8 }}
                            animate={{ rotate: 0, scale: 1 }}
                            className="p-4 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-2xl shadow-blue-500/20 text-white ring-4 ring-blue-500/10"
                        >
                            <ClipboardList size={32} strokeWidth={2.5} />
                        </motion.div>
                        <div>
                            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-2">
                                Project <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">Nexus</span>
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest italic border border-blue-200 dark:border-blue-800/50">
                                    Strategic Operations
                                </span>
                                <ChevronRight size={12} className="text-slate-300" />
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic flex items-center gap-1">
                                    <ActivityIcon size={10} className="text-emerald-500" /> Delivery Engine Active
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                        <div className="relative w-full sm:w-80 group">
                            <Search className="absolute inset-y-0 left-4 my-auto w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search Mission Data..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-bold italic text-sm"
                            />
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.05, translateY: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/projects/new')}
                            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase text-xs tracking-widest italic shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3"
                        >
                            <Plus size={18} /> Initiate Project
                        </motion.button>
                    </div>
                </header>

                {/* KPI Hub */}
                <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                    {[
                        { label: 'Total Missions', value: stats.total, icon: Briefcase, color: 'blue' },
                        { label: 'Active Pipeline', value: stats.active, icon: Clock, color: 'indigo' },
                        { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'emerald' },
                        { label: 'Cumulative Budget', value: `ETB ${(stats.budget / 1000).toFixed(0)}K`, icon: DollarSign, color: 'purple' },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * i }}
                            className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/50 dark:border-slate-700 p-5 rounded-3xl shadow-lg border-b-4"
                            style={{ borderBottomColor: `var(--tw-color-${stat.color}-500)` }}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <stat.icon size={18} className={`text-${stat.color}-500 opacity-60`} />
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{stat.label}</span>
                            </div>
                            <div className="text-2xl font-black text-slate-800 dark:text-white font-mono">{stat.value}</div>
                        </motion.div>
                    ))}
                </section>

                {/* Filters Row */}
                <div className="flex flex-wrap items-center gap-4 mb-10 bg-white/20 dark:bg-slate-800/20 backdrop-blur-md p-4 rounded-[2rem] border border-white/40 dark:border-slate-700/40">
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/40 dark:bg-slate-800/40 rounded-xl border border-white/60 dark:border-slate-700/60 shadow-sm">
                        <Filter size={14} className="text-slate-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Filters:</span>
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white dark:border-slate-700 text-xs font-bold italic focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    >
                        <option value="all">All Statuses</option>
                        {Object.keys(statusThemes).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select
                        value={filterDepartment}
                        onChange={(e) => setFilterDepartment(e.target.value)}
                        className="px-4 py-2 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-white dark:border-slate-700 text-xs font-bold italic focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    >
                        <option value="all">All Departments</option>
                        {departments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>

                {/* Project Registry Grid */}
                {filteredProjects.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-24 bg-white/30 dark:bg-slate-800/20 backdrop-blur-xl rounded-[3rem] border border-dashed border-slate-300 dark:border-slate-700 text-center"
                    >
                        <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 dark:bg-slate-700 rounded-3xl flex items-center justify-center opacity-40">
                            <Search size={32} />
                        </div>
                        <h3 className="text-xl font-black text-slate-300 dark:text-slate-600 uppercase italic tracking-widest">No Projects Found</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-2 italic">Refine your search parameters or synchronize registry</p>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        <AnimatePresence>
                            {filteredProjects.map((project, idx) => (
                                <motion.div
                                    key={project.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    whileHover={{ y: -8 }}
                                    className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[2.5rem] shadow-2xl group flex flex-col h-full"
                                >
                                    <div className="p-8 pb-0 flex-1">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="px-3 py-1 bg-blue-500/10 rounded-lg border border-blue-500/20 font-mono text-[10px] font-black text-blue-600">
                                                ID: {project.id}
                                            </div>
                                            <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest italic border ${statusThemes[project.status] || 'text-slate-400 border-slate-200'}`}>
                                                {project.status}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tight leading-7 group-hover:text-blue-500 transition-colors mb-2">
                                            {project.name}
                                        </h3>
                                        <div className="flex items-center gap-2 mb-6">
                                            <div className="p-1 px-2 bg-slate-100 dark:bg-slate-900/50 rounded-md text-[9px] font-bold text-slate-500 uppercase tracking-widest border border-slate-200 dark:border-slate-700">
                                                {project.type}
                                            </div>
                                            <span className="text-slate-300">/</span>
                                            <span className="text-[10px] font-black text-slate-400 uppercase italic tracking-wider truncate">
                                                {project.customer}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6 mb-8">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
                                                    <UserIcon size={12} className="text-indigo-500" /> Manager
                                                </div>
                                                <div className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase truncate">{project.manager.name}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
                                                    <Calendar size={12} className="text-rose-500" /> Due Date
                                                </div>
                                                <div className="text-xs font-black text-slate-700 dark:text-slate-300 font-mono">{project.endDate}</div>
                                            </div>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="mb-8">
                                            <div className="flex justify-between items-end mb-2">
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Mission Progress</span>
                                                <span className="text-xs font-black text-blue-500 font-mono">{project.progress}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-900/50 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${project.progress}%` }}
                                                    transition={{ duration: 1, delay: 0.5 }}
                                                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Footer Actions */}
                                    <div className="p-6 pt-0 mt-auto border-t border-slate-100/50 dark:border-slate-700/30">
                                        <div className="flex justify-between items-center mt-6">
                                            <div className="flex flex-col">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] italic mb-0.5">Project Budget</span>
                                                <span className="text-sm font-black text-slate-800 dark:text-emerald-400 font-mono italic">ETB {project.budget.toLocaleString()}</span>
                                            </div>
                                            <div className="flex gap-2">
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => navigate(`/projects/${project.id}/details`)}
                                                    className="p-3 bg-blue-500/10 text-blue-600 border border-blue-500/20 rounded-xl hover:bg-blue-600 hover:text-white shadow-lg transition-all"
                                                >
                                                    <Eye size={16} />
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => navigate(`/projects/${project.id}/edit`)}
                                                    className="p-3 bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 rounded-xl hover:bg-indigo-600 hover:text-white shadow-lg transition-all"
                                                >
                                                    <Edit size={16} />
                                                </motion.button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                <footer className="mt-16 flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-8">
                    <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                        <Sparkles size={14} className="text-yellow-400" /> Registry Synced: {filteredProjects.length} Targets Visualized
                    </div>
                    <div className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">Deployment Grid v1.12.0-XT</div>
                </footer>
            </main>
        </div>
    );
};

export default ProjectListPage;