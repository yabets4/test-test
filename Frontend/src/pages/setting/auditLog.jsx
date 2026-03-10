import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAudit from './useAudit';
import { Download, Search, SlidersHorizontal, ArrowLeft, Clock, User, Tag, HardHat, FileText, Smartphone, Globe, ChevronRight, Layout, ShieldCheck, PlusCircle, Activity, Filter, Trash2 } from 'lucide-react';

// A simple section title and description component with refined Onboarding-style typography.
const SectionHeader = ({ title, description }) => (
  <div className="mb-6 relative">
    <motion.h2
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2"
    >
      <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-400 dark:to-blue-400 uppercase tracking-tighter">
        {title}
      </span>
    </motion.h2>
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed font-medium"
    >
      {description}
    </motion.p>
  </div>
);

// Stats Card pattern from Onboarding Hub
const StatsCard = ({ label, value, icon: Icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[2rem] p-6 border border-white dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/30 flex items-center gap-5 transition-all"
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${color} shadow-lg shadow-current/10`}>
      <Icon size={24} className="opacity-100" />
    </div>
    <div>
      <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{label}</p>
      <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{value}</p>
    </div>
  </motion.div>
);

// Helper function to translate HTTP methods to user-friendly labels
const getActionLabel = (action) => {
  const actionUpper = (action || '').toUpperCase();
  switch (actionUpper) {
    case 'POST': return 'Created';
    case 'PUT':
    case 'PATCH': return 'Updated';
    case 'DELETE': return 'Deleted';
    case 'GET': return 'Viewed';
    default: return actionUpper || 'Action';
  }
};

// Helper function to format the 'before'/'after' data for display
const formatData = (data) => {
  if (!data) return '-';
  try {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    return typeof parsed === 'object' && parsed !== null ? JSON.stringify(parsed, null, 2) : String(data);
  } catch (e) {
    return String(data);
  }
};

const AuditLog = () => {
  const { logs: auditLogs, loading, error, filters, setFilter, nextPage, prevPage } = useAudit();
  const [search, setSearch] = useState('');

  const getActionStyle = (type) => {
    let color = 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800';
    let Icon = FileText;
    let accent = 'bg-slate-500';

    switch (type.toUpperCase()) {
      case 'POST':
      case 'CREATE':
        color = 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
        Icon = PlusCircle;
        accent = 'bg-emerald-500';
        break;
      case 'PUT':
      case 'PATCH':
      case 'UPDATE':
        color = 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800';
        Icon = HardHat;
        accent = 'bg-amber-500';
        break;
      case 'DELETE':
        color = 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800';
        Icon = Trash2;
        accent = 'bg-rose-500';
        break;
      case 'GET':
      case 'VIEW':
        color = 'bg-sky-50 text-sky-700 border-sky-100 dark:bg-sky-900/20 dark:text-sky-400 dark:border-sky-800';
        Icon = Search;
        accent = 'bg-sky-500';
        break;
    }
    return { color, Icon, accent };
  };

  const parseUserAgent = (userAgent) => {
    if (!userAgent) return 'N/A';
    const browserMatch = userAgent.match(/(Chrome|Safari|Firefox|Edge)\/([\d.]+)/i);
    const osMatch = userAgent.match(/(Windows NT|Macintosh|Linux|Android|iPhone|iPad)/i);
    const browser = browserMatch ? browserMatch[1] : 'Unknown';
    const os = osMatch ? osMatch[1].replace(' NT', '') : 'Unknown OS';
    return `${browser} on ${os}`;
  };

  const stats = useMemo(() => {
    const total = auditLogs.length;
    const creates = auditLogs.filter(l => l.action?.toUpperCase() === 'POST').length;
    const updates = auditLogs.filter(l => ['PUT', 'PATCH'].includes(l.action?.toUpperCase())).length;
    const deletes = auditLogs.filter(l => l.action?.toUpperCase() === 'DELETE').length;
    return { total, creates, updates, deletes };
  }, [auditLogs]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6 lg:p-10 font-sans relative overflow-hidden transition-colors duration-500">
      {/* Decorative Background Patterns from Onboarding Hub */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50/50 dark:from-indigo-950/20 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-[10%] -right-[5%] w-[40%] h-[40%] rounded-full bg-blue-100/40 dark:bg-blue-900/10 blur-3xl opacity-60 animate-pulse pointer-events-none z-0"></div>
      <div className="absolute top-[10%] -left-[5%] w-[30%] h-[30%] rounded-full bg-indigo-100/40 dark:bg-indigo-900/10 blur-3xl opacity-60 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <button className="group flex items-center text-[10px] font-black text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all mb-6 uppercase tracking-widest">
            <div className="p-2 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 mr-3 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
              <ArrowLeft className="w-3 h-3" />
            </div>
            Back to Dashboard
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-2xl p-10 rounded-[3rem] shadow-sm border border-white/50 dark:border-slate-700/50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none group-hover:scale-150 transition-transform duration-1000"></div>

            <div className="relative z-10 flex-1">
              <SectionHeader
                title="Audit Command Center"
                description="Monitor immutable cryptographic trails of all organizational interactions. Total transparency for enterprise-grade security and compliance."
              />
            </div>

            <div className="flex items-center gap-4 relative z-10">
              <button className="flex items-center px-8 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 transition-all shadow-xl shadow-slate-200/20 dark:shadow-black/20 active:scale-95 group/btn">
                <Download className="w-4 h-4 mr-3 text-indigo-500 group-hover/btn:scale-110 transition-transform" />
                Export Ledger
              </button>
              <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-2xl shadow-indigo-200 dark:shadow-indigo-900/20 animate-bounce-slow">
                <ShieldCheck className="w-7 h-7" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          <StatsCard label="Fleet Activity" value={stats.total} icon={Activity} color="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800" />
          <StatsCard label="Mutations" value={stats.creates} icon={PlusCircle} color="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800" />
          <StatsCard label="Adjustments" value={stats.updates} icon={HardHat} color="bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800" />
          <StatsCard label="Redactions" value={stats.deletes} icon={Trash2} color="bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-800" />
        </motion.div>

        {/* Search & Filter Dock */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl p-6 rounded-[2.5rem] shadow-sm border border-white dark:border-slate-700 mb-10 sticky top-6 z-30 flex flex-col md:flex-row gap-4"
        >
          <div className="relative flex-[3] group">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') setFilter({ endpoint: search, offset: 0 }); }}
              placeholder="Search by endpoint, executor, or action... (Press Enter)"
              className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-3xl px-14 py-4 text-sm font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-white group-hover:bg-white dark:group-hover:bg-slate-800"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-hover:text-indigo-500 transition-colors" />
          </div>

          <div className="relative flex-1 group">
            <select
              className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-3xl px-14 py-4 text-sm font-bold focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer dark:text-white group-hover:bg-white dark:group-hover:bg-slate-800"
              onChange={(e) => setFilter({ user_id: e.target.value || undefined, offset: 0 })}
            >
              <option value="">Global Fleet</option>
              <option value="USR-02">USR-02</option>
            </select>
            <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-hover:text-indigo-500 transition-colors" />
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <Filter className="w-4 h-4" />
            </div>
          </div>
        </motion.div>

        {/* Main Content Area */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-32 bg-white/40 dark:bg-slate-800/40 backdrop-blur-sm rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-700"
              >
                <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-[2rem] flex items-center justify-center mb-6 shadow-xl shadow-indigo-100 dark:shadow-none">
                  <Clock className="w-8 h-8 text-indigo-500 animate-spin" />
                </div>
                <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Synchronizing Neural Map...</p>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-12 bg-rose-50 dark:bg-rose-900/20 rounded-[3rem] border border-rose-100 dark:border-rose-900/50 text-center shadow-xl shadow-rose-100/20"
              >
                <div className="w-20 h-20 bg-rose-100 dark:bg-rose-900/30 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-rose-600 dark:text-rose-400">
                  <Activity className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-rose-900 dark:text-rose-100 mb-2 uppercase tracking-tight">Sync Disrupted</h3>
                <p className="text-rose-600 dark:text-rose-400 font-medium max-w-sm mx-auto leading-relaxed">{error}</p>
              </motion.div>
            ) : auditLogs.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-32 bg-white/40 dark:bg-slate-800/40 backdrop-blur-sm rounded-[3rem] border border-slate-200 dark:border-slate-700 text-center px-10"
              >
                <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-8 border border-slate-100 dark:border-slate-800">
                  <FileText className="w-10 h-10 text-slate-200 dark:text-slate-700" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Zero Protocols Found</h3>
                <p className="text-slate-400 dark:text-slate-500 font-medium max-w-md mx-auto italic">The current filter matrix yielded no results. Adjust parameters to expand the timeline.</p>
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 gap-6"
              >
                {auditLogs.map((log, index) => {
                  const action = (log.action || 'UNKNOWN').toUpperCase();
                  const { color, Icon, accent } = getActionStyle(action);
                  const when = new Date(log.created_at);

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                      className="group bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 dark:hover:shadow-indigo-950/20 transition-all duration-500 overflow-hidden relative"
                    >
                      <div className={`absolute top-0 left-0 bottom-0 w-2 ${accent} opacity-10 group-hover:opacity-100 transition-opacity`}></div>

                      <div className="p-8 lg:p-10">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-10">
                          <div className="flex flex-wrap items-center gap-4">
                            <div className={`flex items-center px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border shadow-sm ${color}`}>
                              <Icon className="w-3.5 h-3.5 mr-2" />
                              {getActionLabel(action)}
                            </div>
                            <div className="flex items-center bg-slate-50 dark:bg-slate-900/50 px-5 py-2.5 rounded-2xl border border-slate-100 dark:border-slate-700 group-hover:bg-indigo-50/50 dark:group-hover:bg-indigo-900/20 group-hover:border-indigo-100 dark:group-hover:border-indigo-800 transition-all duration-300">
                              <Layout className="w-3.5 h-3.5 mr-2 text-indigo-400" />
                              <span className="text-xs font-black text-slate-600 dark:text-slate-400 font-mono tracking-tight truncate max-w-[200px] md:max-w-md uppercase">{log.endpoint || 'Protocol Point N/A'}</span>
                            </div>
                          </div>

                          <div className="flex items-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 bg-slate-50/80 dark:bg-slate-900/30 px-5 py-3 rounded-2xl border border-slate-100 dark:border-slate-700 lg:border-none lg:bg-transparent">
                            <Clock className="w-4 h-4 mr-3 text-indigo-400" />
                            <span className="text-slate-900 dark:text-slate-100">{when.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            <span className="mx-3 opacity-30 text-indigo-300">|</span>
                            <span className="text-slate-600 dark:text-slate-400">{when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10 bg-slate-50/30 dark:bg-slate-900/20 p-8 rounded-[2.5rem] border border-slate-100/50 dark:border-slate-700/50 group-hover:bg-white dark:group-hover:bg-slate-800/50 group-hover:border-indigo-100/50 dark:group-hover:border-indigo-900/50 transition-all duration-500">
                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                              <User className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.15em] font-black text-slate-400 dark:text-slate-500 mb-0.5">Executor</p>
                              <p className="text-sm font-black text-slate-900 dark:text-slate-100">{log.user_name || log.user_id || 'System Instance'}</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:bg-sky-600 group-hover:text-white transition-all">
                              <Tag className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.15em] font-black text-slate-400 dark:text-slate-500 mb-0.5">Resource ID</p>
                              <p className="text-sm font-black text-slate-900 dark:text-slate-100 font-mono tracking-tighter uppercase">{log.record_id || 'N/A'}</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                              <Globe className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.15em] font-black text-slate-400 dark:text-slate-500 mb-0.5">Relay Address</p>
                              <p className="text-sm font-black text-slate-900 dark:text-slate-100 font-mono tracking-tighter">
                                {log.ip_address === '::1' || log.ip_address === '127.0.0.1' ? 'LOCALHOST' : log.ip_address || 'UNKNOWN'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4">
                            <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:bg-amber-600 group-hover:text-white transition-all">
                              <Smartphone className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.15em] font-black text-slate-400 dark:text-slate-500 mb-0.5">Platform</p>
                              <p className="text-sm font-black text-slate-900 dark:text-slate-100 truncate max-w-[140px] uppercase tracking-tighter">{parseUserAgent(log.user_agent)}</p>
                            </div>
                          </div>
                        </div>

                        {/* Expandable Transaction Details */}
                        <details className="group/details">
                          <summary className="flex items-center justify-between list-none cursor-pointer bg-slate-900 dark:bg-slate-700 text-white px-8 py-5 rounded-[2rem] hover:bg-black dark:hover:bg-slate-600 transition-all shadow-xl shadow-slate-200 dark:shadow-none active:scale-[0.98] group-hover:shadow-indigo-500/10 dark:group-hover:shadow-indigo-900/20">
                            <div className="flex items-center font-black text-[10px] uppercase tracking-[0.3em]">
                              <div className="w-2 h-2 rounded-full bg-indigo-400 mr-4 animate-pulse shadow-[0_0_10px_rgba(129,140,248,0.8)]"></div>
                              Object Reconstitution Matrix
                            </div>
                            <ChevronRight className="w-5 h-5 transition-transform duration-500 group-open/details:rotate-90 text-indigo-400" />
                          </summary>

                          <div className="mt-6 p-8 bg-slate-50 dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-top-4 duration-700">
                            <div>
                              <div className="flex items-center mb-4 text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-widest pl-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-3 shadow-lg shadow-rose-500/20"></div>
                                Pre-Mutation State
                              </div>
                              <pre className="text-[11px] p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] font-mono text-slate-600 dark:text-slate-400 overflow-auto max-h-64 shadow-inner ring-8 ring-slate-100/50 dark:ring-black/20 custom-scrollbar">
                                {formatData(log.before_data)}
                              </pre>
                            </div>
                            <div>
                              <div className="flex items-center mb-4 text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-widest pl-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-3 shadow-lg shadow-emerald-500/20"></div>
                                Post-Mutation State
                              </div>
                              <pre className="text-[11px] p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] font-mono text-slate-600 dark:text-slate-400 overflow-auto max-h-64 shadow-inner ring-8 ring-slate-100/50 dark:ring-black/20 custom-scrollbar">
                                {formatData(log.after_data)}
                              </pre>
                            </div>
                            <div>
                              <div className="flex items-center mb-4 text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-widest pl-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 mr-3 shadow-lg shadow-indigo-500/20"></div>
                                Core Request Intel
                              </div>
                              <pre className="text-[11px] p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] font-mono text-slate-600 dark:text-slate-400 overflow-auto max-h-64 shadow-inner ring-8 ring-slate-100/50 dark:ring-black/20 custom-scrollbar">
                                {formatData(log.details)}
                              </pre>
                            </div>
                          </div>
                        </details>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Navigation - Pagination */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-8 pb-32"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={prevPage}
              disabled={filters.offset === 0}
              className="px-8 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-700 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm active:scale-95"
            >
              Previous Set
            </button>
            <button
              onClick={nextPage}
              className="px-10 py-4 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black dark:hover:bg-indigo-700 transition-all shadow-xl shadow-slate-200 dark:shadow-none active:scale-95"
            >
              Next Vector
            </button>
          </div>

          <div className="flex items-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 bg-white/60 dark:bg-slate-800/60 backdrop-blur-md px-10 py-5 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm">
            <span className="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-lg">{filters.offset + 1}</span>
            <span className="mx-4 opacity-20 group-hover:rotate-180 transition-transform duration-1000 flex items-center justify-center">
              <SlidersHorizontal className="w-3 h-3" />
            </span>
            <span className="text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-900/50 px-3 py-1 rounded-lg">{filters.offset + auditLogs.length}</span>
            <span className="ml-6 text-slate-300 dark:text-slate-600">Protocols Decoded</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuditLog;