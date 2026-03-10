import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../../components/ui/Button';
import { Edit, Trash2 } from 'lucide-react';

const AssetActions = ({ assetId, onDelete, loading }) => {
  const navigate = useNavigate();

  return (
    <div className="mt-8 flex justify-end space-x-4">
      <Button onClick={() => navigate(`/inventory/assets/${assetId}/edit`)} variant="secondary" disabled={loading}>
        <Edit className="w-5 h-5 mr-2" /> Edit Asset
      </Button>
      <Button onClick={onDelete} variant="danger" disabled={loading}>
        <Trash2 className="w-5 h-5 mr-2" /> Delete Asset
      </Button>
    </div>
  );
};

export default AssetActions;