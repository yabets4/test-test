// src/components/quotes/ProductFileUploader.jsx
import React from 'react';
import Button from '../../../components/ui/Button';
import { MinusCircle, UploadCloud } from 'lucide-react';

const ProductFileUploader = ({ label, name, onFileUpload, files = [], onRemoveFile, onDescriptionChange, icon: Icon, allowedFileTypes }) => {
  return (
    <div className="md:col-span-2">
      <label 
        className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2"
      >
        {Icon && <Icon className="w-4 h-4 text-blue-500 dark:text-blue-400" />}
        {label} (Optional)
      </label>
      <div className="flex items-center justify-center w-full">
        <label
          htmlFor={name}
          // Dark mode styles for upload box
          className="flex flex-col items-center justify-center w-full h-24 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition duration-200 ease-in-out dark:border-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500"
        >
          <div className="flex flex-col items-center justify-center pt-2 pb-2">
                {/* Dark mode styles for icon and text */}
            <UploadCloud className="w-6 h-6 mb-1 text-gray-400 dark:text-gray-300" />
            <p className="text-xs text-gray-500 dark:text-gray-200"><span className="font-semibold">Click to upload</span> {allowedFileTypes}</p>
          </div>
          <input
            id={name}
            name={name}
            type="file"
            multiple
            onChange={onFileUpload}
            className="hidden"
          />
        </label>
      </div>
      {files.length > 0 && (
        <div className="mt-3 text-sm text-gray-600 dark:text-gray-300">
          <p className="font-semibold mb-1">Selected Files:</p>
          <ul className="list-disc list-inside space-y-1">
            {files.map((file, index) => (
              // Dark mode styles for individual file item
              <li key={index} className="flex flex-col bg-gray-100 p-2 rounded dark:bg-gray-700">
                <div className="flex items-center justify-between">
                 <span className="truncate dark:text-gray-100">
                   {file.file && file.file.name ? file.file.name : file.file_url || file.filename || file.name || 'Unknown file'}
                 </span>
          <Button
            type="button"
            onClick={() => onRemoveFile(index)}
            variant="secondary"
            size="sm"
            icon={MinusCircle}
            // Dark mode styles for remove button
            className="text-red-500 hover:bg-red-100 dark:text-red-400 dark:hover:bg-gray-600 ml-2"
            iconOnly
            aria-label={`Remove ${file.file && file.file.name ? file.file.name : file.file_url || 'file'}`}
          />
                </div>
                 <input
                   type="text"
                   placeholder="Add description..."
                   value={file.description || ''}
                   onChange={(e) => onDescriptionChange(index, e.target.value)}
                   // Dark mode styles for description input
                   className="w-full mt-2 px-3 py-1.5 rounded-lg border border-gray-300 text-xs dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400"
                 />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProductFileUploader;