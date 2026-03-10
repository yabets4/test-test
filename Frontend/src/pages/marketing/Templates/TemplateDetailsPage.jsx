import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Mail,
    Smartphone,
    Send,
    ArrowLeft,
    Edit3,
    Clock,
    Calendar,
    Code,
    MessageSquare,
    Eye,
    Tag,
    Globe,
    Copy,
    Trash2,
    Loader2, Info
} from 'lucide-react';
import { useTemplate } from '../../../hooks/useMarketing';

const TemplateDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: template, isLoading, isError } = useTemplate(id);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-violet-500 animate-spin" />
                <p className="text-slate-400 font-medium">Loading template details...</p>
            </div>
        );
    }

    if (isError || !template) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <div className="p-4 bg-rose-500/10 rounded-2xl text-rose-500">Template not found</div>
                <button
                    onClick={() => navigate('/marketing/templates')}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Templates
                </button>
            </div>
        );
    }

    const channelIcons = {
        Email: Mail,
        SMS: Smartphone,
        Telegram: Send
    };
    const Icon = channelIcons[template.channel] || MessageSquare;

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/marketing/templates')}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-white" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-bold text-white tracking-tight">{template.name}</h1>
                            <span className="px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-[10px] font-black uppercase tracking-widest text-violet-400">
                                {template.channel}
                            </span>
                        </div>
                        <p className="text-slate-400 mt-1 flex items-center gap-2 italic">
                            Published in {template.language || 'English'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Link to={`/marketing/templates/edit/${id}`}>
                        <button className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold text-white transition-all">
                            <Edit3 className="w-5 h-5" />
                            Edit Template
                        </button>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Preview Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                            <div className="flex items-center gap-3">
                                <Eye className="w-5 h-5 text-emerald-400" />
                                <h3 className="font-bold text-white uppercase tracking-wider text-xs">Dynamic Preview</h3>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-rose-500/50" />
                                <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                                <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                            </div>
                        </div>

                        <div className="p-8 space-y-6">
                            {template.channel === 'Email' && (
                                <div className="pb-6 border-b border-white/5">
                                    <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Subject</div>
                                    <div className="text-xl font-bold text-white leading-tight">
                                        {template.subject || '(No Subject)'}
                                    </div>
                                </div>
                            )}

                            <div className="space-y-4">
                                <div className="text-[10px] font-black uppercase text-slate-500">Message Content</div>
                                <div className="bg-slate-950/50 border border-white/5 rounded-2xl p-6 font-mono text-sm leading-relaxed text-slate-300 min-h-[200px] whitespace-pre-wrap">
                                    {template.content || '(Empty content)'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Details */}
                <div className="space-y-6">
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 space-y-6">
                        <div className="flex items-center gap-3">
                            <Info className="w-5 h-5 text-violet-400" />
                            <h3 className="font-bold text-white text-lg">Template Info</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-3 border-b border-white/5">
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    <Tag className="w-4 h-4" /> ID
                                </div>
                                <span className="text-white font-mono text-xs">{id}</span>
                            </div>
                            <div className="flex justify-between items-center py-3 border-b border-white/5">
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    <Globe className="w-4 h-4" /> Language
                                </div>
                                <span className="text-white font-medium">{template.language || 'English'}</span>
                            </div>
                            <div className="flex justify-between items-center py-3 border-b border-white/5">
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    <Clock className="w-4 h-4" /> Created
                                </div>
                                <span className="text-white font-medium text-xs">
                                    {template.created_at ? new Date(template.created_at).toLocaleDateString() : 'N/A'}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-600">Active Placeholders</h4>
                            <div className="flex flex-wrap gap-2">
                                {(template.content.match(/{{[^{}]+}}/g) || []).map((match, i) => (
                                    <span key={i} className="px-2 py-1 bg-slate-800 rounded text-[10px] font-mono text-violet-400 border border-white/5">
                                        {match}
                                    </span>
                                ))}
                                {!(template.content.match(/{{[^{}]+}}/g)) && (
                                    <span className="text-xs text-slate-600 italic">No placeholders detected</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
                        <div className="flex items-center gap-3 mb-4 text-emerald-500">
                            <Eye className="w-5 h-5" />
                            <h2 className="font-bold text-white">Live Status</h2>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed italic">
                            This template is ready for use in automated campaigns and direct broadcasts.
                            Edit the content to update all active marketing triggers.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TemplateDetailsPage;
