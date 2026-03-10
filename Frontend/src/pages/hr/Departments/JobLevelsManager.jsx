import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    TrendingUp, Plus, Edit2, Trash2, Save, X, DollarSign,
    Award, Target, ChevronDown, Sparkles, Zap, ArrowRight
} from 'lucide-react';
import { useJobLevels, useCreateJobLevel, useUpdateJobLevel, useDeleteJobLevel } from '../hooks/useDepartments';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import MessageModal from '../../../components/ui/MessageModal';

export default function JobLevelsManager({ departmentId, jobId, jobTitle }) {
    const { data: levelsData, isLoading } = useJobLevels(departmentId, jobId);
    const levels = levelsData?.data || [];

    const createLevel = useCreateJobLevel();
    const updateLevel = useUpdateJobLevel();
    const deleteLevel = useDeleteJobLevel();

    const [editingLevel, setEditingLevel] = useState(null);
    const [isAdding, setIsAdding] = useState(false);
    const [toDelete, setToDelete] = useState(null);

    const [formData, setFormData] = useState({
        level_name: '',
        level_order: levels.length + 1,
        promotion_condition: '',
        min_salary: '',
        max_salary: ''
    });

    const resetForm = () => {
        setFormData({
            level_name: '',
            level_order: levels.length + 1,
            promotion_condition: '',
            min_salary: '',
            max_salary: ''
        });
        setIsAdding(false);
        setEditingLevel(null);
    };

    const handleAdd = () => {
        setFormData({
            level_name: '',
            level_order: levels.length + 1,
            promotion_condition: '',
            min_salary: '',
            max_salary: ''
        });
        setIsAdding(true);
    };

    const handleEdit = (level) => {
        setFormData({
            level_name: level.level_name,
            level_order: level.level_order,
            promotion_condition: level.promotion_condition || '',
            min_salary: level.min_salary || '',
            max_salary: level.max_salary || ''
        });
        setEditingLevel(level.level_id);
    };

    const handleSave = () => {
        const mutation = editingLevel ? updateLevel : createLevel;
        mutation.mutate({
            departmentId,
            jobId,
            levelId: editingLevel, // only used for update
            data: formData
        }, {
            onSuccess: () => resetForm()
        });
    };

    const formatSalary = (val) => {
        if (!val) return '0';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(val);
    };

    return (
        <div className="space-y-6 max-h-[70vh] overflow-y-auto px-1 custom-scrollbar">
            {/* Context Header */}
            <div className="flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 pb-4 z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg">
                        <TrendingUp className="text-indigo-600 dark:text-indigo-400" size={20} />
                    </div>
                    <div>
                        <h4 className="font-black text-slate-900 dark:text-white leading-tight">Career Track</h4>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">{jobTitle}</p>
                    </div>
                </div>
                {!isAdding && !editingLevel && (
                    <Button
                        onClick={handleAdd}
                        className="bg-slate-900 dark:bg-blue-600 hover:scale-105 text-white text-xs font-black py-2 px-4 shadow-xl"
                    >
                        <Plus size={14} className="mr-1" />
                        NEW LEVEL
                    </Button>
                )}
            </div>

            {/* Form Container */}
            <AnimatePresence mode="wait">
                {(isAdding || editingLevel) && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="bg-white dark:bg-slate-800 border-2 border-indigo-100 dark:border-indigo-900/30 rounded-3xl p-6 shadow-2xl shadow-indigo-500/10"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <span className="flex items-center gap-2 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
                                <Zap size={14} />
                                Configuration Mode
                            </span>
                            <button onClick={resetForm} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
                                <X size={18} className="text-slate-400" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                            <div className="md:col-span-8">
                                <Input
                                    label="Level Designation"
                                    value={formData.level_name}
                                    onChange={(e) => setFormData({ ...formData, level_name: e.target.value })}
                                    placeholder="e.g., Staff Engineer"
                                />
                            </div>
                            <div className="md:col-span-4">
                                <Input
                                    label="Track Order"
                                    type="number"
                                    value={formData.level_order}
                                    onChange={(e) => setFormData({ ...formData, level_order: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="md:col-span-6">
                                <Input
                                    label="Min Base Pay ($)"
                                    type="number"
                                    value={formData.min_salary}
                                    onChange={(e) => setFormData({ ...formData, min_salary: e.target.value })}
                                    placeholder="75000"
                                />
                            </div>
                            <div className="md:col-span-6">
                                <Input
                                    label="Max Base Pay ($)"
                                    type="number"
                                    value={formData.max_salary}
                                    onChange={(e) => setFormData({ ...formData, max_salary: e.target.value })}
                                    placeholder="110000"
                                />
                            </div>
                            <div className="md:col-span-12">
                                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                                    Promotion Requirements
                                </label>
                                <textarea
                                    value={formData.promotion_condition}
                                    onChange={(e) => setFormData({ ...formData, promotion_condition: e.target.value })}
                                    placeholder="Outline what is required to reach this level..."
                                    rows="3"
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <Button variant="ghost" onClick={resetForm} className="font-bold">Cancel</Button>
                            <Button
                                onClick={handleSave}
                                disabled={!formData.level_name}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-8 shadow-lg shadow-indigo-500/20"
                            >
                                <Save size={16} className="mr-2" />
                                {editingLevel ? 'Update Track' : 'Add to Track'}
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* List View */}
            <div className="relative space-y-4 pb-10">
                {levels.length > 1 && (
                    <div className="absolute left-8 top-10 bottom-10 w-0.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-purple-500 opacity-20 hidden md:block" />
                )}

                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2].map(n => <div key={n} className="h-24 bg-slate-50 dark:bg-slate-800 animate-pulse rounded-3xl" />)}
                    </div>
                ) : (
                    levels.map((level, index) => (
                        <motion.div
                            key={level.level_id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-none transition-all"
                        >
                            <div className="flex flex-col md:flex-row md:items-center gap-6">
                                {/* Level Badge */}
                                <div className="flex-shrink-0 flex items-center justify-center w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 shadow-xl text-indigo-600 dark:text-indigo-400 font-black text-xl border border-slate-100 dark:border-slate-800">
                                    L{level.level_order}
                                </div>

                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h5 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                                            {level.level_name}
                                            {index === levels.length - 1 && (
                                                <span className="text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full uppercase tracking-tighter">Terminal Level</span>
                                            )}
                                        </h5>
                                        
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                                            <button onClick={() => handleEdit(level)} className="p-2 text-slate-400 hover:text-blue-500 transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => setToDelete(level.level_id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </div>

                                    {/* Salary Band Visualization */}
                                    <div className="flex flex-wrap items-center gap-4">
                                        <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/30 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                                            <DollarSign size={12} className="text-emerald-600" />
                                            <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">
                                                {formatSalary(level.min_salary)} — {formatSalary(level.max_salary)}
                                            </span>
                                        </div>
                                        
                                        {level.promotion_condition && (
                                            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium italic">
                                                <Target size={12} />
                                                Requirement defined
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Collapsible Requirements Section */}
                            {level.promotion_condition && (
                                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/50">
                                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                                        <ArrowRight size={10} className="text-indigo-500" /> Progression Criteria
                                    </p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                        {level.promotion_condition}
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    ))
                )}
            </div>

            {/* Modals remain the same but use the new Button styles */}
            <MessageModal
                isOpen={!!toDelete}
                onClose={() => setToDelete(null)}
                title="Deconstruct Level"
            >
                <div className="space-y-6">
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                        Are you sure you want to remove this level? This might disrupt the progression order for existing employees in this track.
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={() => setToDelete(null)}>Keep Level</Button>
                        <Button variant="danger" onClick={() => {
                            deleteLevel.mutate({ departmentId, jobId, levelId: toDelete }, { onSuccess: () => setToDelete(null) });
                        }} className="bg-red-600 text-white font-bold">
                            Delete Permanently
                        </Button>
                    </div>
                </div>
            </MessageModal>
        </div>
    );
}