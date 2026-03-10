import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Calendar, TrendingUp, Cpu, Hash, Activity } from 'lucide-react';
import Button from '../../../components/ui/Button';

const FormField = ({ label, icon: Icon, children, required }) => (
  <div className="space-y-2 group">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 flex items-center gap-2 mb-1 pl-1">
      {Icon && <Icon size={14} className="text-blue-500" />}
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <div className="relative transition-all duration-300">
      {children}
    </div>
  </div>
);

export default function ForecastForm({ onRun, loading }) {
  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(nextMonth);
  const [simCount, setSimCount] = useState(2000);
  const [chaos, setChaos] = useState(0.5);

  const inputStyles = "w-full px-5 py-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-white/40 dark:border-slate-700/50 backdrop-blur-md text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-bold italic text-sm hover:bg-white/60 dark:hover:bg-slate-900/60";

  const submit = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) return alert("Temporal bounds required.");
    if (new Date(startDate) >= new Date(endDate)) return alert("Start vector must precede end vector.");

    onRun({
      startDate,
      endDate,
      simulationCount: Number(simCount),
      chaosIntensity: Number(chaos)
    });
  };

  return (
    <motion.form
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-8 p-8 bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] shadow-2xl overflow-hidden relative"
      onSubmit={submit}
    >
      {/* Decorative Gradient Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>

      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-indigo-500 text-white rounded-2xl shadow-lg">
          <Cpu size={20} />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Parameter Engine</h3>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Configure Simulation Vectors</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Start Horizon" icon={Calendar} required>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputStyles}
              required
            />
          </FormField>
          <FormField label="End Horizon" icon={Calendar} required>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputStyles}
              required
            />
          </FormField>
        </div>

        <FormField label="Simulation Iterations" icon={Hash} required>
          <input
            type="number"
            value={simCount}
            onChange={(e) => setSimCount(e.target.value)}
            className={inputStyles}
            min="100"
            max="10000"
            required
          />
        </FormField>

        <FormField label={`Entropy Intensity (${chaos})`} icon={Activity}>
          <div className="space-y-4 pt-2">
            <input
              type="range"
              min="0" max="1" step="0.01"
              value={chaos}
              onChange={(e) => setChaos(e.target.value)}
              className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
              <span>Deterministic</span>
              <span>Stochastic</span>
            </div>
          </div>
        </FormField>
      </div>

      <div className="pt-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl shadow-xl shadow-blue-200 dark:shadow-none font-black uppercase text-xs tracking-[0.2em] transition-all disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Processing...</span>
            </div>
          ) : (
            <>
              <Play size={18} />
              <span>Initiate Simulation</span>
            </>
          )}
        </motion.button>
      </div>
    </motion.form>
  );
}