import React from 'react';

const ARUploader = ({ arFiles = [], onAddARFiles, onRemoveARFile }) => {
  const handleChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    onAddARFiles(files);
    e.target.value = '';
  };

  return (
    <div>
      <div
        className="border border-dashed border-gray-300 dark:border-gray-600 rounded-md p-4 text-center cursor-pointer hover:border-blue-500 hover:text-blue-600"
        onClick={() => document.getElementById('ar-file-input')?.click()}
      >
        <p className="text-sm text-gray-700 dark:text-gray-200">Upload AR files for customers (.glb, .usdz)</p>
        <input id="ar-file-input" type="file" accept=".glb,.usdz" multiple onChange={handleChange} className="hidden" />
      </div>

      {arFiles && arFiles.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-2">
          {arFiles.map((f, i) => (
            <div key={i} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded">
              <div className="text-sm truncate">{f.name || (f.existingUrl && f.existingUrl.split('/').pop())}</div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => onRemoveARFile(i)} className="text-red-600">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ARUploader;
