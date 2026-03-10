import React from 'react';
import { FileText } from 'lucide-react';

const AssetNotes = ({ notes }) => {
  if (!notes) return null;

  return (
    <>
      <h2 className="text-2xl font-semibold mt-6 mb-4 text-gray-700 dark:text-gray-200 border-b pb-2 border-gray-200 dark:border-gray-700">
        Notes
      </h2>
      <div className="flex items-start text-gray-700 dark:text-gray-300">
        <FileText className="w-4 h-4 mr-2 mt-1 flex-shrink-0" />
        <p className="whitespace-pre-wrap">{notes}</p>
      </div>
    </>
  );
};

export default AssetNotes;