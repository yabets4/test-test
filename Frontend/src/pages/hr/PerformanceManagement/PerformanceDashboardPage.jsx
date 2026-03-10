// pages/PerformanceManagement/PerformanceDashboardPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Select from '../../../components/ui/Select';
import { usePerformanceDashboard, useReviews, useFeedback } from '../hooks/usePerformance';

// Lucide React Icons
import {
    Gauge, Star, CheckCircle, DollarSign, Users, MessageSquare,
    CalendarCheck, ClipboardList, TrendingUp, TrendingDown, Clock, Target,
    FileText, ArrowRight, ThumbsUp, ThumbsDown, UserPlus, Info, Activity,
    LineChart, BarChart, Award, Sparkles, ChevronRight, Search, Zap
} from 'lucide-react';

const PerformanceDashboardPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDepartment, setSelectedDepartment] = useState('');

    const { data: dashboardData, isLoading: dashLoading, isError: dashError } = usePerformanceDashboard();
    const { data: recentReviewsApi = [] } = useReviews({ limit: 5 });
    const { data: recentFeedbackApi = [] } = useFeedback({ limit: 5 });

    const reviewsArray = Array.isArray(recentReviewsApi) ? recentReviewsApi : (recentReviewsApi?.data ?? recentReviewsApi?.rows ?? []);
    const feedbackArray = Array.isArray(recentFeedbackApi) ? recentFeedbackApi : (recentFeedbackApi?.data ?? recentFeedbackApi?.rows ?? []);

    const allDepartments = useMemo(() => {
        const departments = new Set();
        reviewsArray.forEach(review => {
            if (review.department) departments.add(review.department);
        });
        feedbackArray.forEach(feedback => {
            if (feedback.department) departments.add(feedback.department);
        });
        return [{ value: '', label: 'All Departments' }, ...Array.from(departments).sort().map(dept => ({ value: dept, label: dept }))];
    }, [reviewsArray, feedbackArray]);

    const filteredRecentReviews = useMemo(() => {
        if (!selectedDepartment) return reviewsArray;
        return reviewsArray.filter(review => review.department === selectedDepartment);
    }, [selectedDepartment, reviewsArray]);

    const filteredRecentFeedback = useMemo(() => {
        if (!selectedDepartment) return feedbackArray;
        return feedbackArray.filter(feedback => feedback.department === selectedDepartment);
    }, [selectedDepartment, feedbackArray]);

    useEffect(() => {
        setLoading(dashLoading);
        setError(dashError ? 'Failed to load performance dashboard' : null);
    }, [dashLoading, dashError]);

    const getFeedbackTypeBadge = (type) => {
        if (type === 'positive') {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 italic">
                    <ThumbsUp size={12} className="mr-1.5" /> Positive
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 italic">
                <ThumbsDown size={12} className="mr-1.5" /> Constructive
            </span>
        );
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
            <div className="relative w-24 h-24 mb-6">
                <LoadingSpinner size="lg" className="text-purple-500" />
                <div className="absolute inset-0 bg-purple-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
            </div>
            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] italic animate-pulse">Synchronizing Intelligence...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-8">
            <div className="max-w-md w-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 p-10 rounded-[2.5rem] shadow-2xl text-center">
                <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-rose-500 border border-rose-500/20">
                    <Info size={40} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Transmission Error</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8 uppercase tracking-widest leading-relaxed">
                    {error || "Unable to reach performance data sectors."}
                </p>
                <button onClick={() => window.location.reload()} className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic tracking-widest">
                    Retry Sync
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
            {/* Background Dynamics */}
            <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-purple-100/40 via-purple-50/20 to-transparent dark:from-purple-900/10 dark:via-transparent dark:to-transparent pointer-events-none z-0"></div>
            <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-400/5 blur-[120px] pointer-events-none z-0"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-400/5 blur-[150px] pointer-events-none z-0"></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-7xl">

                {/* Header */}
                <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
                    <div className="flex items-center gap-6">
                        <motion.div
                            initial={{ rotate: -15, scale: 0.8 }}
                            animate={{ rotate: 0, scale: 1 }}
                            className="p-5 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-[2rem] shadow-2xl shadow-purple-500/30 text-white ring-8 ring-purple-500/10"
                        >
                            <Gauge size={36} strokeWidth={2.5} />
                        </motion.div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-black uppercase tracking-widest border border-purple-500/20 font-mono italic">
                                    Performance Matrix
                                </span>
                                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-black uppercase tracking-widest italic">
                                    System Status: Optimized
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-3">
                                Performance <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-500 text-glow-purple">Hub</span>
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2">
                                    <Activity size={12} className="text-purple-500" /> Human Capital Intelligence Engine
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <Link to="/hr/performance/review-form" className="flex-1 lg:flex-none">
                            <motion.button
                                whileHover={{ scale: 1.05, translateY: -2 }}
                                whileTap={{ scale: 0.95 }}
                                className="w-full px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 transition-all shadow-xl shadow-purple-500/20"
                            >
                                <UserPlus size={18} /> Initiate Review
                            </motion.button>
                        </Link>
                        <Link to="/hr/feedback" className="flex-1 lg:flex-none">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="w-full px-8 py-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 transition-all shadow-xl"
                            >
                                <MessageSquare size={18} /> Feedback Log
                            </motion.button>
                        </Link>
                    </div>
                </header>

                {/* Filter & Global Stats Strip */}
                <div className="mb-12 flex flex-col md:flex-row justify-between items-center gap-8 bg-white/30 dark:bg-slate-800/30 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-6 rounded-[2.5rem] shadow-xl">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
                            <Search size={20} />
                        </div>
                        <div className="flex-1 md:w-64">
                            <Select
                                options={allDepartments}
                                value={selectedDepartment}
                                onChange={(value) => setSelectedDepartment(value)}
                                placeholder="Filter Sector..."
                                className="w-full border-none bg-transparent shadow-none"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest italic text-slate-400">
                        <div className="flex items-center gap-2">
                            <Target size={14} className="text-purple-500" />
                            Target Yield: <span className="text-slate-900 dark:text-white">94%</span>
                        </div>
                        <div className="hidden sm:flex items-center gap-2">
                            <Zap size={14} className="text-amber-500" />
                            Operational Velocity: <span className="text-slate-900 dark:text-white">High</span>
                        </div>
                    </div>
                </div>

                {/* KPI Matrix */}
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'System Average', value: dashboardData?.avg_score ?? 0, sub: 'Out of 5.0', icon: Star, color: 'amber', trend: '+0.2' },
                        { label: 'Evaluation Density', value: dashboardData?.total_reviews ?? 0, sub: 'Active Profiles', icon: Users, color: 'blue', trend: 'Stable' },
                        { label: 'Upcoming Cycles', value: dashboardData?.reviews_due_soon ?? 0, sub: 'T-Minus 30 Days', icon: CalendarCheck, color: 'rose', trend: 'Urgent' },
                        { label: 'Engagement Rate', value: dashboardData?.total_feedback ?? 0, sub: 'Monthly Ingress', icon: MessageSquare, color: 'emerald', trend: '+12%' },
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
                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg bg-${stat.color}-500/10 text-${stat.color}-600 dark:text-${stat.color}-400 italic`}>
                                    {stat.trend}
                                </span>
                            </div>
                            <div className="text-4xl font-black text-slate-900 dark:text-white font-mono italic tracking-tighter mb-2">{stat.value}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{stat.label}</div>
                            <div className="text-[9px] font-bold text-slate-300 dark:text-slate-500 uppercase tracking-widest mt-1">{stat.sub}</div>
                        </motion.div>
                    ))}
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Formal Reviews Grid */}
                    <div className="lg:col-span-1 space-y-8">
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3rem] shadow-2xl">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-10 flex items-center gap-3">
                                <ClipboardList size={20} className="text-purple-500" /> Evaluation Stream
                            </h3>

                            <div className="space-y-6">
                                {filteredRecentReviews && filteredRecentReviews.length > 0 ? (
                                    filteredRecentReviews.map((review, idx) => (
                                        <motion.div
                                            key={review.id || review.reviewId}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.2 + (idx * 0.05) }}
                                            className="p-5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-[2rem] hover:border-purple-500 group transition-all"
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <p className="font-black text-xs text-slate-900 dark:text-white uppercase italic tracking-tight truncate max-w-[140px]">{review.employeeName || review.employeeId}</p>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic leading-none">Reviewer: {review.reviewerName || review.reviewerId}</p>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    {(review.rating || review.overallRating) ? (
                                                        <span className="flex items-center text-lg font-black text-amber-500 font-mono italic">
                                                            {review.rating || review.overallRating}
                                                            <Star size={14} className="ml-1" fill="currentColor" />
                                                        </span>
                                                    ) : (
                                                        <span className="text-[8px] font-black text-slate-400 uppercase italic">Pending</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[8px] font-black font-mono text-slate-400 uppercase">{review.reviewDate}</span>
                                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase italic border ${review.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'}`}>
                                                    {review.status || 'Active'}
                                                </span>
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="py-12 text-center">
                                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 opacity-50">
                                            <Search size={24} className="text-slate-400" />
                                        </div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">No Data In Sector</p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-10">
                                <Link to="/hr/performance/review-form" className="w-full">
                                    <button className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-2 hover:translate-y-[-2px] transition-transform shadow-xl">
                                        View All Evaluations <ArrowRight size={14} />
                                    </button>
                                </Link>
                            </div>
                        </section>
                    </div>

                    {/* Feedback Intelligence Stream */}
                    <div className="lg:col-span-2 space-y-8">
                        <section className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 p-8 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-purple-500/5 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-[1.5s] ease-in-out pointer-events-none"></div>

                            <header className="mb-10 flex justify-between items-center relative z-10">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-pink-500/10 text-pink-600 dark:text-pink-400 rounded-2xl">
                                        <MessageSquare size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Feedback Intelligence</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic italic">Real-time Peer-to-Peer Ingress</p>
                                    </div>
                                </div>
                                <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-lg bg-pink-500/5 text-pink-500 border border-pink-500/10 text-[9px] font-black uppercase tracking-widest italic">
                                    Capture Ratio: Optimal
                                </div>
                            </header>

                            <div className="space-y-6 relative z-10">
                                {filteredRecentFeedback && filteredRecentFeedback.length > 0 ? (
                                    filteredRecentFeedback.map((feedback, idx) => (
                                        <motion.div
                                            key={feedback.id || feedback.feedbackId}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.3 + (idx * 0.1) }}
                                            className="p-6 bg-white/40 dark:bg-slate-900/60 border border-white dark:border-slate-700 rounded-[2.5rem] hover:border-pink-500/50 shadow-sm transition-all"
                                        >
                                            <div className="flex justify-between items-center mb-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic tracking-tight">{feedback.from_employee_name || feedback.fromEmployeeId}</span>
                                                    <ArrowRight size={10} className="text-slate-400" />
                                                    <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic tracking-tight">{feedback.to_employee_name || feedback.toEmployeeId}</span>
                                                </div>
                                                <span className="text-[9px] font-black font-mono text-slate-400 uppercase">{feedback.date}</span>
                                            </div>
                                            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-5 leading-relaxed italic border-l-4 border-pink-500/20 pl-4">{feedback.content || feedback.details}</p>
                                            <div className="flex items-center">
                                                {getFeedbackTypeBadge(feedback.type)}
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="py-20 text-center">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">No Feedback Vector Established</p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-10 flex justify-end relative z-10">
                                <Link to="/hr/performance/feedback-log">
                                    <Button variant="link" className="text-purple-600 dark:text-purple-400 flex items-center gap-2 font-black uppercase text-[10px] tracking-widest italic hover:translate-x-1 transition-transform">
                                        Exploration Interface <ArrowRight size={16} />
                                    </Button>
                                </Link>
                            </div>
                        </section>

                        {/* Analytic Maturity Callout */}
                        <section className="bg-gradient-to-br from-slate-900 to-indigo-950 p-10 rounded-[4rem] shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/20 blur-[100px] -mr-32 -mt-32"></div>
                            <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                                <div className="space-y-4 text-center md:text-left">
                                    <div className="p-4 bg-purple-500/20 text-purple-400 rounded-3xl w-fit mx-auto md:mx-0">
                                        <Award size={32} />
                                    </div>
                                    <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Strategic Excellence</h3>
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] italic max-w-sm">The current human capital performance index is exceeding initial quarterly projections by 14%.</p>
                                </div>
                                <div className="flex flex-col items-center">
                                    <div className="text-6xl font-black text-white font-mono italic tracking-tighter mb-2">A+</div>
                                    <div className="text-[9px] font-black text-purple-400 uppercase tracking-widest italic">Grid Maturity Rating</div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                <footer className="mt-16 flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-8">
                    <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                        <Sparkles size={14} className="text-yellow-400" /> Intelligence Layer Phase VIII: Sync Confirmed
                    </div>
                    <div className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">Hisab Track OS v4.1.0-PERF</div>
                </footer>
            </main>
        </div>
    );
};

export default PerformanceDashboardPage;
