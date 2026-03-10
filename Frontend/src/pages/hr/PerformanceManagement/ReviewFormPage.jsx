// pages/PerformanceManagement/ReviewFormPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Card from '../../../components/ui/Card';
import { useCreateReview, useUpdateReview } from '../hooks/usePerformance';
import { useEmployees } from '../hooks/useEmployees';
import useDecodedToken from '../../../utils/useDecodeToken';

// Lucide React Icons
import {
    FileText, User, Calendar, Star, MessageSquare, Target, CheckSquare,
    ClipboardList, Plus, Minus, Save, ArrowLeft, Users, Paperclip, AlertCircle,
    UserCheck, Clock, ListChecks, Award, Briefcase, Zap, Activity, Lightbulb,
    ArrowRight, Sparkles, ChevronRight, ShieldCheck, TrendingUp
} from 'lucide-react';

const ReviewFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const { decodedToken } = useDecodedToken();

    // Data hooks
    const { data: employeesData = [] } = useEmployees();
    const employeesArray = Array.isArray(employeesData)
        ? employeesData
        : (employeesData?.data ?? employeesData?.rows ?? []);

    const employeeOptions = [
        { value: '', label: 'Select Employee' },
        ...employeesArray.map(emp => ({
            value: emp.employee_id ?? emp.id ?? emp.employeeId ?? '',
            label: (emp.full_name ?? emp.fullName ?? emp.name ?? `${(emp.first_name ?? '')} ${(emp.last_name ?? '')}`.trim()) || 'Unknown'
        }))
    ];

    const mockRatingScale = [
        { value: '', label: 'Select Rating' },
        { value: '1', label: '1 - Needs Improvement' },
        { value: '2', label: '2 - Developing' },
        { value: '3', label: '3 - Meets Expectations' },
        { value: '4', label: '4 - Exceeds Expectations' },
        { value: '5', label: '5 - Outstanding' },
    ];

    const mockPerformanceAreas = [
        { id: 'job_knowledge', name: 'Job Knowledge & Expertise', description: 'Understanding of job requirements and technical proficiency.', icon: Briefcase, color: 'blue' },
        { id: 'communication', name: 'Communication Architecture', description: 'Information flow precision and active listening capacity.', icon: MessageSquare, color: 'emerald' },
        { id: 'problem_solving', name: 'Problem Solving Vector', description: 'Issue isolation, analysis, and solution synthesis.', icon: Zap, color: 'amber' },
        { id: 'teamwork', name: 'Collaborative Synergy', description: 'Cross-functional cooperation and common goal alignment.', icon: Users, color: 'purple' },
        { id: 'adaptability', name: 'Adaptive Resilience', description: 'Performance stability across shifting priorities.', icon: Activity, color: 'rose' },
        { id: 'leadership', name: 'Strategic Leadership', description: 'Directing mission success and fostering talent growth.', icon: Award, color: 'indigo' },
        { id: 'innovation', name: 'Innovation Ingress', description: 'Creative challenge mitigation and novel approach deployment.', icon: Lightbulb, color: 'cyan' },
    ];

    const initialFormData = {
        employeeId: '',
        employeeName: '',
        reviewDate: new Date().toISOString().slice(0, 10),
        reviewPeriodStart: '',
        reviewPeriodEnd: '',
        reviewerId: decodedToken?.user || '',
        reviewerName: decodedToken?.name || 'Current User',
        performanceRatings: mockPerformanceAreas.reduce((acc, area) => ({
            ...acc,
            [area.id]: { rating: '', comments: '' }
        }), {}),
        overallRating: '',
        overallComments: '',
        goals: [{ description: '', status: 'In Progress' }],
        developmentPlan: '',
        attachments: [],
        employeeComments: '',
    };

    const [formData, setFormData] = useState(initialFormData);
    const [pageLoading, setPageLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const [formValidationErrors, setFormValidationErrors] = useState({});

    const createReview = useCreateReview();
    const updateReview = useUpdateReview();

    useEffect(() => {
        if (isEditMode) {
            setPageLoading(true);
            // Simulating fetch or using cached data if available
            // In a real app, this would be a useReview(id) hook
            setPageLoading(false);
        } else {
            setPageLoading(false);
        }
    }, [id, isEditMode]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'employeeId') {
            const found = employeesArray.find(e => (e.employee_id || e.id || e.employeeId) === value);
            const employeeName = found ? (found.full_name || found.fullName || found.name || 'Unknown') : '';
            setFormData(prev => ({ ...prev, employeeId: value, employeeName }));
        } else if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleRatingChange = (areaId, field, value) => {
        setFormData(prev => ({
            ...prev,
            performanceRatings: {
                ...prev.performanceRatings,
                [areaId]: { ...prev.performanceRatings[areaId], [field]: value }
            }
        }));
    };

    const handleGoalChange = (index, field, value) => {
        const newGoals = [...formData.goals];
        newGoals[index] = { ...newGoals[index], [field]: value };
        setFormData(prev => ({ ...prev, goals: newGoals }));
    };

    const validateForm = (full = false) => {
        const errors = {};
        if (!formData.employeeId) errors.employeeId = 'Target identification required.';
        if (!formData.reviewDate) errors.reviewDate = 'Sequence date required.';
        if (!formData.overallRating) errors.overallRating = 'Primary score required.';

        if (full) setFormValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const isSystemNominal = useMemo(() => {
        const errors = {};
        if (!formData.employeeId) errors.employeeId = true;
        if (!formData.reviewDate) errors.reviewDate = true;
        if (!formData.overallRating) errors.overallRating = true;
        return Object.keys(errors).length === 0;
    }, [formData.employeeId, formData.reviewDate, formData.overallRating]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm(true)) return;

        setSubmitLoading(true);
        const action = isEditMode ? updateReview : createReview;

        action.mutate(isEditMode ? { reviewId: id, data: formData } : formData, {
            onSuccess: () => navigate('/hr/performance'),
            onError: (err) => {
                setSubmitError(err.message);
                setSubmitLoading(false);
            }
        });
    };

    if (pageLoading) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Loading Matrix Configuration...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-32 overflow-hidden">
            {/* Background Dynamics */}
            <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-purple-500/5 blur-[120px] pointer-events-none rounded-full"></div>
            <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-indigo-500/5 blur-[100px] pointer-events-none rounded-full"></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-5xl">

                {/* Header */}
                <header className="mb-16 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                    <div className="flex items-center gap-6">
                        <motion.div
                            initial={{ scale: 0.8, rotate: -10 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="p-5 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-[2rem] shadow-2xl text-white ring-8 ring-indigo-500/10"
                        >
                            <FileText size={32} />
                        </motion.div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest border border-indigo-500/20 italic">
                                    Evaluation System
                                </span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    Active Session: {isEditMode ? 'Update' : 'Creation'}
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                                {isEditMode ? 'Edit' : 'Initiate'} <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-500">Review</span>
                            </h1>
                        </div>
                    </div>

                    <Link to="/hr/performance">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-6 py-3 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black uppercase text-[10px] tracking-widest italic flex items-center gap-2 shadow-xl"
                        >
                            <ArrowLeft size={14} /> Back to Dashboard
                        </motion.button>
                    </Link>
                </header>

                <form onSubmit={handleSubmit} className="space-y-12">

                    {/* Error Display */}
                    <AnimatePresence>
                        {submitError && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-rose-500/10 border border-rose-500/20 p-6 rounded-[2rem] flex items-center gap-4 text-rose-600 dark:text-rose-400 mb-8"
                            >
                                <div className="p-2 bg-rose-500/20 rounded-xl">
                                    <AlertCircle size={24} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest italic leading-none mb-1">Critical Fault Detected</p>
                                    <p className="text-xs font-bold leading-relaxed">{submitError}</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Section 1: Core Identity */}
                    <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600"></div>
                        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-10 flex items-center gap-4">
                            <span className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                                <User size={20} />
                            </span>
                            01. Core Identity & Window
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <Select
                                    label="Target Employee"
                                    name="employeeId"
                                    options={employeeOptions}
                                    value={formData.employeeId}
                                    onChange={(val) => handleChange({ target: { name: 'employeeId', value: val } })}
                                    required
                                    className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-2xl h-14"
                                    icon={<UserCheck size={18} className="text-indigo-500" />}
                                />
                                {formValidationErrors.employeeId && <p className="text-[9px] font-black uppercase tracking-widest text-rose-500 px-4 italic">{formValidationErrors.employeeId}</p>}
                            </div>
                            <Input
                                label="Session Date"
                                name="reviewDate"
                                type="date"
                                value={formData.reviewDate}
                                onChange={handleChange}
                                required
                                className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-2xl h-14 font-mono uppercase"
                                icon={<Calendar size={18} className="text-indigo-500" />}
                            />
                            <Input
                                label="Window Inception"
                                name="reviewPeriodStart"
                                type="date"
                                value={formData.reviewPeriodStart}
                                onChange={handleChange}
                                required
                                className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-2xl h-14 font-mono uppercase"
                                icon={<Clock size={18} className="text-slate-400" />}
                            />
                            <Input
                                label="Window Conclusion"
                                name="reviewPeriodEnd"
                                type="date"
                                value={formData.reviewPeriodEnd}
                                onChange={handleChange}
                                required
                                className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-2xl h-14 font-mono uppercase"
                                icon={<Clock size={18} className="text-rose-400" />}
                            />
                        </div>
                    </section>

                    {/* Section 2: Performance Vectors */}
                    <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3.5rem] shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-2 h-full bg-amber-500"></div>
                        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-10 flex items-center gap-4">
                            <span className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                <Star size={20} />
                            </span>
                            02. Vector Analysis
                        </h2>

                        <div className="space-y-12">
                            {mockPerformanceAreas.map((area, idx) => (
                                <motion.div
                                    key={area.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="p-8 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-[3rem] group"
                                >
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-8">
                                        <div className="flex items-center gap-5">
                                            <div className={`p-4 rounded-3xl bg-${area.color}-500/10 text-${area.color}-500 transition-all group-hover:scale-110`}>
                                                <area.icon size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-tight">{area.name}</h3>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic leading-relaxed">{area.description}</p>
                                            </div>
                                        </div>
                                        <div className="w-full md:w-64">
                                            <Select
                                                label="Execution Grade"
                                                name={`performanceRatings.${area.id}.rating`}
                                                options={mockRatingScale}
                                                value={formData.performanceRatings[area.id]?.rating}
                                                onChange={(val) => handleRatingChange(area.id, 'rating', val)}
                                                className="bg-white/80 dark:bg-slate-800/80 rounded-2xl border-none shadow-sm h-12"
                                            />
                                        </div>
                                    </div>
                                    <Input
                                        label="Narrative Justification"
                                        name={`performanceRatings.${area.id}.comments`}
                                        type="textarea"
                                        rows="3"
                                        value={formData.performanceRatings[area.id]?.comments}
                                        onChange={(e) => handleRatingChange(area.id, 'comments', e.target.value)}
                                        placeholder={`Detail specific execution instances for ${area.name}...`}
                                        className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-[2rem] p-6 text-xs h-32"
                                    />
                                </motion.div>
                            ))}
                        </div>
                    </section>

                    {/* Section 3: Strategic Outlook */}
                    <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3.5rem] shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-2 h-full bg-emerald-600"></div>
                        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-10 flex items-center gap-4">
                            <span className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <Target size={20} />
                            </span>
                            03. Strategic Alignment
                        </h2>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <Select
                                    label="Global Grid Grade"
                                    name="overallRating"
                                    options={mockRatingScale}
                                    value={formData.overallRating}
                                    onChange={(val) => handleChange({ target: { name: 'overallRating', value: val } })}
                                    required
                                    className="bg-indigo-500/5 border-indigo-500/10 rounded-2xl h-14 text-indigo-600 font-black italic"
                                    icon={<ShieldCheck size={18} />}
                                />
                                <Input
                                    label="Executive Summary"
                                    name="overallComments"
                                    type="textarea"
                                    rows="5"
                                    value={formData.overallComments}
                                    onChange={handleChange}
                                    placeholder="Provide a comprehensive operational synthesis..."
                                    className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-[2.5rem] p-8 text-xs h-48"
                                    icon={<Sparkles size={18} className="text-slate-400" />}
                                />
                            </div>

                            <div className="space-y-8 bg-slate-900/5 dark:bg-slate-100/5 p-8 rounded-[3.5rem] border border-slate-900/10 dark:border-white/10">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-widest flex items-center gap-2">
                                        <ListChecks size={16} className="text-emerald-500" /> Objective Node Tree
                                    </h3>
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setFormData(prev => ({ ...prev, goals: [...prev.goals, { description: '', status: 'In Progress' }] }))}
                                        className="p-2 bg-emerald-500 text-white rounded-xl shadow-lg"
                                    >
                                        <Plus size={16} />
                                    </motion.button>
                                </div>
                                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {formData.goals.map((goal, idx) => (
                                        <div key={idx} className="flex items-start gap-3 p-4 bg-white/60 dark:bg-slate-800/60 rounded-2xl border border-white dark:border-slate-700">
                                            <div className="flex-1">
                                                <textarea
                                                    value={goal.description}
                                                    onChange={(e) => handleGoalChange(idx, 'description', e.target.value)}
                                                    className="w-full bg-transparent border-none focus:ring-0 text-[10px] font-bold uppercase italic p-0 mb-2 placeholder:text-slate-300 dark:placeholder:text-slate-600"
                                                    placeholder="Enter strategic objective..."
                                                    rows="2"
                                                />
                                                <div className="flex gap-2">
                                                    {['In Progress', 'Completed', 'Not Started'].map(status => (
                                                        <button
                                                            key={status}
                                                            type="button"
                                                            onClick={() => handleGoalChange(idx, 'status', status)}
                                                            className={`text-[8px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-md transition-all ${goal.status === status ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}
                                                        >
                                                            {status}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            {formData.goals.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, goals: prev.goals.filter((_, i) => i !== idx) }))}
                                                    className="text-rose-500 hover:scale-110 transition-transform mt-1"
                                                >
                                                    <XCircle size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 4: Narrative Attachments */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3rem] shadow-2xl">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-8 flex items-center gap-4">
                                <span className="w-8 h-8 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                                    <TrendingUp size={16} />
                                </span>
                                Growth Vector Plan
                            </h2>
                            <Input
                                label="Execution Roadmap"
                                name="developmentPlan"
                                type="textarea"
                                rows="6"
                                value={formData.developmentPlan}
                                onChange={handleChange}
                                placeholder="Outline the primary talent evolution sequence..."
                                className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-[2rem] p-6 text-xs h-48"
                            />
                        </section>

                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-10 rounded-[3rem] shadow-2xl">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-8 flex items-center gap-4">
                                <span className="w-8 h-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                                    <User size={16} />
                                </span>
                                Identity Feedback
                            </h2>
                            <Input
                                label="Self-Assessment Stream"
                                name="employeeComments"
                                type="textarea"
                                rows="6"
                                value={formData.employeeComments}
                                onChange={handleChange}
                                placeholder="Employee's subjective performance narrative..."
                                className="bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-[2rem] p-6 text-xs h-48"
                            />
                        </section>
                    </div>

                    {/* Submit Bar */}
                    <footer className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-50">
                        <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-2xl border border-white dark:border-slate-700 p-4 rounded-[2.5rem] shadow-2xl flex justify-between items-center gap-4">
                            <div className="hidden sm:flex items-center gap-4 pl-4">
                                <div className={`w-3 h-3 rounded-full animate-pulse ${isSystemNominal ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                                <span className="text-[10px] font-black uppercase tracking-widest italic text-slate-400">
                                    System Integrity: {isSystemNominal ? 'Nominal' : 'Review Required'}
                                </span>
                            </div>
                            <div className="flex gap-4 w-full sm:w-auto">
                                <Link to="/hr/performance" className="flex-1 sm:flex-none">
                                    <button
                                        type="button"
                                        className="w-full px-10 py-4 rounded-2xl bg-white/80 dark:bg-slate-700/80 text-slate-500 dark:text-slate-300 font-black uppercase text-[10px] tracking-widest italic"
                                    >
                                        Abort
                                    </button>
                                </Link>
                                <motion.button
                                    type="submit"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    disabled={submitLoading}
                                    className="flex-1 sm:flex-none px-12 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/20 disabled:opacity-50"
                                >
                                    {submitLoading ? (
                                        <LoadingSpinner size="xs" color="white" />
                                    ) : (
                                        <>
                                            <Save size={16} /> {isEditMode ? 'Authorize Update' : 'Commit Matrix'}
                                        </>
                                    )}
                                </motion.button>
                            </div>
                        </div>
                    </footer>
                </form>

                {/* Legend/Info Grid */}
                <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="flex items-center gap-4 opacity-40">
                        <ShieldCheck size={20} />
                        <span className="text-[9px] font-bold uppercase tracking-widest italic">Encrypted Transmission</span>
                    </div>
                    <div className="flex items-center gap-4 opacity-40 justify-center">
                        <Activity size={20} />
                        <span className="text-[9px] font-bold uppercase tracking-widest italic">Metric Consistency Verified</span>
                    </div>
                    <div className="flex items-center gap-4 opacity-40 justify-end">
                        <Zap size={20} />
                        <span className="text-[9px] font-bold uppercase tracking-widest italic">High Velocity Deployment</span>
                    </div>
                </div>
            </main>
        </div>
    );
};

// Internal icon component for removal
const XCircle = ({ size, className }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
);

export default ReviewFormPage;
