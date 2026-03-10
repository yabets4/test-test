import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ForecastForm from './components/ForecastForm.jsx';
import ForecastChart from './components/ForecastChart.jsx';
import ForecastSummary from './components/ForecastSummary.jsx';
import useMonte from './hooks/useMonte.js';
import { Zap, AlertTriangle, Sparkles, TrendingUp, Info, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Analytics() {
  const navigate = useNavigate();
  const { runForecast, data, loading, error } = useMonte();

  const hasData = data && data.aggregated?.mean?.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20 overflow-hidden">
      {/* Decorative Background Assets */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
      <div className="absolute -top-[10%] -right-[5%] w-[50%] h-[50%] rounded-full bg-blue-400/10 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-400/10 blur-[120px] pointer-events-none z-0 shadow-2xl"></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-7xl">
        {/* Header Section */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-5">
            <motion.button
              whileHover={{ scale: 1.1, x: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/crm')}
              className="p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-white/50 dark:border-slate-700 shadow-lg text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft size={22} />
            </motion.button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                  Probabilistic Analytics
                </h1>
                <Sparkles className="text-yellow-400 animate-pulse" size={24} />
              </div>
              <div className="flex items-center gap-3 text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em] font-mono italic">
                <TrendingUp size={14} className="text-blue-500" /> Powered by Monte Carlo Simulation Engine
              </div>
            </div>
          </div>
        </header>

        {/* Intelligence Narrative Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 bg-white/60 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-slate-950/50"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-500 text-white rounded-2xl shadow-lg">
              <span className="text-white"><Info size={22} /></span>
            </div>
            <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Protocol Transparency</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed font-medium italic">
              Strategic foresight is synthesized by iteratively sampling thousands of randomized future trajectories.
              By introducing controlled volatility into your baseline metrics, our engine constructs a multi-layered
              probability distribution that accounts for seasonality, noise, and non-linear market shifts.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-900/20 border border-blue-100/50 dark:border-blue-800/50">
                <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest block mb-1 font-mono">Input Vectors</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Historic Velocity & Chaos</span>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100/50 dark:border-indigo-800/50">
                <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block mb-1 font-mono">Iteration Logic</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Iterative Distribution Sampling</span>
              </div>
              <div className="p-4 rounded-2xl bg-violet-50/50 dark:bg-violet-900/20 border border-violet-100/50 dark:border-violet-800/50">
                <span className="text-[10px] font-black text-violet-600 dark:text-violet-400 uppercase tracking-widest block mb-1 font-mono">Data Outputs</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Mean Path & Confidence Bands</span>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-900/20 border border-emerald-100/50 dark:border-emerald-800/50">
                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block mb-1 font-mono">Strategic Utility</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Optimistic vs Pessimistic Scale</span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Controls Column */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-4"
          >
            <ForecastForm onRun={runForecast} loading={loading} />
          </motion.aside>

          {/* Visualization Column */}
          <section className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {error ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 p-8 rounded-[2.5rem] shadow-xl backdrop-blur-md"
                >
                  <div className="flex items-start gap-5">
                    <div className="p-3 bg-rose-500 text-white rounded-2xl shadow-lg">
                      <AlertTriangle size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-rose-800 dark:text-rose-400 uppercase italic tracking-tighter mb-1">Calculation Aborted</h3>
                      <p className="text-sm font-medium text-rose-600/80 dark:text-rose-400/80 italic leading-relaxed">{String(error.message || error)}</p>
                    </div>
                  </div>
                </motion.div>
              ) : loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] min-h-[440px] flex flex-col justify-center items-center shadow-2xl"
                >
                  <div className="p-12 text-center space-y-6">
                    <div className="relative mx-auto w-24 h-24">
                      <Zap className="w-24 h-24 text-blue-500 animate-pulse" />
                      <div className="absolute inset-0 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Synthesizing Scenarios</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Computing probabilistic outcomes...</p>
                    </div>
                  </div>
                </motion.div>
              ) : hasData ? (
                <motion.div
                  key="data"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-8"
                >
                  <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] overflow-hidden shadow-2xl min-h-[500px] flex flex-col">
                    <ForecastChart data={data} loading={loading} />
                  </div>
                  <ForecastSummary data={data} />
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700 rounded-[2.5rem] min-h-[440px] flex flex-col justify-center items-center shadow-2xl opacity-50"
                >
                  <div className="p-12 text-center space-y-6">
                    <Zap className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-700" />
                    <div>
                      <h3 className="text-xl font-black text-slate-400 uppercase italic tracking-tighter">Baseline Unconfigured</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Activate parameters to generate visualization</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>
    </div>
  );
}