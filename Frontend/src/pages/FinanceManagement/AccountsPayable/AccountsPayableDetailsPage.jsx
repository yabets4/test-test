// src/pages/FinanceManagement/AccountsPayable/AccountsPayableDetailsPage.jsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  FileText, Edit, Trash2, DollarSign, ArrowLeft, Info, Calendar, Tag, User, MapPin, Receipt, Clipboard, List, Package, Clock, CheckCircle, XCircle, AlertTriangle, Building2, CreditCard, FileCheck
} from 'lucide-react';
import { format, parseISO, isPast, isToday, addDays } from 'date-fns';
import useAp from '../hooks/useAp';


const AccountsPayableDetailsPage = () => {
  const { id } = useParams(); // Get the invoice ID from the URL
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState(null);
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] = useState(false);

  const { fetchById } = useAp();
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      const found = await fetchById(id);
      console.log('[AP Details] fetchById returned for id', id, found);
      if (!mounted) return;
      // Normalize invoice fields (support snake_case from backend)
      if (found) {
        // map lines
        const mappedLines = Array.isArray(found.lines)
          ? found.lines.map(li => ({
            id: li.id || li.line_number || Math.random().toString(36).slice(2, 9),
            description: li.description || li.item || '',
            quantity: Number(li.quantity) || 0,
            unitPrice: Number(li.unit_price || li.unitPrice || li.price) || 0,
            total: Number(li.line_amount || li.total) || (Number(li.quantity) || 0) * (Number(li.unit_price || li.unitPrice || 0)),
          }))
          : [];

        const mappedAttachments = Array.isArray(found.attachments)
          ? found.attachments.map(a => ({
            id: a.id || a.storage_name || Math.random().toString(36).slice(2, 9),
            file_name: a.file_name || a.fileName || a.name,
            file_url: a.file_url || a.fileUrl || a.url,
            storage_name: a.storage_name || a.storageName || a.storage || null,
            created_at: a.created_at || a.createdAt || null,
          }))
          : [];

        const normalized = {
          id: found.id || found.invoice_id || found.invoiceId,
          invoiceId: found.invoice_id || found.invoiceId || found.id,
          invoiceNumber: found.invoice_number || found.invoiceNumber || '',
          vendorId: found.vendor_id || found.vendorId || null,
          vendorName: found.vendor_name || found.vendorName || (found.vendor && (found.vendor.name || found.vendor.company_name)) || null,
          vendorAddress: found.vendor_address || found.vendorAddress || null,
          vendorContact: found.vendor_contact || found.vendorContact || null,
          invoiceDate: found.invoice_date || found.invoiceDate || null,
          dueDate: found.due_date || found.dueDate || null,
          amount: Number(found.total_amount || found.amount || 0),
          balanceDue: Number(found.balance_due || found.balanceDue || found.outstanding || found.total_amount || 0),
          status: found.status || 'Outstanding',
          currency: found.currency || 'USD',
          description: found.description || found.memo || '',
          paymentTerms: found.payment_terms || found.paymentTerms || null,
          purchaseOrderRef: found.purchase_order_ref || found.purchaseOrderRef || null,
          notes: found.notes || found.internal_notes || null,
          lineItems: (Array.isArray(found.lineItems) && found.lineItems.length > 0) ? found.lineItems : mappedLines,
          attachments: mappedAttachments,
          createdAt: found.created_at || found.createdAt || null,
          createdBy: found.created_by || found.createdBy || null,
          lastModifiedAt: found.last_modified_at || found.lastModifiedAt || null,
          lastModifiedBy: found.last_modified_by || found.lastModifiedBy || null,
          discrepancies: Array.isArray(found.discrepancies) ? found.discrepancies : (Array.isArray(found.ap_discrepancies) ? found.ap_discrepancies : []),
        };
        setInvoice(normalized);
      } else {
        setInvoice(null);
      }
      setLoading(false);
    };

    if (id) {
      load();
    } else {
      setInvoice(null);
      setLoading(false);
    }

    return () => { mounted = false; };
  }, [id, fetchById]);

  const invoiceStatusInfo = useMemo(() => {
    if (!invoice) return { text: 'Outstanding', color: 'blue' };

    // derive amounts and dates supporting both snake_case and camelCase from API
    const balanceDueVal = Number(invoice.balanceDue || invoice.balance_due || invoice.outstanding || 0);
    if (balanceDueVal <= 0) return { text: 'Paid', color: 'green' };

    const dueDateIso = invoice.dueDate || invoice.due_date || null;
    if (!dueDateIso) return { text: 'Outstanding', color: 'blue' };

    const dueDate = parseISO(dueDateIso);
    if (isPast(dueDate) && !isToday(dueDate)) {
      return { text: 'Overdue', color: 'red' };
    }
    if (isToday(dueDate)) {
      return { text: 'Due Today', color: 'orange' };
    }
    if (addDays(new Date(), 7) >= dueDate) {
      return { text: 'Due Soon', color: 'yellow' }; // Within 7 days, excluding today if not due today
    }
    return { text: 'Outstanding', color: 'blue' };
  }, [invoice]);


  const handleGoBack = useCallback(() => {
    navigate('/finance/accounts-payable');
  }, [navigate]);

  const handleEditInvoice = useCallback(() => {
    navigate(`/finance/accounts-payable/${id}/edit`);
  }, [navigate, id]);

  const handleRecordPayment = useCallback(() => {
    // In a real app, this would open a payment modal or navigate to a payment entry form
    alert(`Initiating payment for Invoice ${invoice.invoiceNumber}.`);
    console.log('Record Payment for invoice:', invoice);
    // navigate(`/finance/accounts-payable/${id}/payment`);
  }, [invoice, id]);

  const initiateDeleteInvoice = useCallback(() => {
    setShowDeleteConfirmationModal(true);
  }, []);

  const confirmDeleteInvoice = useCallback(() => {
    // In a real app, send DELETE request to API
    alert(`Invoice ${invoice.invoiceNumber} (ID: ${invoice.id}) has been conceptually deleted.`);
    console.log('Invoice deleted:', invoice);
    setShowDeleteConfirmationModal(false);
    navigate('/finance/accounts-payable', { replace: true }); // Go back to list after delete
  }, [invoice, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
        <LoadingSpinner />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
        <div className="container mx-auto p-6">
          <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-12 text-center">
            <FileText className="w-24 h-24 mx-auto mb-6 text-gray-300 dark:text-gray-600" />
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">Invoice Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">The Accounts Payable invoice with ID "{id}" could not be found.</p>
            <Button
              onClick={handleGoBack}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to AP List
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                  Invoice Details
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">{invoice.invoiceNumber}</p>
              </div>
            </div>
            <Button
              onClick={handleGoBack}
              variant="secondary"
              className="hover:scale-105 transition-transform duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to List
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            {invoice.balanceDue > 0 && (
              <Button
                onClick={handleRecordPayment}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <DollarSign className="w-4 h-4 mr-2" /> Record Payment
              </Button>
            )}
            <Button
              onClick={handleEditInvoice}
              variant="secondary"
              className="hover:scale-105 transition-transform duration-200"
            >
              <Edit className="w-4 h-4 mr-2" /> Edit Invoice
            </Button>
            <Button
              onClick={initiateDeleteInvoice}
              variant="destructive"
              className="hover:scale-105 transition-transform duration-200"
            >
              <Trash2 className="w-4 h-4 mr-2" /> Delete Invoice
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* General Info Card */}
          <div className="lg:col-span-2 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-6">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <Info className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">General Information</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <Building2 className="w-4 h-4 mr-2" />
                  <span className="font-medium">Vendor</span>
                </div>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{invoice.vendorName}</p>
                {invoice.vendorAddress && <p className="text-sm text-gray-600 dark:text-gray-400">{invoice.vendorAddress}</p>}
                {invoice.vendorContact && <p className="text-sm text-gray-600 dark:text-gray-400">{invoice.vendorContact}</p>}
              </div>
              <div className="space-y-1">
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span className="font-medium">Invoice Date</span>
                </div>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {(invoice.invoiceDate || invoice.invoice_date) ? format(parseISO(invoice.invoiceDate || invoice.invoice_date), 'PPP') : 'N/A'}
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <Clock className="w-4 h-4 mr-2" />
                  <span className="font-medium">Due Date</span>
                </div>
                <p className={`text-lg font-bold ${invoiceStatusInfo.color === 'red' ? 'text-red-600 dark:text-red-400' :
                    invoiceStatusInfo.color === 'orange' ? 'text-orange-600 dark:text-orange-400' :
                      invoiceStatusInfo.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-400' :
                        'text-gray-900 dark:text-gray-100'
                  }`}>
                  {(invoice.dueDate || invoice.due_date) ? format(parseISO(invoice.dueDate || invoice.due_date), 'PPP') : 'N/A'}
                </p>
                <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${invoiceStatusInfo.color === 'green' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md' :
                    invoiceStatusInfo.color === 'red' ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-md' :
                      invoiceStatusInfo.color === 'orange' ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md' :
                        invoiceStatusInfo.color === 'yellow' ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-md' :
                          'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md'
                  }`}>
                  {invoiceStatusInfo.text}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <CreditCard className="w-4 h-4 mr-2" />
                  <span className="font-medium">Payment Terms</span>
                </div>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{invoice.paymentTerms || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <FileCheck className="w-4 h-4 mr-2" />
                  <span className="font-medium">PO Reference</span>
                </div>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{invoice.purchaseOrderRef || 'N/A'}</p>
              </div>
            </div>
            {invoice.description && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Description</p>
                <p className="text-gray-700 dark:text-gray-300">{invoice.description}</p>
              </div>
            )}
          </div>

          {/* Financial Overview Card */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20 rounded-2xl shadow-xl border border-indigo-200/50 dark:border-indigo-700/50 p-6">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Financial Overview</h2>
            </div>
            <div className="space-y-6">
              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Original Amount</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  ${Number(invoice.amount || invoice.total_amount || 0).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{invoice.currency || 'USD'}</p>
              </div>
              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Balance Due</p>
                <p className={`text-3xl font-bold ${Number(invoice.balanceDue || invoice.balance_due || invoice.outstanding || invoice.total_amount || 0) > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  ${Number(invoice.balanceDue || invoice.balance_due || invoice.outstanding || invoice.total_amount || 0).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{invoice.currency || 'USD'}</p>
              </div>
              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Invoice Status</p>
                <span className={`inline-flex px-4 py-2 text-sm font-bold rounded-full ${invoiceStatusInfo.color === 'green' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md' :
                    invoiceStatusInfo.color === 'red' ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-md' :
                      invoiceStatusInfo.color === 'orange' ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md' :
                        invoiceStatusInfo.color === 'yellow' ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-md' :
                          'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md'
                  }`}>
                  {invoiceStatusInfo.text}
                </span>
              </div>
            </div>
          </div>

          {/* Line Items Card */}
          <div className="lg:col-span-3 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                  <List className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Line Items</h2>
              </div>
            </div>
            {invoice.lineItems && invoice.lineItems.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Unit Price
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
                    {invoice.lineItems.map((item) => (
                      <tr key={item.id} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors duration-200">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                          {item.description}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 text-right">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 text-right">
                          ${Number(item.unitPrice || 0).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-gray-100 text-right">
                          ${Number(item.total || 0).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center">
                <Package className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p className="text-gray-500 dark:text-gray-400">No line items available for this invoice.</p>
              </div>
            )}
          </div>

          {/* Payment History Card */}
          <div className="lg:col-span-3 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Payment History</h2>
              </div>
            </div>
            {invoice.paymentHistory && invoice.paymentHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Method
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Transaction ID
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Recorded By
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
                    {invoice.paymentHistory.map((payment, index) => (
                      <tr key={payment.id || index} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors duration-200">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                          {payment.date ? format(parseISO(payment.date), 'PPP') : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-gray-100 text-right">
                          ${Number(payment.amount || 0).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                          {payment.method}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                          {payment.transactionId || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                          {payment.recordedBy || 'System'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center">
                <Receipt className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p className="text-gray-500 dark:text-gray-400">No payment history for this invoice.</p>
              </div>
            )}
          </div>

          {/* Attachments and Audit Info Card */}
          <div className="lg:col-span-3 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-6">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <Clipboard className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Additional Information</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Attachments</p>
                {invoice.attachments && invoice.attachments.length > 0 ? (
                  <ul className="space-y-2">
                    {invoice.attachments.map((attachment, index) => (
                      <li key={attachment.id || index}>
                        <a
                          href={attachment.file_url || attachment.fileUrl || attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline font-medium transition-colors duration-200"
                        >
                          📎 {attachment.file_name || attachment.fileName || attachment.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No attachments.</p>
                )}
              </div>
              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Internal Notes</p>
                <p className="text-gray-700 dark:text-gray-300 italic">{invoice.notes || 'No notes available.'}</p>
              </div>
              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Created By</p>
                <p className="text-gray-900 dark:text-gray-100 font-semibold">{invoice.createdBy || 'N/A'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {invoice.createdAt ? format(parseISO(invoice.createdAt), 'PPP p') : 'N/A'}
                </p>
              </div>
              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Last Modified By</p>
                <p className="text-gray-900 dark:text-gray-100 font-semibold">{invoice.lastModifiedBy || 'N/A'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {invoice.lastModifiedAt ? format(parseISO(invoice.lastModifiedAt), 'PPP p') : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <ModalWithForm
          isOpen={showDeleteConfirmationModal}
          onClose={() => setShowDeleteConfirmationModal(false)}
          title="Confirm Deletion"
        >
          <div className="p-6 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-red-500 to-pink-600 mb-4">
              <AlertTriangle className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Delete Invoice</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete invoice <span className="font-bold text-gray-900 dark:text-gray-100">{invoice?.invoiceNumber}</span> from{' '}
              <span className="font-bold text-gray-900 dark:text-gray-100">{invoice?.vendorName}</span>?
            </p>
            <p className="text-sm text-red-600 dark:text-red-400 font-medium">
              This action cannot be undone.
            </p>
          </div>
          <div className="flex justify-center space-x-4 px-6 pb-6">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteConfirmationModal(false)}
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

export default AccountsPayableDetailsPage;