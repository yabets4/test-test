// pages/hr/EmployeeManagement/DetailItem.jsx

import React from 'react';

const DetailItem = ({ icon, label, value, isLink = false, linkPrefix = '' }) => (
    <div className="group relative">
        <div className="flex items-center gap-3 mb-2">
            <div className="p-1.5 rounded-xl bg-slate-900/5 dark:bg-white/5 text-slate-400 dark:text-slate-500 group-hover:text-blue-500 group-hover:bg-blue-500/10 transition-all duration-300">
                {icon && React.cloneElement(icon, { size: 14, strokeWidth: 2.5 })}
            </div>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 italic">
                {label}
            </p>
        </div>

        <div className="pl-9">
            {isLink ? (
                <a
                    href={`${linkPrefix}${value}`}
                    className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200 break-all border-b-2 border-transparent hover:border-blue-500/30 pb-0.5"
                >
                    {value || 'Not Defined'}
                </a>
            ) : (
                <p className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight uppercase italic">
                    {value || 'Not Defined'}
                </p>
            )}
        </div>
    </div>
);

export default DetailItem;