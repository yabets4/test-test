import { Briefcase, CreditCard, Globe, Banknote, User } from 'lucide-react';
import { SectionCard } from './CommonComponents';

const DataPoint = ({ icon: Icon, label, value }) => (
  <div className="flex items-start space-x-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors duration-300 group">
    <div className="flex-shrink-0 p-2.5 bg-white dark:bg-slate-800 rounded-lg shadow-sm group-hover:scale-110 transition-transform duration-300">
      <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
    </div>
    <div className="flex-1 min-w-0">
      <dt className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{label}</dt>
      <dd className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">{value}</dd>
    </div>
  </div>
);

const TenantDetails = ({ companyProfile, businessType }) => (
  <SectionCard title="Company Details">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Primary Details Card */}
      <div className="glass-panel p-6 space-y-4 animate-in fade-in slide-in-from-left-2 duration-500">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-950/50 rounded-lg">
            <Briefcase size={20} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">General Information</h3>
        </div>
        <div className="space-y-3">
          <DataPoint icon={Briefcase} label="Legal Name" value={companyProfile.legalName} />
          <DataPoint icon={CreditCard} label="Registration Number" value={companyProfile.registrationNumber} />
          <DataPoint icon={Globe} label="Physical Address" value={companyProfile.physicalAddress} />
          <DataPoint icon={Banknote} label="Default Currency" value={companyProfile.defaultCurrency} />
        </div>
      </div>

      {/* Business Type Card */}
      <div className="glass-panel p-6 space-y-4 animate-in fade-in slide-in-from-right-2 duration-500">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-purple-100 dark:bg-purple-950/50 rounded-lg">
            <User size={20} className="text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Business Profile</h3>
        </div>
        <div className="space-y-3">
          <DataPoint icon={Briefcase} label="Industry" value={businessType.industry} />
          <DataPoint icon={User} label="Business Model" value={businessType.businessModel} />
        </div>
      </div>
    </div>
  </SectionCard>
);

export default TenantDetails;