import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft, Edit, Paperclip, User, Mail, Phone, MapPin, Briefcase, Building2,
    Zap, List, DollarSign, Clock, Star, Tag, Users, ExternalLink, Sparkles, Megaphone, Info, MessageSquare, FileText, TrendingUp, Target, Globe
} from "lucide-react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon in Leaflet + React
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;
import { motion } from "framer-motion";
import { useLead } from "../hooks/useLeads";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import ScoreBadge from "./list componet/ScoreBadge";
import { useLeadIntelligence } from "../hooks/useLeadIntelligence";
import CommunicationHistory from "../Communication/CommunicationHistory";

// Helper function to render a status pill with an icon/color
const StatusPill = ({ status }) => {
    const s = (status || '').toLowerCase();
    const config = {
        'new': { color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800", icon: Zap },
        'contacted': { color: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-100 dark:border-blue-800", icon: Clock },
        'in progress': { color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800", icon: List },
        'converted': { color: "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-100 dark:border-purple-800", icon: DollarSign },
        'lost': { color: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800", icon: Tag }
    };

    const { color, icon: Icon } = config[s] || { color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700", icon: Info };

    return (
        <div className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold tracking-wider uppercase border shadow-sm ${color}`}>
            <Icon className="w-4 h-4" />
            {status}
        </div>
    );
};

// Helper component for cleaner detail display
const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-700/50 group hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300">
        <div className="p-3 rounded-xl bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm group-hover:scale-110 transition-transform duration-300">
            <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">{label}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100 block truncate">{value || "—"}</span>
        </div>
    </div>
);

// Helper component for Profile Grid Items
const InfoBadge = ({ label, value, icon: Icon }) => (
    <div className="p-5 bg-white/40 dark:bg-slate-800/40 backdrop-blur-sm rounded-3xl border border-white/40 dark:border-slate-700/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <div className="flex items-center gap-3 mb-3">
            {Icon && <Icon size={16} className="text-blue-500 opacity-70" />}
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</span>
        </div>
        <div className="text-sm text-slate-900 dark:text-slate-100 font-bold truncate">{value || "Unspecified"}</div>
    </div>
);

const StrategicIntelligence = ({ leadId }) => {
    const { data: ai, isLoading, refetch } = useLeadIntelligence(leadId);
    const [showBreakdown, setShowBreakdown] = React.useState(false);

    if (isLoading) return (
        <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white/40 dark:border-slate-700 rounded-[2.5rem] p-8 animate-pulse">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
            <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
        </div>
    );

    if (!ai) return null;

    const probColor = ai.conversion_probability >= 80 ? "text-emerald-500" : ai.conversion_probability >= 50 ? "text-blue-500" : "text-amber-500";
    const categoryBadge = {
        'Hot': "bg-red-500 text-white shadow-red-200 dark:shadow-none",
        'Warm': "bg-blue-500 text-white shadow-blue-200 dark:shadow-none",
        'Cold': "bg-slate-500 text-white shadow-slate-200 dark:shadow-none"
    }[ai.category];

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative group mb-8"
        >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 rounded-[2.5rem] blur-2xl group-hover:opacity-100 transition-opacity opacity-50"></div>

            <div className="relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-3xl border border-white dark:border-slate-700 rounded-[2.5rem] p-8 md:p-10 shadow-2xl overflow-hidden">
                <div className="flex flex-col md:flex-row gap-8 items-start">
                    {/* Left: Score Circle */}
                    <div className="flex-shrink-0 flex flex-col items-center">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-700" />
                                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={364} strokeDashoffset={364 - (364 * ai.conversion_probability) / 100} className={`${probColor} transition-all duration-1000 ease-out`} />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className={`text-3xl font-black italic ${probColor}`}>{ai.conversion_probability}%</span>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Match</span>
                            </div>
                        </div>
                        <div className={`mt-4 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg ${categoryBadge}`}>
                            {ai.category} SIGNAL
                        </div>
                    </div>

                    {/* Middle: Reason & Action */}
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] font-mono italic bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                                Strategic Intelligence
                            </span>
                            <div className={`px-2 py-0.5 rounded-lg text-[9px] font-black border ${ai.urgency === 'Urgent' ? 'bg-red-50 border-red-200 text-red-600' : 'bg-slate-50 border-slate-200 text-slate-600'} uppercase`}>
                                {ai.urgency} Priority
                            </div>
                        </div>

                        <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-tight italic tracking-tighter mb-4">
                            "{ai.reason}"
                        </h2>

                        <div className="p-5 rounded-3xl bg-blue-600 text-white shadow-xl shadow-blue-200 dark:shadow-none flex items-center justify-between group/action">
                            <div>
                                <div className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1 flex items-center gap-2">
                                    <Sparkles size={12} className="animate-pulse" /> Recommended Next Step
                                </div>
                                <div className="text-base font-bold italic">{ai.recommended_action}</div>
                            </div>
                            <button
                                onClick={() => refetch()}
                                className="p-3 bg-white/20 hover:bg-white/30 rounded-2xl transition-colors"
                                title="Re-analyze Lead"
                            >
                                <Zap size={20} className="text-white" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Profit Potential (if exists) */}
                {ai.profit_potential && (
                    <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-emerald-500 text-white rounded-xl shadow-lg">
                                <DollarSign size={18} />
                            </div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Profit Potential Detected</h3>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                            <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800">
                                <div className="text-[9px] font-black text-emerald-600/70 dark:text-emerald-400/70 uppercase tracking-widest mb-1">Deal Value</div>
                                <div className="text-xl font-black text-emerald-700 dark:text-emerald-300 font-mono italic">
                                    ETB {new Intl.NumberFormat().format(ai.profit_potential.deal_value)}
                                </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800">
                                <div className="text-[9px] font-black text-blue-600/70 dark:text-blue-400/70 uppercase tracking-widest mb-1">Optimal Margin</div>
                                <div className="text-xl font-black text-blue-700 dark:text-blue-300 font-mono italic">{ai.profit_potential.optimal_margin}%</div>
                            </div>
                            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800">
                                <div className="text-[9px] font-black text-indigo-600/70 dark:text-indigo-400/70 uppercase tracking-widest mb-1">Projected Profit</div>
                                <div className="text-xl font-black text-indigo-700 dark:text-indigo-300 font-mono italic">
                                    ETB {new Intl.NumberFormat().format(ai.profit_potential.projected_profit)}
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700 flex items-start gap-3">
                            <Info size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
                            <div className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed italic">
                                <span className="text-blue-600 dark:text-blue-400 mr-1 uppercase tracking-tighter">Strategy Advice:</span>
                                {ai.profit_potential.strategy}
                            </div>
                        </div>
                    </div>
                )}

                {/* Why this score? (Collapsible) */}
                <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <button
                        onClick={() => setShowBreakdown(!showBreakdown)}
                        className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-blue-500 uppercase tracking-[0.2em] transition-colors"
                    >
                        <Info size={14} /> {showBreakdown ? 'Hide Logic Breakdown' : 'Why this score? View AI logic'}
                    </button>
                    {showBreakdown && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2"
                        >
                            {ai.breakdown.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 py-1 px-3 bg-slate-50 dark:bg-slate-900/20 rounded-lg">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                    {item}
                                </div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default function LeadDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: lead, isLoading, isError } = useLead(id);

    if (isLoading) return (
        <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-900">
            <LoadingSpinner size="lg" />
        </div>
    );

    if (isError || !lead) return (
        <div className="flex flex-col justify-center items-center h-screen bg-slate-50 dark:bg-slate-900 text-center px-4">
            <div className="p-6 bg-red-50 dark:bg-red-950/20 rounded-full mb-6">
                <Info size={48} className="text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Lead Synchronization Failed</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm">We couldn't retrieve the data for this lead. It may have been deleted or the connection was interrupted.</p>
            <button onClick={() => navigate('/crm/leads')} className="px-8 py-3 bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl font-bold uppercase tracking-wider text-xs hover:scale-105 transition-all">
                Return to Registry
            </button>
        </div>
    );

    const isCompany = (lead.lead_type || "").toLowerCase() === "company";

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
            <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-blue-100 dark:bg-blue-900/10 blur-3xl opacity-50 animate-pulse pointer-events-none z-0"></div>
            <div className="absolute top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-100 dark:bg-indigo-900/10 blur-3xl opacity-50 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

            <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-6xl">
                <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-5">
                        <motion.button
                            whileHover={{ scale: 1.1, x: -5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => navigate('/crm/leads')}
                            className="p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-white/50 dark:border-slate-700 shadow-lg text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors"
                        >
                            <ArrowLeft size={22} />
                        </motion.button>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white truncate max-w-md">
                                    {lead.name}
                                </h1>
                                <Sparkles className="text-yellow-400 animate-pulse" size={24} />
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="px-3 py-1 bg-slate-200 dark:bg-slate-800 rounded-lg text-[11px] font-bold text-slate-500 dark:text-slate-400 tracking-wider font-mono">
                                    REF-{lead.lead_id || 'X000'}
                                </span>
                                <span className="text-slate-500 font-medium text-xs flex items-center gap-1.5">
                                    <Clock size={14} /> Registered {new Date(lead.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <StatusPill status={lead.status} />
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate(`/crm/lead/edit/${id}`)}
                            className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-blue-200 dark:shadow-blue-900/40 font-bold uppercase text-xs tracking-wider"
                        >
                            <Edit size={16} /> Edit Profile
                        </motion.button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Personal/Company Info */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-4 space-y-6"
                    >
                        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                                    {isCompany ? <Building2 size={24} /> : <User size={24} />}
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Core Identity</h3>
                            </div>
                            <div className="space-y-4">
                                <DetailItem icon={Tag} label="Classification" value={lead.lead_type} />
                                <DetailItem icon={Phone} label="Primary Comms" value={lead.primary_phone} />
                                <DetailItem icon={Mail} label="Messaging" value={lead.email} />
                                <DetailItem icon={MapPin} label="Billing Registry" value={lead.billing_address} />
                                <DetailItem icon={ExternalLink} label="Fulfillment Site" value={lead.shipping_address} />
                            </div>
                        </div>

                        {/* Location Map Card */}
                        {(lead.latitude && lead.longitude) && (
                            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                                        <Globe size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Strategic Location</h3>
                                </div>
                                <div className="h-64 rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-700 relative z-0">
                                    <MapContainer
                                        center={[Number(lead.latitude), Number(lead.longitude)]}
                                        zoom={15}
                                        scrollWheelZoom={false}
                                        style={{ height: "100%", width: "100%" }}
                                    >
                                        <TileLayer
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        />
                                        <Marker position={[Number(lead.latitude), Number(lead.longitude)]} />
                                    </MapContainer>
                                </div>
                                <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
                                    <div className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                                        <MapPin size={16} className="text-blue-500" />
                                    </div>
                                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                        GPS: {Number(lead.latitude).toFixed(6)}, {Number(lead.longitude).toFixed(6)}
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>

                    {/* Right Column: Strategic Info */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-8 space-y-8"
                    >
                        {/* New Strategic Intelligence Section */}
                        <StrategicIntelligence leadId={id} />

                        {/* Summary Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <InfoBadge label="Assigned Rep" value={lead.assigned_to} icon={Users} />
                            <InfoBadge label="Lead Source" value={lead.lead_source} icon={Megaphone} />
                            <InfoBadge label="Priority" value={lead.priority} icon={Star} />
                            <InfoBadge label="Service" value={lead.service_requested} icon={Briefcase} />
                        </div>

                        {/* Lead Score Section */}
                        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 shadow-xl">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                                        <Target size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Lead Intelligence Score</h3>
                                </div>
                                <ScoreBadge score={lead.lead_score || 0} />
                            </div>

                            {/* Score Visualization */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Overall Score</span>
                                    <span className="text-2xl font-bold text-slate-900 dark:text-white">{lead.lead_score || 0}/100</span>
                                </div>
                                <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                                        style={{ width: `${lead.lead_score || 0}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Score Breakdown */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-400" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Engagement</span>
                                    </div>
                                    <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                                        {lead.score_breakdown?.engagement || 0}/40
                                    </div>
                                    <div className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 mt-1">Quotes & Orders</div>
                                </div>
                                <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl border border-blue-100 dark:border-blue-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Users size={16} className="text-blue-600 dark:text-blue-400" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Demographics</span>
                                    </div>
                                    <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                        {lead.score_breakdown?.demographic || 0}/30
                                    </div>
                                    <div className="text-[10px] text-blue-600/70 dark:text-blue-400/70 mt-1">Profile Quality</div>
                                </div>
                                <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl border border-purple-100 dark:border-purple-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Zap size={16} className="text-purple-600 dark:text-purple-400" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">Behavior</span>
                                    </div>
                                    <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                        {lead.score_breakdown?.behavior || 0}/30
                                    </div>
                                    <div className="text-[10px] text-purple-600/70 dark:text-purple-400/70 mt-1">Status & Priority</div>
                                </div>
                            </div>

                            <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
                                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                    <span className="font-bold">Score Calculation:</span> Based on engagement (quotes, orders), demographics (company type, contact info), and behavior (status, priority, recency).
                                </p>
                            </div>
                        </div>

                        {/* Contact Person Card */}
                        {isCompany && (
                            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 shadow-xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                                        <User size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Key Stakeholder</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <DetailItem label="Full Name" value={lead.contact_person_name} icon={User} />
                                    <DetailItem label="Direct Line" value={lead.contact_person_number} icon={Phone} />
                                    <DetailItem label="Job Title" value={lead.contact_person_job} icon={Briefcase} />
                                </div>
                            </div>
                        )}

                        {/* Notes Section */}
                        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 shadow-xl">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl">
                                    <MessageSquare size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Intelligence Notes</h3>
                            </div>
                            <div className="p-6 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700 rounded-3xl min-h-[120px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                {lead.notes || "No strategic intelligence recorded for this prospect."}
                            </div>
                        </div>

                        {/* Communication History */}
                        <CommunicationHistory entityType="Lead" entityId={id} />

                    </motion.div>
                </div>
            </main>
        </div>
    );
}
