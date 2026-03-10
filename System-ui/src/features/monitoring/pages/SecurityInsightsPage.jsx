import React from 'react';
import {
    ShieldAlert,
    TrendingUp,
    Users,
    History,
    AlertTriangle,
    ChevronRight,
    Info,
    Clock,
    RefreshCw,
    Search,
    Filter,
    ShieldCheck
} from 'lucide-react';
import { useSecurityInsights } from '../../../hooks/useSecurityInsights';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/Button';
import { motion, AnimatePresence } from 'framer-motion';

const SignalCard = ({ signal }) => {
    const navigate = useNavigate();
    const isHigh = signal.severity === 'High';
    const eventId = signal.id || signal.details?.id || signal.details?.audit_id || signal.details?.journal_id || signal.details?.audit_log_id;

    const handleNavigate = (e) => {
        // Only navigate if we're not clicking a specific action button (if any were added later)
        if (e.target.closest('button') && !e.target.closest('.nav-trigger')) return;

        console.log('[SignalCard] Detailed Navigation:', {
            path: `/security/event/${eventId}`,
            signalId: signal.id,
            detailsId: signal.details?.id
        });

        if (!eventId) {
            console.error('[SignalCard] Missing ID for navigation', signal);
            alert('Cannot investigate: Incident ID is missing in the telemetry stream.');
            return;
        }
        navigate(`/security/event/${eventId}`);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleNavigate}
            className="group relative bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 flex items-center justify-between gap-4 cursor-pointer hover:border-indigo-500/30"
        >
            <div className="flex-1 flex items-start gap-4">
                <div className={`p-3 rounded-xl ${isHigh ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30'}`}>
                    <AlertTriangle size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${isHigh ? 'bg-rose-500/10 text-rose-600 border-rose-200' : 'bg-amber-500/10 text-amber-600 border-amber-200'
                            }`}>
                            {signal.type.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                            {new Date(signal.details.created_at || new Date()).toLocaleTimeString()}
                        </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1 truncate">
                        {signal.message}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        Company ID: {signal.details.company_id} | Module: {signal.details.source_module || 'N/A'}
                    </p>
                </div>
            </div>
            <div
                className="nav-trigger p-3 text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/50 rounded-xl transition-all flex items-center justify-center border border-transparent group-hover:border-indigo-100 dark:group-hover:border-indigo-900 bg-slate-50 dark:bg-slate-800/50"
            >
                <ChevronRight size={20} />
            </div>

            {isHigh && (
                <div className="absolute top-0 right-0 w-1 h-full bg-rose-500 rounded-r-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
        </motion.div>
    );
};

export default function SecurityInsightsPage() {
    const { insights, isLoading, refetch, requestAudit } = useSecurityInsights();
    const { summary, signals } = insights;
    const [isAuditing, setIsAuditing] = React.useState(false);

    const handleRequestAudit = async () => {
        setIsAuditing(true);
        try {
            await requestAudit();
            // In a real app, we might show a toast here
            alert('Full security audit initiated successfully.');
        } catch (err) {
            alert('Failed to initiate audit: ' + err.message);
        } finally {
            setIsAuditing(false);
        }
    };

    const stats = [
        {
            label: 'Active Alerts',
            value: summary.totalSignals,
            icon: <ShieldAlert className="text-rose-500" />,
            color: 'rose',
            description: 'Potential fraud signals detected today'
        },
        {
            label: 'Critical Risks',
            value: summary.criticalCount,
            icon: <AlertTriangle className="text-amber-500" />,
            color: 'amber',
            description: 'High-severity anomalies requiring audit'
        },
        {
            label: 'Detection Engines',
            value: 'Enabled',
            icon: <ShieldCheck className="text-emerald-500" />,
            color: 'emerald',
            description: 'Backdating, Reversals, Stalking'
        },
    ];

    return (
        <div className="page-transition">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-1">
                        Security <span className="text-indigo-600">Insights</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Active fraud detection & system threat monitoring.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 px-3 py-1.5 rounded-full border border-indigo-100 dark:border-indigo-900">
                        <RefreshCw size={14} className="mr-1.5 animate-spin-slow" />
                        SOC Live Sync
                    </div>
                    <Button onClick={refetch} variant="secondary" className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm">
                        Manual Audit
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {stats.map((stat, i) => (
                    <div key={i} className="glass-panel p-6 group hover:translate-y-[-4px] transition-all duration-300">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-3 rounded-2xl bg-${stat.color}-500/10`}>
                                {stat.icon}
                            </div>
                            <span className="text-slate-400 hover:text-indigo-500 cursor-help transition-colors">
                                <Info size={16} />
                            </span>
                        </div>
                        <h4 className="text-3xl font-black text-slate-900 dark:text-white mb-1">{stat.value}</h4>
                        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{stat.label}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-2 italic">{stat.description}</p>
                    </div>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Signal Feed */}
                <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            Recent Anomalies
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                                {signals.length} total
                            </span>
                        </h2>
                        <div className="flex items-center gap-2">
                            <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                                <Filter size={18} />
                            </button>
                            <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                                <Search size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <AnimatePresence mode="popLayout">
                            {signals.length > 0 ? (
                                signals.map((signal, idx) => (
                                    <SignalCard key={idx} signal={signal} />
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                                    <div className="p-4 rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-950/30 mb-4">
                                        <ShieldCheck size={32} />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No Threats Detected</h3>
                                    <p className="text-slate-500 text-sm">All ERP modules appear to be operating normally.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Global Security Summary */}
                <div className="space-y-6">
                    <div className="glass-panel p-6 bg-gradient-to-br from-indigo-900 to-indigo-800 text-white border-none shadow-xl shadow-indigo-500/20">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md">
                                <TrendingUp size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-white">System Integrity</h4>
                                <p className="text-indigo-200 text-xs">Real-time validation</p>
                            </div>
                        </div>
                        <div className="space-y-4 mb-6">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-[10px] text-indigo-300 uppercase font-black tracking-widest mb-1">Status</p>
                                <p className="text-sm font-bold">Scanning ERP Invariants</p>
                            </div>

                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-[10px] text-indigo-300 uppercase font-black tracking-widest mb-1">Coverage</p>
                                <p className="text-sm font-bold">Financial + Admin Modules</p>
                            </div>
                        </div>
                        <button
                            onClick={handleRequestAudit}
                            disabled={isAuditing}
                            className={`w-full py-3 rounded-xl bg-white text-indigo-900 font-bold text-sm shadow-lg hover:bg-slate-50 transition-colors ${isAuditing ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                        >
                            {isAuditing ? 'Auditing System...' : 'Request Full Security Audit'}
                        </button>
                    </div>

                    <div className="glass-panel p-6 border-slate-200 dark:border-slate-800">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                            <Clock size={18} className="text-indigo-500" />
                            Security Engine
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Detection is running in live-sync mode. All financial journals and administrative actions are being analyzed for anomalous velocity and temporal drift.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
