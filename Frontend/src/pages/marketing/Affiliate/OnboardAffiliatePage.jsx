import React, { useState } from 'react';
import {
    Users,
    ChevronRight,
    ArrowLeft,
    Save,
    User,
    Building2,
    Phone,
    Mail,
    CreditCard,
    Settings,
    CheckCircle2,
    Activity,
    Trash2,
    Loader2, Plus, Trophy
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCreateAffiliate, useAffiliateTiers } from '../../../hooks/useMarketing';

const OnboardAffiliatePage = () => {
    const navigate = useNavigate();
    const createAffiliate = useCreateAffiliate();
    const { data: dynamicTiers } = useAffiliateTiers();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        organization: '',
        type: 'Individual',
        tier_id: '',
        contact_info: {
            email: '',
            phone: '',
            whatsapp: ''
        },
        metadata: {
            // Influencer specific - Multi-channel support
            social_links: [
                { platform: '', handle: '', followers: '' }
            ],
            // Shop/Reseller/Other specific
            location: '',
            registration_no: '',
            specialty: '',
            portfolio_url: '',
            team_size: '',
            region: ''
        },
        payment_method: {
            type: 'Bank Transfer',
            account_name: '',
            account_number: '',
            bank_name: ''
        },
        initial_rule: {
            commission_type: 'Percentage',
            rate: 10
        }
    });

    const types = ['Individual', 'Shop', 'Designer', 'Contractor', 'Agent', 'Influencer', 'Reseller'];
    const commissionTypes = ['Percentage', 'Fixed'];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createAffiliate.mutateAsync(formData);
            navigate('/marketing/affiliates');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header omitted for brevity in diff, but assume same style */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/marketing/affiliates" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors">
                        <ArrowLeft className="w-5 h-5 text-white" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-white">Onboard Sales Partner</h1>
                        <p className="text-slate-400">Register a new performance-based sales entity.</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 pb-20">
                {/* Entity Classification */}
                <Section title="Entity Classification" icon={User}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Partner Type</label>
                            <select
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                            >
                                {types.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2 lg:col-span-2">
                            <label className="text-sm font-medium text-slate-300">Organization Name</label>
                            <input
                                value={formData.organization}
                                onChange={e => setFormData({ ...formData, organization: e.target.value })}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                placeholder="Entity / Brand Name"
                            />
                        </div>
                    </div>
                </Section>

                {/* Direct Contact */}
                <Section title="Point of Contact" icon={Mail}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Full Name</label>
                            <input
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                placeholder="Manager / Individual Name"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Work Email</label>
                            <input
                                required
                                type="email"
                                value={formData.contact_info.email}
                                onChange={e => setFormData({ ...formData, contact_info: { ...formData.contact_info, email: e.target.value } })}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Phone / WhatsApp</label>
                            <input
                                required
                                value={formData.contact_info.phone}
                                onChange={e => setFormData({ ...formData, contact_info: { ...formData.contact_info, phone: e.target.value } })}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                            />
                        </div>
                    </div>
                </Section>

                {/* Dynamic Metadata based on Type */}
                {formData.type === 'Influencer' && (
                    <Section title="Social Channel Metrics" icon={Activity}>
                        <div className="space-y-6">
                            {formData.metadata.social_links.map((link, index) => (
                                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-slate-950/40 rounded-2xl relative border border-white/5">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Platform</label>
                                        <select
                                            value={link.platform}
                                            onChange={e => {
                                                const newLinks = [...formData.metadata.social_links];
                                                newLinks[index].platform = e.target.value;
                                                setFormData({ ...formData, metadata: { ...formData.metadata, social_links: newLinks } });
                                            }}
                                            className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                        >
                                            <option value="">Select Platform</option>
                                            <option value="Instagram">Instagram</option>
                                            <option value="TikTok">TikTok</option>
                                            <option value="YouTube">YouTube</option>
                                            <option value="Telegram">Telegram</option>
                                            <option value="X (Twitter)">X (Twitter)</option>
                                            <option value="Facebook">Facebook</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Handle / Link</label>
                                        <input
                                            value={link.handle}
                                            onChange={e => {
                                                const newLinks = [...formData.metadata.social_links];
                                                newLinks[index].handle = e.target.value;
                                                setFormData({ ...formData, metadata: { ...formData.metadata, social_links: newLinks } });
                                            }}
                                            className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                            placeholder="@username"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Follower Count</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                value={link.followers}
                                                onChange={e => {
                                                    const newLinks = [...formData.metadata.social_links];
                                                    newLinks[index].followers = e.target.value;
                                                    setFormData({ ...formData, metadata: { ...formData.metadata, social_links: newLinks } });
                                                }}
                                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                                placeholder="e.g. 50000"
                                            />
                                            {formData.metadata.social_links.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const newLinks = formData.metadata.social_links.filter((_, i) => i !== index);
                                                        setFormData({ ...formData, metadata: { ...formData.metadata, social_links: newLinks } });
                                                    }}
                                                    className="p-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl transition-all border border-rose-500/20"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() => {
                                    setFormData({
                                        ...formData,
                                        metadata: {
                                            ...formData.metadata,
                                            social_links: [...formData.metadata.social_links, { platform: '', handle: '', followers: '' }]
                                        }
                                    });
                                }}
                                className="flex items-center gap-2 px-6 py-3 bg-violet-600/10 hover:bg-violet-600/20 text-violet-400 border border-violet-500/20 rounded-xl font-bold text-sm transition-all"
                            >
                                <Plus className="w-4 h-4" /> Add Another Channel
                            </button>
                        </div>
                    </Section>
                )}

                {(formData.type === 'Designer' || formData.type === 'Contractor') && (
                    <Section title="Professional Credentials" icon={Activity}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Specialization / Expertise</label>
                                <input
                                    value={formData.metadata.specialty}
                                    onChange={e => setFormData({ ...formData, metadata: { ...formData.metadata, specialty: e.target.value } })}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                    placeholder="e.g. Interior Design, Structural Engineering"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Portfolio / Website URL</label>
                                <input
                                    value={formData.metadata.portfolio_url}
                                    onChange={e => setFormData({ ...formData, metadata: { ...formData.metadata, portfolio_url: e.target.value } })}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                    placeholder="https://..."
                                />
                            </div>
                        </div>
                    </Section>
                )}

                {formData.type === 'Agent' && (
                    <Section title="Agency Structure" icon={Users}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Sub-Agents / Team Size</label>
                                <input
                                    type="number"
                                    value={formData.metadata.team_size}
                                    onChange={e => setFormData({ ...formData, metadata: { ...formData.metadata, team_size: e.target.value } })}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Operating Region</label>
                                <input
                                    value={formData.metadata.region}
                                    onChange={e => setFormData({ ...formData, metadata: { ...formData.metadata, region: e.target.value } })}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                    placeholder="e.g. East Africa"
                                />
                            </div>
                        </div>
                    </Section>
                )}

                {(formData.type === 'Shop' || formData.type === 'Reseller') && (
                    <Section title="Business Operations" icon={Building2}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">{formData.type === 'Shop' ? 'Store Location' : 'Warehouse Location'}</label>
                                <input
                                    value={formData.metadata.location}
                                    onChange={e => setFormData({ ...formData, metadata: { ...formData.metadata, location: e.target.value } })}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                    placeholder="Physical address"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Trade License / Tax ID</label>
                                <input
                                    value={formData.metadata.registration_no}
                                    onChange={e => setFormData({ ...formData, metadata: { ...formData.metadata, registration_no: e.target.value } })}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                />
                            </div>
                        </div>
                    </Section>
                )}

                {/* Commission Setting */}
                <Section title="Compensation & Rewards" icon={Trophy}>
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Standard Sales Tier</label>
                                <select
                                    value={formData.tier_id}
                                    onChange={e => {
                                        const tierId = e.target.value;
                                        const selectedTier = dynamicTiers?.find(t => t.tier_id === parseInt(tierId));
                                        setFormData({
                                            ...formData,
                                            tier_id: tierId,
                                            initial_rule: {
                                                ...formData.initial_rule,
                                                rate: selectedTier ? selectedTier.commission_rate : formData.initial_rule.rate
                                            }
                                        });
                                    }}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                >
                                    <option value="">Select Tier (Default Rules)</option>
                                    {dynamicTiers?.map(t => <option key={t.tier_id} value={t.tier_id}>{t.name} ({t.commission_rate}%)</option>)}
                                </select>
                                <p className="text-[10px] text-slate-500 italic px-1">Tiers define base commission levels.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Reward Structure</label>
                                <select
                                    value={formData.initial_rule.commission_type}
                                    onChange={e => setFormData({ ...formData, initial_rule: { ...formData.initial_rule, commission_type: e.target.value } })}
                                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                >
                                    {commissionTypes.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">
                                    Initial Commission ({formData.initial_rule.commission_type === 'Percentage' ? '%' : 'ETB'})
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        required
                                        value={formData.initial_rule.rate}
                                        onChange={e => setFormData({ ...formData, initial_rule: { ...formData.initial_rule, rate: e.target.value } })}
                                        className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                                    />
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Custom Override</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-violet-600/5 border border-violet-500/20 rounded-2xl">
                            <div className="flex items-start gap-3">
                                <Settings className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-violet-100 italic">Strategic Pricing Note</p>
                                    <p className="text-xs text-slate-400 leading-relaxed">
                                        The selected Sales Tier determines the partner's growth path. The Initial Commission can be modified here to provide a signup bonus or custom contractual rate that differs from the global tier standard.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Section>

                {/* Payout Info */}
                <Section title="Accounting Details" icon={CreditCard}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Bank Name</label>
                            <input
                                value={formData.payment_method.bank_name}
                                onChange={e => setFormData({ ...formData, payment_method: { ...formData.payment_method, bank_name: e.target.value } })}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Account Number</label>
                            <input
                                value={formData.payment_method.account_number}
                                onChange={e => setFormData({ ...formData, payment_method: { ...formData.payment_method, account_number: e.target.value } })}
                                className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 ring-violet-500/40 outline-none transition-all"
                            />
                        </div>
                    </div>
                </Section>

                <div className="flex justify-end pt-6">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-xl shadow-violet-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                        Onboard Sales Partner
                    </button>
                </div>
            </form>
        </div>
    );
};

const Section = ({ title, icon: Icon, children }) => (
    <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <div className="p-1.5 bg-violet-500/10 rounded-lg">
                <Icon className="w-5 h-5 text-violet-400" />
            </div>
            <h3 className="text-xl font-bold text-white">{title}</h3>
        </div>
        {children}
    </div>
);

export default OnboardAffiliatePage;
