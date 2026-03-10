import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, FileText, Settings as SettingsIcon, Plus, Search, Filter, Loader2, CheckCircle2, XCircle, Clock, ChevronRight, Copy, Smartphone, ShieldCheck, Zap, ArrowLeft, Activity, Satellite, Trash2 } from 'lucide-react';
import { useSendSMS, useSMSHistory, useSMSStats, useSMSTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate, useSMSSettings, useUpdateSettings } from './hooks/useSMS';
import { useEmployees } from '../hr/hooks/useEmployees';
import { useCustomers, useLeads } from '../crm/hooks/useCustomers';

// Stats Card pattern from Onboarding Hub
const StatsCard = ({ label, value, icon: Icon, color }) => (
    <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2rem] p-6 border border-white dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/30 flex items-center gap-5 transition-all"
    >
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${color} shadow-lg shadow-current/10`}>
            <Icon size={24} className="opacity-100" />
        </div>
        <div>
            <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{label}</p>
            <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{value}</p>
        </div>
    </motion.div>
);

const SMSManagementPage = () => {
    const [activeTab, setActiveTab] = useState('templates');
    const { data: statsRes } = useSMSStats();

    const stats = statsRes?.data || { total: 0, delivered: 0, failed: 0, pending: 0 };

    const tabs = [
        { id: 'templates', label: 'SMS Templates', icon: FileText },
        { id: 'send', label: 'Send SMS', icon: Send },
        { id: 'logs', label: 'SMS Logs', icon: MessageSquare },
        { id: 'settings', label: 'Settings', icon: SettingsIcon },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6 lg:p-10 font-sans relative overflow-hidden transition-colors duration-500">
            {/* Decorative Background Patterns from Onboarding Hub */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50/50 dark:from-blue-950/20 to-transparent pointer-events-none z-0"></div>
            <div className="absolute -top-[10%] -right-[5%] w-[40%] h-[40%] rounded-full bg-blue-100/40 dark:bg-blue-900/10 blur-3xl opacity-60 animate-pulse pointer-events-none z-0"></div>
            <div className="absolute top-[10%] -left-[5%] w-[30%] h-[30%] rounded-full bg-indigo-100/40 dark:bg-indigo-900/10 blur-3xl opacity-60 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <button className="group flex items-center text-[10px] font-black text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all mb-6 uppercase tracking-widest">
                        <div className="p-2 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 mr-3 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                            <ArrowLeft className="w-3 h-3" />
                        </div>
                        Back to Dashboard
                    </button>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-2xl p-10 rounded-[3rem] shadow-sm border border-white/50 dark:border-slate-700/50 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none group-hover:scale-150 transition-transform duration-1000"></div>

                        <div className="relative z-10">
                            <h1 className="text-4xl font-black tracking-tight mb-2">
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 uppercase tracking-tighter">
                                    Global SMS Relay
                                </span>
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed font-medium">
                                Orchestrate multi-channel messaging. Manage blueprints, broadcast updates, and monitor delivery across your secure enterprise network.
                            </p>
                        </div>

                        <div className="flex gap-4 relative z-10">
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-indigo-400 dark:text-indigo-300 uppercase tracking-[0.2em] mb-2">Network Health</span>
                                <div className="flex items-center bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800 px-6 py-3 rounded-[1.5rem] shadow-lg shadow-emerald-500/5">
                                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse mr-3 shadow-[0_0_10px_rgba(16,185,129,1)]"></div>
                                    <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">Gateway Verified</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
                >
                    <StatsCard label="Total Flux" value={stats.total} icon={Activity} color="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" />
                    <StatsCard label="Delivered" value={stats.delivered} icon={CheckCircle2} color="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" />
                    <StatsCard label="Pending" value={stats.pending} icon={Clock} color="bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" />
                    <StatsCard label="Disrupted" value={stats.failed} icon={XCircle} color="bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400" />
                </motion.div>

                {/* Navigation Tabs */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl p-2 rounded-3xl shadow-sm border border-white dark:border-slate-700 mb-10 flex flex-wrap gap-2 sticky top-6 z-30"
                >
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 relative overflow-hidden group ${isActive
                                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-200 dark:shadow-none'
                                    : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-700 transition-all'
                                    }`}
                            >
                                <Icon className={`w-4 h-4 mr-2.5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                {tab.label}
                                {isActive && (
                                    <div className="absolute inset-0 bg-white/10 mix-blend-overlay animate-pulse"></div>
                                )}
                            </button>
                        );
                    })}
                </motion.div>

                {/* Tab Content Canvas */}
                <div className="pb-20">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="bg-white dark:bg-slate-800 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 lg:p-14 relative overflow-hidden min-h-[500px]"
                        >
                            <div className="absolute top-0 right-0 w-80 h-80 bg-slate-50/50 dark:bg-slate-900/20 rounded-full blur-3xl -mr-40 -mt-40 pointer-events-none"></div>
                            <div className="relative z-10 font-sans">
                                {activeTab === 'templates' && <TemplatesTab />}
                                {activeTab === 'send' && <SendSMSTab />}
                                {activeTab === 'logs' && <LogsTab />}
                                {activeTab === 'settings' && <SettingsTab />}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

// Templates Tab Component
const TemplatesTab = () => {
    const { data: templates, isLoading } = useSMSTemplates();
    const createMutation = useCreateTemplate();
    const updateMutation = useUpdateTemplate();
    const deleteMutation = useDeleteTemplate();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [formData, setFormData] = useState({ name: '', content: '', variables: [] });

    const handleEdit = (template) => {
        setEditingTemplate(template);
        setFormData({
            name: template.name,
            content: template.content,
            variables: template.variables || []
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this template?')) {
            try {
                await deleteMutation.mutateAsync(id);
            } catch (err) {
                console.error('Delete failed:', err);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingTemplate) {
                await updateMutation.mutateAsync({ id: editingTemplate.id, ...formData });
            } else {
                await createMutation.mutateAsync(formData);
            }
            setIsModalOpen(false);
            setEditingTemplate(null);
            setFormData({ name: '', content: '', variables: [] });
        } catch (err) {
            console.error('Save failed:', err);
        }
    };

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-4" />
            <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest text-xs">Cataloging templates...</p>
        </div>
    );

    const allTemplates = templates?.data || [];

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Message Blueprints</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Pre-defined structures for high-velocity engagement.</p>
                </div>
                <button
                    onClick={() => { setEditingTemplate(null); setFormData({ name: '', content: '', variables: [] }); setIsModalOpen(true); }}
                    className="group flex items-center px-10 py-5 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl hover:bg-black dark:hover:bg-indigo-700 transition-all shadow-2xl shadow-slate-200 dark:shadow-none active:scale-95 font-black text-xs uppercase tracking-widest"
                >
                    <Plus className="w-5 h-5 mr-3 transition-transform group-hover:rotate-90 duration-300" />
                    New Blueprint
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-3 gap-8">
                {allTemplates.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="col-span-full py-32 text-center bg-slate-50/50 dark:bg-slate-900/30 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-700"
                    >
                        <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center mx-auto mb-8">
                            <FileText className="w-12 h-12 text-slate-200 dark:text-slate-700" />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Zero Blueprints Registered</h3>
                        <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto mb-10 font-medium italic">Architect your first template to optimize your communication flux.</p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-widest underline underline-offset-8 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
                        >
                            Initialize Designer
                        </button>
                    </motion.div>
                ) : (
                    allTemplates.map((template, idx) => (
                        <motion.div
                            key={template.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ y: -5 }}
                            className="group bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[2.5rem] p-10 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 dark:hover:shadow-black/20 transition-all duration-500 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-full blur-3xl -mr-16 -mt-16 transition-colors group-hover:bg-indigo-100/50"></div>

                            <div className="flex justify-between items-start mb-8 relative z-10">
                                <div className="flex items-center">
                                    <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-[1.25rem] mr-5 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 shadow-sm">
                                        <FileText className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-black text-slate-900 dark:text-white text-xl tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{template.name}</h3>
                                </div>
                                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-300 scale-90 group-hover:scale-100">
                                    <button onClick={() => handleEdit(template)} className="p-3 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-all"><SettingsIcon className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(template.id)} className="p-3 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-all"><XCircle className="w-4 h-4" /></button>
                                </div>
                            </div>

                            <div className="bg-slate-50/50 dark:bg-slate-900/30 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 mb-8 relative z-10 group-hover:bg-white dark:group-hover:bg-slate-800 group-hover:border-indigo-100 dark:group-hover:border-indigo-900/50 transition-all duration-500 shadow-inner min-h-[140px]">
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed line-clamp-4 font-medium italic">"{template.content}"</p>
                            </div>

                            <div className="flex flex-wrap gap-2 relative z-10 pt-2 border-t border-slate-50 dark:border-slate-700 group-hover:border-indigo-50 dark:group-hover:border-indigo-900 transition-colors">
                                {template.variables?.map((variable) => (
                                    <span key={variable} className="px-4 py-2 bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 text-[9px] font-black uppercase tracking-widest rounded-xl border border-indigo-100 dark:border-indigo-900 shadow-sm group-hover:bg-indigo-600 dark:group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all">
                                        {`{${variable.toUpperCase()}}`}
                                    </span>
                                ))}
                                {(!template.variables || template.variables.length === 0) && (
                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-300 dark:text-slate-600 italic py-2">No dynamic injection points</span>
                                )}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Modal for New/Edit Template */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center z-[100] p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white dark:bg-slate-800 rounded-[3.5rem] shadow-2xl max-w-xl w-full overflow-hidden relative z-10 border border-slate-100 dark:border-slate-700"
                        >
                            <div className="px-12 py-10 border-b border-slate-50 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                                <div>
                                    <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
                                        {editingTemplate ? 'Refine Logic' : 'Forge Blueprint'}
                                    </h3>
                                    <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-2 italic">Standardizing outward communication flux</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-4 text-slate-300 dark:text-slate-600 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 rounded-[1.5rem] shadow-sm transition-all active:scale-90">
                                    <XCircle className="w-8 h-8" />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-12 space-y-10">
                                <div className="space-y-3">
                                    <label className="flex items-center text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2">Blueprint Identity</label>
                                    <div className="relative group">
                                        <input
                                            type="text"
                                            className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] px-6 py-5 text-sm font-black focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all dark:text-white group-hover:bg-white dark:group-hover:bg-slate-900 group-hover:border-slate-300 dark:group-hover:border-slate-600"
                                            placeholder="Assign designation..."
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                        <Zap className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-200 dark:text-indigo-900 group-focus-within:text-indigo-500 transition-colors animate-pulse" />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center ml-2">
                                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Transmission Sequence</label>
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${formData.content.length >= 160 ? 'text-rose-500' : 'text-indigo-400 dark:text-indigo-300'}`}>
                                            Payload: {formData.content.length} / 160
                                        </span>
                                    </div>
                                    <textarea
                                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-[2rem] px-8 py-8 h-56 text-lg font-bold focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all resize-none dark:text-white group-hover:bg-white dark:group-hover:bg-slate-900 group-hover:border-slate-300 dark:group-hover:border-slate-600 leading-relaxed italic placeholder:text-slate-200 dark:placeholder:text-slate-700"
                                        placeholder="Draft sequence... Use {tag} for dynamic injection."
                                        value={formData.content}
                                        onChange={(e) => {
                                            const content = e.target.value;
                                            const matches = content.match(/\{([^}]+)\}/g) || [];
                                            const vars = [...new Set(matches.map(m => m.slice(1, -1)))];
                                            setFormData({ ...formData, content, variables: vars });
                                        }}
                                        required
                                    />
                                    {formData.variables.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-4 px-2">
                                            <span className="text-[9px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mr-2 py-2 flex items-center">Tags Detected:</span>
                                            {formData.variables.map(v => (
                                                <span key={v} className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[9px] font-black rounded-xl border border-indigo-100 dark:border-indigo-800 uppercase tracking-widest shadow-sm">{v}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="flex justify-end pt-6 gap-6">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-8 py-5 text-slate-400 dark:text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-slate-900 dark:hover:text-white transition-all"
                                    >
                                        Abort
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={createMutation.isPending || updateMutation.isPending}
                                        className="px-12 py-5 bg-indigo-600 text-white rounded-2xl hover:bg-black dark:hover:bg-black disabled:opacity-50 transition-all font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-100 dark:shadow-none active:scale-95 flex items-center"
                                    >
                                        {createMutation.isPending || updateMutation.isPending ? (
                                            <Loader2 className="w-4 h-4 animate-spin mr-3" />
                                        ) : (
                                            <ShieldCheck className="w-5 h-5 mr-3 text-emerald-400" />
                                        )}
                                        Commit Blueprint
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Send SMS Tab Component
const SendSMSTab = () => {
    const [formData, setFormData] = useState({
        recipientType: 'employee',
        recipientId: '',
        message: '',
    });
    const [success, setSuccess] = useState(null);

    const sendSmsMutation = useSendSMS();
    const { data: employeesRes, isLoading: employeesLoading } = useEmployees();
    const { data: customersRes, isLoading: customersLoading } = useCustomers();
    const { data: leadsRes, isLoading: leadsLoading } = useLeads();
    const { data: templates } = useSMSTemplates();

    const employees = employeesRes?.data ?? employeesRes ?? [];
    const customers = customersRes?.data ?? customersRes ?? [];
    const leads = leadsRes?.data ?? leadsRes ?? [];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSuccess(null);
        try {
            await sendSmsMutation.mutateAsync({
                recipients: [formData.recipientId],
                message: formData.message,
            });
            setSuccess('Broadcast sequence initiated successfully.');
            setFormData({ ...formData, message: '' });
        } catch (err) {
            console.error('Failed to send SMS:', err);
        }
    };

    const isLoading = employeesLoading || customersLoading || leadsLoading;

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-4" />
            <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest text-xs">Syncing multi-segment data map...</p>
        </div>
    );

    return (
        <div className="w-full max-w-4xl mx-auto">
            <div className="mb-14 text-center">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Direct Broadcast Target</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 italic">Identify the destination node for this high-priority transmission.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-12">
                <AnimatePresence>
                    {success && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="p-8 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-[2rem] border border-emerald-100 dark:border-emerald-800 flex items-center shadow-sm"
                        >
                            <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mr-6 shadow-sm border border-emerald-50 dark:border-emerald-900">
                                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                            </div>
                            <div>
                                <p className="font-black text-sm uppercase tracking-tight">Transmission Logic Verified</p>
                                <p className="text-xs font-medium opacity-80 mt-1">{success}</p>
                            </div>
                        </motion.div>
                    )}

                    {sendSmsMutation.isError && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="p-8 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 rounded-[2rem] border border-rose-100 dark:border-rose-800 flex items-center shadow-sm"
                        >
                            <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mr-6 shadow-sm border-rose-50 dark:border-rose-900 border">
                                <XCircle className="w-6 h-6 text-rose-500" />
                            </div>
                            <div>
                                <p className="font-black text-sm uppercase tracking-tight">Flux Disruption Detected</p>
                                <p className="text-xs font-medium opacity-80 mt-1">{sendSmsMutation.error.message}</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-3 italic">Segment Categorization</label>
                        <div className="grid grid-cols-2 gap-4">
                            {['employee', 'customer', 'lead', 'manual'].map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, recipientType: type, recipientId: '' })}
                                    className={`py-5 rounded-2xl border font-black text-[10px] uppercase tracking-widest transition-all duration-300 ${formData.recipientType === type
                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xl shadow-indigo-100 dark:shadow-none'
                                        : 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-900 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-3 flex justify-between italic">
                            Node Identification
                            {templates?.data?.length > 0 && (
                                <select
                                    className="text-[9px] text-indigo-500 dark:text-indigo-400 border-none bg-indigo-50 dark:bg-indigo-900/30 px-4 py-1.5 rounded-xl font-black tracking-widest cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors outline-none uppercase"
                                    onChange={(e) => {
                                        const template = templates?.data?.find(t => t.id.toString() === e.target.value);
                                        if (template) setFormData({ ...formData, message: template.content });
                                    }}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Apply Pattern</option>
                                    {templates?.data?.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            )}
                        </label>

                        <div className="relative group/input">
                            <select
                                className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-14 py-5 text-sm font-black focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all cursor-pointer appearance-none dark:text-white group-hover:bg-white dark:group-hover:bg-slate-800"
                                value={formData.recipientId}
                                onChange={(e) => setFormData({ ...formData, recipientId: e.target.value })}
                                required
                                disabled={formData.recipientType === 'manual'}
                            >
                                <option value="">Identify Targeted Node</option>
                                {formData.recipientType === 'employee' && employees.map(emp => (
                                    <option key={emp.employee_id} value={emp.employee_id}>{emp.full_name || emp.name} • ID:{emp.employee_id}</option>
                                ))}
                                {formData.recipientType === 'customer' && customers.map(cus => (
                                    <option key={cus.customer_id} value={cus.customer_id}>{cus.name} • ID:{cus.customer_id}</option>
                                ))}
                                {formData.recipientType === 'lead' && leads.map(lead => (
                                    <option key={lead.lead_id} value={lead.lead_id}>{lead.name || lead.first_name + ' ' + lead.last_name} • ID:{lead.lead_id}</option>
                                ))}
                            </select>
                            {formData.recipientType === 'manual' && (
                                <input
                                    type="text"
                                    placeholder="+251 ..."
                                    className="absolute inset-0 w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl px-14 py-5 text-sm font-black font-mono focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all dark:text-white"
                                    value={formData.recipientId}
                                    onChange={(e) => setFormData({ ...formData, recipientId: e.target.value })}
                                    required
                                />
                            )}
                            <Smartphone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 dark:text-slate-600 group-focus-within/input:text-indigo-500 transition-colors" />
                            <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 dark:text-slate-600 pointer-events-none" />
                        </div>
                    </div>
                </div>

                <div className="space-y-4 pt-6">
                    <div className="flex justify-between items-center ml-3">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] italic">Logic Payload</label>
                        <span className={`text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full ${formData.message.length >= 160 ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-800 animate-pulse' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800'}`}>
                            Sequence Load: {formData.message.length} / 160 Units
                        </span>
                    </div>
                    <textarea
                        className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-[3.5rem] px-10 py-10 h-64 text-xl font-black focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all resize-none shadow-inner leading-relaxed text-slate-700 dark:text-slate-300 italic placeholder:text-slate-100 dark:placeholder:text-slate-800 group-hover:bg-white dark:group-hover:bg-slate-800"
                        placeholder="Draft high-priority transmission..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        maxLength={160}
                        required
                    />
                </div>

                <div className="flex justify-center pt-12">
                    <button
                        type="submit"
                        disabled={sendSmsMutation.isPending}
                        className="group relative inline-flex items-center justify-center px-16 py-7 font-black text-white transition-all duration-300 bg-indigo-600 dark:bg-indigo-600 rounded-[2.5rem] hover:bg-black dark:hover:bg-black hover:shadow-2xl hover:shadow-indigo-500/30 dark:hover:shadow-none active:scale-95 disabled:opacity-50 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>
                        {sendSmsMutation.isPending ? (
                            <>
                                <Loader2 className="w-7 h-7 mr-4 animate-spin" />
                                <span className="uppercase tracking-[0.2em] text-xs">Transmitting...</span>
                            </>
                        ) : (
                            <>
                                <Send className="w-7 h-7 mr-4 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform" />
                                <span className="uppercase tracking-[0.2em] text-xs">Execute Transmission</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

// Logs Tab Component
const LogsTab = () => {
    const { data: historyResponse, isLoading, isError, error } = useSMSHistory();
    const logs = historyResponse?.messages || [];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'delivered': return { bg: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800', icon: CheckCircle2, label: 'Verified' };
            case 'sent_to_app': return { bg: 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 border-sky-100 dark:border-sky-800', icon: Send, label: 'In Transit' };
            case 'failed': return { bg: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-800', icon: XCircle, label: 'Intercepted' };
            default: return { bg: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-800', icon: Clock, label: 'Awaiting' };
        }
    };

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-4" />
            <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest text-xs">Querying historical ledger...</p>
        </div>
    );

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-12">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Transmission Ledger</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 italic">Cryptographic record of all organizational communications.</p>
                </div>
                <div className="relative group">
                    <input
                        type="text"
                        placeholder="Scan History..."
                        className="bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl pl-14 pr-8 py-4 text-sm font-black focus:ring-8 focus:ring-indigo-100/50 outline-none w-64 md:w-96 group-hover:bg-white dark:group-hover:bg-slate-900 group-hover:border-slate-300 dark:group-hover:border-slate-600 transition-all dark:text-white font-mono tracking-tighter"
                    />
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 dark:text-slate-600 group-focus-within:text-indigo-400" />
                </div>
            </div>

            {isError && (
                <div className="p-10 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 rounded-[2rem] border border-rose-100 dark:border-rose-900 mb-10 font-black text-xs uppercase tracking-widest">
                    Access Forbidden: {error.message}
                </div>
            )}

            <div className="overflow-hidden rounded-[3rem] border border-slate-100 dark:border-slate-700 shadow-sm shadow-indigo-100/5 dark:shadow-none transition-all hover:shadow-2xl dark:hover:shadow-black/20">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Identity ID</th>
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Destination</th>
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Logic Preview</th>
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Protocol Status</th>
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Sync Point</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-12 py-32 text-center">
                                        <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <MessageSquare className="w-10 h-10 text-slate-100 dark:text-slate-800" />
                                        </div>
                                        <p className="text-slate-300 dark:text-slate-700 font-black text-[10px] uppercase tracking-[0.2em] italic">History matrix is vacant.</p>
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log, index) => {
                                    const style = getStatusStyle(log.status);
                                    const StatusIcon = style.icon;
                                    return (
                                        <motion.tr
                                            key={log.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: index * 0.03 }}
                                            className="hover:bg-indigo-50/20 dark:hover:bg-indigo-900/10 transition-all duration-300 group"
                                        >
                                            <td className="px-12 py-8">
                                                <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 font-mono tracking-widest group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase">{log.message_id}</span>
                                            </td>
                                            <td className="px-12 py-8">
                                                <div className="flex flex-col gap-2">
                                                    {Array.isArray(log.recipients) ? log.recipients.map((phone, i) => (
                                                        <span key={i} className="text-sm font-black text-slate-900 dark:text-slate-300 font-mono tracking-tighter">{phone}</span>
                                                    )) : <span className="text-sm font-black text-slate-900 dark:text-slate-300 font-mono tracking-tighter">{log.recipients}</span>}
                                                </div>
                                            </td>
                                            <td className="px-12 py-8">
                                                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 max-w-xs truncate italic">"{log.message_body}"</p>
                                            </td>
                                            <td className="px-12 py-8">
                                                <span className={`inline-flex items-center px-4 py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest border shadow-sm ${style.bg}`}>
                                                    <StatusIcon className="w-3 h-3 mr-2" />
                                                    {style.label}
                                                </span>
                                            </td>
                                            <td className="px-12 py-8">
                                                <div className="flex flex-col text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                                                    <span className="text-slate-900 dark:text-slate-300">{new Date(log.created_at).toLocaleDateString()}</span>
                                                    <span className="mt-1 opacity-50">{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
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
    );
};

// Settings Tab Component
const SettingsTab = () => {
    const { data: settings, isLoading } = useSMSSettings();
    const updateMutation = useUpdateSettings();
    const [apiKey, setApiKey] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useMemo(() => {
        if (settings?.data?.listener_api_key) setApiKey(settings.data.listener_api_key);
    }, [settings]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateMutation.mutateAsync({ listener_api_key: apiKey, is_active: true });
            console.log('Global Relay Synchronized 🛰️');
        } catch (err) {
            console.error('Core sync failed:', err);
        } finally {
            setIsSaving(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        console.log('Intel copied to local clipboard');
    };

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-4" />
            <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest text-xs">Accessing hardware node telemetry...</p>
        </div>
    );

    const publicQueueUrl = `${window.location.protocol}//${window.location.host}/api/public/sms/queue`;
    const publicStatusUrl = `${window.location.protocol}//${window.location.host}/api/public/sms/status`;

    return (
        <div className="w-full max-w-5xl mx-auto space-y-16">
            <div className="text-center">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Infrastructure Mesh</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 italic">Configure your decentralized relay network nodes for maximum resilience.</p>
            </div>

            <div className="bg-indigo-600 dark:bg-indigo-600/90 rounded-[4rem] p-12 lg:p-16 shadow-[0_40px_100px_rgba(79,70,229,0.15)] dark:shadow-none relative overflow-hidden text-white group">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px] -mr-64 -mt-64 transition-transform group-hover:scale-110 duration-1000"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-[80px] -ml-40 -mb-40 transition-transform group-hover:scale-110 duration-1000"></div>

                <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
                    <div className="w-28 h-28 bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500">
                        <Satellite className="w-14 h-14 text-white animate-pulse" />
                    </div>
                    <div className="flex-1 text-center lg:text-left">
                        <h4 className="text-[10px] font-black text-indigo-200 dark:text-indigo-300 uppercase tracking-[0.3em] mb-4">Architecture Manifest</h4>
                        <p className="text-xl font-black leading-relaxed text-indigo-50 dark:text-indigo-100">
                            Enterprise <strong className="text-white bg-white/10 px-2 rounded">Direct-to-SIM Relay</strong> active.
                            This node functions as an immutable cache for SMS flux, polled by encrypted Android gateway hardware.
                            Zero footprint on 3rd-party clouds.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-14">
                <div className="space-y-6">
                    <div className="flex justify-between items-end ml-4">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] italic">Hardware Authentication Token</label>
                        <div className="flex items-center text-[10px] font-black text-indigo-400 dark:text-indigo-300 uppercase tracking-widest">
                            <ShieldCheck className="w-3 h-3 mr-2" /> Highly Confidential
                        </div>
                    </div>
                    <div className="relative group">
                        <input
                            type="password"
                            className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-[2.5rem] px-10 py-7 text-xl font-black tracking-[0.5em] focus:ring-[12px] focus:ring-indigo-500/5 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all group-hover:border-slate-300 dark:group-hover:border-slate-600 dark:text-white font-mono italic"
                            placeholder="Primary Mesh Key"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                        />
                        <ShieldCheck className="absolute right-10 top-1/2 -translate-y-1/2 w-7 h-7 text-slate-200 dark:text-slate-700 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black ml-4 leading-relaxed uppercase tracking-widest">
                        Node listener app requires synchronization via <code className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg text-indigo-600 dark:text-indigo-400 font-black tracking-tighter mx-1">X-API-KEY</code> header matrix.
                    </p>
                </div>

                <div className="space-y-10 pt-8 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="flex items-center text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] ml-4">
                        <Zap className="w-4 h-4 mr-3 text-amber-500" />
                        Relay Point Endpoints
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 p-8 rounded-[3rem] hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl dark:hover:shadow-black/20 transition-all group/endpoint">
                            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6 ml-1">Polling Matrix (GET)</label>
                            <div className="flex bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover/endpoint:border-indigo-200 dark:group-hover/endpoint:border-indigo-900 transition-all">
                                <span className="flex-1 px-4 py-3 text-[10px] font-black text-slate-400 dark:text-slate-600 font-mono truncate tracking-tight uppercase italic">{publicQueueUrl}</span>
                                <button onClick={() => copyToClipboard(publicQueueUrl)} className="p-4 bg-indigo-600 text-white rounded-xl hover:bg-black transition-all shadow-xl shadow-indigo-100 dark:shadow-none active:scale-90">
                                    <Copy className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 p-8 rounded-[3rem] hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl dark:hover:shadow-black/20 transition-all group/endpoint">
                            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6 ml-1">Ack Protocol (POST)</label>
                            <div className="flex bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover/endpoint:border-indigo-200 dark:group-hover/endpoint:border-indigo-900 transition-all">
                                <span className="flex-1 px-4 py-3 text-[10px] font-black text-slate-400 dark:text-slate-600 font-mono truncate tracking-tight uppercase italic">{publicStatusUrl}</span>
                                <button onClick={() => copyToClipboard(publicStatusUrl)} className="p-4 bg-indigo-600 text-white rounded-xl hover:bg-black transition-all shadow-xl shadow-indigo-100 dark:shadow-none active:scale-90">
                                    <Copy className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center pt-14">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="group relative inline-flex items-center justify-center px-16 py-7 font-black text-white transition-all duration-300 bg-black dark:bg-indigo-600 rounded-[2.5rem] hover:bg-indigo-600 dark:hover:bg-black hover:shadow-2xl hover:shadow-indigo-500/30 dark:hover:shadow-none active:scale-95 disabled:opacity-50 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out"></div>
                        {isSaving ? (
                            <>
                                <Loader2 className="w-7 h-7 mr-4 animate-spin" />
                                <span className="uppercase tracking-[0.2em] text-xs">Synchronizing Node Mesh...</span>
                            </>
                        ) : (
                            <>
                                <ShieldCheck className="w-7 h-7 mr-4 text-emerald-400" />
                                <span className="uppercase tracking-[0.2em] text-xs">Deploy Global Protocols</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SMSManagementPage;
