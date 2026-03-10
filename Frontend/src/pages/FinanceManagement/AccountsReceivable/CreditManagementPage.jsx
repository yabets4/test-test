import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  CreditCard, Search, Edit, Eye, Filter, ChevronLeft, ChevronRight, User
} from 'lucide-react';
import { format } from 'date-fns';

// --- INLINE MOCK DATA ---
const initialCustomerCreditData = [
  {
    id: 'CUST001',
    customerName: 'Global Corp',
    creditLimit: 50000.00,
    outstandingBalance: 1500.75,
    creditTerm: 'Net 30',
    lastReviewed: '2024-05-10',
    status: 'Approved',
    notes: 'Long-standing customer, excellent payment history.'
  },
  {
    id: 'CUST002',
    customerName: 'Alpha Innovations',
    creditLimit: 25000.00,
    outstandingBalance: 2300.00,
    creditTerm: 'Net 45',
    lastReviewed: '2024-06-01',
    status: 'Approved',
    notes: 'New contract signed, initial credit limit.'
  },
  {
    id: 'CUST003',
    customerName: 'Beta Systems',
    creditLimit: 10000.00,
    outstandingBalance: 500.50,
    creditTerm: 'Net 15',
    lastReviewed: '2024-04-20',
    status: 'On Hold',
    notes: 'Past due invoices, credit temporarily on hold.'
  },
  {
    id: 'CUST004',
    customerName: 'Gamma Solutions',
    creditLimit: 75000.00,
    outstandingBalance: 3200.00,
    creditTerm: 'Net 60',
    lastReviewed: '2024-07-01',
    status: 'Approved',
    notes: 'Key strategic partner, high volume purchases.'
  },
  {
    id: 'CUST005',
    customerName: 'Delta Dynamics',
    creditLimit: 15000.00,
    outstandingBalance: 0.00,
    creditTerm: 'Net 30',
    lastReviewed: '2024-03-15',
    status: 'Approved',
    notes: 'Regular, consistent orders.'
  },
  {
    id: 'CUST006',
    customerName: 'Epsilon Tech',
    creditLimit: 5000.00,
    outstandingBalance: 1200.00,
    creditTerm: 'Net 30',
    lastReviewed: '2024-06-10',
    status: 'Pending Review',
    notes: 'Initial request, awaiting final approval.'
  },
  {
    id: 'CUST007',
    customerName: 'Zeta Corp',
    creditLimit: 20000.00,
    outstandingBalance: 890.00,
    creditTerm: 'Net 45',
    lastReviewed: '2024-05-25',
    status: 'Approved',
    notes: ''
  },
  {
    id: 'CUST008',
    customerName: 'Theta Innovations',
    creditLimit: 3000.00,
    outstandingBalance: 450.00,
    creditTerm: 'Net 15',
    lastReviewed: '2024-06-20',
    status: 'Approved',
    notes: 'Small business client.'
  },
  {
    id: 'CUST009',
    customerName: 'Lambda LLC',
    creditLimit: 40000.00,
    outstandingBalance: 1800.50,
    creditTerm: 'Net 30',
    lastReviewed: '2024-07-05',
    status: 'Approved',
    notes: 'Expanding operations, may need higher limit soon.'
  },
  {
    id: 'CUST010',
    customerName: 'Mu Technologies',
    creditLimit: 8000.00,
    outstandingBalance: 600.00,
    creditTerm: 'Net 30',
    lastReviewed: '2024-04-01',
    status: 'Approved',
    notes: ''
  },
];
// --- END INLINE MOCK DATA ---

const creditStatusOptions = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Approved', label: 'Approved' },
  { value: 'On Hold', label: 'On Hold' },
  { value: 'Pending Review', label: 'Pending Review' },
  { value: 'Denied', label: 'Denied' },
];

const creditTermOptions = [
  { value: 'All', label: 'All Terms' },
  { value: 'Net 7', label: 'Net 7' },
  { value: 'Net 15', label: 'Net 15' },
  { value: 'Net 30', label: 'Net 30' },
  { value: 'Net 45', label: 'Net 45' },
  { value: 'Net 60', label: 'Net 60' },
  { value: 'Due on Receipt', label: 'Due on Receipt' },
];


const CreditManagementPage = () => {
  const navigate = useNavigate();

  const [customerCreditData, setCustomerCreditData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [termFilter, setTermFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // Number of customers per page

  // Load data from inline mock data
  useEffect(() => {
    setLoading(true);
    // Simulate API call delay
    setTimeout(() => {
      setCustomerCreditData(initialCustomerCreditData);
      setLoading(false);
    }, 500);
  }, []);

  // Memoized filtered and sorted data
  const filteredAndSortedData = useMemo(() => {
    let filtered = customerCreditData.filter(customer =>
      customer.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (statusFilter !== 'All') {
      filtered = filtered.filter(customer => customer.status === statusFilter);
    }

    if (termFilter !== 'All') {
      filtered = filtered.filter(customer => customer.creditTerm === termFilter);
    }

    // Sort by customer name alphabetically
    return filtered.sort((a, b) => a.customerName.localeCompare(b.customerName));
  }, [customerCreditData, searchTerm, statusFilter, termFilter]);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAndSortedData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAndSortedData.length / itemsPerPage);

  const paginate = useCallback((pageNumber) => setCurrentPage(pageNumber), []);

  // Helper function for inline status badge styling
  const getStatusClasses = useCallback((status) => {
    const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'Approved': return `${base} bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100`;
      case 'On Hold': return `${base} bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100`;
      case 'Pending Review': return `${base} bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100`;
      case 'Denied': return `${base} bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100`;
      default: return `${base} bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100`;
    }
  }, []);

  const handleViewCustomerCredit = useCallback((id) => {
    // In a real app, this would navigate to a detailed credit view page
    alert(`Viewing credit details for customer ID: ${id}. (Not implemented fully)`);
    // Example: navigate(`/finance/credit-management/${id}/details`);
  }, []);

  const handleEditCustomerCredit = useCallback((id) => {
    // Navigate to a form page for editing credit details
    navigate(`/finance/credit-management/${id}/edit`);
  }, [navigate]);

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
          <CreditCard className="w-8 h-8 mr-2 text-blue-600" />
          Credit Management
        </h1>
        {/* No 'Add New' button for credit management typically, as it's tied to customers */}
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
          <Input
            type="text"
            placeholder="Search by customer name or ID..."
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
              options={creditStatusOptions}
              className="w-full sm:w-auto"
              icon={<Filter className="h-4 w-4" />}
            />
            <Select
              label="Filter by Term"
              name="termFilter"
              value={termFilter}
              onChange={(e) => {
                setTermFilter(e.target.value);
                setCurrentPage(1); // Reset to first page on filter change
              }}
              options={creditTermOptions}
              className="w-full sm:w-auto"
              icon={<Filter className="h-4 w-4" />}
            />
          </div>
        </div>

        {filteredAndSortedData.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No customer credit records found matching your criteria.</p>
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
                    Customer Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Credit Limit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Outstanding Balance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Credit Term
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Last Reviewed
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {currentItems.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {customer.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {customer.customerName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(customer.creditLimit)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(customer.outstandingBalance)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {customer.creditTerm}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={getStatusClasses(customer.status)}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {customer.lastReviewed ? format(new Date(customer.lastReviewed), 'MMM dd, yyyy') : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleViewCustomerCredit(customer.id)}
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEditCustomerCredit(customer.id)}
                          title="Edit Credit"
                        >
                          <Edit className="w-4 h-4" />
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
        {filteredAndSortedData.length > itemsPerPage && (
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
    </div>
  );
};

export default CreditManagementPage;