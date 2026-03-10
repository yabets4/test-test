import React, { useState, useMemo } from 'react';
import { HardHat, Plus } from 'lucide-react';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import AssetAssignmentSummary from './components/AssetAssignmentSummary.jsx';
import AssetAssignmentFilters from './components/AssetAssignmentFilters.jsx';
import AssetAssignmentTable from './components/AssetAssignmentTable.jsx';
import AssetAssignmentModal from './components/AssetAssignmentModal.jsx';
import useAssetAssignments from '../hooks/useAssetAssignments';

const AssetAssignmentPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEmployeeId, setFilterEmployeeId] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterAssetType, setFilterAssetType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState(null);
  const [modalMode, setModalMode] = useState('add');

  const { loading, error, assignments, employees, assets, refresh, createAssignment } = useAssetAssignments();

  const filteredAssignments = useMemo(() => {
    return (assignments || []).filter(a => {
      const matchesSearch =
        searchTerm === '' ||
        a.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.asset.name.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesEmployee = filterEmployeeId === '' || a.employee.id === filterEmployeeId;
      const matchesStatus = filterStatus === 'all' || a.status === filterStatus;
      const matchesAssetType = filterAssetType === 'all' || a.asset.type === filterAssetType;

      const assignDate = new Date(a.assignmentDate);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      const matchesDateRange = (!start || assignDate >= start) && (!end || assignDate <= end);

      return matchesSearch && matchesEmployee && matchesStatus && matchesAssetType && matchesDateRange;
    }).sort((a, b) => new Date(b.assignmentDate) - new Date(a.assignmentDate));
  }, [assignments, searchTerm, filterEmployeeId, filterStatus, filterAssetType, startDate, endDate]);

  const summaryTotals = useMemo(() => {
    const totalAssets = (assignments || []).length;
    const assignedAssets = (assignments || []).filter(a => a.status === 'Assigned').length;
    const returnedAssets = (assignments || []).filter(a => a.status === 'Returned').length;
    return { totalAssets, assignedAssets, returnedAssets };
  }, [assignments]);

  const handleAddAssignment = () => { setCurrentAssignment(null); setModalMode('add'); setShowAssignmentModal(true); };
  const handleViewAssignment = assignment => { setCurrentAssignment(assignment); setModalMode('view'); setShowAssignmentModal(true); };
  const handleEditAssignment = assignment => { setCurrentAssignment(assignment); setModalMode('edit'); setShowAssignmentModal(true); };

  const handleSaveAssignment = async formData => {
    try {
      if (modalMode === 'add') {
        await createAssignment(formData);
      } else {
        await updateAssignment(currentAssignment.id, formData);
      }
      await refresh();
      setShowAssignmentModal(false);
    } catch (err) {
      console.error(err);
      alert('Failed to save assignment: ' + err.message);
    }
  };

  const handleReturnAssignment = async (id) => {
    if (!window.confirm('Are you sure you want to mark this asset as returned?')) return;
    try {
      await updateAssignment(id, {
        status: 'Returned',
        return_date: new Date().toISOString().split('T')[0]
      });
      await refresh();
    } catch (err) {
      console.error(err);
      alert('Failed to process return: ' + err.message);
    }
  };

  return (
    <div className="container mx-auto p-4 min-h-screen font-inter text-gray-900">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold flex items-center gap-3 mb-4 sm:mb-0">
          <HardHat className="w-8 h-8 text-indigo-600" /> Asset Assignment
        </h1>
        <Button
          variant="primary"
          onClick={handleAddAssignment}
          className="flex items-center gap-2 px-4 py-2 rounded-lg"
        >
          <Plus size={20} /> Assign New Asset
        </Button>
      </div>

      {loading && <LoadingSpinner />}
      {error && <div className="text-red-600 mb-4">{error}</div>}

      {!loading && !error && (
        <>
          <AssetAssignmentSummary summaryTotals={summaryTotals} />
          <AssetAssignmentFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterEmployeeId={filterEmployeeId}
            setFilterEmployeeId={setFilterEmployeeId}
            filterAssetType={filterAssetType}
            setFilterAssetType={setFilterAssetType}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            mockEmployees={employees}
            mockAssets={assets}
          />
          <AssetAssignmentTable
            data={filteredAssignments}
            onView={handleViewAssignment}
            onEdit={handleEditAssignment}
            onReturn={handleReturnAssignment}
          />
        </>
      )}

      <AssetAssignmentModal
        isOpen={showAssignmentModal}
        onClose={() => setShowAssignmentModal(false)}
        onSubmit={handleSaveAssignment}
        currentAssignment={currentAssignment}
        modalMode={modalMode}
        assets={assets}
        employees={employees}
      />
    </div>
  );
};

export default AssetAssignmentPage;
