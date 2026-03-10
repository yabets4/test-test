import {
    Zap,
    TrendingDown,
    Factory,
    Wrench,
    DollarSign,
    CheckCircle,
    ArrowRight,
    ShieldAlert,
    Loader2,
    RefreshCw
} from 'lucide-react';
import {
    usePycoOpsStats,
    usePycoOpsRecommendations,
    useRefreshPycoOps,
    useResolveRecommendation
} from '../hooks/usePycoOps';

export default function PycoOpsPage() {
    const { data: statsData, isLoading: statsLoading } = usePycoOpsStats();
    const { data: recommendations = [], isLoading: recsLoading } = usePycoOpsRecommendations();
    const { mutate: refresh, isPending: refreshing } = useRefreshPycoOps();
    const { mutate: resolve } = useResolveRecommendation();

    const stats = statsData || {
        activeRecommendations: 0,
        criticalShortages: 0,
        maintenanceRisks: 0,
        trappedCapital: 0
    };

    const loading = statsLoading || recsLoading;

    const handleRefresh = () => {
        refresh();
    };

    const handleResolve = (id) => {
        resolve(id);
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

    return (
        <div className="p-8 min-h-screen bg-gray-50/50">
            {/* Header section with Glassmorphism */}
            <div className="relative mb-10 p-8 rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-2xl overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Operational Intelligence</span>
                        <Zap className="text-yellow-400 fill-yellow-400" size={20} />
                    </div>
                    <h1 className="text-5xl font-black mb-4 tracking-tight">PycoOps: Zero-Waste Factory</h1>
                    <p className="text-blue-100 max-w-2xl text-lg opacity-90 leading-relaxed font-light">
                        Your non-stop operational consultant. Analyzing raw materials, production flow, and machine health to maximize throughput and eliminate waste.
                    </p>
                </div>
                {/* Background Decorative Circles */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
                <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-500/20 rounded-full -ml-10 -mb-10 blur-2xl" />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <StatCard
                    title="Active Insights"
                    value={stats.activeRecommendations}
                    icon={<Zap className="text-blue-600" />}
                    color="blue"
                />
                <StatCard
                    title="Critical Shortages"
                    value={stats.criticalShortages}
                    icon={<ShieldAlert className="text-red-600" />}
                    color="red"
                    isUrgent={stats.criticalShortages > 0}
                />
                <StatCard
                    title="Maintenance Risks"
                    value={stats.maintenanceRisks}
                    icon={<Wrench className="text-orange-600" />}
                    color="orange"
                />
                <StatCard
                    title="Trapped Capital"
                    value={`$${stats.trappedCapital.toLocaleString()}`}
                    icon={<DollarSign className="text-emerald-600" />}
                    color="emerald"
                />
            </div>

            {/* Main Insights Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <TrendingDown className="text-blue-600" /> Operational Action Feed
                        </h2>
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className={`flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl transition ${refreshing ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-blue-600 border border-blue-100 hover:bg-blue-50 shadow-sm'
                                }`}
                        >
                            {refreshing ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                            {refreshing ? 'PycoOps Thinking...' : 'Trigger AI Scan'}
                        </button>
                    </div>

                    {recommendations.length === 0 ? (
                        <div className="bg-white border border-dashed border-gray-300 rounded-3xl p-12 text-center">
                            <CheckCircle className="mx-auto text-green-500 mb-4" size={48} />
                            <h3 className="text-xl font-bold text-gray-800">Factory Optimized</h3>
                            <p className="text-gray-500">The PycoOps has found no critical issues. Your production is running smoothly.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {recommendations.map((rec) => (
                                <RecommendationCard
                                    key={rec.id}
                                    rec={rec}
                                    onResolve={() => handleResolve(rec.id)}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Sidebar / Predictive Panels */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Factory size={18} className="text-indigo-600" /> Production Health
                        </h3>
                        <div className="space-y-4">
                            <PredictiveMeter label="Material Availability" progress={85} color="blue" />
                            <PredictiveMeter label="Throughput Velocity" progress={72} color="indigo" />
                            <PredictiveMeter label="Waste Mitigation" progress={94} color="emerald" />
                        </div>
                    </div>

                    <div className="bg-indigo-900 text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="font-bold text-xl mb-2">Weekly Summary</h3>
                            <p className="text-indigo-200 text-sm mb-6">PycoOps generated report for the executive team.</p>
                            <div className="space-y-4 text-sm font-medium">
                                <div className="flex justify-between border-b border-indigo-800 pb-2">
                                    <span>Resolved Risks</span>
                                    <span className="text-indigo-400">12</span>
                                </div>
                                <div className="flex justify-between border-b border-indigo-800 pb-2">
                                    <span>Savings Predicted</span>
                                    <span className="text-emerald-400">+$4,250</span>
                                </div>
                            </div>
                            <button className="w-full mt-6 bg-white text-indigo-900 font-bold py-3 rounded-2xl hover:bg-indigo-50 transition">
                                Export PDF Report
                            </button>
                        </div>
                        <div className="absolute top-0 right-0 p-4 opacity-20">
                            <TrendingDown size={120} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, color, isUrgent }) {
    const colorMaps = {
        blue: 'bg-blue-50 text-blue-600',
        red: 'bg-red-50 text-red-600',
        orange: 'bg-orange-50 text-orange-600',
        emerald: 'bg-emerald-50 text-emerald-600'
    };

    return (
        <div className={`bg-white p-6 rounded-3xl shadow-sm border border-gray-100 transition-all hover:shadow-md ${isUrgent ? 'ring-2 ring-red-500/50 scale-[1.02]' : ''}`}>
            <div className={`w-12 h-12 rounded-2xl ${colorMaps[color]} flex items-center justify-center mb-4`}>
                {icon}
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">{value}</h3>
        </div>
    );
}

function RecommendationCard({ rec, onResolve }) {
    const categoryIcon = {
        Production: <Factory className="text-blue-600" />,
        Maintenance: <Wrench className="text-orange-600" />,
        Material: <Zap className="text-blue-500" />,
        Waste: <TrendingDown className="text-emerald-600" />
    };

    const priorityStyles = {
        Critical: 'border-red-500 bg-red-50/10',
        Warning: 'border-orange-500 bg-orange-50/10',
        Info: 'border-blue-500 bg-blue-50/10'
    };

    return (
        <div className={`p-6 rounded-3xl border-l-8 shadow-sm transition-all hover:shadow-md bg-white ${priorityStyles[rec.priority]}`}>
            <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center shrink-0 border border-gray-100">
                    {categoryIcon[rec.category] || <Zap />}
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-gray-900 text-lg">{rec.title}</h3>
                        <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full ${rec.priority === 'Critical' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'
                            }`}>
                            {rec.priority}
                        </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">{rec.description}</p>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            {rec.impact_financial > 0 && (
                                <div className="flex items-center gap-1 text-emerald-600 font-bold text-sm">
                                    <DollarSign size={14} /> ${rec.impact_financial.toLocaleString()} Potential Value
                                </div>
                            )}
                            <div className="text-xs text-gray-400 flex items-center gap-1">
                                <Zap size={12} /> Target ID: {rec.target_entity_id || 'Global'}
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onResolve}
                                className="bg-gray-900 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-black transition flex items-center gap-2"
                            >
                                Take Action <ArrowRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PredictiveMeter({ label, progress, color }) {
    const colorMaps = {
        blue: 'bg-blue-600',
        indigo: 'bg-indigo-600',
        emerald: 'bg-emerald-600'
    };
    return (
        <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-gray-500 uppercase">
                <span>{label}</span>
                <span>{progress}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full ${colorMaps[color]} rounded-full`} style={{ width: `${progress}%` }} />
            </div>
        </div>
    );
}
