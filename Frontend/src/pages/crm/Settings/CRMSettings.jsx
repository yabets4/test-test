import React, { useState } from 'react';
import { Settings, DollarSign, Truck, MapPin } from 'lucide-react';
import PaymentTermsSettings from './PaymentTermsSettings';
import DeliveryTermsSettings from './DeliveryTermsSettings';
import LocationsSettings from './LocationsSettings';

const CRMSettings = () => {
    const [activeTab, setActiveTab] = useState('payment');

    const tabs = [
        { id: 'payment', label: 'Payment Terms', icon: DollarSign },
        { id: 'delivery', label: 'Delivery Terms', icon: Truck },
        { id: 'locations', label: 'Locations', icon: MapPin }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950 p-6">
            <div className="w-full max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8 relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl blur-2xl opacity-20 dark:opacity-30 animate-pulse"></div>
                    <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-6 transition-all duration-300 hover:shadow-indigo-500/20 hover:shadow-3xl">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                                <Settings className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    CRM Settings
                                </h1>
                                <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
                                    Manage payment and delivery terms for your business
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6 relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 rounded-xl blur-2xl opacity-10 dark:opacity-20"></div>
                    <div className="relative backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg border border-white/20 dark:border-gray-700/50 p-2">
                        <div className="flex gap-2">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${isActive
                                            ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg'
                                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div>
                    {activeTab === 'payment' && <PaymentTermsSettings />}
                    {activeTab === 'delivery' && <DeliveryTermsSettings />}
                    {activeTab === 'locations' && <LocationsSettings />}
                </div>
            </div>
        </div>
    );
};

export default CRMSettings;
