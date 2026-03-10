const MetricCard = ({ title, value, icon, color }) => (
  <div className="glass-panel p-6 group hover:shadow-xl transition-all duration-300 hover:scale-105 animate-in fade-in slide-in-from-bottom-2 duration-500">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-sm font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-2">{title}</p>
        <p className="text-3xl font-black text-slate-900 dark:text-slate-100">{value}</p>
      </div>
      <div className={`p-4 rounded-2xl ${color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
    </div>
  </div>
);

export default MetricCard;