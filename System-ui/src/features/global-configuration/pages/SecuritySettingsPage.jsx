import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  ShieldAlert,
  Activity,
  Users,
  Globe,
  Terminal,
  AlertTriangle,
  Zap,
  Fingerprint,
  ExternalLink,
  Lock,
  Eye,
  ShieldCheck
} from 'lucide-react';
import { useSecurityMonitoring } from '../../../hooks/useSecurityMonitoring';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/Button';

function SecuritySettingsPage() {
  const navigate = useNavigate();
  const { stats, events, health, isLoading } = useSecurityMonitoring();
  const [selectedActor, setSelectedActor] = useState(null);

  const getThreatColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'high': return 'text-rose-500';
      case 'medium': return 'text-amber-500';
      case 'low': return 'text-emerald-500';
      default: return 'text-indigo-500';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'Flagged': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'UnderReview': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Blocked': return 'bg-slate-900 text-white border-slate-800';
      default: return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="p-4 rounded-full bg-indigo-500/10"
        >
          <Shield className="w-12 h-12 text-indigo-500" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-8 relative min-h-screen bg-slate-50 dark:bg-[#080b14] overflow-hidden">
      {/* HUD Glows */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-[500px] h-[500px] bg-indigo-600/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-[500px] h-[500px] bg-emerald-600/5 rounded-full blur-[120px]" />

      <header className="relative z-10 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              <ShieldCheck size={20} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Security Operations Center</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white">
            System <span className="text-indigo-500">Integrity</span> Protocol
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          <div className="glass-panel px-4 py-2 flex items-center space-x-3 border-emerald-500/20">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Heuristic Engine: Operational</span>
          </div>
          <Button variant="primary" className="shadow-lg shadow-indigo-500/20 border-none">
            <Zap size={18} className="mr-2" />
            Recalibrate Scores
          </Button>
        </div>
      </header>

      <div className="relative z-10 grid grid-cols-12 gap-6">
        {/* Real-time Threat Summary */}
        <div className="col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Threat Level', value: stats?.summary?.threatLevel || 'Normal', icon: ShieldAlert, color: getThreatColor(stats?.summary?.threatLevel) },
            { label: 'Active Threats', value: stats?.summary?.activeThreats || '0', icon: Activity, color: 'text-rose-500' },
            { label: 'Flagged Actors', value: stats?.summary?.flaggedEntities || '0', icon: Users, color: 'text-amber-500' },
            { label: 'System Uptime', value: `${Math.floor((health?.uptime || 0) / 3600)}h ${Math.floor(((health?.uptime || 0) % 3600) / 60)}m`, icon: Zap, color: 'text-indigo-500' },
          ].map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-4 border border-white/20 dark:border-white/5"
            >
              <div className="flex items-center space-x-3 mb-3">
                <item.icon size={16} className={item.color} />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</span>
              </div>
              <div className={`text-2xl font-black tracking-tight ${item.color}`}>
                {item.value}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Live Event Feed */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="glass-card p-6 border-indigo-500/10 min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Terminal size={20} className="text-indigo-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Security Event Feed</h3>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                <span className="text-[10px] font-black text-indigo-500 uppercase">Live Stream</span>
              </div>
            </div>

            <div className="flex-1 space-y-3 font-mono text-xs overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
              <AnimatePresence initial={false}>
                {events.length > 0 ? events.map((event, idx) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => {
                      const id = event.id || event.audit_id;
                      console.log('[SecuritySettings] Click Nav:', id);
                      if (!id) {
                        alert('Investigation failure: Local record ID not found.');
                        return;
                      }
                      navigate(`/security/event/${id}`);
                    }}
                    className="p-3 rounded-lg bg-slate-100/50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.05] group hover:border-indigo-500/30 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex space-x-3">
                        <span className="text-slate-400 dark:text-slate-600">[{new Date(event.timestamp).toLocaleTimeString()}]</span>
                        <span className={`font-bold ${event.level === 'security' ? 'text-rose-500' : 'text-amber-500'}`}>
                          {event.level.toUpperCase()}
                        </span>
                        <span className="text-slate-700 dark:text-slate-300">{event.message}</span>
                      </div>
                      <div className="text-indigo-500 opacity-50 group-hover:opacity-100 transition-opacity">
                        <ExternalLink size={14} />
                      </div>
                    </div>
                    {event.context && (
                      <div className="mt-2 pl-[90px] text-slate-400 dark:text-slate-500 italic">
                        Context: {JSON.stringify(event.context)}
                      </div>
                    )}
                  </motion.div>
                )) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500 italic py-20">
                    <Fingerprint className="w-12 h-12 mb-4 opacity-10" />
                    No critical security events recorded in this cycle.
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Risky Actors Sidebar */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="glass-card p-6 border-rose-500/10 h-full">
            <div className="flex items-center space-x-3 mb-8">
              <AlertTriangle size={20} className="text-rose-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Anomalous Activity</h3>
            </div>

            <div className="space-y-4">
              {stats?.topActors?.length > 0 ? stats.topActors.map((actor, idx) => (
                <motion.div
                  key={actor.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-4 rounded-2xl bg-white/40 dark:bg-white/[0.02] border border-white/20 dark:border-white/[0.05] hover:border-rose-500/30 transition-all cursor-pointer group"
                  onClick={() => setSelectedActor(actor)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-rose-500 transition-colors">
                        {actor.user_id || 'System Process'}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-medium">Tenant: {actor.company_name || actor.company_id}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${getStatusBg(actor.status)}`}>
                      {actor.status}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between items-end mb-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Risk Index</span>
                      <span className="text-sm font-black text-rose-500">{actor.risk_score}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-white/[0.05] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(actor.risk_score, 100)}%` }}
                        className={`h-full rounded-full ${actor.risk_score > 70 ? 'bg-rose-500' : 'bg-amber-500'}`}
                      />
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                  <ShieldCheck className="w-12 h-12 mb-4 opacity-5" />
                  <p className="text-center font-medium">All monitored actors within safety thresholds.</p>
                </div>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/5">
              <div className="bg-indigo-500/5 rounded-2xl p-4 border border-indigo-500/10">
                <div className="flex items-center space-x-3 mb-2 text-indigo-500">
                  <Fingerprint size={16} />
                  <h4 className="text-xs font-bold uppercase tracking-wider">Passive Identification</h4>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  Heuristic scoring is calculated based on anomalous request rates, geolocation mismatches, and failed auth handshakes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actor Detail Modal (Simplified Overlay) */}
      <AnimatePresence>
        {selectedActor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedActor(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg glass-card p-8 border-indigo-500/20"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-500">
                    <Users size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">{selectedActor.user_id}</h3>
                    <p className="text-sm text-slate-500 italic">Threat profile established {new Date(selectedActor.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedActor(null)} className="text-slate-400 hover:text-rose-500">
                  <Zap size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Status</p>
                    <p className="font-bold text-slate-900 dark:text-white">{selectedActor.status}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Risk Score</p>
                    <p className="font-bold text-rose-500">{selectedActor.risk_score}/100</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-3">Incident Metadata</h4>
                  <div className="max-h-40 overflow-y-auto font-mono text-[10px] p-4 rounded-xl bg-slate-950 text-emerald-500/80 custom-scrollbar">
                    {JSON.stringify(selectedActor.metadata, null, 2)}
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button variant="danger" className="flex-1">Restrict Session</Button>
                  <Button variant="secondary" className="flex-1" onClick={() => setSelectedActor(null)}>Close Intel</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SecuritySettingsPage;
