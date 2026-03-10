import React from 'react';
import { Building } from 'lucide-react';

const AssetFormHeader = ({ isEditMode, assetName, assetId }) => {
  return (
    <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center">
      <Building className="w-8 h-8 mr-2 text-indigo-600" />
      {isEditMode ? `Edit Fixed Asset: ${assetName || assetId}` : 'Add New Fixed Asset'}
    </h1>
  );
};

export default AssetFormHeader;