import React, { useState, useEffect, useCallback, useMemo } from 'react';
import useFixedAssets from '../hooks/useFixedAssets';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  Building2, Search, Eye, Calculator, TrendingDown,
  ChevronLeft, ChevronRight, Filter, DollarSign
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

// Page uses live API via `useFixedAssets` hook — mock data removed

const depreciationMethodOptions = [
  { value: 'All', label: 'All Methods' },
  { value: 'Straight-Line', label: 'Straight-Line' },
  { value: 'Declining Balance', label: 'Declining Balance' },
  { value: 'Sum-of-Years-Digits', label: 'Sum-of-Years-Digits' },
];

const assetStatusOptions = [
  { value: 'All', label: 'All Statuses' },
  { value: 'In Use', label: 'In Use' },
  { value: 'Disposed', label: 'Disposed' },
  { value: 'Fully Depreciated', label: 'Fully Depreciated' },
];

const FixedAssetRegisterPage = () => {
  const navigate = useNavigate();

  const [assets, setAssets] = useState([]);
  // use hook for live data
  const { assets: apiAssets, isLoading: apiLoading, isError: apiError } = useFixedAssets();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [assetsPerPage] = useState(10); // Number of assets per page

  const [showDepreciateModal, setShowDepreciateModal] = useState(false);
  const [assetToDepreciate, setAssetToDepreciate] = useState(null);
  const [depreciating, setDepreciating] = useState(false);

  const [showDisposeModal, setShowDisposeModal] = useState(false);
  const [assetToDispose, setAssetToDispose] = useState(null);
  const [disposing, setDisposing] = useState(false);

  // Populate assets from API when available
  useEffect(() => {
    if (!apiLoading) {
      if (Array.isArray(apiAssets) && apiAssets.length > 0) {
        setAssets(apiAssets.map(a => ({
          id: a.asset_id || a.assetId || a.id,
          name: a.asset_name || a.assetName || a.name,
          description: a.notes || a.description || '',
          acquisitionDate: a.acquisition_date || a.acquisitionDate || a.created_at || a.createdAt,
          acquisitionCost: Number(a.acquisition_value || a.acquisitionValue || a.current_value || 0),
          usefulLifeYears: Number(a.useful_life_years || a.usefulLifeYears || 0),
          salvageValue: Number(a.salvage_value || a.salvageValue || 0),
          depreciationMethod: a.depreciation_method || a.depreciationMethod || 'Straight-Line',
          accumulatedDepreciation: Number(a.accumulated_depreciation || a.current_value || 0),
          status: a.status || 'In Use',
          notes: a.notes || '',
        })));
      } else {
        // no assets returned -> show empty list
        setAssets([]);
      }
    }
  }, [apiAssets, apiLoading]);

  // Helper to calculate current book value
  const calculateBookValue = useCallback((asset) => {
    return asset.acquisitionCost - asset.accumulatedDepreciation;
  }, []);

  // Memoized filtered and sorted assets
  const filteredAssets = useMemo(() => {
    let filtered = assets.filter(asset =>
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (statusFilter !== 'All') {
      filtered = filtered.filter(asset => asset.status === statusFilter);
    }

    if (methodFilter !== 'All') {
      filtered = filtered.filter(asset => asset.depreciationMethod === methodFilter);
    }

    // Sort by acquisition date, newest first
    return filtered.sort((a, b) => parseISO(b.acquisitionDate).getTime() - parseISO(a.acquisitionDate).getTime());
  }, [assets, searchTerm, statusFilter, methodFilter]);

  // Pagination logic
  const indexOfLastAsset = currentPage * assetsPerPage;
  const indexOfFirstAsset = indexOfLastAsset - assetsPerPage;
  const currentAssets = filteredAssets.slice(indexOfFirstAsset, indexOfLastAsset);
  const totalPages = Math.ceil(filteredAssets.length / assetsPerPage);

  const paginate = useCallback((pageNumber) => setCurrentPage(pageNumber), []);

  // Helper function for inline status badge styling
  const getStatusClasses = useCallback((status) => {
    const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'In Use': return `${base} bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100`;
      case 'Disposed': return `${base} bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100`;
      case 'Fully Depreciated': return `${base} bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100`;
      default: return `${base} bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100`;
    }
  }, []);
 

  const handleViewAsset = useCallback((id) => {
    // Navigate to a detailed view of the fixed asset
    navigate(`/finance/fixed-assets/${id}/details`);
  }, [navigate]);

  const handleRunDepreciation = useCallback((asset) => {
    setAssetToDepreciate(asset);
    setShowDepreciateModal(true);
  }, []);

  const { updateAssetMutation, disposeAssetMutation } = useFixedAssets();

  const confirmRunDepreciation = useCallback(async () => {
    if (!assetToDepreciate) return;

    setDepreciating(true);

    try {
      // Simulate one month of straight-line depreciation (same logic as before)
      const purch = assetToDepreciate.acquisitionCost || 0;
      const salvage = assetToDepreciate.salvageValue || 0;
      const useful = assetToDepreciate.usefulLifeYears || 1;
      const monthlyDepreciation = (purch - salvage) / (useful * 12);
      const prevAccum = assetToDepreciate.accumulatedDepreciation || 0;
      const newAccumulated = prevAccum + monthlyDepreciation;
      const cappedAccum = Math.min(newAccumulated, purch - salvage);
      const newCurrent = Math.max(purch - cappedAccum, 0);
      const newStatus = cappedAccum >= (purch - salvage) ? 'Fully Depreciated' : assetToDepreciate.status;

      // Call API to update values
      await updateAssetMutation.mutateAsync({ id: assetToDepreciate.id, data: { accumulated_depreciation: Number(cappedAccum.toFixed(2)), current_value: Number(newCurrent.toFixed(2)), status: newStatus } });

      // Update local state to reflect changes
      setAssets(prevAssets => prevAssets.map(a => a.id === assetToDepreciate.id ? { ...a, accumulatedDepreciation: Number(cappedAccum.toFixed(2)), status: newStatus } : a));

      setShowDepreciateModal(false);
      setAssetToDepreciate(null);
      alert(`Depreciation applied for ${assetToDepreciate.name}.`);
    } catch (err) {
      console.error('Depreciation update failed', err);
      alert('Failed to run depreciation.');
    } finally {
      setDepreciating(false);
    }
  }, [assetToDepreciate, updateAssetMutation]);

  const cancelRunDepreciation = useCallback(() => {
    setShowDepreciateModal(false);
    setAssetToDepreciate(null);
  }, []);

  const handleDisposeAsset = useCallback((asset) => {
    setAssetToDispose(asset);
    setShowDisposeModal(true);
  }, []);

  const confirmDisposeAsset = useCallback(async () => {
    if (!assetToDispose) return;

    setDisposing(true);

    try {
      // prepare update payload: fully depreciate and mark disposed
      const payload = {
        status: 'Disposed',
        current_value: 0,
        // set current_value to 0 and let accumulated be acquisitionCost
        current_value_updated: true,
      };

      // compute accumulated depreciation value locally
      const acc = assetToDispose.acquisitionCost || 0;

      // call API mutation exposed by hook
      await disposeAssetMutation.mutateAsync({ id: assetToDispose.id, data: { status: 'Disposed', current_value: 0, accumulated_depreciation: acc } });

      // reflect change locally
      setAssets(prevAssets => prevAssets.map(a => a.id === assetToDispose.id ? { ...a, status: 'Disposed', accumulatedDepreciation: acc, acquisitionCost: a.acquisitionCost } : a));

      setShowDisposeModal(false);
      setAssetToDispose(null);
      alert(`Asset ${assetToDispose.name} marked as Disposed.`);
    } catch (err) {
      console.error('Failed to dispose asset', err);
      alert('Failed to dispose asset.');
    } finally {
      setDisposing(false);
    }
  }, [assetToDispose, disposeAssetMutation]);

  const cancelDisposeAsset = useCallback(() => {
    setShowDisposeModal(false);
    setAssetToDispose(null);
  }, []);

  if (apiLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (apiError) {
    // still show UI but indicate API error
    console.warn('Failed to load assets from API');
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Building2 className="w-8 h-8 mr-2 text-indigo-600" />
          Fixed Asset Register
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
          <Input
            type="text"
            placeholder="Search by asset ID, name, or description..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
            className="flex-grow max-w-md"
            icon={<Search className="h-4 w-4" />}
            hideLabel
          />
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Select
              label="Filter by Status"
              name="statusFilter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1); // Reset to first page on filter change
              }}
              options={assetStatusOptions}
              className="w-full sm:w-auto"
              icon={<Filter className="h-4 w-4" />}
            />
            <Select
              label="Filter by Method"
              name="methodFilter"
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setCurrentPage(1); // Reset to first page on filter change
              }}
              options={depreciationMethodOptions}
              className="w-full sm:w-auto"
              icon={<Filter className="h-4 w-4" />}
            />
          </div>
        </div>

        {filteredAssets.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No fixed assets found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Asset ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Asset Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Acquisition Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Acc. Depreciation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Book Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {currentAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {asset.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {asset.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(asset.acquisitionCost)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(asset.accumulatedDepreciation)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(calculateBookValue(asset))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {asset.depreciationMethod}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={getStatusClasses(asset.status)}>
                        {asset.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {asset.status === 'In Use' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleRunDepreciation(asset)}
                            title="Run Depreciation"
                          >
                            <Calculator className="w-4 h-4 text-green-600" />
                          </Button>
                        )}
                        {asset.status === 'In Use' && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleDisposeAsset(asset)}
                                title="Dispose Asset"
                            >
                                <TrendingDown className="w-4 h-4 text-red-500" />
                            </Button>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleViewAsset(asset.id)}
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredAssets.length > assetsPerPage && (
          <div className="flex justify-end items-center mt-6 space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </Card>

      {/* Run Depreciation Confirmation Modal */}
      {showDepreciateModal && (
        <ModalWithForm
          isOpen={showDepreciateModal}
          onClose={cancelRunDepreciation}
          title="Confirm Depreciation Run"
          description={`Are you sure you want to run depreciation for "${assetToDepreciate?.name}" (ID: ${assetToDepreciate?.id})? This will update its accumulated depreciation.`}
          footer={
            <div className="flex justify-end space-x-3">
              <Button variant="secondary" onClick={cancelRunDepreciation} disabled={depreciating}>
                Cancel
              </Button>
              <Button onClick={confirmRunDepreciation} disabled={depreciating}>
                {depreciating ? <LoadingSpinner size="sm" className="mr-2" /> : <Calculator className="w-4 h-4 mr-2" />}
                {depreciating ? 'Running...' : 'Run Depreciation'}
              </Button>
            </div>
          }
        />
      )}

      {/* Dispose Asset Confirmation Modal */}
      {showDisposeModal && (
        <ModalWithForm
          isOpen={showDisposeModal}
          onClose={cancelDisposeAsset}
          title="Confirm Asset Disposal"
          description={`Are you sure you want to mark "${assetToDispose?.name}" (ID: ${assetToDispose?.id}) as DISPOSED? This will fully depreciate it.`}
          footer={
            <div className="flex justify-end space-x-3">
              <Button variant="secondary" onClick={cancelDisposeAsset} disabled={disposing}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDisposeAsset} disabled={disposing}>
                {disposing ? <LoadingSpinner size="sm" className="mr-2" /> : <TrendingDown className="w-4 h-4 mr-2" />}
                {disposing ? 'Disposing...' : 'Confirm Disposal'}
              </Button>
            </div>
          }
        />
      )}
    </div>
  );
};

export default FixedAssetRegisterPage;