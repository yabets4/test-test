import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Modal from '../../../components/ui/modal'; // Assuming you still have a Modal component
import {
  Search, Plus, Edit, Trash2, ChevronLeft, ChevronRight, Eye, Building2
} from 'lucide-react';
import useSuppliers from '../hooks/useSuppliers';
// Removed: import { format } from 'date-fns'; // Not strictly needed for this page with current data usage

const VendorsManagementPage = () => {
  const navigate = useNavigate();

  // Use API-driven suppliers via hook
  const { suppliers, listQuery, deleteMutation } = useSuppliers();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(listQuery.isLoading);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [vendorsPerPage] = useState(10); // Number of vendors per page

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sync vendors with suppliers from the API
  useEffect(() => {
    setLoading(listQuery.isLoading);
    // Map API fields to the UI shape used by this page
    const mapped = (suppliers || []).map(s => ({
      id: s.supplier_id || s.id,
      name: s.name || '',
      contactPerson: s.contact_person || s.contactPerson || '',
      email: s.email || '',
      phone: s.phone || '',
      address: s.address || '',
      paymentTerms: s.payment_terms || s.paymentTerms || '',
      status: s.status || 'Active',
      createdAt: s.created_at || s.createdAt || null,
      notes: s.notes || '',
      raw: s,
    }));
    setVendors(mapped);
  }, [suppliers, listQuery.isLoading]);

  // No localStorage saving needed with inline mock data, as it resets on component mount
  // If you need *persistence* for adding/deleting, you'll need localStorage or an actual API.

  const filteredVendors = useMemo(() => {
    return vendors.filter(vendor =>
      vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [vendors, searchTerm]);

  // Pagination logic
  const indexOfLastVendor = currentPage * vendorsPerPage;
  const indexOfFirstVendor = indexOfLastVendor - vendorsPerPage;
  const currentVendors = filteredVendors.slice(indexOfFirstVendor, indexOfLastVendor);
  const totalPages = Math.ceil(filteredVendors.length / vendorsPerPage);

  const paginate = useCallback((pageNumber) => setCurrentPage(pageNumber), []);

  // Helper function to get inline classes for status
  const getStatusClasses = useCallback((status) => {
    const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'Active': return `${base} bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100`;
      case 'Inactive': return `${base} bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100`;
      case 'On Hold': return `${base} bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100`;
      default: return `${base} bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100`; // Default 'info'
    }
  }, []);

  // Handlers for actions
  const handleAddVendor = useCallback(() => {
    navigate('/finance/vendors/new');
  }, [navigate]);

  const handleEditVendor = useCallback((id) => {
    navigate(`/finance/vendors/${id}/edit`);
  }, [navigate]);

  const handleViewVendor = useCallback((id) => {
    navigate(`/finance/vendors/${id}/details`);
  }, [navigate]);

  const handleDeleteVendor = useCallback((id) => {
    setVendorToDelete(id);
    setShowDeleteConfirm(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!vendorToDelete) return;
    setDeleting(true);
    try {
      await deleteMutation.mutateAsync(vendorToDelete);
      alert(`Vendor ${vendorToDelete} deleted successfully`);
      setShowDeleteConfirm(false);
      setVendorToDelete(null);
      // query invalidation will refresh the list via the hook
      if (currentVendors.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
      }
    } catch (err) {
      console.log(err);
      alert(err?.message || 'Failed to delete vendor');
    } finally {
      setDeleting(false);
    }
  }, [vendorToDelete, deleteMutation, currentVendors, currentPage]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(false);
    setVendorToDelete(null);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Building2 className="w-8 h-8 mr-2 text-blue-600" />
          Vendor Management
        </h1>
        <Button onClick={handleAddVendor}>
          <Plus className="w-4 h-4 mr-2" /> Add New Vendor
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <Input
            type="text"
            placeholder="Search vendors by name, ID, contact, or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
            className="flex-grow max-w-md"
            icon={<Search className="h-4 w-4" />}
            hideLabel
          />
        </div>

        {filteredVendors.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No vendors found matching your search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Vendor ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Contact Person
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Payment Terms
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
                {currentVendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {vendor.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {vendor.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {vendor.contactPerson}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {vendor.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {vendor.paymentTerms}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {/* Custom inline Badge styling */}
                      <span className={getStatusClasses(vendor.status)}>
                        {vendor.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleViewVendor(vendor.id)}
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEditVendor(vendor.id)}
                          title="Edit Vendor"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDeleteVendor(vendor.id)}
                          title="Delete Vendor"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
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
        {filteredVendors.length > vendorsPerPage && (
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

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <Modal
          isOpen={showDeleteConfirm}
          onClose={cancelDelete}
          title="Confirm Deletion"
          description={`Are you sure you want to delete vendor ID: ${vendorToDelete}? This action cannot be undone.`}
          footer={
            <div className="flex justify-end space-x-3">
              <Button variant="secondary" onClick={cancelDelete} disabled={deleting}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
                {deleting ? <LoadingSpinner size="sm" className="mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
                {deleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          }
        />
      )}
    </div>
  );
};

export default VendorsManagementPage;