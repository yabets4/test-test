import React from 'react';

const DetailItem = ({ icon, label, value, isLink = false, linkPrefix = '' }) => (
    <div className="group">
        <div className="flex items-center gap-2 mb-1">
            <div className="p-1 rounded-md bg-zinc-50 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 group-hover:text-blue-500 transition-colors duration-200">
                {icon && React.cloneElement(icon, { size: 14 })}
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {label}
            </p>
        </div>

        {isLink ? (
            <a
                href={`${linkPrefix}${value}`}
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200 break-all pl-7"
            >
                {value || 'N/A'}
            </a>
        ) : (
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 pl-7">
                {value || 'N/A'}
            </p>
        )}
    </div>
);

export default DetailItem;