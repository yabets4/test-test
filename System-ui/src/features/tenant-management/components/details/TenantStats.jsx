import React from 'react';
import { Package, User, Factory } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, gradient }) => (
  <div className="glass-panel p-6 group hover:shadow-2xl transition-all duration-300 hover:scale-105 animate-in fade-in slide-in-from-bottom-2 duration-500">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
        <Icon size={24} className="text-white" />
      </div>
      <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{title}</p>
    </div>
    <div className="mt-3">
      <p className="text-3xl font-black text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  </div>
);

const TenantStats = ({ subscription, users, businessType }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <StatCard
      title="Pricing Tier"
      value={subscription.pricingTier}
      icon={Package}
      gradient="bg-gradient-to-br from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600"
    />
    <StatCard
      title="User Count"
      value={users.length}
      icon={User}
      gradient="bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-500 dark:to-teal-600"
    />
    <StatCard
      title="Industry"
      value={businessType.industry}
      icon={Factory}
      gradient="bg-gradient-to-br from-purple-600 to-pink-700 dark:from-purple-500 dark:to-pink-600"
    />
  </div>
);

export default TenantStats;