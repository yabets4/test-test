import React from 'react';
import {
  Briefcase,
  Globe,
  Tag,
  Layers,
  Shield,
  CreditCard,
  Banknote,
  Clock,
  CheckCircle,
  History,
  ChevronRight
} from 'lucide-react';

const getStatusConfig = (status) => {
  switch (status?.toLowerCase()) {
    case 'active':
      return {
        color: 'text-emerald-600 dark:text-emerald-400',
        bg: 'bg-emerald-100 dark:bg-emerald-950/40',
        icon: <CheckCircle size={14} className="text-emerald-600 dark:text-emerald-400" />
      };
    case 'inactive':
      return {
        color: 'text-rose-600 dark:text-rose-400',
        bg: 'bg-rose-100 dark:bg-rose-950/40',
        icon: <Shield size={14} className="text-rose-600 dark:text-rose-400" />
      };
    case 'suspended':
      return {
        color: 'text-amber-600 dark:text-amber-400',
        bg: 'bg-amber-100 dark:bg-amber-950/40',
        icon: <Clock size={14} className="text-amber-600 dark:text-amber-400" />
      };
    default:
      return {
        color: 'text-slate-600 dark:text-slate-400',
        bg: 'bg-slate-100 dark:bg-slate-800',
        icon: <Shield size={14} className="text-slate-500 dark:text-slate-400" />
      };
  }
};

const DataPoint = ({ icon: Icon, label, value, iconColor }) => (
  <div className="flex items-center space-x-3 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50">
    <div className="flex-shrink-0 p-1.5 bg-white dark:bg-slate-800 rounded-md">
      <Icon size={14} className={iconColor} />
    </div>
    <div className="min-w-0">
      <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-tighter">{label}</p>
      <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{value}</p>
    </div>
  </div>
);

const CompanyHistoryPage = ({ profiles }) => {
  if (!profiles?.length) {
    return (
      <div className="glass-panel p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center mx-auto mb-4">
          <History size={32} className="text-slate-300 dark:text-slate-700" />
        </div>
        <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest text-xs">No historical records found</p>
      </div>
    );
  }

  const sortedProfiles = [...profiles].sort((a, b) => b.id - a.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center">
          <History size={18} className="mr-2 text-slate-500" />
          Modification Registry
        </h3>
        <div className="text-[11px] font-bold text-slate-400">{sortedProfiles.length} Total Versions</div>
      </div>

      <div className="relative pl-8 space-y-6">
        {/* Continuous timeline line */}
        <div className="absolute left-[3px] top-2 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800/80" />

        {sortedProfiles.map((profile, index) => {
          const status = getStatusConfig(profile.status);
          const isLatest = index === 0;

          return (
            <div key={profile.id} className="relative animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 50}ms` }}>
              {/* Timeline dot */}
              <div className={`absolute -left-[33px] top-1.5 w-4 h-4 rounded-full border-4 border-white dark:border-slate-950 z-10 ${isLatest ? 'bg-indigo-600 shadow-[0_0_8px_rgba(79,70,229,0.5)]' : 'bg-slate-300 dark:bg-slate-700'}`} />

              <div className={`glass-panel p-5 transition-all duration-300 group hover:border-indigo-500/30 ${isLatest ? 'ring-1 ring-indigo-500/20' : ''}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${isLatest ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                      Ref-{sortedProfiles.length - index}
                    </span>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center">
                      {isLatest ? 'Current System State' : 'Legacy Configuration'}
                      {isLatest && <span className="ml-2 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                    </h4>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-[11px] font-bold text-slate-500 dark:text-slate-500">
                      <Clock size={12} className="mr-1.5" />
                      {new Date(profile.created_at).toLocaleString()}
                    </div>
                    <div className={`flex items-center px-2 py-0.5 rounded-lg border border-transparent ${status.bg} ${status.color} text-[10px] font-black uppercase`}>
                      {status.icon}
                      <span className="ml-1">{profile.status}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <DataPoint icon={Briefcase} label="Entity Name" value={profile.company_name} iconColor="text-indigo-500" />
                  <DataPoint icon={CreditCard} label="Registry ID" value={profile.registration_number} iconColor="text-blue-500" />
                  <DataPoint icon={Layers} label="Domain" value={profile.industry} iconColor="text-cyan-500" />
                  <DataPoint icon={Tag} label="Service Tier" value={profile.pricing_tier} iconColor="text-purple-500" />
                </div>


              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CompanyHistoryPage;
