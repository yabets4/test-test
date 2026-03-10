import React, { useEffect, useState } from 'react';
import SystemHealthChart from '../components/SystemHealthChart';
import LogViewer from '../components/LogViewer';
import AlertWindow from '../../../components/AlertWindow';
import { Loader2, Activity, Database, Clock, RefreshCcw } from 'lucide-react';
import { BASE_URL } from '../../../hooks/api';
import Button from '../../../components/Button';

// A simple skeleton loader for the chart
const ChartSkeleton = () => (
  <div className="glass-panel flex items-center justify-center h-80 animate-pulse">
    <div className="flex flex-col items-center">
      <Loader2 className="h-10 w-10 text-indigo-400 animate-spin mb-4" />
      <span className="text-slate-400 font-semibold">Analyzing System Health...</span>
    </div>
  </div>
);

// A simple skeleton loader for the log viewer
const LogsSkeleton = () => (
  <div className="glass-panel flex flex-col items-center justify-center h-[500px] animate-pulse">
    <Loader2 className="h-10 w-10 text-indigo-400 animate-spin mb-4" />
    <span className="text-slate-400 font-semibold">Streaming real-time logs...</span>
  </div>
);

export default function MonitoringDashboardPage() {
  const [logsData, setLogsData] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [chartLabels, setChartLabels] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    // We only set loading true for the very first fetch
    setError(null);

    const token = localStorage.getItem('adminToken');
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    try {
      const [logsRes, healthRes] = await Promise.all([
        fetch(`${BASE_URL}/logs`, { headers }),
        fetch(`${BASE_URL}/system-health`, { headers })
      ]);

      if (!logsRes.ok) throw new Error(`HTTP ${logsRes.status} on logs`);
      if (!healthRes.ok) throw new Error(`HTTP ${healthRes.status} on health`);

      const logsJson = await logsRes.json();
      const healthJson = await healthRes.json();

      if (!logsJson.success) throw new Error(logsJson.message || 'Failed to fetch logs');
      if (!healthJson.success) throw new Error(healthJson.message || 'Failed to fetch system health');

      setLogsData(logsJson.data || []);
      const health = healthJson.data || {};
      setChartLabels(['1-min', '5-min', '15-min']);
      setChartData(health.cpuLoad || []);

    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    const intervalId = setInterval(fetchAllData, 15000); // Poll every 15s
    return () => clearInterval(intervalId);
  }, []);


  return (
    <div className="page-transition">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-1">
            System <span className="text-indigo-600">Observability</span>
          </h1>
          <p className="text-slate-500 font-medium">
            Deep insights into infrastructure health and activity logs.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
            <RefreshCcw size={14} className="mr-1.5 animate-spin-slow" />
            Live Sync: 15s
          </div>
          <Button onClick={fetchAllData} variant="secondary" className="bg-white border-slate-200 text-slate-700">
            Force Refresh
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-8">
          <AlertWindow type="error" message={`Failed to synchronize telemetry: ${error}`} onClose={() => setError(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          {loading ? (
            <ChartSkeleton />
          ) : (
            <SystemHealthChart
              title="CPU Performance"
              data={chartData}
              labels={chartLabels}
            />
          )}

          <div className="glass-panel p-6 flex items-center justify-between bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white border-none">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md">
                <Activity size={24} className="text-indigo-400" />
              </div>
              <div>
                <h4 className="font-bold text-lg">System Status</h4>
                <p className="text-slate-400 text-xs font-medium">All clusters are currently operational.</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest">
                P99 Stable
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <LogsSkeleton />
        ) : (
          <LogViewer logs={logsData} />
        )}
      </div>
    </div>
  );
}