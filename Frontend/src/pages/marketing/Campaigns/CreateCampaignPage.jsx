import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Megaphone,
    Calendar,
    Target,
    Layers,
    ArrowLeft,
    CheckCircle2,
    Save,
    Users,
    Briefcase,
    CreditCard,
    FileText,
    TrendingUp
} from 'lucide-react';
import {
    useCreateCampaign,
    useUpdateCampaign,
    useCampaign,
    useSegments,
    useStaffList,
    useFinanceAccounts,
    useProjects
} from '../../../hooks/useMarketing';

const CreateCampaignPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const createCampaign = useCreateCampaign();
    const updateCampaign = useUpdateCampaign();
    const { data: campaign, isLoading: isCampaignLoading } = useCampaign(id);

    // ERP Integration Lists
    const { data: segments } = useSegments();
    const { data: staff } = useStaffList();
    const { data: accounts } = useFinanceAccounts();
    const { data: projects } = useProjects();

    const [formData, setFormData] = useState({
        name: '',
        type: 'Promotion',
        start_date: '',
        end_date: '',
        budget: '',
        channels: [],
        status: 'Draft',
        description: '',
        responsible_staff_id: '',
        allocated_account_id: '',
        segment_id: '',
        related_project_id: '',
        target_product_id: ''
    });

    useEffect(() => {
        if (campaign) {
            setFormData({
                ...campaign,
                budget: campaign.budget || '',
                channels: Array.isArray(campaign.channels) ? campaign.channels : JSON.parse(campaign.channels || '[]'),
                start_date: campaign.start_date ? campaign.start_date.split('T')[0] : '',
                end_date: campaign.end_date ? campaign.end_date.split('T')[0] : '',
                responsible_staff_id: campaign.responsible_staff_id || '',
                allocated_account_id: campaign.allocated_account_id || '',
                segment_id: campaign.segment_id || '',
                related_project_id: campaign.related_project_id || '',
                target_product_id: campaign.target_product_id || ''
            });
        }
    }, [campaign]);

    const [availableChannels] = useState(['SMS', 'Email', 'Telegram', 'WhatsApp', 'In-app']);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await updateCampaign.mutateAsync({ id, data: formData });
            } else {
                await createCampaign.mutateAsync(formData);
            }
            navigate('/marketing/campaigns');
        } catch (err) {
            console.error('Failed to save campaign:', err);
        }
    };

    const toggleChannel = (channel) => {
        setFormData(prev => ({
            ...prev,
            channels: prev.channels.includes(channel)
                ? prev.channels.filter(c => c !== channel)
                : [...prev.channels, channel]
        }));
    };

    if (isEdit && isCampaignLoading) return <div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div></div>;

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <button
                onClick={() => navigate('/marketing/campaigns')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Campaigns
            </button>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-violet-600 rounded-xl">
                            <Megaphone className="w-6 h-6 text-white" />
                        </div>
                        {isEdit ? 'Edit Campaign' : 'Create New Campaign'}
                    </h1>
                    <p className="text-slate-400 mt-2 text-lg">
                        {isEdit ? `Modifying ${formData.name}` : 'Define your goals and reach your audience effectively.'}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <label className="block md:col-span-2">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Campaign Name</span>
                                <input
                                    type="text"
                                    required
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all"
                                    placeholder="e.g. Summer Flash Sale 2026"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </label>

                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Type</span>
                                <select
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all appearance-none"
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option>Promotion</option>
                                    <option>Referral</option>
                                    <option>Loyalty</option>
                                    <option>Announcement</option>
                                    <option>Re-engagement</option>
                                </select>
                            </label>

                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Status</span>
                                <select
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all appearance-none"
                                    value={formData.status}
                                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <option>Draft</option>
                                    <option>Active</option>
                                    <option>Paused</option>
                                    <option>Completed</option>
                                </select>
                            </label>
                        </div>

                        <label className="block">
                            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <FileText className="w-4 h-4" /> Description & Plan
                            </span>
                            <textarea
                                className="mt-2 w-full h-32 bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all resize-none"
                                placeholder="Describe the campaign objectives, message content, and intended outcome..."
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </label>
                    </div>

                    {/* ERP Integration Section */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Layers className="w-24 h-24" />
                        </div>

                        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                            <Layers className="w-5 h-5 text-blue-400" />
                            Universal ERP Connectivity
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* CRM Segment */}
                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Users className="w-4 h-4 text-violet-400" /> Target Segment
                                </span>
                                <select
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all appearance-none"
                                    value={formData.segment_id}
                                    onChange={e => setFormData({ ...formData, segment_id: e.target.value })}
                                >
                                    <option value="">Select Target Audience...</option>
                                    {segments?.map(s => (
                                        <option key={s.segment_id} value={s.segment_id}>{s.name}</option>
                                    ))}
                                </select>
                            </label>

                            {/* HR Responsible Staff */}
                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Users className="w-4 h-4 text-green-400" /> Responsible Staff
                                </span>
                                <select
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all appearance-none"
                                    value={formData.responsible_staff_id}
                                    onChange={e => setFormData({ ...formData, responsible_staff_id: e.target.value })}
                                >
                                    <option value="">Assign Stakeholder...</option>
                                    {staff?.map(s => (
                                        <option key={s.employee_id} value={s.employee_id}>{s.full_name}</option>
                                    ))}
                                </select>
                            </label>

                            {/* Finance Allocation */}
                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-amber-400" /> Allocation Account
                                </span>
                                <select
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all appearance-none"
                                    value={formData.allocated_account_id}
                                    onChange={e => setFormData({ ...formData, allocated_account_id: e.target.value })}
                                >
                                    <option value="">Select Expense Account...</option>
                                    {accounts?.map(a => (
                                        <option key={a.account_id} value={a.account_id}>{a.account_name} ({a.account_code})</option>
                                    ))}
                                </select>
                            </label>

                            {/* Project Sync */}
                            <label className="block">
                                <span className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Briefcase className="w-4 h-4 text-blue-400" /> Link as Project
                                </span>
                                <select
                                    className="mt-2 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 ring-violet-500/50 outline-none transition-all appearance-none"
                                    value={formData.related_project_id}
                                    onChange={e => setFormData({ ...formData, related_project_id: e.target.value })}
                                >
                                    <option value="">Stand-alone Campaign</option>
                                    {projects?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Timeline & Budget */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 shadow-2xl">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-violet-400 mb-2">
                                <Calendar className="w-5 h-5" />
                                <span className="text-sm font-bold uppercase tracking-widest">Timeline</span>
                            </div>
                            <label className="block">
                                <span className="text-xs text-slate-500">Start Date</span>
                                <input
                                    type="date"
                                    required
                                    className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 ring-violet-500/50 outline-none"
                                    value={formData.start_date}
                                    onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                />
                            </label>
                            <label className="block">
                                <span className="text-xs text-slate-500">End Date (Optional)</span>
                                <input
                                    type="date"
                                    className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 ring-violet-500/50 outline-none"
                                    value={formData.end_date}
                                    onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                />
                            </label>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <div className="flex items-center gap-2 text-blue-400 mb-2">
                                <Target className="w-5 h-5" />
                                <span className="text-sm font-bold uppercase tracking-widest">Budget</span>
                            </div>
                            <label className="block">
                                <span className="text-xs text-slate-500">Initial Allocation ($)</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    className="mt-1 w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 ring-blue-500/50 outline-none"
                                    placeholder="0.00"
                                    value={formData.budget}
                                    onChange={e => setFormData({ ...formData, budget: e.target.value })}
                                />
                            </label>

                            {isEdit && (
                                <div className="p-3 bg-blue-600/10 border border-blue-500/20 rounded-xl space-y-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-400">Attributed Revenue:</span>
                                        <span className="text-blue-400 font-bold">${Number(formData.actual_revenue || 0).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-400">ROI:</span>
                                        <span className="text-green-400 font-bold">
                                            {formData.budget > 0 ? (((formData.actual_revenue || 0) / formData.budget) * 100).toFixed(1) : 0}%
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <TrendingUp className="w-4 h-4" /> Channels
                            </span>
                            <div className="flex flex-wrap gap-2">
                                {availableChannels.map(channel => (
                                    <button
                                        key={channel}
                                        type="button"
                                        onClick={() => toggleChannel(channel)}
                                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${formData.channels.includes(channel)
                                            ? 'bg-violet-600 border-violet-500 text-white'
                                            : 'bg-slate-950/50 border-white/10 text-slate-400'
                                            }`}
                                    >
                                        {channel}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button
                            type="submit"
                            disabled={createCampaign.isPending || updateCampaign.isPending}
                            className="w-full py-4 bg-gradient-to-r from-violet-600 to-blue-600 rounded-2xl text-white font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-violet-500/30 disabled:opacity-50"
                        >
                            {(createCampaign.isPending || updateCampaign.isPending)
                                ? 'Saving...'
                                : <><Save className="w-5 h-5" /> {isEdit ? 'Update Campaign' : 'Save Campaign'}</>}
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate('/marketing/campaigns')}
                            className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-sm font-medium transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateCampaignPage;
