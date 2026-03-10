 import { motion } from 'framer-motion';
import { Shield, Users, ArrowRight, Zap, ShieldCheck, UserCog } from 'lucide-react';

const Dashboard = ({ rolesCount, usersCount, onNavigateToRoles, onNavigateToUsers }) => {
  const cards = [
    {
      title: "Governance Roles",
      count: rolesCount,
      desc: `Orchestrating ${rolesCount} permission matrices`,
      icon: ShieldCheck,
      color: "from-indigo-600 to-blue-600 dark:from-indigo-500 dark:to-blue-500",
      lightColor: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
      action: onNavigateToRoles,
      stat: "Active Security Protocols"
    },
    {
      title: "Authenticated Fleet",
      count: usersCount,
      desc: `Monitoring ${usersCount} synchronized nodes`,
      icon: UserCog,
      color: "from-emerald-600 to-teal-600 dark:from-emerald-500 dark:to-teal-500",
      lightColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      action: onNavigateToUsers,
      stat: "Verified Neural Uplinks"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
      {cards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ y: -10, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={card.action}
          className="relative group cursor-pointer"
        >
          {/* Subtle Glow Effect */}
          <div className={`absolute inset-0 bg-gradient-to-br ${card.color} rounded-[3rem] blur-3xl opacity-0 group-hover:opacity-20 transition-all duration-700`} />

          <div className="relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-3xl border border-white dark:border-slate-800 rounded-[3rem] p-12 shadow-3xl shadow-indigo-500/5 dark:shadow-none overflow-hidden h-full transition-colors duration-500">
            {/* Decorative Pulse Circle */}
            <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${card.color} opacity-[0.05] rounded-full -mr-32 -mt-32 blur-[80px] group-hover:scale-125 transition-transform duration-1000`} />

            <div className="flex flex-col h-full relative z-10">
              <div className="flex items-start justify-between mb-12">
                <div className={`p-6 rounded-2xl ${card.lightColor} shadow-inner border border-white/20 dark:border-slate-700/50 group-hover:shadow-2xl group-hover:shadow-current/20 transition-all duration-500`}>
                  <card.icon size={40} className="text-current" />
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums mb-1">
                    {card.count < 10 ? `0${card.count}` : card.count}
                  </span>
                  <div className="h-1 w-12 bg-gradient-to-r from-transparent via-slate-200 dark:via-slate-700 to-transparent mb-2"></div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 italic">{card.stat}</span>
                </div>
              </div>

              <div className="mt-auto space-y-6">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 italic border-l-2 border-indigo-500/20 pl-4">
                    {card.desc}
                  </p>
                </div>

                <div className="pt-8 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-ping opacity-75"></div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-600">Calibration Protocol v2.4</span>
                  </div>
                  <div className="group/btn flex items-center gap-3 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-[0.2em] group-hover:gap-5 transition-all">
                    Initiate Uplink
                    <ArrowRight size={18} className="transition-transform duration-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Dashboard;
