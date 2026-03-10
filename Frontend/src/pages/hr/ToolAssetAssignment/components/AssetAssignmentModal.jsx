import React, { useMemo } from 'react';
import ModalWithForm from '../../../../components/ui/modal';
import { User, Calendar, CheckCircle, MessageSquare, Laptop } from 'lucide-react';

const assignmentStatuses = [
  { value: 'Assigned', label: 'Assigned', key: 'status-assigned' },
  { value: 'Returned', label: 'Returned (Available)', key: 'status-returned' },
  { value: 'Maintenance', label: 'Under Maintenance', key: 'status-maintenance' },
  { value: 'Disposed', label: 'Disposed / Lost', key: 'status-disposed' },
];

const AssetAssignmentModal = ({ isOpen, onClose, onSubmit, currentAssignment, modalMode, assets, employees }) => {

  const employeeOptions = useMemo(() => {
    if (!employees || employees.length === 0) return [{ value: '', label: 'Select Employee', key: 'empty-employee' }];
    return [
      { value: '', label: 'Select Employee', key: 'empty-employee' },
      ...employees.map(e => ({ value: e.id, label: e.name, key: `employee-${e.id}` }))
    ];
  }, [employees]);

  const assetOptions = useMemo(() => {
    if (!assets || assets.length === 0) return [{ value: '', label: 'Select Asset', key: 'empty-asset' }];
    return [
      { value: '', label: 'Select Asset', key: 'empty-asset' },
      ...assets
        .filter(a => String(a.status).toLowerCase() === 'available' || (modalMode !== 'add' && currentAssignment && a.id === currentAssignment.asset.id))
        .map(a => ({ value: a.id, label: `${a.name} (${a.serialNumber || 'No S/N'}) - ${a.status}`, key: `asset-${a.id}` }))
    ];
  }, [assets, modalMode, currentAssignment]);

  const assignmentFormFields = useMemo(() => [
    {
      name: 'employeeId',
      label: 'Assigned To Employee',
      type: 'select',
      options: employeeOptions,
      required: true,
      icon: User,
      readOnly: modalMode === 'view',
    },
    {
      name: 'assetId',
      label: 'Asset',
      type: 'select',
      options: assetOptions,
      required: true,
      icon: Laptop,
      readOnly: modalMode === 'view',
    },
    { name: 'assignmentDate', label: 'Assignment Date', type: 'date', required: true, icon: Calendar, readOnly: modalMode === 'view' },
    { name: 'returnDate', label: 'Return Date', type: 'date', icon: Calendar, readOnly: modalMode === 'view' },
    { name: 'status', label: 'Status', type: 'select', options: assignmentStatuses, required: true, icon: CheckCircle, readOnly: modalMode === 'view' },
    { name: 'notes', label: 'Notes', type: 'textarea', rows: 3, placeholder: 'Notes about the assignment', icon: MessageSquare, readOnly: modalMode === 'view' },
  ], [modalMode, employeeOptions, assetOptions]);

  const modalFormData = useMemo(() => {
    if (!currentAssignment) return { employeeId: '', assetId: '', assignmentDate: '', returnDate: '', status: 'Assigned', notes: '' };
    return {
      employeeId: currentAssignment.employee.id,
      assetId: currentAssignment.asset.id,
      assignmentDate: currentAssignment.assignmentDate || '',
      returnDate: currentAssignment.returnDate || '',
      status: currentAssignment.status || 'Assigned',
      notes: currentAssignment.notes || '',
    };
  }, [currentAssignment]);

  return (
    <ModalWithForm
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onSubmit}
      title={modalMode === 'add' ? 'Assign New Asset' : modalMode === 'edit' ? 'Edit Assignment' : 'Assignment Details'}
      fields={assignmentFormFields}
      formData={modalFormData}
    />
  );
};

export default AssetAssignmentModal;
