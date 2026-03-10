import { Users, DollarSign, Database, Cloud, TrendingUp, Activity, Zap } from 'lucide-react';

const UsageMetrics = ({ metrics }) => {
  const metricItems = [
    {
      label: 'Active Users',
      value: metrics.activeUsers,
      icon: Users,
      gradient: 'from-indigo-500 to-purple-600',
      bg: 'from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40',
      border: 'border-indigo-200 dark:border-indigo-800/50'
    },
    {
      label: 'Total Customers',
      value: metrics.totalCustomers,
      icon: Activity,
      gradient: 'from-emerald-500 to-teal-600',
      bg: 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40',
      border: 'border-emerald-200 dark:border-emerald-800/50'
    },
    {
      label: 'Revenue',
      value: metrics.revenueProcessed,
      icon: DollarSign,
      gradient: 'from-blue-500 to-cyan-600',
      bg: 'from-blue-50 to-cyan-50 dark:from-blue-950/40 dark:to-cyan-950/40',
      border: 'border-blue-200 dark:border-blue-800/50'
    },
    {
      label: 'Storage',
      value: metrics.storageConsumption,
      icon: Database,
      gradient: 'from-amber-500 to-orange-600',
      bg: 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40',
      border: 'border-amber-200 dark:border-amber-800/50'
    },
    {
      label: 'API Volume',
      value: metrics.apiCallVolume,
      icon: Cloud,
      gradient: 'from-rose-500 to-pink-600',
      bg: 'from-rose-50 to-pink-50 dark:from-rose-950/40 dark:to-pink-950/40',
      border: 'border-rose-200 dark:border-rose-800/50'
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {metricItems.map((item, index) => (
        <div
          key={index}
          className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${item.bg} border ${item.border} p-6 hover:shadow-2xl hover:shadow-${item.gradient.split(' ')[0].split('-')[1]}-200/30 dark:hover:shadow-${item.gradient.split(' ')[0].split('-')[1]}-900/30 transition-all duration-500 hover:-translate-y-2`}
          style={{
            animation: `fadeInUp 0.6s ease-out ${index * 0.15}s both`
          }}
        >
          {/* Animated Background Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br opacity-0 group-hover:opacity-20 blur-3xl transition-opacity duration-700 rounded-full"
            style={{ background: `linear-gradient(to bottom right, ${item.gradient})` }}>
          </div>

          {/* Icon Section */}
          <div className="relative mb-4">
            <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${item.gradient} shadow-lg dark:shadow-slate-900/50 shadow-${item.gradient.split(' ')[0].split('-')[1]}-300/50 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500`}>
              <item.icon className="w-7 h-7 text-white" />
            </div>

            {/* Pulse Effect */}
            <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${item.gradient} opacity-20 blur-xl animate-pulse`}></div>
          </div>

          {/* Label */}
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
            {item.label}
          </p>

          {/* Value */}
          <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
            {item.value}
          </p>

          {/* Progress Bar */}
          <div className="relative w-full h-2 bg-white/50 dark:bg-black/20 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${item.gradient} rounded-full transition-all duration-1000 ease-out shadow-lg`}
              style={{
                width: '75%',
                animation: `expandWidth 1.5s ease-out ${index * 0.2}s both`
              }}
            ></div>
          </div>

          {/* Trending Indicator */}
          <div className="mt-4 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
              +12.5% vs last month
            </span>
          </div>
        </div>
      ))}

      {/* Add CSS animations in a style tag */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes expandWidth {
          from {
            width: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default UsageMetrics;