import React from 'react';
import { Tag } from "lucide-react";

export default function Tags({ customer }) {
  return (
    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        <Tag className="w-5 h-5 text-cyan-600" /> Customer Tags
      </h3>
      {customer.tags && customer.tags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {customer.tags.map((tag, i) => (
            <span
              key={i}
              className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium
                        bg-blue-100 text-blue-700 border border-blue-200 shadow-sm
                        hover:bg-blue-200 transition-colors duration-200"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm">No tags assigned.</p>
      )}
    </div>
  );
}
