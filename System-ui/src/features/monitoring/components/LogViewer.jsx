import React from 'react';
import { Terminal, Search, Filter, Trash2, Clock, AlertCircle } from 'lucide-react';

export default function LogViewer({ logs }) {
  const getLogLevelStyle = (level) => {
    switch (level?.toLowerCase()) {
      case 'error': return 'bg-red-50 text-red-600 border-red-100';
      case 'warn': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'info': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="glass-panel flex flex-col h-[600px] overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <Terminal size={18} />
          </div>
          <h3 className="font-bold text-slate-900">System Logs</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 rounded-lg hover:bg-white hover:shadow-sm text-slate-400 hover:text-slate-600 transition-all">
            <Search size={16} />
          </button>
          <button className="p-2 rounded-lg hover:bg-white hover:shadow-sm text-slate-400 hover:text-slate-600 transition-all">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-40">
            <AlertCircle size={32} className="mb-2" />
            <p className="text-sm font-semibold">No active logs detected</p>
          </div>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className="group flex items-start space-x-4 p-4 rounded-xl border border-transparent hover:border-slate-100 hover:bg-slate-50/50 transition-all duration-200">
              <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${log.level?.toLowerCase() === 'error' ? 'bg-red-500 animate-pulse' :
                  log.level?.toLowerCase() === 'warn' ? 'bg-amber-500' : 'bg-blue-500'
                }`} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${getLogLevelStyle(log.level)}`}>
                    {log.level || 'INFO'}
                  </span>
                  <div className="flex items-center text-[10px] font-bold text-slate-400 group-hover:text-slate-500 transition-colors">
                    <Clock size={10} className="mr-1" />
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-700 leading-relaxed break-words">
                  {log.message}
                </p>
                {log.context && (
                  <div className="mt-2 p-2 rounded-lg bg-slate-900/5 font-mono text-[10px] text-slate-500 overflow-x-auto">
                    {typeof log.context === 'string' ? log.context : JSON.stringify(log.context)}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      <div className="p-4 border-t border-slate-100 bg-slate-50/30">
        <p className="text-[10px] font-bold text-slate-400 text-center uppercase tracking-tighter">
          End of telemetry stream • {logs.length} entries captured
        </p>
      </div>
    </div>
  );
}