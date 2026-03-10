import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Shield,
    User,
    MapPin,
    Clock,
    Database,
    ArrowLeft,
    ExternalLink,
    Lock,
    ShieldAlert,
    Fingerprint
} from 'lucide-react';
import { useSecurityMonitoring } from '../../../hooks/useSecurityMonitoring';
import { useSecurityInsights } from '../../../hooks/useSecurityInsights';
import Button from '../../../components/Button';
import { motion } from 'framer-motion';

export default function SecurityEventDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { events } = useSecurityMonitoring();
    const { insights } = useSecurityInsights();

    console.log('[SecurityEventDetails] Investigation ID:', id);
    console.log('[SecurityEventDetails] Available Events:', events?.length, 'Available Signals:', insights?.signals?.length);

    // Find the event in the currently cached events (from monitoring or insights)
    const event = events?.find(e => {
        const eid = String(e.id || e.audit_id || e.audit_log_id || e.journal_id);
        return eid === id;
    }) ||
        insights?.signals?.find(s => {
            const sid = String(s.id || s.details?.id || s.details?.audit_id || s.details?.journal_id || s.details?.audit_log_id);
            return sid === id;
        });

    if (!event) {
        console.warn('[SecurityEventDetails] Event not found for ID:', id);
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <ShieldAlert className="w-16 h-16 text-slate-300 mb-4" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Event Not Found</h2>
                <p className="text-slate-500 mb-6">The requested security event could not be located in the current stream.</p>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
            </div>
        );
    }

    const context = (event.context || event.details) || {};
    const lat = context.latitude || context.lat;
    const lng = context.longtude || context.lng || context.longitude;

    return (
        <div className="page-transition">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-medium mb-8 transition-colors group"
            >
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                Back to SOC
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Event Context & Identity */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="glass-panel p-6 border-indigo-500/20">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 text-indigo-500">
                                <Shield size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Incident Analysis</h2>
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{event.level} Detection</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                                <div className="flex items-center gap-2 mb-2 text-slate-400">
                                    <Clock size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Timestamp</span>
                                </div>
                                <p className="text-sm font-mono text-slate-900 dark:text-slate-100">
                                    {new Date(event.timestamp || event.created_at).toLocaleString()}
                                </p>
                            </div>

                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                                <div className="flex items-center gap-2 mb-2 text-slate-400">
                                    <User size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Target Account</span>
                                </div>
                                <p className="text-sm font-bold text-slate-900 dark:text-indigo-400">
                                    {context.email || context.user_name || context.user_id || 'System Process'}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-1">ID: {context.user_id || 'N/A'}</p>
                            </div>

                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                                <div className="flex items-center gap-2 mb-2 text-slate-400">
                                    <Database size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Source Entity</span>
                                </div>
                                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 italic">
                                    Tenant: {context.company_id || 'Global'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel p-6 border-rose-500/20">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Lock size={16} className="text-rose-500" />
                            Containment Actions
                        </h3>
                        <div className="space-y-3">
                            <Button variant="danger" className="w-full justify-start text-xs font-bold py-3">Restrict User Access</Button>
                            <Button variant="secondary" className="w-full justify-start text-xs font-bold py-3 bg-white dark:bg-slate-900">Revoke Session Tokens</Button>
                            <Button variant="secondary" className="w-full justify-start text-xs font-bold py-3 bg-white dark:bg-slate-900">Whitelist Actor IP</Button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Geolocation & Raw Intelligence */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Map Viewer */}
                    <div className="glass-panel overflow-hidden border-slate-200 dark:border-slate-800">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <MapPin size={18} className="text-rose-500" />
                                Origin Geolocation
                            </h3>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
                                <span>Lat: {lat || 'UNK'}</span>
                                <span>•</span>
                                <span>Lng: {lng || 'UNK'}</span>
                            </div>
                        </div>
                        <div className="h-[400px] w-full bg-slate-100 dark:bg-slate-950 relative">
                            {lat && lng ? (
                                <iframe
                                    title="Source Location"
                                    width="100%"
                                    height="100%"
                                    frameBorder="0"
                                    scrolling="no"
                                    marginHeight="0"
                                    marginWidth="0"
                                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01}%2C${lat - 0.01}%2C${lng + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lng}`}
                                    className="filter grayscale-[0.5] invert-[0.1] transition-all"
                                ></iframe>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <Globe className="w-12 h-12 text-slate-300 mb-4 animate-spin-slow" />
                                    <p className="text-slate-500 font-medium">No Geolocation Data Available</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Intelligence Payload */}
                    <div className="glass-panel p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Fingerprint size={18} className="text-indigo-500" />
                                Raw Intelligence Payload
                            </h3>
                            <button className="text-xs font-bold text-indigo-500 flex items-center gap-1 hover:underline">
                                Copy DNA <ExternalLink size={12} />
                            </button>
                        </div>
                        <pre className="p-6 rounded-2xl bg-slate-950 text-emerald-500/90 font-mono text-xs overflow-x-auto border border-white/5 custom-scrollbar">
                            {JSON.stringify(event, null, 2)}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
}
