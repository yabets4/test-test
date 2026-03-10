import React, { useState } from 'react';
import { useAllCommunications, useDeleteCommunication } from '../hooks/useCommunication';
import {
    MessageSquare,
    Trash2,
    Clock,
    Filter,
    Search,
    Mail,
    Phone,
    Calendar,
    StickyNote,
    User,
    ArrowRight
} from 'lucide-react';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import PageWrapper from '../../../components/ui/PageWrapper';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const TYPE_CONFIG = {
    Email: { icon: Mail, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/30' },
    Call: { icon: Phone, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/30' },
    Meeting: { icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/30' },
    Note: { icon: StickyNote, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/30' },
};

const ENTITY_TYPE_LINKS = {
    Lead: (id) => `/crm/lead/details/${id}`,
    Customer: (id) => `/crm/customers/profile/${id}`,
    Opportunity: (id) => `/crm/opportunities/edit/${id}`,
    Quote: (id) => `/crm/quotes/${id}`,
};

const CommunicationLogPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('All');

    const { data: communications = [], isLoading } = useAllCommunications(100);
    const deleteMutation = useDeleteCommunication();

    const filteredComm = communications.filter(c => {
        const matchesSearch = (c.summary + c.details + c.entity_id).toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = typeFilter === 'All' || c.type === typeFilter;
        return matchesSearch && matchesType;
    });

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this entry permanently?')) return;
        try {
            await deleteMutation.mutateAsync({ id });
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    if (isLoading) return (
        <PageWrapper>
            <div className="flex items-center justify-center min-h-[60vh]">
                <LoadingSpinner size="lg" />
            </div>
        </PageWrapper>
    );

    return (
        <PageWrapper>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Communication Activity Log
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
                            Tracking every touchpoint across your CRM pipeline
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-4">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search history..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2.5 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all w-64 shadow-xs"
                            />
                        </div>

                        <div className="flex items-center bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-xl p-1 shadow-xs">
                            {['All', 'Email', 'Call', 'Meeting', 'Note'].map(type => (
                                <button
                                    key={type}
                                    onClick={() => setTypeFilter(type)}
                                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${typeFilter === type
                                            ? 'bg-indigo-500 text-white shadow-md'
                                            : 'text-slate-500 hover:text-indigo-500'
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Table View */}
                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800 shadow-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-800">
                                    <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type & Summary</th>
                                    <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Entity / Subject</th>
                                    <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Created By</th>
                                    <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Occurred At</th>
                                    <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                                {filteredComm.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-20 text-center">
                                            <div className="flex flex-col items-center">
                                                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl mb-4">
                                                    <MessageSquare className="w-8 h-8 text-slate-300" />
                                                </div>
                                                <p className="text-slate-400 font-medium">No activity matching your search</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredComm.map((comm, idx) => {
                                        const config = TYPE_CONFIG[comm.type] || TYPE_CONFIG.Note;
                                        const Icon = config.icon;
                                        const link = ENTITY_TYPE_LINKS[comm.entity_type]?.(comm.entity_id);

                                        return (
                                            <motion.tr
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: idx * 0.02 }}
                                                key={comm.communication_id}
                                                className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                                            >
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`p-2.5 rounded-xl ${config.bg} ${config.color} border border-white/50 dark:border-slate-700 shadow-xs`}>
                                                            <Icon size={16} />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
                                                                {comm.summary}
                                                            </div>
                                                            {comm.details && (
                                                                <div className="text-xs text-slate-500 line-clamp-1 mt-0.5 max-w-xs">
                                                                    {comm.details}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    {link ? (
                                                        <Link
                                                            to={link}
                                                            className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-600 dark:text-slate-300 hover:text-indigo-600 rounded-lg text-xs font-bold transition-all"
                                                        >
                                                            <span className="opacity-50">{comm.entity_type}:</span>
                                                            {comm.entity_id}
                                                            <ArrowRight size={10} className="ml-1" />
                                                        </Link>
                                                    ) : (
                                                        <span className="text-xs font-bold text-slate-400 italic">
                                                            {comm.entity_type} {comm.entity_id}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                                            <User size={12} className="text-slate-500" />
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                                            {comm.created_by_name || 'System'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                                        <Clock size={12} />
                                                        {new Date(comm.occurred_at).toLocaleString()}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <button
                                                        onClick={() => handleDelete(comm.communication_id)}
                                                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </motion.tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </PageWrapper>
    );
};

export default CommunicationLogPage;
