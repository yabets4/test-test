import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  Users, Search, Plus, Eye, Edit, Trash2, ChevronLeft, ChevronRight, Filter
} from 'lucide-react';
import { format } from 'date-fns';

// --- INLINE MOCK DATA ---
const initialCustomersData = [
  {
    id: 'CUST001',
    name: 'Acme Corporation',
    contactPerson: 'Alice Smith',
    email: 'alice.s@acmecorp.com',
    phone: '+1-555-0101',
    address: '123 Business St, Suite 100, Metropolis, NY 10001',
    type: 'Business',
    status: 'Active',
    createdAt: '2023-01-15T10:00:00Z',
    notes: 'Key client for software solutions.'
  },
  {
    id: 'CUST002',
    name: 'John Doe',
    contactPerson: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1-555-0102',
    address: '456 Residential Ave, Apt 3B, Smallville, CA 90210',
    type: 'Individual',
    status: 'Active',
    createdAt: '2023-02-20T14:30:00Z',
    notes: 'Regular personal user.'
  },
  {
    id: 'CUST003',
    name: 'Global Innovations Ltd.',
    contactPerson: 'Bob Johnson',
    email: 'bob.j@globalinnov.com',
    phone: '+44-20-7946-0103',
    address: '789 Tech Park, London, EC1V 9AA',
    type: 'Business',
    status: 'Inactive',
    createdAt: '2023-03-01T09:15:00Z',
    notes: 'Contract ended, potential for future partnership.'
  },
  {
    id: 'CUST004',
    name: 'Jane Smith',
    contactPerson: 'Jane Smith',
    email: 'jane.s@email.com',
    phone: '+1-555-0104',
    address: '101 Elm Street, Townsville, TX 77001',
    type: 'Individual',
    status: 'Active',
    createdAt: '2023-04-05T11:00:00Z',
    notes: ''
  },
  {
    id: 'CUST005',
    name: 'Precision Engineering',
    contactPerson: 'Charlie Brown',
    email: 'charlie.b@precisioneng.net',
    phone: '+1-555-0105',
    address: '202 Industrial Way, Unit 5, Gear City, WA 98001',
    type: 'Business',
    status: 'Active',
    createdAt: '2023-05-10T16:00:00Z',
    notes: 'Manufacturing sector client.'
  },
  {
    id: 'CUST006',
    name: 'Sarah Connor',
    contactPerson: 'Sarah Connor',
    email: 'sarah.c@email.net',
    phone: '+1-555-0106',
    address: '303 Lakeview Drive, Lakeside, FL 33001',
    type: 'Individual',
    status: 'Active',
    createdAt: '2023-06-20T08:00:00Z',
    notes: 'New subscriber.'
  },
  {
    id: 'CUST007',
    name: 'Innovative Solutions Corp.',
    contactPerson: 'David Lee',
    email: 'david.l@innovsolutions.com',
    phone: '+1-555-0107',
    address: '404 Innovation Blvd, Tech Hub, MA 02101',
    type: 'Business',
    status: 'Active',
    createdAt: '2023-07-01T13:00:00Z',
    notes: 'Fast-growing startup.'
  },
  {
    id: 'CUST008',
    name: 'Emma White',
    contactPerson: 'Emma White',
    email: 'emma.w@mail.com',
    phone: '+1-555-0108',
    address: '505 Hilltop Road, Countryside, GA 30301',
    type: 'Individual',
    status: 'Inactive',
    createdAt: '2023-08-12T10:00:00Z',
    notes: 'Account dormant for 6 months.'
  },
  {
    id: 'CUST009',
    name: 'Future Systems Inc.',
    contactPerson: 'Frank Green',
    email: 'frank.g@futuresystems.org',
    phone: '+1-555-0109',
    address: '606 Cyber Street, Dataville, CA 94001',
    type: 'Business',
    status: 'Active',
    createdAt: '2023-09-01T11:45:00Z',
    notes: 'Cybersecurity services provider.'
  },
  {
    id: 'CUST010',
    name: 'Olivia Turner',
    contactPerson: 'Olivia Turner',
    email: 'olivia.t@example.org',
    phone: '+1-555-0110',
    address: '707 Riverfront Way, Waterland, OR 97001',
    type: 'Individual',
    status: 'Active',
    createdAt: '2023-10-25T15:00:00Z',
    notes: ''
  },
];
// --- END INLINE MOCK DATA ---

const customerStatusOptions = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'On Hold', label: 'On Hold' },
];

const customerTypeOptions = [
    { value: 'All', label: 'All Types' },
    { value: 'Individual', label: 'Individual' },
    { value: 'Business', label: 'Business' },
];

const CustomerManagementPage = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [customersPerPage] = useState(10); // Number of customers per page

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Load customers from the inline data
  useEffect(() => {
    setLoading(true);
    // Simulate a brief loading delay for UX purposes
    setTimeout(() => {
      setCustomers(initialCustomersData); // Set state directly from inline data
      setLoading(false);
    }, 500);
  }, []); // Empty dependency array ensures this runs only once on mount

  const filteredCustomers = useMemo(() => {
    let filtered = customers.filter(customer =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (statusFilter !== 'All') {
      filtered = filtered.filter(customer => customer.status === statusFilter);
    }

    if (typeFilter !== 'All') {
        filtered = filtered.filter(customer => customer.type === typeFilter);
    }

    return filtered;
  }, [customers, searchTerm, statusFilter, typeFilter]);

  // Pagination logic
  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customersPerPage;
  const currentCustomers = filteredCustomers.slice(indexOfFirstCustomer, indexOfLastCustomer);
  const totalPages = Math.ceil(filteredCustomers.length / customersPerPage);

  const paginate = useCallback((pageNumber) => setCurrentPage(pageNumber), []);

  // Helper function for inline status badge styling
  const getStatusClasses = useCallback((status) => {
    const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'Active': return `${base} bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100`;
      case 'Inactive': return `${base} bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100`;
      case 'On Hold': return `${base} bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100`;
      default: return `${base} bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100`;
    }
  }, []);

  // Handlers for actions
  const handleAddCustomer = useCallback(() => {
    // Navigating to the add form (CustomerFormPage.jsx - next to be created)
    navigate('/customers/new');
  }, [navigate]);

  const handleEditCustomer = useCallback((id) => {
    // Navigating to the edit form (CustomerFormPage.jsx)
    navigate(`/customers/${id}/edit`);
  }, [navigate]);

  const handleViewCustomer = useCallback((id) => {
    // Navigating to a hypothetical customer details page
    navigate(`/customers/${id}/details`);
  }, [navigate]);

  const handleDeleteCustomer = useCallback((id) => {
    setCustomerToDelete(id);
    setShowDeleteConfirm(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    setDeleting(true);
    // Simulate API call delay for deletion
    await new Promise(resolve => setTimeout(resolve, 800));

    // Update state to remove the customer.
    // IMPORTANT: This change is NOT persistent and will reset on page refresh
    // because data is hardcoded inline.
    setCustomers(prevCustomers => prevCustomers.filter(customer => customer.id !== customerToDelete));
    setShowDeleteConfirm(false);
    setCustomerToDelete(null);
    setDeleting(false);
    alert(`Customer ${customerToDelete} deleted successfully! (This deletion is temporary and resets on refresh)`);

    // Adjust page if the last customer on the current page was deleted
    if (currentCustomers.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
    }
  }, [customerToDelete, currentCustomers, currentPage]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(false);
    setCustomerToDelete(null);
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
          <Users className="w-8 h-8 mr-2 text-blue-600" />
          Customer Management
        </h1>
        <Button onClick={handleAddCustomer}>
          <Plus className="w-4 h-4 mr-2" /> Add New Customer
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
          <Input
            type="text"
            placeholder="Search customers by name, ID, contact, or email..."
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
                options={customerStatusOptions}
                className="w-full sm:w-auto"
                icon={<Filter className="h-4 w-4" />}
              />
              <Select
                label="Filter by Type"
                name="typeFilter"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1); // Reset to first page on filter change
                }}
                options={customerTypeOptions}
                className="w-full sm:w-auto"
                icon={<Filter className="h-4 w-4" />}
              />
          </div>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No customers found matching your search criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Customer ID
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
                    Type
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
                {currentCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {customer.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {customer.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {customer.contactPerson}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {customer.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {customer.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={getStatusClasses(customer.status)}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleViewCustomer(customer.id)}
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEditCustomer(customer.id)}
                          title="Edit Customer"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDeleteCustomer(customer.id)}
                          title="Delete Customer"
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
        {filteredCustomers.length > customersPerPage && (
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
        <ModalWithForm
          isOpen={showDeleteConfirm}
          onClose={cancelDelete}
          title="Confirm Deletion"
          description={`Are you sure you want to delete customer ID: ${customerToDelete}? This action cannot be undone.`}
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

export default CustomerManagementPage;