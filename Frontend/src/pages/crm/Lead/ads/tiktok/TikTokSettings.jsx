import React, { useState, useEffect } from 'react';
import { useConnectTikTok, useTikTokSettings } from '../../../hooks/useTikTokAds';
import { Save, Loader2, CheckCircle, AlertCircle, Key, Shield, Link2, Sparkles, Video } from 'lucide-react';

const TikTokSettings = () => {
    const { data: savedSettings, isLoading: isSettingsLoading } = useTikTokSettings();
    const connectMutation = useConnectTikTok();

    const [credentials, setCredentials] = useState({
        access_token: '',
        pixel_id: '',
        account_id: ''
    });

    // Populate form with saved settings when they load
    useEffect(() => {
        if (savedSettings) {
            setCredentials({
                access_token: savedSettings.access_token || '',
                pixel_id: savedSettings.pixel_id || '',
                account_id: savedSettings.account_id || ''
            });
        }
    }, [savedSettings]);

    const handleSave = () => {
        if (!credentials.access_token || !credentials.account_id) {
            alert("Access Token and Account ID are required.");
            return;
        }
        connectMutation.mutate(credentials);
    };

    if (isSettingsLoading) {
        return (
            <div className="flex flex-col justify-center items-center p-40 space-y-4">
                <Loader2 className="animate-spin w-12 h-12 text-pink-500" />
                <p className="text-pink-600 font-black tracking-widest uppercase text-xs">Decrypting Settings...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 mb-4 shadow-lg shadow-pink-500/30">
                    <Video className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-4xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                    TikTok Integration
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">
                    Authorize the bridge between your ERP and TikTok Marketing API
                </p>
            </div>

            {/* Status Banner */}
            {!savedSettings && (
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-3xl opacity-20 blur"></div>
                    <div className="relative bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 p-6 rounded-3xl border border-pink-200 dark:border-pink-800">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-pink-500/10 rounded-xl">
                                <AlertCircle className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-black text-pink-800 dark:text-pink-300 text-lg mb-1">
                                    Connection Pending
                                </h4>
                                <p className="text-sm text-pink-600 dark:text-pink-400">
                                    Enter your credentials below to establish a secure link with TikTok Ads Manager.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Form Card */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Form Header */}
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-750 px-8 py-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-pink-500/10 rounded-xl">
                                    <Key className="w-5 h-5 text-pink-600" />
                                </div>
                                <h4 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">API Configuration</h4>
                            </div>
                            {savedSettings && (
                                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                                    <Shield className="w-3 h-3 text-emerald-500" />
                                    <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase">Encrypted Connection</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Form Content */}
                    <div className="p-8 space-y-8">
                        {/* Access Token */}
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">
                                <Key className="w-3 h-3 text-pink-500" />
                                Long-Lived Access Token
                                <span className="text-red-500">*</span>
                            </label>
                            <div className="relative group/input">
                                <input
                                    type="password"
                                    className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none transition-all dark:text-white font-mono text-sm pr-12"
                                    value={credentials.access_token}
                                    onChange={e => setCredentials({ ...credentials, access_token: e.target.value })}
                                    placeholder="Enter your system access token"
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-600 group-hover/input:text-pink-500 transition-colors">
                                    <Shield className="w-5 h-5" />
                                </div>
                            </div>
                            <p className="text-[10px] text-gray-400 font-medium ml-1">
                                Obtain this from the TikTok Developers portal under 'Marketing API' apps.
                            </p>
                        </div>

                        {/* Advertiser ID */}
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">
                                <Link2 className="w-3 h-3 text-purple-500" />
                                Advertiser ID
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all dark:text-white font-mono text-sm"
                                value={credentials.account_id}
                                onChange={e => setCredentials({ ...credentials, account_id: e.target.value })}
                                placeholder="e.g. 7012345678901234567"
                            />
                            <p className="text-[10px] text-gray-400 font-medium ml-1">
                                The unique 19-digit ID for your TikTok Business account.
                            </p>
                        </div>

                        {/* Pixel ID */}
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">
                                <Sparkles className="w-3 h-3 text-orange-500" />
                                Tracking Pixel ID
                                <span className="text-[10px] font-normal normal-case opacity-40 ml-1">(Optional)</span>
                            </label>
                            <input
                                className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all dark:text-white font-mono text-sm"
                                value={credentials.pixel_id}
                                onChange={e => setCredentials({ ...credentials, pixel_id: e.target.value })}
                                placeholder="Pixel ID"
                            />
                            <p className="text-[10px] text-gray-400 font-medium ml-1">
                                Essential for attributing conversions to your ERP leads.
                            </p>
                        </div>
                    </div>

                    {/* Form Footer */}
                    <div className="bg-gray-50 dark:bg-gray-900/50 px-8 py-6 border-t border-gray-200 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex items-center gap-2 text-xs text-gray-400 italic">
                            <Shield className="w-3 h-3" />
                            Credentials are stored with industry-standard encryption
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={connectMutation.isPending}
                            className="group relative flex items-center gap-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white px-10 py-4 rounded-2xl hover:from-pink-700 hover:to-purple-700 disabled:opacity-50 transition-all duration-300 shadow-lg shadow-pink-500/30 hover:shadow-xl hover:shadow-pink-500/40 hover:-translate-y-0.5 font-black uppercase tracking-widest text-xs"
                        >
                            {connectMutation.isPending ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                                    Synchronizing...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                    Update Integration
                                </>
                            )}
                            <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                        </button>
                    </div>

                    {/* Feedback Messages */}
                    {(connectMutation.isSuccess || connectMutation.isError) && (
                        <div className="px-8 pb-8 animate-in slide-in-from-top-2 duration-300">
                            <div className={`flex items-center gap-3 p-5 rounded-2xl border ${connectMutation.isSuccess
                                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                }`}>
                                {connectMutation.isSuccess ? (
                                    <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                                )}
                                <p className={`text-sm font-black ${connectMutation.isSuccess ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'
                                    }`}>
                                    {connectMutation.isSuccess
                                        ? "Pipeline updated! Your TikTok integration is now active."
                                        : `Verification Error: ${connectMutation.error?.message}`}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TikTokSettings;
