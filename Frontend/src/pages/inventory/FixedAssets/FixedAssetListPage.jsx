import React, { useState, useMemo, useCallback } from 'react';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { AlertCircle } from 'lucide-react';

// Refactored Components
import FixedAssetHeader from './components/FixedAssetHeader';
import FixedAssetFilters from './components/FixedAssetFilters';
import FixedAssetTable from './components/FixedAssetTable';

// Hooks
import { useAssetsList, useDeleteAsset } from '../hooks/useAssets';

const fixedAssetCategories = [
  { value: 'All', label: 'All Categories' },
  { value: 'Machinery', label: 'Machinery' },
  { value: 'Vehicles', label: 'Vehicles' },
  { value: 'Office Equipment', label: 'Office Equipment' },
  { value: 'IT Hardware', label: 'IT Hardware' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Infrastructure', label: 'Infrastructure' },
  { value: 'Other', label: 'Other' },
];

const fixedAssetStatuses = [
  { value: 'All', label: 'All Statuses' },
  { value: 'In Use', label: 'In Use' },
  { value: 'In Repair', label: 'In Repair' },
  { value: 'Disposed', label: 'Disposed' },
  { value: 'Idle', label: 'Idle' },
  { value: 'Under Maintenance', label: 'Under Maintenance' },
];

const FixedAssetListPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Fetch data
  const { data: assetsResponse, isLoading, error, refetch } = useAssetsList();
  const deleteAssetMutation = useDeleteAsset();

  const fixedAssets = useMemo(() => assetsResponse?.data || [], [assetsResponse]);

  // Handle Deletion
  const handleDeleteClick = useCallback(async (asset) => {
    if (!asset) return;
    const id = asset.asset_id || asset.id;
    const confirmed = window.confirm(`Are you sure you want to delete asset ${asset.asset_name} (${id})? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      await deleteAssetMutation.mutateAsync(id);
      refetch();
    } catch (err) {
      console.error('Error deleting asset:', err);
      alert('Failed to delete asset. Please check network and permissions.');
    }
  }, [deleteAssetMutation, refetch]);

  // Apply Filters and Sorting
  const filteredAssets = useMemo(() => {
    let items = [...fixedAssets];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      items = items.filter(asset =>
        (asset.asset_name || '').toLowerCase().includes(term) ||
        (asset.serial_number || '').toLowerCase().includes(term) ||
        (asset.location || '').toLowerCase().includes(term) ||
        (asset.assigned_to || '').toLowerCase().includes(term) ||
        (asset.notes || '').toLowerCase().includes(term)
      );
    }

    if (filterCategory !== 'All') {
      items = items.filter(asset => asset.category === filterCategory);
    }

    if (filterStatus !== 'All') {
      items = items.filter(asset => asset.status === filterStatus);
    }

    return items.sort((a, b) =>
      new Date(b.acquisition_date).getTime() - new Date(a.acquisition_date).getTime()
    );
  }, [fixedAssets, searchTerm, filterCategory, filterStatus]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-6">
            <div className="flex justify-center items-center bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-xl relative shadow-md dark:bg-red-900 dark:text-red-300 dark:border-red-700" role="alert">
                <AlertCircle className="mr-3" size={24} />
                <span className="font-bold">Error:</span>
                <span className="block sm:inline ml-2">Failed to load fixed assets. Please try again.</span>
            </div>
        </div>
    );
  }

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <FixedAssetHeader />

      <FixedAssetFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        fixedAssetCategories={fixedAssetCategories}
        fixedAssetStatuses={fixedAssetStatuses}
      />

      <FixedAssetTable
        assets={filteredAssets}
        loading={isLoading}
        onDeleteClick={handleDeleteClick}
      />

    </div>
  );
};

export default FixedAssetListPage;