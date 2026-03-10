import React, { useState, useEffect } from 'react';
import { useConnectMeta, useMetaSettings } from '../../../hooks/useMetaAds';
import { Save, Loader2, CheckCircle, AlertCircle, Key, Shield, Link2, Sparkles } from 'lucide-react';

const MetaSettings = () => {
    const { data: savedSettings, isLoading: isLoadingSettings } = useMetaSettings();
    const connectMutation = useConnectMeta();
    const [credentials, setCredentials] = useState({
        access_token: '',
        pixel_id: '',
        account_id: ''
    });

    useEffect(() => {
        if (savedSettings) {
            setCredentials({
                access_token: savedSettings.access_token || '',
                pixel_id: savedSettings.pixel_id || '',
                account_id: savedSettings.account_id || ''
            });
        }
    }, [savedSettings]);

    if (isLoadingSettings) return (
        <div className="flex justify-center items-center p-20">
            <div className="relative">
                <Loader2 className="animate-spin w-12 h-12 text-blue-500" />
                <div className="absolute inset-0 animate-ping">
                    <Loader2 className="w-12 h-12 text-blue-300 opacity-20" />
                </div>
            </div>
        </div>
    );

    const handleSave = () => {
        if (!credentials.access_token || !credentials.account_id) {
            alert("Access Token and Account ID are required.");
            return;
        }
        connectMutation.mutate(credentials);
    };

    const isConnected = savedSettings && savedSettings.access_token;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mb-4 shadow-lg shadow-blue-500/30">
                    <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Meta Integration Settings
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">
                    Securely connect your Facebook Business account
                </p>
            </div>

            {/* Status Banner */}
            {isConnected ? (
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl opacity-20 blur"></div>
                    <div className="relative bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 p-6 rounded-3xl border border-emerald-200 dark:border-emerald-800">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-emerald-500/10 rounded-xl">
                                <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-black text-emerald-800 dark:text-emerald-300 text-lg mb-1">
                                    Connection Active
                                </h4>
                                <p className="text-sm text-emerald-600 dark:text-emerald-400">
                                    Your Meta Business account is successfully connected and syncing data in real-time.
                                </p>
                            </div>
                            <Sparkles className="w-5 h-5 text-emerald-500 animate-pulse" />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl opacity-20 blur"></div>
                    <div className="relative bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-3xl border border-blue-200 dark:border-blue-800">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-xl">
                                <AlertCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-black text-blue-800 dark:text-blue-300 text-lg mb-1">
                                    Setup Required
                                </h4>
                                <p className="text-sm text-blue-600 dark:text-blue-400">
                                    Enter your Graph API credentials below to enable campaign management and real-time analytics.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Form Card */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Form Header */}
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-750 px-8 py-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/10 rounded-xl">
                                <Key className="w-5 h-5 text-blue-600" />
                            </div>
                            <h4 className="text-xl font-black text-gray-900 dark:text-white">API Credentials</h4>
                        </div>
                    </div>

                    {/* Form Content */}
                    <div className="p-8 space-y-6">
                        {/* Access Token */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                <Key className="w-4 h-4 text-blue-500" />
                                Access Token
                                <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type="password"
                                    className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all dark:text-white font-mono text-sm"
                                    value={credentials.access_token}
                                    onChange={e => setCredentials({ ...credentials, access_token: e.target.value })}
                                    placeholder="EAAB..."
                                />
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 ml-1">
                                <Shield className="w-3 h-3" />
                                Generated from Facebook Developers Portal
                            </p>
                        </div>

                        {/* Account ID */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                <Link2 className="w-4 h-4 text-purple-500" />
                                Ad Account ID
                                <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all dark:text-white font-mono text-sm"
                                    value={credentials.account_id}
                                    onChange={e => setCredentials({ ...credentials, account_id: e.target.value })}
                                    placeholder="act_123456789"
                                />
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                                Found in your Facebook Business Manager
                            </p>
                        </div>

                        {/* Pixel ID */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                <Sparkles className="w-4 h-4 text-orange-500" />
                                Pixel ID
                                <span className="text-xs font-normal text-gray-400 normal-case">(Optional)</span>
                            </label>
                            <div className="relative">
                                <input
                                    className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all dark:text-white font-mono text-sm"
                                    value={credentials.pixel_id}
                                    onChange={e => setCredentials({ ...credentials, pixel_id: e.target.value })}
                                    placeholder="1234567890"
                                />
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                                For conversion tracking and retargeting
                            </p>
                        </div>
                    </div>

                    {/* Form Footer */}
                    <div className="bg-gray-50 dark:bg-gray-900/50 px-8 py-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={connectMutation.isPending}
                            className="group relative flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 font-bold"
                        >
                            {connectMutation.isPending ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Connecting...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    Save Connection
                                </>
                            )}
                            <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                        </button>
                    </div>

                    {/* Success Message */}
                    {connectMutation.isSuccess && (
                        <div className="px-8 pb-6">
                            <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl">
                                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                                    Connection saved successfully!
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MetaSettings;
