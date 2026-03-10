import React from 'react';
import Button from '../../../../components/ui/Button';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import { Save, XCircle } from 'lucide-react';

const AssetFormActions = ({ onCancel, isSubmitting, isEditMode }) => {
  return (
    <div className="mt-8 flex justify-end space-x-4 ">
      <Button type="button" onClick={onCancel} variant="secondary" disabled={isSubmitting}>
        <XCircle className="w-5 h-5 mr-2" /> Cancel
      </Button>
      <Button type="submit" variant="primary" disabled={isSubmitting}>
        {isSubmitting ? (
          <LoadingSpinner size="sm" className="mr-2" />
        ) : (
          <Save className="w-5 h-5 mr-2" />
        )}
        {isEditMode ? 'Update Asset' : 'Add Asset'}
      </Button>
    </div>
  );
};

export default AssetFormActions;