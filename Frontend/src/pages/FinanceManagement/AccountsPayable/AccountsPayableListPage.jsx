// src/pages/FinanceManagement/AccountsPayable/AccountsPayableListPage.jsx

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  FileText, Plus, Search, Eye, Edit, Trash2, DollarSign, SlidersHorizontal, AlertTriangle, List, TrendingUp, Clock, CheckCircle
} from 'lucide-react';
import { format, parseISO, isPast, isToday, addDays } from 'date-fns';
import useAp from '../hooks/useAp';
import useSuppliers from '../hooks/useSuppliers';
import { useCurrencySettings } from '../../../contexts/CurrencyContext';

const AccountsPayableListPage = () => {
  const { formatMoney } = useCurrencySettings();
  const [invoicesLocal, setInvoicesLocal] = useState([]);
  const [filters, setFilters] = useState({ searchTerm: '', status: '', vendor: '' });
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);

  const navigate = useNavigate();
  const { listQuery, invoices } = useAp();
  const { suppliers, isLoading: suppliersLoading } = useSuppliers();

  // Debug logs: show query and normalized data to help troubleshoot empty UI
  React.useEffect(() => {
    try {
      console.log('[AP List] listQuery.status:', listQuery?.status || (listQuery?.isLoading ? 'loading' : 'idle'));
      console.log('[AP List] listQuery.data:', listQuery?.data);
      console.log('[AP List] invoices (normalized):', invoices);
      console.log('[AP List] suppliers:', suppliers, 'suppliersLoading:', suppliersLoading);
      if (listQuery?.error) console.error('[AP List] listQuery.error:', listQuery.error);
    } catch (err) {
      console.error('[AP List] debug log failed', err);
    }
  }, [listQuery, invoices, suppliers, suppliersLoading]);

  useEffect(() => {
    if (Array.isArray(invoices)) setInvoicesLocal(invoices);
  }, [invoices]);

  const handleFilterChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  }, []);

  const allVendors = useMemo(() => {
    if (Array.isArray(suppliers) && suppliers.length > 0) {
      const items = suppliers.map(s => ({ value: s.id || s.supplier_id || s.vendorId || '', label: s.name || s.company_name || s.displayName || s.vendorName || '' }));
      return [{ value: '', label: 'All Vendors' }, ...items.filter(Boolean).sort((a, b) => a.label.localeCompare(b.label))];
    }

    const vendors = [...new Set(invoicesLocal.map(inv => inv.vendorName))];
    return [{ value: '', label: 'All Vendors' }, ...vendors.filter(Boolean).sort().map(vendor => ({ value: vendor, label: vendor }))];
  }, [invoicesLocal, suppliers]);

  const invoiceStatuses = useMemo(() => {
    const staticStatuses = ['Outstanding', 'Paid'];
    // const calculatedStatuses = ['Overdue', 'Due Today', 'Due Soon']; // Not needed here as the filter logic handles it
    return [
      { value: '', label: 'All Statuses' },
      ...staticStatuses.map(status => ({ value: status, label: status })),
    ].filter((v, i, a) => a.findIndex(t => (t.value === v.value)) === i);
  }, []);

  const sortedAndFilteredInvoices = useMemo(() => {
    let sortableItems = [...invoicesLocal];

    sortableItems = sortableItems.filter(invoice => {
      const searchTermLower = filters.searchTerm.toLowerCase();
      const matchesSearch =
        (invoice.invoiceNumber || '').toLowerCase().includes(searchTermLower) ||
        (invoice.vendorName || '').toLowerCase().includes(searchTermLower) ||
        (invoice.description || '').toLowerCase().includes(searchTermLower);

      let matchesStatus = true;
      if (filters.status) {
        const hasDueDate = !!invoice.dueDate;
        const dueDate = hasDueDate ? parseISO(invoice.dueDate) : null;
        const isOverdue = invoice.balanceDue > 0 && hasDueDate && isPast(dueDate) && !isToday(dueDate);
        const isDueTodayVal = invoice.balanceDue > 0 && hasDueDate && isToday(dueDate);
        const isDueSoonVal = invoice.balanceDue > 0 && hasDueDate && !isPast(dueDate) && addDays(new Date(), 7) >= dueDate && !isToday(dueDate);

        if (filters.status === 'Overdue') {
          matchesStatus = isOverdue;
        } else if (filters.status === 'Due Today') {
          matchesStatus = isDueTodayVal;
        } else if (filters.status === 'Due Soon') {
          matchesStatus = isDueSoonVal;
        }
        else if (filters.status === 'Outstanding') {
          matchesStatus = invoice.balanceDue > 0 && !isOverdue && !isDueTodayVal && !isDueSoonVal;
        }
        else if (filters.status === 'Paid') {
          matchesStatus = invoice.balanceDue <= 0;
        }
      }

      const matchesVendor = filters.vendor ? invoice.vendorName === filters.vendor : true;

      return matchesSearch && matchesStatus && matchesVendor;
    });

    sortableItems.sort((a, b) => {
      const dateA = a.dueDate ? new Date(a.dueDate) : new Date(0);
      const dateB = b.dueDate ? new Date(b.dueDate) : new Date(0);
      return dateA.getTime() - dateB.getTime();
    });

    return sortableItems;
  }, [invoicesLocal, filters]);

  const invoiceSummary = useMemo(() => {
    let totalInvoices = invoicesLocal.length;
    let outstandingCount = 0;
    let paidCount = 0;
    let overdueCount = 0;
    let dueTodayCount = 0;
    let dueSoonCount = 0;
    let totalOutstandingAmount = 0;
    let totalOverdueAmount = 0;

    invoicesLocal.forEach(inv => {
      if (inv.balanceDue > 0) {
        outstandingCount++;
        totalOutstandingAmount += inv.balanceDue;
        const hasDueDate = !!inv.dueDate;
        const dueDate = hasDueDate ? parseISO(inv.dueDate) : null;
        if (hasDueDate && isPast(dueDate) && !isToday(dueDate)) {
          overdueCount++;
          totalOverdueAmount += inv.balanceDue;
        } else if (hasDueDate && isToday(dueDate)) {
          dueTodayCount++;
        } else if (hasDueDate && addDays(new Date(), 7) >= dueDate) {
          dueSoonCount++;
        }
      } else {
        paidCount++;
      }
    });

    return {
      totalInvoices,
      outstandingCount,
      paidCount,
      overdueCount,
      dueTodayCount,
      dueSoonCount,
      totalOutstandingAmount,
      totalOverdueAmount,
    };
  }, [invoicesLocal]);

  const handleAddNewInvoice = useCallback(() => {
    navigate('/finance/accounts-payable/new');
  }, [navigate]);

  const handleViewDetails = useCallback((invoiceId) => {
    navigate(`/finance/accounts-payable/${invoiceId}/details`);
  }, [navigate]);

  const handleEditInvoice = useCallback((invoiceId) => {
    navigate(`/finance/accounts-payable/${invoiceId}/edit`);
  }, [navigate]);

  const initiateDeleteInvoice = useCallback((invoice) => {
    setInvoiceToDelete(invoice);
    setShowConfirmationModal(true);
  }, []);

  const confirmDeleteInvoice = useCallback(() => {
    if (invoiceToDelete) {
      setInvoicesLocal(prev => prev.filter(inv => inv.id !== invoiceToDelete.id));
      alert(`Invoice ${invoiceToDelete.invoiceNumber} deleted.`);
      setShowConfirmationModal(false);
      setInvoiceToDelete(null);
    }
  }, [invoiceToDelete]);

  const handlePayInvoice = useCallback((invoice) => {
    if (invoice.balanceDue > 0) {
      if (window.confirm(`Are you sure you want to mark Invoice ${invoice.invoiceNumber} as fully paid?`)) {
        setInvoicesLocal(prev => prev.map(inv =>
          inv.id === invoice.id
            ? {
              ...inv,
              balanceDue: 0,
              status: 'Paid',
              paymentHistory: [...(inv.paymentHistory || []), { date: format(new Date(), 'yyyy-MM-dd'), amount: inv.balanceDue, method: 'Manual Mark' }]
            }
            : inv
        ));
        alert(`Invoice ${invoice.invoiceNumber} marked as paid.`);
      }
    } else {
      alert('This invoice is already fully paid.');
    }
  }, []);

  if (listQuery.isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                  Accounts Payable
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage vendor invoices and payments</p>
              </div>
            </div>
            <Button
              type="button"
              onClick={handleAddNewInvoice}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="w-4 h-4 mr-2" /> Add New Invoice
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Invoices</h3>
                <TrendingUp className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{invoiceSummary.totalInvoices}</p>
              <p className="text-xs text-white/70">All time</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Outstanding</h3>
                <Clock className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{invoiceSummary.outstandingCount}</p>
              <p className="text-xs text-white/70">{formatMoney(invoiceSummary.totalOutstandingAmount)}</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Overdue</h3>
                <AlertTriangle className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{invoiceSummary.overdueCount}</p>
              <p className="text-xs text-white/70">{formatMoney(invoiceSummary.totalOverdueAmount)}</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Paid</h3>
                <CheckCircle className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{invoiceSummary.paidCount}</p>
              <p className="text-xs text-white/70">Completed</p>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="mb-8 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
              <SlidersHorizontal className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Search Invoices"
              name="searchTerm"
              type="text"
              value={filters.searchTerm}
              onChange={handleFilterChange}
              placeholder="Invoice #, Vendor, Description"
              icon={<Search className="w-4 h-4 text-gray-400 dark:text-gray-500" />}
            />
            <Select
              label="Status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              options={invoiceStatuses}
              placeholder="Select Status"
            />
            <Select
              label="Vendor"
              name="vendor"
              value={filters.vendor}
              onChange={handleFilterChange}
              options={allVendors}
              placeholder="Select Vendor"
            />
          </div>
        </div>

        {/* Invoices Table */}
        <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <List className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">All AP Invoices</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Invoice #
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Vendor
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Invoice Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Due Date
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Balance Due
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
                {sortedAndFilteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No invoices found</p>
                        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Try adjusting your filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sortedAndFilteredInvoices.map((invoice) => {
                    const hasDueDate = !!invoice.dueDate;
                    const dueDate = hasDueDate ? parseISO(invoice.dueDate) : null;
                    const isOverdue = invoice.balanceDue > 0 && hasDueDate && isPast(dueDate) && !isToday(dueDate);
                    const isDueTodayVal = invoice.balanceDue > 0 && hasDueDate && isToday(dueDate);
                    const isDueSoonVal = invoice.balanceDue > 0 && hasDueDate && !isPast(dueDate) && addDays(new Date(), 7) >= dueDate && !isToday(dueDate);

                    let statusText = invoice.status || null;
                    const numericBalance = Number(invoice.balanceDue || invoice.balance_due || 0);
                    if (!statusText) {
                      if (numericBalance <= 0) {
                        statusText = 'Paid';
                      } else if (isOverdue) {
                        statusText = 'Overdue';
                      } else if (isDueTodayVal) {
                        statusText = 'Due Today';
                      } else if (isDueSoonVal) {
                        statusText = 'Due Soon';
                      } else {
                        statusText = 'Outstanding';
                      }
                    }

                    let statusColorClass = 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md';
                    if (statusText === 'Paid') statusColorClass = 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md';
                    else if (statusText === 'Overdue' || statusText === 'Flagged') statusColorClass = 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-md';
                    else if (statusText === 'Due Today') statusColorClass = 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md';
                    else if (statusText === 'Due Soon') statusColorClass = 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-md';

                    return (
                      <tr key={invoice.id || invoice.invoiceId || invoice.invoice_id} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors duration-200">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-gray-900 dark:text-gray-100">{invoice.invoiceNumber}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">ID: {invoice.id || invoice.invoiceId || invoice.invoice_id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300">
                          {invoice.vendorName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                          {invoice.invoiceDate ? format(parseISO(invoice.invoiceDate), 'MMM dd, yyyy') : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                          {invoice.dueDate ? format(parseISO(invoice.dueDate), 'MMM dd, yyyy') : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 text-right font-semibold">
                          {formatMoney(invoice.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                          <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">
                            {formatMoney(invoice.balanceDue)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1.5 inline-flex text-xs font-bold rounded-full ${statusColorClass}`}>
                            {statusText}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex justify-center space-x-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleViewDetails(invoice.id || invoice.invoiceId || invoice.invoice_id)}
                              title="View Details"
                              className="hover:scale-110 transition-transform duration-200"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {invoice.balanceDue > 0 && (
                              <>
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => handlePayInvoice(invoice)}
                                  title="Record Payment"
                                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 hover:scale-110 transition-transform duration-200"
                                >
                                  <DollarSign className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleEditInvoice(invoice.id || invoice.invoiceId || invoice.invoice_id)}
                                  title="Edit Invoice"
                                  className="hover:scale-110 transition-transform duration-200"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => initiateDeleteInvoice(invoice)}
                              title="Delete Invoice"
                              className="hover:scale-110 transition-transform duration-200"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <ModalWithForm
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          title="Confirm Deletion"
        >
          <div className="p-6 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-red-500 to-pink-600 mb-4">
              <AlertTriangle className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Delete Invoice</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete invoice <span className="font-bold text-gray-900 dark:text-gray-100">{invoiceToDelete?.invoiceNumber}</span> from{' '}
              <span className="font-bold text-gray-900 dark:text-gray-100">{invoiceToDelete?.vendorName}</span>?
            </p>
            <p className="text-sm text-red-600 dark:text-red-400 font-medium">
              This action cannot be undone.
            </p>
          </div>
          <div className="flex justify-center space-x-4 px-6 pb-6">
            <Button
              variant="secondary"
              onClick={() => setShowConfirmationModal(false)}
              className="hover:scale-105 transition-transform duration-200"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteInvoice}
              className="bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 hover:scale-105 transition-transform duration-200"
            >
              Delete Invoice
            </Button>
          </div>
        </ModalWithForm>
      </div>
    </div>
  );
};

export default AccountsPayableListPage;