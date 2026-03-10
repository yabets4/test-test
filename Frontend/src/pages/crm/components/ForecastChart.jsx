import React, { useEffect } from 'react';
import {
  Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Activity, BarChart3 } from 'lucide-react';

// --- Data Transformation Utility ---
function toSeries(agg) {
  if (!agg) return [];
  const { mean = [], p5 = [], p95 = [] } = agg;
  const length = Math.max(mean.length, p5.length, p95.length);

  if (length === 0) return [];

  return Array.from({ length }, (_, i) => ({
    index: i + 1,
    mean: Number(mean[i] || 0),
    p05: Number(p5[i] || 0),
    p95: Number(p95[i] || 0),
  }));
}

// --- Formatters ---
const currencyFormatter = new Intl.NumberFormat('en-ET', {
  style: 'currency',
  currency: 'ETB',
  notation: 'compact',
  compactDisplay: 'short'
});

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-700 shadow-2xl rounded-2xl text-[11px] font-bold uppercase tracking-wider min-w-[180px]">
        <p className="text-slate-400 mb-2 border-b border-slate-100 dark:border-slate-800 pb-2">Checkpoint: Period {label}</p>
        <div className="space-y-2">
          {payload.map((entry, index) => (
            <div key={index} className="flex justify-between gap-4">
              <span className="opacity-70 italic" style={{ color: entry.stroke || entry.fill }}>{entry.name}:</span>
              <span className="text-slate-800 dark:text-slate-100 tabular-nums">{currencyFormatter.format(entry.value)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

// --- Component ---
export default function ForecastChart({ data, loading }) {
  const series = toSeries(data?.aggregated);

  useEffect(() => {
    console.log('[ForecastChart] Data Prop:', data);
    console.log('[ForecastChart] Generated Series:', series);
  }, [data, series]);

  // Modern UI Colors
  const COLOR_MEAN = '#3B82F6'; // Blue-500
  const COLOR_P95 = '#818CF8';  // Indigo-400 (Optimistic)
  const COLOR_P05 = '#F87171';  // Rose-400 (Pessimistic)

  if (!series || series.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 italic">
        <Activity size={40} className="mb-4 opacity-20" />
        <p className="text-sm font-black uppercase tracking-widest">No trajectory data to visualize</p>
      </div>
    );
  }

  return (
    <div className="p-8 h-full min-h-[400px] flex flex-col">
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl border border-blue-500/20">
            <BarChart3 size={18} />
          </div>
          <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-widest">Aggregate Velocity Map</h3>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-slate-400 italic">
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Expected</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-400"></div> Confidence Interval</div>
        </div>
      </div>

      <div className="flex-1 w-full relative" style={{ minHeight: '350px' }}>
        <ResponsiveContainer width="100%" height="100%" key={series.length}>
          <AreaChart data={series} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorP95" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLOR_P95} stopOpacity={0.15} />
                <stop offset="95%" stopColor={COLOR_P95} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorMean" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLOR_MEAN} stopOpacity={0.1} />
                <stop offset="95%" stopColor={COLOR_MEAN} stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} />

            <XAxis
              dataKey="index"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
              dy={15}
            />

            <YAxis
              tickFormatter={(v) => currencyFormatter.format(v)}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
              dx={-10}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: '#3b82f6', strokeWidth: 2, strokeDasharray: '5 5' }}
            />

            {/* The Confidence Interval Area */}
            <Area
              type="monotone"
              dataKey="p95"
              name="Optimistic"
              stroke={COLOR_P95}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="url(#colorP95)"
              activeDot={{ r: 4, strokeWidth: 0 }}
            />

            <Area
              type="monotone"
              dataKey="p05"
              name="Pessimistic"
              stroke={COLOR_P05}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="transparent"
              activeDot={{ r: 4, strokeWidth: 0 }}
            />

            {/* The Expectation Line */}
            <Area
              type="monotone"
              dataKey="mean"
              name="Expected"
              stroke={COLOR_MEAN}
              strokeWidth={3}
              fill="url(#colorMean)"
              activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-blue-500" /> Statistical Sample: 90% Confidence
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp size={14} className="text-emerald-500" /> Real-time Synthesis
        </div>
      </div>
    </div>
  );
}