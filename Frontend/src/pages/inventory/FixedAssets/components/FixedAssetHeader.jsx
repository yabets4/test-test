import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../../components/ui/Button';
import { Building, Plus } from 'lucide-react';

const FixedAssetHeader = () => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
        <Building className="inline-block w-8 h-8 mr-2 text-indigo-600" /> Fixed Assets Register
      </h1>
      <Button onClick={() => navigate('/inventory/assets/new')} variant="primary">
        <Plus className="w-5 h-5 mr-2" /> Add Fixed Asset
      </Button>
    </div>
  );
};

export default FixedAssetHeader;