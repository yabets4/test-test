import React from 'react';
import {
  TrendingUp, DollarSign, Activity, ChevronsDown,
  ChevronsUp, Target, AlertTriangle, ShieldCheck,
  ArrowUpRight, BarChart
} from 'lucide-react';
import { motion } from 'framer-motion';

// Currency formatter for premium financial display
const formatCurrency = (value) => {
  return typeof value === 'number'
    ? new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      maximumFractionDigits: 0,
      notation: 'compact',
      compactDisplay: 'short'
    }).format(Math.round(value))
    : '—';
};

const MetricCard = ({ label, value, icon: Icon, colorClass, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
    whileHover={{ y: -5 }}
    className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl p-6 rounded-[2rem] border border-white/40 dark:border-slate-700/50 shadow-lg group transition-all duration-300"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-2xl bg-${colorClass}-50 dark:bg-${colorClass}-900/30 text-${colorClass}-600 dark:text-${colorClass}-400 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
        <Icon size={20} />
      </div>
      <div className="p-1 px-2 rounded-md bg-slate-50 dark:bg-slate-950/30 text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
        Verified
      </div>
    </div>
    <div className="space-y-1">
      <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">{label}</span>
      <div className={`text-2xl font-black text-slate-900 dark:text-white italic tracking-tighter truncate`}>
        {value}
      </div>
    </div>
  </motion.div>
);

export default function ForecastSummary({ data }) {
  if (!data || !data.summary) {
    return (
      <div className="p-10 text-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800">
        <AlertTriangle size={32} className="mx-auto mb-4 text-amber-500" />
        <p className="text-slate-400 font-bold uppercase italic tracking-widest text-xs">Summary derivation pending simulation execution</p>
      </div>
    );
  }

  const s = data.summary;
  const lowRange = s.expectedRevenueRange?.low;
  const highRange = s.expectedRevenueRange?.high;

  const probPercentage = typeof s.probabilityOfHittingTarget === 'number'
    ? `${(s.probabilityOfHittingTarget * 100).toFixed(1)}%`
    : '—';

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg">
            <DollarSign size={20} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Statistical Insights</h3>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Aggregated Economic Indicators</p>
          </div>
        </div>
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="hidden sm:flex items-center gap-3 px-5 py-2.5 bg-blue-50/50 dark:bg-blue-900/20 border border-blue-100/50 dark:border-blue-800/50 rounded-2xl"
        >
          <ShieldCheck size={16} className="text-blue-500" />
          <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest italic">High Fidelity Model v4.2</span>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Central Expectation Range */}
        <div className="sm:col-span-2 lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-600 to-indigo-600 p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
              <BarChart size={120} strokeWidth={3} />
            </div>
            <div className="relative z-10">
              <span className="text-[10px] font-black text-white/70 uppercase tracking-[0.2em] block mb-2">90% Confidence Corridor</span>
              <h4 className="text-4xl font-black text-white italic tracking-tighter mb-4">
                {lowRange && highRange ? `${formatCurrency(lowRange)} – ${formatCurrency(highRange)}` : '—'}
              </h4>
              <div className="flex items-center gap-3 text-white/60 text-[10px] font-black uppercase tracking-widest italic">
                <Activity size={14} /> Stochastic Variance {s.volatilityIndex?.toFixed(3) || '0.000'}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Probability Metric */}
        <MetricCard
          label="Hitting Performance Target"
          value={probPercentage}
          icon={Target}
          colorClass="emerald"
          delay={0.1}
        />

        {/* Best Case */}
        <MetricCard
          label="Optimistic Peak (P95)"
          value={formatCurrency(s.bestCase)}
          icon={ArrowUpRight}
          colorClass="indigo"
          delay={0.2}
        />

        {/* Worst Case */}
        <MetricCard
          label="Pessimistic Floor (P05)"
          value={formatCurrency(s.worstCase)}
          icon={ChevronsDown}
          colorClass="rose"
          delay={0.3}
        />

        {/* Volatility Card */}
        <MetricCard
          label="Volatility Vector"
          value={s.volatilityIndex?.toFixed(4) || '—'}
          icon={Activity}
          colorClass="amber"
          delay={0.4}
        />
      </div>

      {/* Narrative Interpretation */}
      <div className="p-8 rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-white/40 dark:border-slate-700/50 flex items-start gap-6">
        <div className="p-4 bg-white dark:bg-slate-800 text-blue-500 rounded-2xl shadow-sm">
          <TrendingUp size={24} />
        </div>
        <div>
          <h5 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-[0.2em] mb-2 italic">Automated Forecasting Commentary</h5>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed italic">
            Based on the probabilistic sample of {data?.meta?.totalRuns || '0'} iterations, the core revenue trajectory shows
            a {probPercentage} alignment with selected growth targets. The volatility index of {s.volatilityIndex?.toFixed(3)} suggests
            a {s.volatilityIndex > 0.5 ? 'high-entropy' : 'stable'} environment. Strategic planning should prioritize the {formatCurrency(lowRange)}
            baseline as the critical liquidity floor.
          </p>
        </div>
      </div>
    </div>
  );
}