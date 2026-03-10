import React, { useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Table from '../../../../components/ui/Table';
import Card from '../../../../components/ui/Card';
import Button from '../../../../components/ui/Button';
import { Eye, Edit, Trash2, Construction, Tag, MapPin, DollarSign, Calendar, Wrench } from 'lucide-react';

// --- Utility Functions ---
const getStatusClass = (status) => {
    switch (status) {
      case 'In Use': return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
      case 'In Repair': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100';
      case 'Disposed': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
      case 'Idle': return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100';
      case 'Under Maintenance': return 'bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-100';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
    }
};

const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '-';
    return date.toISOString().split('T')[0]; // yyyy-MM-dd
};

const formatCurrency = (value) => {
    const num = Number(value);
    return isNaN(num) ? 'N/A' : `ETB ${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// --- Mobile Card Component ---
const FixedAssetCard = ({ asset, navigate, onDeleteClick }) => {
    const statusClass = getStatusClass(asset.status);
    
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 space-y-3 border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-start border-b pb-3 border-gray-100 dark:border-gray-700">
                <div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        <Wrench className="w-4 h-4 text-indigo-500"/> {asset.asset_name}
                    </span>
                    <p className="text-xs text-gray-500 dark:text-gray-400">ID: {asset.asset_id}</p>
                </div>
                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}`}>
                    {asset.status}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Tag className="w-4 h-4 text-blue-500" />
                    <span className="font-medium">Category:</span>
                    <span className="truncate">{asset.category || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <span className="font-medium">Location:</span>
                    <span className="truncate">{asset.location || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Calendar className="w-4 h-4 text-green-500" />
                    <span className="font-medium">Acquired:</span>
                    <span>{formatDate(asset.acquisition_date)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <DollarSign className="w-4 h-4 text-purple-500" />
                    <span className="font-medium">Value:</span>
                    <span className="truncate">{formatCurrency(asset.current_value)}</span>
                </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-gray-700 pt-3">
                <Button variant="info" size="sm" onClick={() => navigate(`/inventory/assets/${asset.asset_id}`)} icon={Eye} iconOnly title="View Details" />
                <Button variant="secondary" size="sm" onClick={() => navigate(`/inventory/assets/${asset.asset_id}/edit`)} icon={Edit} iconOnly title="Edit Asset" />
                <Button variant="dangerDark" size="sm" onClick={() => onDeleteClick(asset)} icon={Trash2} iconOnly title="Delete Asset" />
            </div>
        </div>
    );
};
// --- End Mobile Card Component ---


const FixedAssetTable = ({ assets, loading, onDeleteClick }) => {
  const navigate = useNavigate();

  const columns = useMemo(() => [
    { accessor: 'asset_id', header: 'ID', render: (item) => <span className="font-medium text-gray-900 dark:text-gray-100">{item.asset_id}</span> },
    { accessor: 'asset_name', header: 'Asset Name', render: (item) => item.asset_name },
    { accessor: 'category', header: 'Category', render: (item) => item.category, className: 'hidden lg:table-cell' }, // Hide on tablet/mobile
    { accessor: 'location', header: 'Location', render: (item) => item.location },
    { 
        accessor: 'status', 
        header: 'Status', 
        render: (item) => (
            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(item.status)}`}>{item.status}</span>
        ) 
    },
    { accessor: 'acquisition_date', header: 'Acq. Date', render: (item) => formatDate(item.acquisition_date), className: 'hidden xl:table-cell' }, // Hide until large desktop
    { accessor: 'current_value', header: 'Current Value (ETB)', render: (item) => formatCurrency(item.current_value), className: 'hidden md:table-cell' }, // Hide on mobile

    {
      accessor: 'actions',
      header: 'Actions',
      className: 'w-40', // Set a fixed width for actions
      render: (item) => (
        <div className="flex space-x-2 justify-end">
          {/* View Details / Maintenance */}
          <Button 
            variant="info" 
            size="sm" 
            onClick={() => navigate(`/inventory/assets/${item.asset_id}`)} 
            title="View Details" 
            disabled={loading}
            icon={Eye}
            iconOnly
          />
          {/* Edit */}
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => navigate(`/inventory/assets/${item.asset_id}/edit`)} 
            title="Edit Fixed Asset" 
            disabled={loading}
            icon={Edit}
            iconOnly
          />
          {/* Delete */}
          <Button 
            variant="dangerDark" 
            size="sm" 
            onClick={() => onDeleteClick(item)} 
            title="Delete Fixed Asset" 
            disabled={loading}
            icon={Trash2}
            iconOnly
          />
        </div>
      )
    },
  ], [navigate, loading, onDeleteClick]);

  if (loading) return null; // Handled by parent component

  return (
    <Card className="p-6 dark:bg-gray-800">
        {/* Desktop Table View (>= lg breakpoint) */}
        <div className="hidden lg:block">
            <Table
                columns={columns}
                data={assets}
            />
        </div>

        {/* Mobile Card View (< lg breakpoint) */}
        <div className="lg:hidden space-y-4">
            {assets.length > 0 ? (
                assets.map(asset => (
                    <FixedAssetCard 
                        key={asset.asset_id} 
                        asset={asset} 
                        navigate={navigate} 
                        onDeleteClick={onDeleteClick} 
                    />
                ))
            ) : (
                <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                    No fixed assets found matching your criteria.
                </div>
            )}
        </div>
    </Card>
  );
};

export default FixedAssetTable;