import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Cpu, Info } from 'lucide-react';

export default function SystemHealthChart({ title, data, labels }) {
  // Map data and labels to Recharts format
  const chartData = labels.map((label, index) => ({
    name: label,
    load: data[index] || 0
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-xl shadow-xl border border-slate-100">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            {payload[0].payload.name} Average
          </p>
          <p className="text-lg font-black text-indigo-600">
            {payload[0].value.toFixed(2)}% <span className="text-xs font-medium text-slate-400">Load</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
            <Cpu size={20} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        </div>
        <div className="relative group">
          <Info size={18} className="text-slate-300 cursor-help hover:text-indigo-400 transition-colors" />
          <div className="absolute right-0 bottom-full mb-2 w-64 p-3 bg-slate-900 text-white text-[10px] rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-20 shadow-2xl">
            CPU Load Average represents the average system load over the last 1, 5, and 15 minutes. Lower percentages indicate better availability.
          </div>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
              dy={15}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
              unit="%"
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
            <Bar dataKey="load" radius={[8, 8, 8, 8]} barSize={40}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.load > 80 ? '#ef4444' : entry.load > 50 ? '#f59e0b' : '#6366f1'}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        {chartData.map((item, idx) => (
          <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100/50">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.name}</p>
            <p className="text-lg font-black text-slate-800">{item.load.toFixed(1)}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}