import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    GitMerge, UserPlus, Calendar, AlertCircle,
    ChevronDown, ChevronRight, Briefcase, Network,
    Save, X, Info
} from 'lucide-react';
import {
    useHierarchy,
    useReportingChains,
    useAddReportingChain,
    useUpdateReportingChain,
    useDepartments
} from '../hooks/useDepartments';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import Card from '../../../components/ui/Card';

export default function OrgStructure() {
    const { data: hierarchyRes, isLoading: loadingHierarchy } = useHierarchy();
    const { data: chainsRes, isLoading: loadingChains } = useReportingChains();
    const { data: deptsRes } = useDepartments();
    const addChain = useAddReportingChain();
    const updateChain = useUpdateReportingChain();

    const hierarchy = hierarchyRes?.data || [];
    const chains = chainsRes?.data || [];
    const departments = deptsRes?.data || [];

    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        job_level_id: '',
        reports_to_job_level_id: '',
        effective_from: new Date().toISOString().split('T')[0],
        effective_to: ''
    });
    const [error, setError] = useState(null);

    // Helper to get all job levels from all departments
    const allJobLevels = departments.reduce((acc, dept) => {
        if (dept.jobs) {
            dept.jobs.forEach(job => {
                if (job.levels) {
                    job.levels.forEach(level => {
                        acc.push({
                            value: level.level_id,
                            label: `${level.level_name} (${job.title} - ${dept.name})`,
                            deptName: dept.name,
                            jobTitle: job.title
                        });
                    });
                }
            });
        }
        return acc;
    }, []);

    const handleAddChain = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            await addChain.mutateAsync(formData);
            setShowAddForm(false);
            setFormData({
                job_level_id: '',
                reports_to_job_level_id: '',
                effective_from: new Date().toISOString().split('T')[0],
                effective_to: ''
            });
        } catch (err) {
            setError(err.message || 'Failed to establish reporting chain.');
        }
    };

    const renderHierarchyNode = (levelId, depth = 0) => {
        const node = hierarchy.find(h => h.level_id === levelId);
        if (!node) return null;

        const children = hierarchy.filter(h => h.reports_to === levelId);

        return (
            <div key={levelId} className="ml-8 mt-4">
                <div className="flex items-center gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                        <Briefcase size={16} />
                    </div>
                    <div>
                        <p className="text-sm font-black text-slate-900 dark:text-white">{node.level_name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{node.level_id}</p>
                    </div>
                </div>

                {children.length > 0 && (
                    <div className="relative pt-2">
                        <div className="absolute left-[-1.5rem] top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-800"></div>
                        {children.map(child => (
                            <div key={child.level_id} className="relative">
                                <div className="absolute left-[-1.5rem] top-6 w-6 h-px bg-slate-200 dark:bg-slate-800"></div>
                                {renderHierarchyNode(child.level_id, depth + 1)}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const roots = hierarchy.filter(h => !h.reports_to);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-8 bg-slate-900 rounded-3xl text-white shadow-2xl">
                <div className="space-y-1">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                        <Network className="text-blue-400" />
                        Reporting <span className="text-blue-400">Architecture</span>
                    </h2>
                    <p className="text-slate-400 text-sm font-medium">Configure enterprise reporting lines and hierarchy constraints.</p>
                </div>

                <Button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="bg-white text-slate-950 hover:bg-blue-50 border-0 font-black px-6"
                >
                    {showAddForm ? <X size={18} className="mr-2" /> : <GitMerge size={18} className="mr-2" />}
                    {showAddForm ? 'Cancel Operation' : 'Establish Chain'}
                </Button>
            </div>

            <AnimatePresence>
                {showAddForm && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <Card className="p-8 border-2 border-dashed border-blue-500/20 bg-blue-50/10 dark:bg-blue-900/5">
                            <form onSubmit={handleAddChain} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Select
                                        label="Subject Job Level"
                                        value={formData.job_level_id}
                                        onChange={e => setFormData({ ...formData, job_level_id: e.target.value })}
                                        options={allJobLevels}
                                        required
                                    />
                                    <Select
                                        label="Reporting To (Manager Level)"
                                        value={formData.reports_to_job_level_id}
                                        onChange={e => setFormData({ ...formData, reports_to_job_level_id: e.target.value })}
                                        options={allJobLevels}
                                        required
                                    />
                                    <Input
                                        type="date"
                                        label="Effective From"
                                        value={formData.effective_from}
                                        onChange={e => setFormData({ ...formData, effective_from: e.target.value })}
                                        required
                                    />
                                    <Input
                                        type="date"
                                        label="Effective To (Optional)"
                                        value={formData.effective_to}
                                        onChange={e => setFormData({ ...formData, effective_to: e.target.value })}
                                    />
                                </div>

                                {error && (
                                    <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-sm font-bold animate-shake">
                                        <AlertCircle size={18} />
                                        {error}
                                    </div>
                                )}

                                <div className="flex justify-end gap-3">
                                    <Button type="submit" disabled={addChain.isLoading} className="bg-blue-600 hover:bg-blue-700 text-white border-0 px-8">
                                        {addChain.isLoading ? 'Processing Access...' : 'Commit Reporting Chain'}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Hierarchy Visualizer */}
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2 px-2">
                        <Info size={12} className="text-blue-500" /> Organizational Tree
                    </h3>
                    <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-100 dark:border-slate-800 shadow-xl overflow-x-auto min-h-[400px]">
                        {loadingHierarchy ? (
                            <div className="h-full flex flex-col items-center justify-center gap-4 py-20">
                                <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Rendering Tree...</span>
                            </div>
                        ) : roots.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center gap-4 py-20 text-center opacity-50">
                                <Network size={40} className="text-slate-300" />
                                <p className="text-sm font-bold text-slate-400 max-w-xs uppercase">No active reporting structure detected. Establish chains to begin.</p>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {roots.map(root => (
                                    <div key={root.level_id} className="relative first:mt-0">
                                        <div className="flex items-center gap-3 p-4 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-500/30 w-fit">
                                            <Briefcase size={18} />
                                            <div>
                                                <p className="text-sm font-black uppercase tracking-tight">{root.level_name}</p>
                                                <p className="text-[10px] font-bold opacity-60">ROOT ENTITY</p>
                                            </div>
                                        </div>
                                        {hierarchy.filter(h => h.reports_to === root.level_id).map(child => (
                                            <div key={child.level_id} className="relative">
                                                <div className="absolute left-[1.5rem] top-0 w-px h-6 bg-slate-200 dark:bg-slate-800"></div>
                                                <div className="absolute left-[1.5rem] top-6 w-6 h-px bg-slate-200 dark:bg-slate-800"></div>
                                                {renderHierarchyNode(child.level_id)}
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Change History / Auditor Log */}
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2 px-2">
                        Chain History & Audit Log
                    </h3>
                    <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
                        <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
                            {chains.length === 0 ? (
                                <div className="p-20 text-center opacity-30">
                                    <Calendar size={40} className="mx-auto mb-4" />
                                    <p className="text-xs font-black uppercase tracking-widest">No historical data records</p>
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 z-20">
                                        <tr>
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 dark:border-slate-800">Entity Path</th>
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 dark:border-slate-800">Reporting Range</th>
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 dark:border-slate-800 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                                        {chains.map(chain => {
                                            const isActive = !chain.effective_to || new Date(chain.effective_to) >= new Date();
                                            return (
                                                <tr key={chain.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                                    <td className="px-6 py-5">
                                                        <p className="text-sm font-black text-slate-800 dark:text-white leading-tight">{chain.job_level_name}</p>
                                                        <p className="text-[10px] font-bold text-blue-500 uppercase flex items-center gap-1 mt-1">
                                                            <ChevronRight size={10} /> {chain.reports_to_name}
                                                        </p>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[11px] font-medium text-slate-500">{new Date(chain.effective_from).toLocaleDateString()}</span>
                                                            <ArrowRight size={10} className="text-slate-300" />
                                                            <span className="text-[11px] font-medium text-slate-500">
                                                                {chain.effective_to ? new Date(chain.effective_to).toLocaleDateString() : 'Present'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-right">
                                                        <span className={`inline-flex px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-100 text-slate-500'
                                                            }`}>
                                                            {isActive ? 'Active' : 'Archived'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const ArrowRight = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M5 12h14m-7-7 7 7-7 7" />
    </svg>
);
