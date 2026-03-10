import React, { useState } from 'react';
import { Share2, Link2, LayoutGrid, BarChart3, Settings, Sparkles, Zap } from 'lucide-react';
import SocialConnections from './SocialConnections';
import ContentLibrary from './ContentLibrary';

const MarketingManager = () => {
    const [activeTab, setActiveTab] = useState('library');

    const renderContent = () => {
        switch (activeTab) {
            case 'connections': return <SocialConnections />;
            case 'library': return <ContentLibrary />;
            case 'analytics': return (
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-20 text-center border border-gray-100 dark:border-gray-700 shadow-xl">
                    <div className="inline-flex p-6 bg-indigo-500/10 rounded-full mb-6">
                        <BarChart3 size={48} className="text-indigo-600" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 text-indigo-600">Advanced Analytics Hub</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                        We're currently building a deep-dive analytics engine to track cross-platform viral trends and ROI.
                    </p>
                    <div className="mt-8 flex justify-center gap-2">
                        <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-xs font-black uppercase rounded-full">Predictive Sync</div>
                        <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-xs font-black uppercase rounded-full">Conversion Maps</div>
                    </div>
                </div>
            );
            default: return <ContentLibrary />;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/20 to-purple-50/20 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="mb-12">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                        <div className="flex items-start gap-5">
                            <div className="relative">
                                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur opacity-30"></div>
                                <div className="relative p-5 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-xl">
                                    <Share2 className="w-8 h-8 text-white" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                    Omni-Channel Marketing
                                </h1>
                                <p className="mt-2 text-gray-600 dark:text-gray-400 flex items-center gap-2 font-medium">
                                    <Sparkles className="w-4 h-4 text-indigo-500" />
                                    Manage organic growth, sync viral content, and bridge social with ERP
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 bg-white dark:bg-gray-800 px-5 py-3 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm transition-transform hover:scale-105">
                            <Zap className="w-5 h-5 text-amber-500 animate-bounce" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Status</span>
                                <span className="text-sm font-black text-gray-900 dark:text-white leading-none">Global Sync Active</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="mb-10">
                    <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur opacity-5"></div>
                        <div className="relative bg-white dark:bg-gray-800 p-2 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 inline-flex flex-wrap gap-2">
                            <TabButton
                                active={activeTab === 'library'}
                                onClick={() => setActiveTab('library')}
                                icon={<LayoutGrid size={18} />}
                                label="Content Library"
                            />
                            <TabButton
                                active={activeTab === 'connections'}
                                onClick={() => setActiveTab('connections')}
                                icon={<Link2 size={18} />}
                                label="Social Pipelines"
                            />
                            <TabButton
                                active={activeTab === 'analytics'}
                                onClick={() => setActiveTab('analytics')}
                                icon={<BarChart3 size={18} />}
                                label="Performance Hub"
                            />
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

const TabButton = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`group relative flex items-center gap-3 px-6 py-3.5 rounded-xl text-sm font-black transition-all duration-300 whitespace-nowrap ${active
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
    >
        <span className={active ? 'scale-110' : 'group-hover:scale-110'} transition-transform>{icon}</span>
        <span>{label}</span>
        {active && (
            <div className="absolute inset-0 rounded-xl bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
        )}
    </button>
);

export default MarketingManager;
