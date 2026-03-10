import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Calculator, ArrowRight } from 'lucide-react';
import Button from '../../../components/Button';

const SubscriptionCalculator = () => {
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [duration, setDuration] = useState(1);
    const [unit, setUnit] = useState('months'); // months or years
    const [expiryDate, setExpiryDate] = useState('');

    useEffect(() => {
        calculateExpiry();
    }, [startDate, duration, unit]);

    const calculateExpiry = () => {
        if (!startDate) return;

        const date = new Date(startDate);
        if (unit === 'months') {
            date.setMonth(date.getMonth() + parseInt(duration || 0));
        } else {
            date.setFullYear(date.getFullYear() + parseInt(duration || 0));
        }

        setExpiryDate(date.toISOString().split('T')[0]);
    };

    return (
        <div className="glass-panel p-6 border border-slate-200/50 dark:border-slate-800/50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-500/10 transition-colors"></div>

            <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400">
                    <Calculator size={20} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Expiry Calculator</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Plan subscription timelines accurately</p>
                </div>
            </div>

            <div className="space-y-4 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                            Start Date
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none transition-all text-slate-900 dark:text-slate-100"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">
                            Duration
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min="1"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                                className="w-20 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none transition-all text-slate-900 dark:text-slate-100"
                            />
                            <select
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                className="flex-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none transition-all text-slate-900 dark:text-slate-100"
                            >
                                <option value="months">Months</option>
                                <option value="years">Years</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/50">
                    <div className="flex items-center justify-between p-4 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/30">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-white dark:bg-slate-900 shadow-sm">
                                <Clock size={18} className="text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 opacity-70">
                                    Calculated Expiry
                                </p>
                                <p className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                                    {expiryDate ? new Date(expiryDate).toLocaleDateString(undefined, {
                                        month: 'long', day: 'numeric', year: 'numeric'
                                    }) : '—'}
                                </p>
                            </div>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 text-indigo-500/40">
                            <ArrowRight size={24} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionCalculator;
