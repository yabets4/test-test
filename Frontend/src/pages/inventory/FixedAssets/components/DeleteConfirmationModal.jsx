import React from 'react';
import ModalWithForm from '../../../../components/ui/modal';
import Button from '../../../../components/ui/Button';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, assetToDelete, loading }) => {
  if (!isOpen) return null;

  return (
    <ModalWithForm isOpen={isOpen} onClose={onClose} title="Confirm Deletion" className="border-red-500">
      <p className="text-center text-lg mb-4">
        Are you sure you want to delete fixed asset "<strong>{assetToDelete?.name} ({assetToDelete?.id})</strong>"?
        This action cannot be undone.
      </p>
      <div className="flex justify-center space-x-4">
        <Button onClick={onClose} variant="secondary" disabled={loading}>
          Cancel
        </Button>
        <Button onClick={onConfirm} variant="danger" disabled={loading}>
          {loading ? <LoadingSpinner size="sm" /> : 'Delete'}
        </Button>
      </div>
    </ModalWithForm>
  );
};

export default DeleteConfirmationModal;