import React, { useEffect, useState } from 'react';
import SystemHealthChart from '../components/SystemHealthChart';
import LogViewer from '../components/LogViewer';

function MonitoringDashboardPage() {
  const [logsData, setLogsData] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [chartLabels, setChartLabels] = useState([]);
  const [error, setError] = useState(null);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [loadingChart, setLoadingChart] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('http://localhost:5001/api/tenant/sa/logs');
        const data = await res.json();

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!data.success) throw new Error(data.message || 'Failed to fetch logs');

        setLogsData(data.data || []);
        setLoadingLogs(false);
      } catch (err) {
        console.error('Error fetching logs:', err);
        setError(err.message);
        setLoadingLogs(false);
      }
    };

    const fetchSystemHealth = async () => {
      try {
        const res = await fetch('http://localhost:5001/api/tenant/sa/system-health');
        const data = await res.json();

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!data.success) throw new Error(data.message || 'Failed to fetch system health');

        const health = data.data || {};
        // For chart, you might want to show CPU load or memory usage as values
        setChartLabels(['1-min', '5-min', '15-min']); // example for cpuLoad
        setChartData(health.cpuLoad || []);
        setLoadingChart(false);
      } catch (err) {
        console.error('Error fetching system health:', err);
        setError(err.message);
        setLoadingChart(false);
      }
    };

    fetchLogs();
    fetchSystemHealth();

    const interval = setInterval(fetchLogs, 5000); // poll logs every 5s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Monitoring Dashboard</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-800 rounded">
          Error: {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loadingChart ? (
          <div className="flex items-center justify-center h-80 bg-gray-100 rounded">
            Loading chart...
          </div>
        ) : (
          <SystemHealthChart
            title="CPU Load (1, 5, 15 min)"
            data={chartData}
            labels={chartLabels}
          />
        )}

        {loadingLogs ? (
          <div className="flex items-center justify-center h-[500px] bg-gray-100 rounded">
            Loading logs...
          </div>
        ) : (
          <LogViewer logs={logsData} />
        )}
      </div>
    </div>
  );
}

export default MonitoringDashboardPage;
