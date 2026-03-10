import { Building2, Activity, ShieldCheck, ShieldAlert, Clock } from 'lucide-react';

const statusConfig = (status) => {
  switch (status) {
    case 'Active':
      return {
        bg: 'bg-emerald-100 dark:bg-emerald-950/50',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-200 dark:border-emerald-800',
        icon: <ShieldCheck size={14} className="mr-1.5" />
      };
    case 'Trial':
      return {
        bg: 'bg-blue-100 dark:bg-blue-950/50',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-200 dark:border-blue-800',
        icon: <Activity size={14} className="mr-1.5" />
      };
    case 'Suspended':
      return {
        bg: 'bg-amber-100 dark:bg-amber-950/50',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200 dark:border-amber-800',
        icon: <Clock size={14} className="mr-1.5" />
      };
    default:
      return {
        bg: 'bg-slate-100 dark:bg-slate-800',
        text: 'text-slate-700 dark:text-slate-300',
        border: 'border-slate-200 dark:border-slate-700',
        icon: <ShieldAlert size={14} className="mr-1.5" />
      };
  }
};

const TenantHeader = ({ tenantName, status, lastUpdated }) => {
  const statusStyle = statusConfig(status);

  return (
    <div className="glass-panel p-8 animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-6 md:space-y-0">
        {/* Left Section: Main Info */}
        <div className="flex items-center space-x-5">
          <div className="flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600 text-white text-2xl font-black shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50">
            {tenantName.charAt(0)}
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 leading-tight mb-2">
              {tenantName}
            </h1>
            <div className="flex items-center space-x-3 text-sm">
              <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                {statusStyle.icon}
                {status}
              </span>
              <span className="text-slate-400 dark:text-slate-600">•</span>
              <div className="flex items-center text-slate-600 dark:text-slate-400">
                <Clock size={14} className="mr-1.5" />
                <span className="font-medium">Updated: {lastUpdated}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantHeader;