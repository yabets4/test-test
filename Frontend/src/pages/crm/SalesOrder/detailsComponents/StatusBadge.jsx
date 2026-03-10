import React from 'react';
import { CheckCircle2, Truck, Clock, AlertCircle, XCircle, Tag, Package, HelpCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
    const s = (status || '').toLowerCase();

    const config = {
        'confirmed': { color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800', icon: CheckCircle2 },
        'approved': { color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800', icon: CheckCircle2 },
        'shipped': { color: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-100 dark:border-blue-800', icon: Truck },
        'in production': { color: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800', icon: Package },
        'pending approval': { color: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-100 dark:border-amber-800', icon: Clock },
        'pending': { color: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-100 dark:border-amber-800', icon: Clock },
        'delivered': { color: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-100 dark:border-purple-800', icon: CheckCircle2 },
        'rejected': { color: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800', icon: XCircle },
        'cancelled': { color: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-100 dark:border-rose-800', icon: XCircle }
    };

    const { color: colorClass, icon: Icon } = config[s] || {
        color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700',
        icon: Tag
    };

    return (
        <div className={`flex items-center gap-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-full border shadow-sm backdrop-blur-sm ${colorClass}`}>
            <Icon size={14} className="opacity-70" />
            <span>{status}</span>
        </div>
    );
};

export default StatusBadge;