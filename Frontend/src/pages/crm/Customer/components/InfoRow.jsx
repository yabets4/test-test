import React from 'react';

export default function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 text-gray-700">
      {Icon && <Icon className="w-5 h-5 flex-shrink-0 text-blue-500 mt-0.5" />}
      <div>
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-base font-semibold text-gray-800 break-words">{value || 'N/A'}</p>
      </div>
    </div>
  );
}
