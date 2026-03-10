import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../../components/ui/Button';
import { ArrowLeft, Building } from 'lucide-react';

const AssetDetailsHeader = ({ assetName }) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between mb-6">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
        <Building className="w-8 h-8 mr-2 text-indigo-600" />
        Fixed Asset Details: <span className="ml-2 text-indigo-700 dark:text-indigo-400">{assetName}</span>
      </h1>
      <Button onClick={() => navigate('/inventory/assets')} variant="secondary">
        <ArrowLeft className="w-5 h-5 mr-2" /> Back to List
      </Button>
    </div>
  );
};

export default AssetDetailsHeader;