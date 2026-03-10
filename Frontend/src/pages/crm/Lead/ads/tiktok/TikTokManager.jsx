import React, { useState } from 'react';
import { LayoutDashboard, Video, Settings, Rocket, Sparkles } from 'lucide-react';
import TikTokDashboard from './TikTokDashboard';
import TikTokCampaigns from './TikTokCampaigns';
import TikTokLaunchPad from './TikTokLaunchPad';
import TikTokSettings from './TikTokSettings';

const TikTokManager = () => {
    const [activeTab, setActiveTab] = useState('dashboard');

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <TikTokDashboard />;
            case 'campaigns': return <TikTokCampaigns />;
            case 'launch': return <TikTokLaunchPad onSuccess={() => setActiveTab('campaigns')} />;
            case 'settings': return <TikTokSettings />;
            default: return <TikTokDashboard />;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-purple-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex items-start gap-4">
                            <div className="relative">
                                <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl blur opacity-30"></div>
                                <div className="relative p-4 bg-gradient-to-br from-pink-600 to-purple-600 rounded-2xl shadow-lg">
                                    <Video className="w-8 h-8 text-white" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-4xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
                                    TikTok Ads Manager
                                </h1>
                                <p className="mt-2 text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-pink-500" />
                                    Maximize your reach with short-form video campaigns
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Live API Connection</span>
                        </div>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="mb-8">
                    <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl blur opacity-10"></div>
                        <div className="relative bg-white dark:bg-gray-800 p-2 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 inline-flex gap-2 overflow-x-auto max-w-full">
                            <TabButton
                                icon={<LayoutDashboard size={18} />}
                                label="Snapshot"
                                active={activeTab === 'dashboard'}
                                onClick={() => setActiveTab('dashboard')}
                                brandColor="pink"
                            />
                            <TabButton
                                icon={<Video size={18} />}
                                label="Campaigns"
                                active={activeTab === 'campaigns'}
                                onClick={() => setActiveTab('campaigns')}
                                brandColor="pink"
                            />
                            <TabButton
                                icon={<Rocket size={18} />}
                                label="Launch Wizard"
                                active={activeTab === 'launch'}
                                onClick={() => setActiveTab('launch')}
                                highlight
                                brandColor="pink"
                            />
                            <TabButton
                                icon={<Settings size={18} />}
                                label="Settings"
                                active={activeTab === 'settings'}
                                onClick={() => setActiveTab('settings')}
                                brandColor="pink"
                            />
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="min-h-[600px] animate-in fade-in duration-500">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

const TabButton = ({ icon, label, active, onClick, highlight, brandColor }) => (
    <button
        onClick={onClick}
        className={`group relative flex items-center gap-3 px-6 py-3.5 rounded-xl text-sm font-bold transition-all duration-300 whitespace-nowrap ${active
                ? highlight
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/30'
                    : brandColor === 'pink'
                        ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg shadow-pink-500/30'
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
    >
        <span className={active ? 'scale-110 transition-transform' : ''}>{icon}</span>
        <span>{label}</span>
        {active && (
            <div className="absolute inset-0 rounded-xl bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
        )}
    </button>
);

export default TikTokManager;
