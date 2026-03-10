import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Settings, Save, Globe, Smartphone, Image as ImageIcon,
    Mail, Phone, Facebook, Instagram, Twitter, Linkedin,
    Palette, Layout, CheckCircle2, AlertCircle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/input';
import { useEcommerceConfig } from './hooks/useEcommerceConfig';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const EcommerceConfigPage = () => {
    const { config, isLoading, updateConfig, isUpdating } = useEcommerceConfig();
    const [formData, setFormData] = useState({
        store_name: '',
        logo_url: '',
        banner_text: '',
        contact_email: '',
        contact_phone: '',
        social_links: { facebook: '', instagram: '', twitter: '', linkedin: '' },
        currency: 'USD',
        is_store_enabled: true,
        theme_config: { primary_color: '#4F46E5', secondary_color: '#9333EA' }
    });
    const [saveStatus, setSaveStatus] = useState(null);

    useEffect(() => {
        if (config) {
            setFormData({
                ...config,
                social_links: typeof config.social_links === 'string' ? JSON.parse(config.social_links) : (config.social_links || formData.social_links),
                theme_config: typeof config.theme_config === 'string' ? JSON.parse(config.theme_config) : (config.theme_config || formData.theme_config)
            });
        }
    }, [config]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSocialChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            social_links: { ...prev.social_links, [name]: value }
        }));
    };

    const handleThemeChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            theme_config: { ...prev.theme_config, [field]: value }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateConfig(formData);
            setSaveStatus({ type: 'success', message: 'Configuration updated successfully!' });
            setTimeout(() => setSaveStatus(null), 3000);
        } catch (err) {
            setSaveStatus({ type: 'error', message: 'Failed to update configuration.' });
        }
    };

    if (isLoading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
            <LoadingSpinner size="lg" />
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 lg:p-12">
            <div className="max-w-6xl mx-auto space-y-8">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <div className="flex items-center gap-4 mb-3">
                            <div className="p-3 bg-indigo-500 rounded-2xl shadow-lg ring-4 ring-indigo-500/20">
                                <Settings className="text-white w-8 h-8" />
                            </div>
                            <h1 className="text-4xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                                Storefront <span className="text-indigo-500">Config</span>
                            </h1>
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic ml-1">Command Center for Online Sales Channels</p>
                    </div>

                    <Button
                        onClick={handleSubmit}
                        disabled={isUpdating}
                        className="w-full md:w-auto px-12 py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group transition-all hover:scale-105 active:scale-95"
                    >
                        {isUpdating ? <LoadingSpinner size="sm" /> : <Save className="w-5 h-5 group-hover:animate-pulse" />}
                        Sync Global Settings
                    </Button>
                </header>

                {saveStatus && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-6 rounded-3xl border flex items-center gap-4 ${saveStatus.type === 'success'
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                                : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                            }`}
                    >
                        {saveStatus.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                        <span className="text-[10px] font-black uppercase tracking-widest italic">{saveStatus.message}</span>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Identity */}
                    <div className="lg:col-span-2 space-y-8">
                        <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 shadow-2xl rounded-[3rem]">
                            <div className="flex items-center gap-3 mb-8">
                                <Globe className="text-indigo-600" size={20} />
                                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Brand Identity</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <Input
                                    label="STORE NAME"
                                    name="store_name"
                                    value={formData.store_name}
                                    onChange={handleChange}
                                    placeholder="e.g., Enterprise Flagship Store"
                                    className="rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase h-14"
                                />
                                <Input
                                    label="LOGO RESOURCE URL"
                                    name="logo_url"
                                    value={formData.logo_url}
                                    onChange={handleChange}
                                    placeholder="https://cloud.cdn/logo.png"
                                    className="rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase h-14"
                                />
                                <div className="md:col-span-2">
                                    <Input
                                        label="PROMOTIONAL BANNER TEXT"
                                        name="banner_text"
                                        value={formData.banner_text}
                                        onChange={handleChange}
                                        placeholder="WINTER COLLECTION LIVE - FREE SHIPPING ON ORDERS > $500"
                                        className="rounded-2xl bg-white/50 dark:bg-slate-900/50 border-none font-black italic tracking-widest text-[10px] uppercase h-14"
                                    />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700 shadow-2xl rounded-[3rem]">
                            <div className="flex items-center gap-3 mb-8">
                                <Smartphone className="text-indigo-600" size={20} />
                                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">Contact & Social</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <Input
                                    label="SUPPORT EMAIL"
                                    name="contact_email"
                                    value={formData.contact_email}
                                    onChange={handleChange}
                                    icon={<Mail size={16} />}
                                    className="rounded-2xl h-14 text-xs font-bold"
                                />
                                <Input
                                    label="SUPPORT PHONE"
                                    name="contact_phone"
                                    value={formData.contact_phone}
                                    onChange={handleChange}
                                    icon={<Phone size={16} />}
                                    className="rounded-2xl h-14 text-xs font-bold"
                                />
                            </div>

                            <div className="space-y-4">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">Extended Social Presence</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input name="facebook" value={formData.social_links.facebook} onChange={handleSocialChange} placeholder="Facebook URL" icon={<Facebook size={14} />} className="rounded-xl h-12 text-xs" />
                                    <Input name="instagram" value={formData.social_links.instagram} onChange={handleSocialChange} placeholder="Instagram URL" icon={<Instagram size={14} />} className="rounded-xl h-12 text-xs" />
                                    <Input name="twitter" value={formData.social_links.twitter} onChange={handleSocialChange} placeholder="Twitter/X URL" icon={<Twitter size={14} />} className="rounded-xl h-12 text-xs" />
                                    <Input name="linkedin" value={formData.social_links.linkedin} onChange={handleSocialChange} placeholder="LinkedIn URL" icon={<Linkedin size={14} />} className="rounded-xl h-12 text-xs" />
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Settings Sidebar */}
                    <div className="space-y-8">
                        <Card className="p-8 bg-slate-900 dark:bg-slate-900 border border-slate-800 shadow-2xl rounded-[3rem]">
                            <div className="flex items-center gap-3 mb-6">
                                <Palette className="text-indigo-400" size={20} />
                                <h2 className="text-sm font-black text-white uppercase italic tracking-widest">Interface Skin</h2>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-3 block">Primary Accent</label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="color"
                                            value={formData.theme_config.primary_color}
                                            onChange={(e) => handleThemeChange('primary_color', e.target.value)}
                                            className="w-12 h-12 rounded-xl overflow-hidden border-2 border-slate-700 bg-transparent"
                                        />
                                        <code className="text-[10px] font-bold text-slate-500 uppercase">{formData.theme_config.primary_color}</code>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-3 block">Secondary Variant</label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="color"
                                            value={formData.theme_config.secondary_color}
                                            onChange={(e) => handleThemeChange('secondary_color', e.target.value)}
                                            className="w-12 h-12 rounded-xl overflow-hidden border-2 border-slate-700 bg-transparent"
                                        />
                                        <code className="text-[10px] font-bold text-slate-500 uppercase">{formData.theme_config.secondary_color}</code>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-8 bg-indigo-600 shadow-2xl rounded-[3rem] relative overflow-hidden group">
                            <div className="relative z-10 space-y-4">
                                <div className="p-3 bg-white/20 rounded-2xl w-fit">
                                    <Layout className="text-white" size={20} />
                                </div>
                                <h3 className="text-lg font-black text-white uppercase italic tracking-tighter leading-none">System Status</h3>
                                <div className="flex items-center gap-3 py-2 px-4 bg-white rounded-2xl w-fit">
                                    <div className={`w-3 h-3 rounded-full animate-pulse ${formData.is_store_enabled ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                    <span className="text-[10px] font-black text-slate-950 uppercase italic tracking-widest">
                                        {formData.is_store_enabled ? 'STORE OPERATIONAL' : 'STORE OFFLINE'}
                                    </span>
                                </div>
                                <button
                                    onClick={() => setFormData(p => ({ ...p, is_store_enabled: !p.is_store_enabled }))}
                                    className="w-full py-3 bg-slate-950 text-white rounded-xl text-[10px] font-black uppercase italic tracking-widest shadow-xl group-hover:bg-black transition-colors"
                                >
                                    {formData.is_store_enabled ? 'Initiate Maintenance' : 'Resume Operations'}
                                </button>
                            </div>
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-[60px] opacity-10 -translate-y-12 translate-x-12" />
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EcommerceConfigPage;
