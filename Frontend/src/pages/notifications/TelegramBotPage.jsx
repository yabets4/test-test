import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Command, Settings as SettingsIcon, Search, Filter, Power, Send, AlertTriangle, CheckCircle2, Loader2, Users, ArrowRight, Zap, Shield, HelpCircle, Layout, Bell, ArrowLeft, Activity, Satellite, Globe, Trash2 } from 'lucide-react';
import {
    useTelegramSettings,
    useUpdateTelegramSettings,
    useTelegramSubscribers,
    useRunTelegramAutomation,
    useSendTelegramTest
} from './hooks/useTelegram';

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

const TelegramBotPage = () => {
    const [activeTab, setActiveTab] = useState('settings');
    const { data: subscribersRes } = useTelegramSubscribers();
    const subsCount = subscribersRes?.data?.length || 0;

    const tabs = [
        { id: 'settings', label: 'Bot Settings', icon: SettingsIcon },
        { id: 'subscribers', label: 'Subscribers', icon: Users },
        { id: 'automation', label: 'Automation', icon: Bot },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6 lg:p-10 font-sans relative overflow-hidden transition-colors duration-500">
            {/* Decorative Background Patterns from Onboarding Hub */}
            <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50/50 dark:from-indigo-950/20 to-transparent pointer-events-none z-0"></div>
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

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-2xl p-10 rounded-[3rem] shadow-sm border border-white/50 dark:border-slate-700/50 relative overflow-hidden group transition-colors duration-500">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none group-hover:scale-150 transition-transform duration-1000"></div>

                        <div className="relative z-10">
                            <h1 className="text-4xl font-black tracking-tight mb-2 flex items-center">
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 uppercase tracking-tighter">
                                    Telegram Nexus
                                </span>
                                <div className="ml-6 px-4 py-1.5 bg-indigo-600 text-[10px] text-white rounded-full uppercase tracking-[0.2em] font-black animate-pulse shadow-lg shadow-indigo-500/50">Node: Active</div>
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed font-medium">
                                Bridge system protocols to your global team. Orchestrate automated Telegram broadcasts and maintain state-of-the-art notification relay security.
                            </p>
                        </div>

                        <div className="flex gap-4 relative z-10">
                            <div className="p-5 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none flex items-center group/card transition-all">
                                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl mr-5 group-hover/card:bg-indigo-600 group-hover/card:text-white transition-all duration-300">
                                    <Satellite className="w-7 h-7 text-indigo-600 dark:text-indigo-400 group-hover/card:text-white" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-2">Relay Point</p>
                                    <p className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Mainframe Bot</p>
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
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12"
                >
                    <StatsCard label="Fleet Subscriptions" value={subsCount} icon={Users} color="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" />
                    <StatsCard label="Bot Status" value="ONLINE" icon={Zap} color="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800" />
                    <StatsCard label="Security Level" value="CIPHER-X" icon={Shield} color="bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" />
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
                                className={`flex items-center px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-500 relative overflow-hidden group ${isActive
                                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-200 dark:shadow-none'
                                    : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-700 transition-all'
                                    }`}
                            >
                                <Icon className={`w-4 h-4 mr-3 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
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
                            transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                            className="bg-white dark:bg-slate-800 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 lg:p-14 relative overflow-hidden min-h-[550px]"
                        >
                            <div className="absolute top-0 right-0 w-96 h-96 bg-slate-50/50 dark:bg-slate-900/20 rounded-full blur-[80px] -mr-48 -mt-48 pointer-events-none transition-colors"></div>
                            <div className="relative z-10 font-sans">
                                {activeTab === 'settings' && <BotSettingsTab />}
                                {activeTab === 'subscribers' && <SubscribersTab />}
                                {activeTab === 'automation' && <AutomationTab />}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

// Bot Settings Tab Component
const BotSettingsTab = () => {
    const { data: settingsRes, isLoading } = useTelegramSettings();
    const updateSettingsMutation = useUpdateTelegramSettings();
    const testMessageMutation = useSendTelegramTest();

    const [formData, setFormData] = useState({
        bot_token: '',
        owner_chat_id: '',
        is_active: true
    });

    useEffect(() => {
        if (settingsRes?.data) {
            setFormData({
                bot_token: settingsRes.data.bot_token || '',
                owner_chat_id: settingsRes.data.owner_chat_id || '',
                is_active: settingsRes.data.is_active ?? true
            });
        }
    }, [settingsRes?.data]);

    const handleSave = async () => {
        try {
            await updateSettingsMutation.mutateAsync(formData);
        } catch (err) {
            console.error('Core configuration failed:', err);
        }
    };

    const handleTest = async () => {
        if (!formData.owner_chat_id) return;
        try {
            await testMessageMutation.mutateAsync({
                chatId: formData.owner_chat_id,
                message: '🔔 <b>Protocol Test</b>\n\nYour Telegram bot is synchronized and ready for fleet-wide broadcasts! Secure link established.'
            });
        } catch (err) {
            console.error('Broadcast probe failed:', err);
        }
    };

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-6" />
            <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.3em] text-xs">Decrypting system keys...</p>
        </div>
    );

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
            <div className="lg:col-span-2 space-y-12">
                <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 flex justify-between italic">
                        Bot Authentication Token
                        <span className="text-indigo-400 dark:text-indigo-300 font-black">X-CIPHER-ENCRYPTED</span>
                    </label>
                    <div className="relative group/input">
                        <input
                            type="password"
                            value={formData.bot_token}
                            onChange={(e) => setFormData({ ...formData, bot_token: e.target.value })}
                            className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-[2rem] px-14 py-7 text-sm font-mono tracking-[0.2em] focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-600 dark:focus:border-indigo-500 outline-none transition-all group-hover/input:bg-white dark:group-hover/input:bg-slate-900 dark:text-white"
                            placeholder="Enter @BotFather credentials..."
                        />
                        <Shield className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 dark:text-slate-600 group-focus-within/input:text-indigo-500 transition-colors" />
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 italic">Primary Administrator ID</label>
                    <div className="relative group/input">
                        <input
                            type="text"
                            value={formData.owner_chat_id}
                            onChange={(e) => setFormData({ ...formData, owner_chat_id: e.target.value })}
                            className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-[2rem] px-14 py-7 text-lg font-black tracking-tight focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-600 dark:focus:border-indigo-500 outline-none transition-all group-hover/input:bg-white dark:group-hover/input:bg-slate-900 dark:text-white"
                            placeholder="e.g. 157293847"
                        />
                        <Users className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 dark:text-slate-600 group-focus-within/input:text-indigo-500 transition-colors" />
                    </div>
                    <div className="flex items-center p-6 bg-amber-50 dark:bg-amber-900/10 rounded-[2rem] border border-amber-100/50 dark:border-amber-900/30 mx-1">
                        <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-amber-200 dark:border-amber-800 mr-5">
                            <Command className="w-5 h-5 text-amber-500" />
                        </div>
                        <p className="text-xs text-amber-800 dark:text-amber-400 font-bold leading-relaxed">
                            Initialize a session and transmit <code className="bg-amber-100 dark:bg-amber-950 px-2 py-1 rounded-lg border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 uppercase tracking-tighter mx-1 font-black">/myid</code> to your bot to identify your Secure Chat Vector.
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between p-8 bg-indigo-600 dark:bg-indigo-600 rounded-[2.5rem] shadow-2xl shadow-indigo-200 dark:shadow-none overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-24 -mt-24 group-hover:scale-150 transition-transform duration-1000"></div>
                    <div className="relative z-10">
                        <h4 className="font-black text-white text-xl tracking-tight uppercase">Mainframe Bot Service</h4>
                        <p className="text-sm text-indigo-100 font-medium mt-1">Global notification relay toggle.</p>
                    </div>
                    <button
                        onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                        className={`relative z-10 flex items-center px-10 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all duration-500 ${formData.is_active
                            ? 'bg-white text-indigo-600 shadow-xl shadow-black/10 hover:bg-slate-50'
                            : 'bg-indigo-800 text-indigo-300 opacity-80 hover:bg-indigo-700'
                            }`}
                    >
                        <Power className={`w-5 h-5 mr-3 transition-transform ${formData.is_active ? 'animate-pulse' : ''}`} />
                        {formData.is_active ? 'System Online' : 'Emergency Shutdown'}
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-6 pt-6">
                    <button
                        onClick={handleTest}
                        disabled={testMessageMutation.isPending}
                        className="flex items-center justify-center px-10 py-5 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-indigo-200 dark:hover:border-indigo-900 active:scale-95 transition-all group"
                    >
                        {testMessageMutation.isPending ? <Loader2 className="w-4 h-4 mr-3 animate-spin" /> : <Send className="w-5 h-5 mr-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                        Broadcast Probe
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={updateSettingsMutation.isPending}
                        className="flex items-center justify-center px-14 py-5 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black dark:hover:bg-indigo-700 shadow-2xl shadow-slate-200 dark:shadow-none active:scale-95 transition-all"
                    >
                        {updateSettingsMutation.isPending ? <Loader2 className="w-4 h-4 mr-3 animate-spin" /> : <CheckCircle2 className="w-5 h-5 mr-3 text-emerald-400" />}
                        Commit Multi-Core Protocols
                    </button>
                </div>
            </div>

            <div className="bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-[3.5rem] p-10 h-fit sticky top-12 shadow-sm transition-all hover:shadow-2xl dark:hover:shadow-black/30 overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none transition-colors"></div>
                <div className="flex items-center mb-10">
                    <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-100 dark:shadow-none mr-5">
                        <HelpCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Onboarding Hub</h3>
                        <p className="text-[10px] font-black text-indigo-400 dark:text-indigo-300 uppercase tracking-widest mt-1">Status: Ready for Probe</p>
                    </div>
                </div>

                <div className="space-y-12 relative z-10">
                    {[
                        { step: 1, title: 'Invoke @BotFather', desc: 'Secure the Telegram patriarch and initiate the /newbot command protocol.' },
                        { step: 2, title: 'Forge Credentials', desc: 'Extract the unique API Access Token and link it to this control panel.' },
                        { step: 3, title: 'Verify Signature', desc: 'Initiate a secure session and broadcast /register ADMIN to finalize the uplink.' }
                    ].map((item, idx) => (
                        <div key={item.step} className="flex gap-8 group/step">
                            <div className="relative flex-shrink-0">
                                <div className="w-12 h-12 rounded-[1.25rem] bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-black text-sm flex items-center justify-center border border-slate-100 dark:border-slate-700 group-hover/step:bg-indigo-600 group-hover/step:text-white group-hover/step:border-indigo-600 transition-all duration-500 shadow-sm">
                                    {item.step}
                                </div>
                                {idx < 2 && <div className="absolute top-12 left-1/2 -translate-x-1/2 w-0.5 h-12 bg-slate-200 dark:bg-slate-700"></div>}
                            </div>
                            <div className="pt-1">
                                <p className="text-sm font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">{item.title}</p>
                                <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed italic">"{item.desc}"</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-14 bg-slate-900 dark:bg-slate-800 rounded-[2.5rem] p-8 text-center shadow-2xl relative overflow-hidden group/btn">
                    <div className="absolute inset-0 bg-indigo-600 translate-y-[100%] group-hover/btn:translate-y-[0%] transition-transform duration-500 z-0"></div>
                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-3 relative z-10">Neural Troubleshooting</p>
                    <button className="text-white font-black text-xs flex items-center justify-center w-full uppercase tracking-widest relative z-10 group/link">
                        Access Intel Base
                        <ArrowRight className="w-4 h-4 ml-3 group-hover/link:translate-x-2 transition-transform" />
                    </button>
                </div>
            </div>
        </div>
    );
};

// Subscribers Tab Component
const SubscribersTab = () => {
    const { data: subscribersRes, isLoading } = useTelegramSubscribers();
    const [search, setSearch] = useState('');

    const subscribers = subscribersRes?.data || [];

    const filtered = subscribers.filter(s =>
        s.external_id?.toLowerCase().includes(search.toLowerCase()) ||
        s.chat_id?.includes(search) ||
        s.subscriber_type?.toLowerCase().includes(search.toLowerCase())
    );

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-6" />
            <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.3em] text-xs">Synchronizing fleet nodes...</p>
        </div>
    );

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-14">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Subscribed Fleet</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 italic">Authorized personnel nodes synchronized with the notification mesh.</p>
                </div>
                <div className="relative group">
                    <input
                        type="text"
                        placeholder="Scan Fleet Identifiers..."
                        className="bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] pl-14 pr-8 py-5 text-sm font-black focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-600 dark:focus:border-indigo-500 outline-none w-64 md:w-96 group-hover:bg-white dark:group-hover:bg-slate-900 group-hover:border-slate-300 dark:group-hover:border-slate-600 transition-all dark:text-white font-mono tracking-tighter"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 dark:text-slate-600 group-focus-within:text-indigo-400" />
                </div>
            </div>

            <div className="overflow-hidden rounded-[3rem] border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-2xl dark:hover:shadow-black/20 transition-all duration-500">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Node Rank</th>
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Hardware Signature</th>
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Vector Address</th>
                                <th className="px-12 py-8 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em]">Link Pulse</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {filtered.length > 0 ? filtered.map((sub, index) => (
                                <motion.tr
                                    key={sub.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: index * 0.03 }}
                                    className="hover:bg-indigo-50/20 dark:hover:bg-indigo-900/10 transition-all duration-300 group"
                                >
                                    <td className="px-12 py-8">
                                        <div className={`inline-flex px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border ${sub.subscriber_type === 'Employee' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800' :
                                            sub.subscriber_type === 'Owner' ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800 shadow-lg shadow-indigo-500/10' :
                                                'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-800'
                                            }`}>
                                            {sub.subscriber_type}
                                        </div>
                                    </td>
                                    <td className="px-12 py-8 text-sm font-black text-slate-900 dark:text-slate-200 font-mono tracking-tighter uppercase group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                        {sub.external_id || 'System-Root'}
                                    </td>
                                    <td className="px-12 py-8 text-sm font-bold text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition-colors font-mono tracking-widest">
                                        {sub.chat_id}
                                    </td>
                                    <td className="px-12 py-8">
                                        <div className="flex items-center">
                                            <div className={`w-3 h-3 rounded-full mr-4 ${sub.is_active ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.7)] animate-pulse' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${sub.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-600'}`}>
                                                {sub.is_active ? 'Uplink Verified' : 'Dormant Node'}
                                            </span>
                                        </div>
                                    </td>
                                </motion.tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="px-12 py-40 text-center">
                                        <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-slate-100 dark:border-slate-800 shadow-inner">
                                            <Users className="w-12 h-12 text-slate-200 dark:text-slate-700" />
                                        </div>
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight uppercase">Fleet Matrix Void</h3>
                                        <p className="text-slate-400 dark:text-slate-500 font-medium max-w-sm mx-auto italic leading-relaxed">Direct your team to initiate the <code className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-indigo-600 dark:text-indigo-400 font-black tracking-tighter mx-1 uppercase">/register</code> protocol with your bot.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// Automation Tab Component
const AutomationTab = () => {
    const runAutomationMutation = useRunTelegramAutomation();

    const handleRun = async () => {
        try {
            await runAutomationMutation.mutateAsync();
        } catch (err) {
            console.error('Sentience trigger failure:', err);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-16">
            <div className="text-center">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Intelligence Core</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 italic">Autonomous monitoring algorithms for global enterprise health telemetry.</p>
            </div>

            <div className="bg-gradient-to-br from-indigo-700 to-indigo-950 p-12 lg:p-20 rounded-[4rem] shadow-[0_50px_100px_rgba(79,70,229,0.2)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px] -mr-64 -mt-64 transition-transform group-hover:scale-125 duration-1000"></div>
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-[80px] -ml-48 -mb-48 transition-transform group-hover:scale-125 duration-1000"></div>

                <div className="relative z-10 text-center flex flex-col items-center">
                    <motion.div
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.8, ease: "anticipate" }}
                        className="w-28 h-28 bg-white/10 backdrop-blur-2xl rounded-[3rem] flex items-center justify-center shadow-inner mb-10 border border-white/20"
                    >
                        <Zap className="w-14 h-14 text-white animate-pulse" />
                    </motion.div>

                    <h3 className="text-4xl font-black text-white tracking-tight mb-6 uppercase">Autonomous Sentinel</h3>
                    <p className="text-indigo-100 max-w-xl mx-auto mb-14 font-medium leading-relaxed italic text-lg">
                        The engine executes deep-scan diagnostics on inventory levels and financial liquidity every 24 hours. Critical deviations trigger immediate encrypted broadcasts.
                    </p>

                    <button
                        onClick={handleRun}
                        disabled={runAutomationMutation.isPending}
                        className="group relative inline-flex items-center justify-center px-16 py-7 font-black text-indigo-700 transition-all duration-500 bg-white rounded-[2.5rem] hover:bg-black hover:text-white hover:shadow-2xl hover:shadow-black/30 active:scale-95 disabled:opacity-50 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-indigo-50 translate-x-[-100%] group-hover:translate-x-[0%] transition-transform duration-500 ease-out z-0"></div>
                        <span className="relative z-10 flex items-center uppercase tracking-[0.2em] text-xs">
                            {runAutomationMutation.isPending ? (
                                <Loader2 className="w-6 h-6 mr-4 animate-spin" />
                            ) : (
                                <Bell className="w-6 h-6 mr-4 group-hover:scale-125 transition-transform" />
                            )}
                            Sync Sentinel Probe
                        </span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 px-2 lg:px-6">
                <div className="group bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-10 rounded-[3.5rem] hover:shadow-[0_40px_80px_rgba(245,158,11,0.08)] hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50/50 dark:bg-amber-900/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-amber-100/50 transition-colors"></div>
                    <div className="flex items-center mb-8">
                        <div className="p-4 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl shadow-sm border border-amber-100 dark:border-amber-800 group-hover:bg-amber-600 group-hover:text-white transition-all duration-500">
                            <Layout className="w-6 h-6" />
                        </div>
                        <h4 className="ml-5 font-black text-slate-900 dark:text-white tracking-tight text-xl uppercase">Resource Depletion</h4>
                    </div>
                    <p className="text-[10px] text-slate-300 dark:text-slate-600 font-black leading-relaxed mb-6 uppercase tracking-widest italic font-mono">"Logic: Resource Index &lt; Min_Limit"</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">Monitors total raw material inventory and initiates alerts for critical procurement intervention across the global mesh.</p>
                </div>

                <div className="group bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-10 rounded-[3.5rem] hover:shadow-[0_40px_80px_rgba(244,63,94,0.08)] hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50/50 dark:bg-rose-900/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-rose-100/50 transition-colors"></div>
                    <div className="flex items-center mb-8">
                        <div className="p-4 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl shadow-sm border border-rose-100 dark:border-rose-800 group-hover:bg-rose-600 group-hover:text-white transition-all duration-500">
                            <Shield className="w-6 h-6" />
                        </div>
                        <h4 className="ml-5 font-black text-slate-900 dark:text-white tracking-tight text-xl uppercase">Liquidity Breach</h4>
                    </div>
                    <p className="text-[10px] text-slate-300 dark:text-slate-600 font-black leading-relaxed mb-6 uppercase tracking-widest italic font-mono">"Logic: Profit_Delta &lt; -15% Period"</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">Conducts real-time financial ratio monitoring to flag critical dips in corporate profitability matrix and fiscal stability.</p>
                </div>
            </div>
        </div>
    );
};

export default TelegramBotPage;
