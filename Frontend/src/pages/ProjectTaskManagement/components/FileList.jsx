import { useState } from 'react';
import Button from '../../../components/ui/Button';
import { Upload, MinusCircle } from 'lucide-react';

const FileList = ({ files, onAddFiles, onRemoveFile }) => {
    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        const newFiles = selectedFiles.map(file => ({
            name: file.name,
            url: URL.createObjectURL(file) // Create a temporary URL for display
        }));
        onAddFiles(newFiles);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <div className="space-y-1">
                {files.length > 0 ? (
                    files.map((file, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-2 bg-gray-100 dark:bg-gray-700 rounded-md text-sm text-gray-800 dark:text-gray-200"
                        >
                            <span>{file.name}</span>
                            <button
                                type="button"
                                onClick={() => onRemoveFile(file.name)}
                                className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                            >
                                <MinusCircle size={16} />
                            </button>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No files uploaded.</p>
                )}
            </div>
        </div>
    );
};

export default FileList;
