import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import useAr from '../hooks/useAr';
import Modal from '../../../components/ui/modal';
import {
  DollarSign, Search, Plus, Eye, Edit, Trash2, CheckCircle, Clock, XCircle,
  ChevronLeft, ChevronRight, Download, Filter
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

// NOTE: This page now uses the AR API via `useAr` instead of inline mock data.

const AccountsReceivableListPage = () => {
  const navigate = useNavigate();

  const { invoices, listQuery, paymentMutation, isLoading: arLoading } = useAr();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [invoicesPerPage] = useState(10); // Number of invoices per page

  const [showMarkAsPaidConfirm, setShowMarkAsPaidConfirm] = useState(false);
  const [invoiceToMarkAsPaid, setInvoiceToMarkAsPaid] = useState(null);
  const [markingPaid, setMarkingPaid] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Use AR hook listQuery to load invoices — show a small local loading state while react-query hydrates
  useEffect(() => {
    setLoading(arLoading);
  }, [arLoading]);

  // Memoized filtered and sorted invoices
  const filteredInvoices = useMemo(() => {
    const source = Array.isArray(invoices) ? invoices : [];
    let filtered = source.filter(invoice =>
      String(invoice.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(invoice.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(invoice.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (statusFilter !== 'All') {
      filtered = filtered.filter(invoice => invoice.status === statusFilter);
    }

    // Sort by due date, overdue first, then pending, then paid
    return filtered.sort((a, b) => {
      const statusOrder = { 'Overdue': 1, 'Pending': 2, 'Paid': 3 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      // Then by due date (earlier due dates first)
      return parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime();
    });
  }, [invoices, searchTerm, statusFilter]);

  // Pagination logic
  const indexOfLastInvoice = currentPage * invoicesPerPage;
  const indexOfFirstInvoice = indexOfLastInvoice - invoicesPerPage;
  const currentInvoices = filteredInvoices.slice(indexOfFirstInvoice, indexOfLastInvoice);
  const totalPages = Math.ceil(filteredInvoices.length / invoicesPerPage);

  const paginate = useCallback((pageNumber) => setCurrentPage(pageNumber), []);

  // Helper function to get inline classes for status badge
  const getStatusClasses = useCallback((status) => {
    const base = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'Paid': return `${base} bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100`;
      case 'Pending': return `${base} bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100`;
      case 'Overdue': return `${base} bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100`;
      default: return `${base} bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100`;
    }
  }, []);

  const handleAddInvoice = useCallback(() => {
    navigate('/finance/accounts-receivable/new');
  }, [navigate]);

  const handleViewInvoice = useCallback((id) => {
    navigate(`/finance/accounts-receivable/${id}/details`);
  }, [navigate]);

  const handleEditInvoice = useCallback((id) => {
    navigate(`/finance/accounts-receivable/${id}/edit`);
  }, [navigate]);

  const handleMarkAsPaid = useCallback((invoice) => {
    setInvoiceToMarkAsPaid(invoice);
    setShowMarkAsPaidConfirm(true);
  }, []);

  const confirmMarkAsPaid = useCallback(async () => {
    if (!invoiceToMarkAsPaid) return;

    setMarkingPaid(true);
    try {
      const amount = Number(invoiceToMarkAsPaid.balanceDue || invoiceToMarkAsPaid.amount || 0);
      await paymentMutation.mutateAsync({ id: invoiceToMarkAsPaid.id, payload: { amount, paymentDate: new Date().toISOString().split('T')[0], method: 'Manual', notes: 'Marked as paid via UI' } });
      alert(`Invoice ${invoiceToMarkAsPaid.id} marked as Paid (server).`);
    } catch (err) {
      console.error('mark as paid error', err);
      alert('Failed to mark invoice as paid.');
    }

    setShowMarkAsPaidConfirm(false);
    setInvoiceToMarkAsPaid(null);
    setMarkingPaid(false);
  }, [invoiceToMarkAsPaid, paymentMutation]);

  const cancelMarkAsPaid = useCallback(() => {
    setShowMarkAsPaidConfirm(false);
    setInvoiceToMarkAsPaid(null);
  }, []);

  const handleDeleteInvoice = useCallback((id) => {
    // Backend delete not implemented — show confirmation and inform user that this is a client-only action
    setInvoiceToDelete(id);
    setShowDeleteConfirm(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!invoiceToDelete) return;

    setDeleting(true);
    await new Promise(resolve => setTimeout(resolve, 600));
    // No server-side delete available — inform the user
    setShowDeleteConfirm(false);
    setInvoiceToDelete(null);
    setDeleting(false);
    alert(`Delete not implemented on server. This action is not persisted.`);
  }, [invoiceToDelete]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(false);
    setInvoiceToDelete(null);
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
          <DollarSign className="w-8 h-8 mr-2 text-green-600" />
          Accounts Receivable
        </h1>
        <Button onClick={handleAddInvoice}>
          <Plus className="w-4 h-4 mr-2" /> Add New Invoice
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
          <Input
            type="text"
            placeholder="Search by invoice ID, customer, or description..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
            className="flex-grow max-w-md"
            icon={<Search className="h-4 w-4" />}
            hideLabel
          />
          <Select
            label="Filter by Status"
            name="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1); // Reset to first page on filter change
            }}
            options={[
              { value: 'All', label: 'All Statuses' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Overdue', label: 'Overdue' },
              { value: 'Paid', label: 'Paid' },
            ]}
            className="w-full sm:w-auto"
            icon={<Filter className="h-4 w-4" />}
          />
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No invoices found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Invoice ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Issue Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Due Date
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
                {currentInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {invoice.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {invoice.customerName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: invoice.currency }).format(invoice.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {invoice.issueDate ? format(parseISO(String(invoice.issueDate)), 'MMM dd, yyyy') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {invoice.dueDate ? format(parseISO(String(invoice.dueDate)), 'MMM dd, yyyy') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={getStatusClasses(invoice.status)}>
                        {invoice.status === 'Paid' && <CheckCircle className="w-3 h-3 mr-1" />}
                        {invoice.status === 'Pending' && <Clock className="w-3 h-3 mr-1" />}
                        {invoice.status === 'Overdue' && <XCircle className="w-3 h-3 mr-1" />}
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {invoice.status !== 'Paid' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleMarkAsPaid(invoice)}
                            title="Mark as Paid"
                            className="text-green-600 hover:text-green-800"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleViewInvoice(invoice.id)}
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEditInvoice(invoice.id)}
                          title="Edit Invoice"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDeleteInvoice(invoice.id)}
                          title="Delete Invoice"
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
        {filteredInvoices.length > invoicesPerPage && (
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

      {/* Mark As Paid Confirmation Modal */}
      {showMarkAsPaidConfirm && (
        <Modal
          isOpen={showMarkAsPaidConfirm}
          onClose={cancelMarkAsPaid}
          title="Confirm Mark as Paid"
          description={`Are you sure you want to mark invoice ${invoiceToMarkAsPaid?.id} as PAID?`}
          footer={
            <div className="flex justify-end space-x-3">
              <Button variant="secondary" onClick={cancelMarkAsPaid} disabled={markingPaid}>
                Cancel
              </Button>
              <Button onClick={confirmMarkAsPaid} disabled={markingPaid}>
                {markingPaid ? <LoadingSpinner size="sm" className="mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                {markingPaid ? 'Marking...' : 'Confirm Paid'}
              </Button>
            </div>
          }
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <Modal
          isOpen={showDeleteConfirm}
          onClose={cancelDelete}
          title="Confirm Deletion"
          description={`Are you sure you want to delete invoice ID: ${invoiceToDelete}? This action cannot be undone.`}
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

export default AccountsReceivableListPage;