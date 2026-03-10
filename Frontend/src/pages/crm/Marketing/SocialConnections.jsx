import React, { useState } from 'react';
import { useSocialConnections, useConnectSocial, useDisconnectSocial } from '../hooks/useMarketing';
import { Plus, Facebook, Instagram, Video, Trash2, Globe, ShieldCheck, Key, AlertCircle, CheckCircle2, Link2, Sparkles } from 'lucide-react';

const SocialConnections = () => {
    const { data: connections, isLoading } = useSocialConnections();
    const connectMutation = useConnectSocial();
    const disconnectMutation = useDisconnectSocial();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ platform: 'facebook', handle: '', access_token: '', page_id: '', account_id: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await connectMutation.mutateAsync(formData);
        setIsModalOpen(false);
        setFormData({ platform: 'facebook', handle: '', access_token: '', page_id: '', account_id: '' });
    };

    if (isLoading) return (
        <div className="flex flex-col justify-center items-center p-40 space-y-4">
            <div className="relative">
                <ShieldCheck className="animate-pulse w-16 h-16 text-indigo-600" />
            </div>
            <p className="text-indigo-600 font-black tracking-widest uppercase text-sm">Securing Pipelines...</p>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Header / Intro */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl opacity-10 blur"></div>
                <div className="relative flex flex-col md:flex-row justify-between items-center gap-6 bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-indigo-500/10 rounded-2xl">
                            <Link2 className="w-8 h-8 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Secure Social Hub</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Bridge your organic accounts to your ERP ecosystem</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="group relative flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 font-bold whitespace-nowrap"
                    >
                        <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                        Link New Account
                        <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                    </button>
                </div>
            </div>

            {/* Connections Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {connections?.map((acc) => (
                    <div key={acc.id} className="group relative">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-[32px] opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                        <div className="relative bg-white dark:bg-gray-800 p-8 rounded-[32px] shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col hover:shadow-2xl transition-all duration-500 overflow-hidden">
                            {/* Platform Watermark */}
                            <div className="absolute -top-6 -right-6 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-700 rotate-12 group-hover:rotate-0 group-hover:scale-150">
                                {getPlatformIcon(acc.platform, 120)}
                            </div>

                            <div className="flex items-center gap-4 mb-8">
                                <div className={`p-4 rounded-[22px] text-white shadow-xl transition-transform group-hover:scale-110 ${getPlatformColor(acc.platform)}`}>
                                    {getPlatformIcon(acc.platform, 24)}
                                </div>
                                <div>
                                    <h3 className="font-black text-xl text-gray-900 dark:text-white capitalize tracking-tight">{acc.platform}</h3>
                                    <p className="text-indigo-500 dark:text-indigo-400 text-xs font-black uppercase tracking-widest">{acc.handle || '@connected_account'}</p>
                                </div>
                            </div>

                            <div className="bg-gray-50/50 dark:bg-gray-900/30 rounded-2xl p-5 space-y-3 mb-8 border border-gray-100 dark:border-gray-800">
                                <MetaRow icon={<Globe size={14} />} label="Pipeline ID" value={acc.page_id || acc.account_id} />
                                <MetaRow icon={<ShieldCheck size={14} />} label="Security" value="Active & Encrypted" color="text-emerald-500" />
                                <MetaRow icon={<Sparkles size={14} />} label="Sync" value="Real-time Active" />
                            </div>

                            <button
                                onClick={() => { if (confirm("Terminate this connection?")) disconnectMutation.mutate(acc.id) }}
                                className="mt-auto flex items-center justify-center gap-3 py-4 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-all border-2 border-transparent hover:border-red-100 dark:hover:border-red-900/30 font-bold text-sm"
                            >
                                <Trash2 size={16} />
                                Terminate Connection
                            </button>
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {connections?.length === 0 && (
                    <div className="col-span-full py-32 bg-white dark:bg-gray-800 rounded-[40px] border-2 border-dashed border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center shadow-xl">
                        <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-full mb-6">
                            <Link2 size={64} className="text-gray-200 dark:text-gray-700" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white">Zero Active Nodes</h3>
                        <p className="text-gray-500 dark:text-gray-400 max-w-sm mt-2 font-medium">Connect your organic profiles to bridge your social content with ERP products.</p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="mt-8 px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
                        >
                            Establish First Node
                        </button>
                    </div>
                )}
            </div>

            {/* Connection Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-gray-800 rounded-[40px] w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white/10">
                        {/* Modal Hero */}
                        <div className="relative p-10 bg-gradient-to-br from-indigo-600 to-indigo-900 text-white overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="text-3xl font-black tracking-tight">Node Integration</h3>
                                <p className="opacity-80 text-sm mt-1 font-medium italic">Authorize organic data streams for cross-platform mapping.</p>
                            </div>
                            <Key className="absolute -bottom-4 -right-4 text-white/10 rotate-12" size={160} />
                            <div className="absolute top-10 right-10">
                                <Link2 className="animate-pulse text-indigo-400/30" size={40} />
                            </div>
                        </div>

                        {/* Modal Form */}
                        <form onSubmit={handleSubmit} className="p-10 space-y-6">
                            <div className="grid grid-cols-3 gap-4">
                                <PlatformRadio current={formData.platform} platform="facebook" icon={<Facebook size={24} />} onClick={() => setFormData({ ...formData, platform: 'facebook' })} />
                                <PlatformRadio current={formData.platform} platform="instagram" icon={<Instagram size={24} />} onClick={() => setFormData({ ...formData, platform: 'instagram' })} />
                                <PlatformRadio current={formData.platform} platform="tiktok" icon={<Video size={24} />} onClick={() => setFormData({ ...formData, platform: 'tiktok' })} />
                            </div>

                            <div className="space-y-5">
                                <FormInput label="Official Handle" placeholder="@globalbrand" value={formData.handle} onChange={(v) => setFormData({ ...formData, handle: v })} icon={<Globe size={16} />} />
                                <FormInput label="Secure Secret Key" placeholder="Paste access token..." value={formData.access_token} type="password" onChange={(v) => setFormData({ ...formData, access_token: v })} icon={<Key size={16} />} />

                                <div className="grid grid-cols-2 gap-5">
                                    <FormInput label="Page Node ID" placeholder="Meta ID" value={formData.page_id} onChange={(v) => setFormData({ ...formData, page_id: v })} />
                                    <FormInput label="Account ID" placeholder="Advertiser ID" value={formData.account_id} onChange={(v) => setFormData({ ...formData, account_id: v })} />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs text-gray-500 flex-1 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all border border-transparent hover:border-gray-100">Abort</button>
                                <button type="submit" disabled={connectMutation.isPending} className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black uppercase tracking-widest text-xs flex-1 shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 disabled:opacity-50 transition-all">
                                    {connectMutation.isPending ? 'Verifying Node...' : 'Establish Link'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const PlatformRadio = ({ current, platform, icon, onClick }) => (
    <button type="button" onClick={onClick} className={`flex flex-col items-center justify-center p-5 rounded-3xl border-2 transition-all duration-300 group ${current === platform ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : 'border-gray-100 dark:border-gray-700 text-gray-300 dark:text-gray-600 hover:border-indigo-200'}`}>
        <div className={current === platform ? 'scale-110 shadow-lg p-3 rounded-2xl bg-white dark:bg-gray-800' : 'p-3 rounded-2xl transition-transform group-hover:scale-105'}>
            {icon}
        </div>
        <span className="text-[9px] font-black uppercase mt-3 tracking-widest">{platform}</span>
    </button>
);

const FormInput = ({ label, value, onChange, placeholder, type = "text", icon }) => (
    <div className="space-y-2">
        <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">
            {icon}
            {label}
        </label>
        <input
            type={type}
            required
            className="w-full bg-gray-50 dark:bg-gray-900 border-2 border-transparent focus:border-indigo-600 p-4 rounded-2xl outline-none dark:text-white transition-all font-medium text-sm placeholder:text-gray-300 dark:placeholder:text-gray-700 shadow-inner"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />
    </div>
);

const MetaRow = ({ icon, label, value, color = "text-gray-500 dark:text-gray-400" }) => (
    <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-gray-400 font-bold">
            <span className="opacity-70">{icon}</span>
            <span className="uppercase tracking-widest text-[9px]">{label}</span>
        </div>
        <span className={`font-black tracking-tight ${color} truncate max-w-[120px]`}>{value || '---'}</span>
    </div>
);

const getPlatformIcon = (platform, size = 20) => {
    switch (platform) {
        case 'facebook': return <Facebook size={size} />;
        case 'instagram': return <Instagram size={size} />;
        case 'tiktok': return <Video size={size} />;
        default: return <Globe size={size} />;
    }
};

const getPlatformColor = (platform) => {
    switch (platform) {
        case 'facebook': return 'bg-[#1877F2]';
        case 'instagram': return 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]';
        case 'tiktok': return 'bg-[#000000]';
        default: return 'bg-gray-600';
    }
};

export default SocialConnections;
