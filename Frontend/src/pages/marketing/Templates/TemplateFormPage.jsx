import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Mail,
    Smartphone,
    Send,
    ArrowLeft,
    Save,
    Code,
    User,
    ShoppingBag,
    Trophy,
    Ticket,
    Info,
    AlertCircle,
    Loader2
} from 'lucide-react';
import { useTemplate, useCreateTemplate, useUpdateTemplate } from '../../../hooks/useMarketing';

const TemplateFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = id && id !== 'new';

    const { data: template, isLoading: loadingTemplate } = useTemplate(id);
    const createMutation = useCreateTemplate();
    const updateMutation = useUpdateTemplate();

    const [form, setForm] = useState({
        name: '',
        channel: 'Email',
        subject: '',
        content: '',
        language: 'English',
        variables: []
    });

    useEffect(() => {
        if (template) {
            setForm({
                name: template.name || '',
                channel: template.channel || 'Email',
                subject: template.subject || '',
                content: template.content || '',
                language: template.language || 'English',
                variables: template.variables || []
            });
        }
    }, [template]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await updateMutation.mutateAsync({ id, data: form });
            } else {
                await createMutation.mutateAsync(form);
            }
            navigate('/marketing/templates');
        } catch (err) {
            console.error("Save failed:", err);
        }
    };

    const insertPlaceholder = (placeholder) => {
        setForm(prev => ({
            ...prev,
            content: prev.content + ` {{${placeholder}}}`
        }));
    };

    const placeholders = {
        Customer: ['customer_name', 'customer_email', 'customer_phone'],
        'Orders & Quotes': ['order_id', 'sale_amount', 'items_list', 'tracking_url'],
        Affiliates: ['referral_code', 'tier_name', 'commission_rate', 'payout_amount'],
        Promotions: ['coupon_code', 'discount_value', 'expiry_date']
    };

    if (loadingTemplate && isEdit) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-violet-500 animate-spin" />
                <p className="text-slate-400 font-medium">Fetching template details...</p>
            </div>
        );
    }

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
                        <h1 className="text-4xl font-bold text-white tracking-tight">
                            {isEdit ? 'Edit Template' : 'Create Template'}
                        </h1>
                        <p className="text-slate-400 mt-1">Design cross-channel communication with dynamic variables.</p>
                    </div>
                </div>
                <button
                    onClick={handleSubmit}
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl font-bold text-white shadow-lg hover:shadow-violet-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                    {createMutation.isPending || updateMutation.isPending ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <Save className="w-5 h-5" />
                    )}
                    {isEdit ? 'Save Changes' : 'Create Template'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-6">
                    <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 ml-1">Template Name</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all placeholder:text-slate-700"
                                    placeholder="e.g., Welcome Email"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 ml-1">Channel</label>
                                <div className="flex gap-2 p-1 bg-slate-950/50 rounded-2xl border border-white/5">
                                    {['Email', 'SMS', 'Telegram'].map(ch => (
                                        <button
                                            key={ch}
                                            onClick={() => setForm(f => ({ ...f, channel: ch }))}
                                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-xs transition-all ${form.channel === ch
                                                    ? 'bg-slate-800 text-white shadow-xl ring-1 ring-white/10'
                                                    : 'text-slate-500 hover:text-slate-300'
                                                }`}
                                        >
                                            {ch === 'Email' && <Mail className="w-4 h-4" />}
                                            {ch === 'SMS' && <Smartphone className="w-4 h-4" />}
                                            {ch === 'Telegram' && <Send className="w-4 h-4" />}
                                            {ch}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {form.channel === 'Email' && (
                            <div className="space-y-2 animate-in fade-in duration-300">
                                <label className="text-sm font-bold text-slate-400 ml-1">Subject Line</label>
                                <input
                                    name="subject"
                                    value={form.subject}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all placeholder:text-slate-700 font-medium"
                                    placeholder="e.g., Welcome to our network {{customer_name}}!"
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-400 ml-1 flex justify-between">
                                Content Body
                                <span className="text-[10px] text-slate-600 font-mono italic">Rich text support coming soon</span>
                            </label>
                            <textarea
                                name="content"
                                value={form.content}
                                onChange={handleChange}
                                rows={10}
                                className="w-full bg-slate-950/50 border border-white/5 rounded-3xl px-6 py-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all placeholder:text-slate-700 font-mono text-sm leading-relaxed"
                                placeholder="Write your message here. Use buttons on the right to insert variables..."
                            />
                        </div>
                    </section>
                </div>

                {/* Placeholders Sidebar */}
                <div className="space-y-6">
                    <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-violet-500/10 rounded-xl">
                                <Code className="w-5 h-5 text-violet-400" />
                            </div>
                            <h2 className="font-bold text-white text-lg">Dynamic Variables</h2>
                        </div>

                        <div className="space-y-6 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
                            {Object.entries(placeholders).map(([category, items]) => (
                                <div key={category} className="space-y-3">
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 flex items-center gap-2">
                                        {category === 'Customer' && <User className="w-3 h-3" />}
                                        {category === 'Orders & Quotes' && <ShoppingBag className="w-3 h-3" />}
                                        {category === 'Affiliates' && <Trophy className="w-3 h-3" />}
                                        {category === 'Promotions' && <Ticket className="w-3 h-3" />}
                                        {category}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {items.map(item => (
                                            <button
                                                key={item}
                                                onClick={() => insertPlaceholder(item)}
                                                className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-white/5 rounded-lg text-[11px] font-mono text-violet-400 hover:text-violet-300 transition-all"
                                            >
                                                {`{{${item}}}`}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                            <div className="flex gap-3">
                                <Info className="w-5 h-5 text-blue-400 shrink-0" />
                                <p className="text-[11px] text-slate-400 leading-relaxed italic">
                                    Click any variable above to insert it at the end of your content. These will be automatically replaced with live data when sending.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
                        <div className="flex items-center gap-3 mb-4 text-amber-500">
                            <AlertCircle className="w-5 h-5" />
                            <h2 className="font-bold text-white">Channel Policy</h2>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                            {form.channel === 'SMS'
                                ? "SMS templates are limited to 160 characters for standard delivery. Use short, punchy copy."
                                : form.channel === 'Email'
                                    ? "Ensure your subject line is engaging to increase open rates. Avoid spammy keywords."
                                    : "Telegram messages support Markdown formatting. Use bold for key highlights."}
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default TemplateFormPage;
