import { motion } from "framer-motion";
import RevenueActionQueue from "./crm/components/RevenueActionQueue";
import MorningBrief from "./crm/components/MorningBrief";
import { useRevenueActions, useRefreshActions, useCompleteAction, useDismissAction } from "./crm/hooks/useRevenueActions";
import { useMorningBrief } from "./crm/hooks/useMorningBrief";
import { Sparkles, Zap } from "lucide-react";

export default function Home() {
  const { data: actions = [], isLoading: actionsLoading } = useRevenueActions();
  const { data: brief, isLoading: briefLoading } = useMorningBrief();

  const refreshMutation = useRefreshActions();
  const completeMutation = useCompleteAction();
  const dismissMutation = useDismissAction();

  const loading = actionsLoading || briefLoading;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 selection:bg-blue-100 selection:text-blue-700 transition-colors duration-500 overflow-hidden relative">
      {/* Immersive Background */}
      <div className="absolute top-0 left-0 w-full h-[1000px] bg-gradient-to-b from-blue-100/40 via-transparent to-transparent dark:from-blue-900/10 pointer-events-none z-0"></div>
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
          x: [0, 50, 0],
          y: [0, -30, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-[10%] -right-[5%] w-[600px] h-[600px] rounded-full bg-blue-400/10 dark:bg-blue-600/5 blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
          x: [0, -40, 0],
          y: [0, 60, 0]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-[30%] -left-[10%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 dark:bg-indigo-600/5 blur-[100px] pointer-events-none"
      />

      <main className="relative z-10 container mx-auto px-4 sm:px-8 py-12 max-w-6xl">
        <header className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-2xl shadow-blue-200 dark:shadow-blue-900/40">
                  <Sparkles size={32} />
                </div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white uppercase italic">
                  Sales <span className="text-blue-600">Brain</span>
                </h1>
              </div>
              <p className="text-lg font-bold text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed uppercase tracking-widest text-xs italic">
                Autonomous Revenue Execution Engine. Powered by High-Signal Intelligence.
              </p>
            </div>

            <button
              onClick={() => refreshMutation.mutate()}
              disabled={refreshMutation.isPending}
              className="flex items-center gap-3 px-8 py-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-[2rem] font-black uppercase text-xs tracking-[.2em] italic shadow-xl hover:shadow-2xl transition-all active:scale-95 group disabled:opacity-50"
            >
              <Zap size={18} className={`text-blue-500 ${refreshMutation.isPending ? 'animate-spin' : 'group-hover:scale-125 transition-transform'}`} />
              {refreshMutation.isPending ? 'Syncing...' : 'Sync Intelligence'}
            </button>
          </motion.div>
        </header>

        {/* Morning Brief Component */}
        <MorningBrief brief={brief} loading={briefLoading} />

        {/* Revenue Action Queue */}
        <RevenueActionQueue
          actions={actions}
          loading={actionsLoading}
          onComplete={(id) => completeMutation.mutate({ id, outcome: { outcome_type: 'converted' } })}
          onDismiss={(id, status) => dismissMutation.mutate({ id, status })}
          onSnooze={(id) => dismissMutation.mutate({ id, status: 'snoozed', data: { snooze_hours: 24 } })}
          onRefresh={() => refreshMutation.mutate()}
        />
      </main>
    </div>
  );
}
