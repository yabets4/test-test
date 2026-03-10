import React, { useState } from 'react';
import { useEntityCommunications, useCreateCommunication, useDeleteCommunication } from '../hooks/useCommunication';
import {
    MessageSquare,
    Phone,
    Mail,
    Calendar,
    StickyNote,
    Plus,
    Trash2,
    Clock,
    ChevronDown,
    X
} from 'lucide-react';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';

const TYPE_CONFIG = {
    Email: { icon: Mail, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-blue-200 dark:border-blue-800' },
    Call: { icon: Phone, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/30', border: 'border-green-200 dark:border-green-800' },
    Meeting: { icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/30', border: 'border-purple-200 dark:border-purple-800' },
    Note: { icon: StickyNote, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-200 dark:border-amber-800' },
};

const defaultConfig = TYPE_CONFIG.Note;

const CommunicationHistory = ({ entityType, entityId, compact = false }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newComm, setNewComm] = useState({ type: 'Note', summary: '', details: '' });

    const { data: communications = [], isLoading } = useEntityCommunications(entityType, entityId);
    const createMutation = useCreateCommunication();
    const deleteMutation = useDeleteCommunication();

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newComm.summary.trim()) return;
        try {
            await createMutation.mutateAsync({
                entity_type: entityType,
                entity_id: entityId,
                ...newComm
            });
            setIsAdding(false);
            setNewComm({ type: 'Note', summary: '', details: '' });
        } catch (error) {
            console.error('Failed to create communication:', error);
            alert('Failed to add entry. Please try again.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this entry?')) return;
        try {
            await deleteMutation.mutateAsync({ id, entity_type: entityType, entity_id: entityId });
        } catch (error) {
            console.error('Failed to delete communication:', error);
        }
    };

    if (isLoading) return (
        <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="sm" />
        </div>
    );

    return (
        <div className="relative">
            {/* Gradient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 rounded-2xl blur-2xl opacity-10 dark:opacity-20 pointer-events-none" />

            <div className="relative backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-6 transition-all duration-300">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                            <MessageSquare className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                Interaction History
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                                {communications.length} {communications.length === 1 ? 'entry' : 'entries'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="flex items-center gap-2 px-4 py-2 border-2 border-indigo-500/30 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl transition-all duration-200 hover:shadow-lg text-sm font-bold"
                    >
                        {isAdding ? <X size={16} /> : <Plus size={16} />}
                        {isAdding ? 'Cancel' : 'Add Entry'}
                    </button>
                </div>

                {/* Add Entry Form */}
                <AnimatePresence>
                    {isAdding && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-6 overflow-hidden"
                        >
                            <form onSubmit={handleCreate} className="backdrop-blur-sm bg-gradient-to-br from-indigo-50/80 to-purple-50/80 dark:from-gray-800/80 dark:to-gray-900/80 rounded-xl border border-indigo-200/50 dark:border-indigo-700/50 p-5 shadow-lg">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                                    <select
                                        className="px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all font-medium text-slate-700 dark:text-slate-200"
                                        value={newComm.type}
                                        onChange={(e) => setNewComm({ ...newComm, type: e.target.value })}
                                    >
                                        <option value="Note">📝 Note</option>
                                        <option value="Email">📧 Email</option>
                                        <option value="Call">📞 Call</option>
                                        <option value="Meeting">📅 Meeting</option>
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="Summary / Subject *"
                                        className="md:col-span-3 px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                                        value={newComm.summary}
                                        onChange={(e) => setNewComm({ ...newComm, summary: e.target.value })}
                                        required
                                    />
                                </div>
                                <textarea
                                    placeholder="Additional details / notes (optional)..."
                                    rows="3"
                                    className="w-full px-4 py-3 mb-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none resize-none transition-all text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                                    value={newComm.details}
                                    onChange={(e) => setNewComm({ ...newComm, details: e.target.value })}
                                />
                                <div className="flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsAdding(false)}
                                        className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all duration-200 text-sm font-bold text-slate-600 dark:text-slate-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={createMutation.isPending}
                                        className="px-6 py-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 text-sm"
                                    >
                                        {createMutation.isPending ? 'Saving...' : 'Save Entry'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Timeline */}
                <div className="space-y-5">
                    {communications.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 mb-4">
                                <MessageSquare className="w-8 h-8 text-gray-400" />
                            </div>
                            <p className="text-gray-400 italic font-medium">No history recorded yet.</p>
                            <p className="text-sm text-gray-500 mt-1">Click "Add Entry" to start tracking interactions</p>
                        </div>
                    ) : (
                        communications.map((comm, index) => {
                            const config = TYPE_CONFIG[comm.type] || defaultConfig;
                            const Icon = config.icon;
                            return (
                                <motion.div
                                    key={comm.communication_id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="relative pl-10 pb-5 last:pb-0 group"
                                >
                                    {/* Timeline Line */}
                                    {index !== communications.length - 1 && (
                                        <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-gradient-to-b from-indigo-200 via-purple-200 to-pink-200 dark:from-indigo-800 dark:via-purple-800 dark:to-pink-800" />
                                    )}

                                    {/* Timeline Dot */}
                                    <div className={`absolute left-0 top-0 w-8 h-8 rounded-full ${config.bg} border-2 border-white dark:border-gray-900 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                                        <Icon size={15} className={config.color} />
                                    </div>

                                    {/* Content Card */}
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 via-purple-400/10 to-pink-400/10 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        <div className="relative bg-white/60 dark:bg-gray-800/60 rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-4 hover:shadow-lg transition-all duration-300 group-hover:border-indigo-300 dark:group-hover:border-indigo-600">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${config.bg} ${config.color} border ${config.border}`}>
                                                            {comm.type}
                                                        </span>
                                                        <span className="font-semibold text-gray-900 dark:text-white text-sm">
                                                            {comm.summary}
                                                        </span>
                                                    </div>
                                                    {comm.details && (
                                                        <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap leading-relaxed mt-1">
                                                            {comm.details}
                                                        </p>
                                                    )}
                                                    <div className="flex items-center gap-3 mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                                                        <Clock className="w-3 h-3" />
                                                        <span>{new Date(comm.occurred_at).toLocaleString()}</span>
                                                        {comm.created_by_name && (
                                                            <span className="text-slate-400 dark:text-slate-500">· by {comm.created_by_name}</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleDelete(comm.communication_id)}
                                                    className="ml-3 opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
                                                    title="Delete entry"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommunicationHistory;
