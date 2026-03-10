import React, { useState } from 'react';
import {
    FileText,
    Plus,
    Search,
    Trash2,
    Eye,
    MessageSquare,
    Mail,
    Send,
    Code,
    Globe,
    MoreVertical,
    ChevronRight
} from 'lucide-react';
import { useTemplates } from '../../../hooks/useMarketing';
import { Link } from 'react-router-dom';

const TemplateManager = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const { data: templates, isLoading } = useTemplates();

    const getChannelIcon = (channel) => {
        switch (channel?.toLowerCase()) {
            case 'sms': return <Smartphone className="w-4 h-4" />;
            case 'email': return <Mail className="w-4 h-4" />;
            case 'telegram': return <Send className="w-4 h-4" />;
            default: return <MessageSquare className="w-4 h-4" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Communication Templates</h1>
                    <p className="text-slate-400">Pre-defined messages for automated marketing.</p>
                </div>
                <Link to="/marketing/templates/create">
                    <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl text-white font-bold hover:scale-105 transition-all shadow-lg shadow-violet-500/20">
                        <Plus className="w-5 h-5" />
                        New Template
                    </button>
                </Link>
            </div>

            <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search templates..."
                        className="w-full bg-slate-800/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 ring-violet-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-56 bg-slate-900/40 animate-pulse rounded-2xl border border-white/5" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {templates?.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())).map((template) => (
                        <div key={template.template_id} className="group bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-violet-500/50 transition-all flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-violet-500/10 rounded-lg text-violet-400">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white group-hover:text-violet-400 transition-colors">{template.name}</h3>
                                            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                                                <span className="text-blue-400">{template.channel}</span>
                                                <span className="w-1 h-1 bg-slate-700 rounded-full" />
                                                <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> {template.language}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="text-slate-500 hover:text-white transition-colors">
                                        <MoreVertical className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="bg-slate-950/50 rounded-xl p-4 border border-white/5 mb-6">
                                    {template.subject && (
                                        <p className="text-xs text-slate-500 mb-2 font-mono"><span className="text-slate-700">Sub:</span> {template.subject}</p>
                                    )}
                                    <p className="text-sm text-slate-300 line-clamp-3 italic">"{template.content}"</p>
                                </div>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    {template.variables?.map((v, i) => (
                                        <span key={i} className="px-2 py-0.5 bg-white/5 rounded text-[10px] text-violet-400 font-mono">
                                            {`{{${v}}}`}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link
                                        to={`/marketing/templates/view/${template.template_id}`}
                                        className="p-2 hover:bg-emerald-500/10 rounded-lg text-slate-500 hover:text-emerald-400 transition-all border border-transparent hover:border-emerald-500/20"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </Link>
                                    <Link
                                        to={`/marketing/templates/edit/${template.template_id}`}
                                        className="p-2 hover:bg-violet-500/10 rounded-lg text-slate-500 hover:text-violet-400 transition-all border border-transparent hover:border-violet-500/20"
                                    >
                                        <Code className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}

                    {templates?.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-slate-900/20 rounded-2xl border border-dashed border-white/10">
                            <Code className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-white font-bold text-xl">Build communication library</h3>
                            <p className="text-slate-500 mt-2">Create reusable templates for all your marketing channels.</p>
                            <button className="mt-8 px-8 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all transition-all">
                                Add Template
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// Mocking Smartphone for the switch statement
const Smartphone = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2" /><path d="M12 18h.01" /></svg>;

export default TemplateManager;
