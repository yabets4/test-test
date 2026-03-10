// src/pages/FinanceManagement/AccountsPayable/VendorInvoiceFormPage.jsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import {Textarea} from '../../../components/ui/Textarea';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  FileText, Plus, Save, X, Trash2, Info, DollarSign, Tag, Users, Clipboard, List, Package
} from 'lucide-react';
import { format, parseISO, isValid, isBefore, addDays } from 'date-fns'
import useAp from '../hooks/useAp';
import useSuppliers from '../hooks/useSuppliers';
import useCurrency from '../hooks/useCurrency';
// --- Mock Data ---
// Reusing and extending mock data for invoices (kept for form defaults only)


// Vendor options will be sourced from `useSuppliers` hook below
// Currency options will be loaded from backend via `useCurrency` hook

const paymentTermsOptions = [
    { value: 'Net 7', label: 'Net 7' },
    { value: 'Net 10', label: 'Net 10' },
    { value: 'Net 15', label: 'Net 15' },
    { value: 'Net 30', label: 'Net 30' },
    { value: 'Net 45', label: 'Net 45' },
    { value: 'Net 60', label: 'Net 60' },
    { value: 'Due on Receipt', label: 'Due on Receipt' },
];

// Initial state for a new invoice
const initialFormData = {
  invoiceNumber: '',
  vendorId: '',
  invoiceDate: format(new Date(), 'yyyy-MM-dd'),
  dueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'), // Default to 30 days out
  amount: 0.00,
  currency: 'USD',
  description: '',
  paymentTerms: 'Net 30',
  purchaseOrderRef: '',
  notes: '',
};

const initialLineItem = {
    description: '',
    quantity: 1,
    unitPrice: 0.00,
    total: 0.00,
};

const VendorInvoiceFormPage = () => {
  const { id } = useParams(); // Get invoice ID if in edit mode
  const navigate = useNavigate();

  const isEditMode = useMemo(() => !!id, [id]);
  const pageTitle = isEditMode ? 'Edit Vendor Invoice' : 'Create New Vendor Invoice';

  const [formData, setFormData] = useState(initialFormData);
  const [lineItems, setLineItems] = useState([{ ...initialLineItem, id: Date.now() }]); // Add unique ID for keys
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true); // For initial fetch in edit mode
  const [submitting, setSubmitting] = useState(false);
  const { createMutation, fetchById } = useAp();
  const { suppliers, isLoading: suppliersLoading } = useSuppliers();
  const { currencies: apiCurrencies, listQuery: currencyListQuery } = useCurrency();

  const supplierOptions = useMemo(() => {
    const items = (suppliers || []).map(s => ({ value: s.id || s.supplier_id || s.vendorId || '', label: s.name || s.company_name || s.displayName || s.vendorName || '' }));
    return [{ value: '', label: 'Select Vendor' }, ...items];
  }, [suppliers]);

  const currencyOptions = useMemo(() => {
    const fallback = [{ value: 'USD', label: 'USD - United States Dollar' }];
    if (!apiCurrencies || apiCurrencies.length === 0) return fallback;
    const items = apiCurrencies.map(c => ({ value: c.code || c.id || '', label: `${c.code}${c.name ? ' - ' + c.name : ''}` }));
    return items.length ? items : fallback;
  }, [apiCurrencies]);

  // --- Fetch data for edit mode ---
  useEffect(() => {
    const fetchInvoice = async () => {
      if (isEditMode) {
        setLoading(true);
        const invoiceToEdit = await fetchById(id);
        if (invoiceToEdit) {
          setFormData({
            invoiceNumber: invoiceToEdit.invoiceNumber || invoiceToEdit.invoice_number || invoiceToEdit.invoiceId || invoiceToEdit.invoice_id || '',
            vendorId: invoiceToEdit.vendorId || invoiceToEdit.vendor_id || invoiceToEdit.vendorId || '',
            invoiceDate: (typeof invoiceToEdit.invoiceDate === 'string' && invoiceToEdit.invoiceDate.includes('T')) ? invoiceToEdit.invoiceDate.split('T')[0] : (invoiceToEdit.invoice_date || invoiceToEdit.invoiceDate || ''),
            dueDate: (typeof invoiceToEdit.dueDate === 'string' && invoiceToEdit.dueDate.includes('T')) ? invoiceToEdit.dueDate.split('T')[0] : (invoiceToEdit.due_date || invoiceToEdit.dueDate || ''),
            amount: invoiceToEdit.amount || invoiceToEdit.total_amount || 0,
            currency: invoiceToEdit.currency || 'USD',
            description: invoiceToEdit.description || invoiceToEdit.memo || '',
            paymentTerms: invoiceToEdit.paymentTerms || invoiceToEdit.payment_terms || 'Net 30',
            purchaseOrderRef: invoiceToEdit.purchaseOrderRef || invoiceToEdit.purchase_order_ref || '',
            notes: invoiceToEdit.notes || invoiceToEdit.internal_notes || '',
          });
          setLineItems(((invoiceToEdit.lines && Array.isArray(invoiceToEdit.lines) ? invoiceToEdit.lines : invoiceToEdit.lineItems) || []).map(item => ({ ...item, id: item.id || item.line_number || Date.now() + Math.random() })));
        } else {
          alert('Invoice not found!');
          navigate('/finance/accounts-payable', { replace: true });
        }
        setLoading(false);
      } else {
        setLoading(false); // No loading needed for new form
        setFormData(initialFormData);
        setLineItems([{ ...initialLineItem, id: Date.now() }]);
      }
    };

    fetchInvoice();
  }, [id, isEditMode, navigate]);

  // --- Handlers for main form fields ---
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for the field as user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  }, [errors]);

  // --- Handlers for line items ---
  const handleLineItemChange = useCallback((index, e) => {
    const { name, value } = e.target;
    const newLineItems = [...lineItems];
    newLineItems[index][name] = value;

    // Calculate total if quantity or unitPrice changes
    if (name === 'quantity' || name === 'unitPrice') {
      const qty = parseFloat(newLineItems[index].quantity) || 0;
      const price = parseFloat(newLineItems[index].unitPrice) || 0;
      newLineItems[index].total = (qty * price).toFixed(2);
    }

    setLineItems(newLineItems);

    // Re-calculate overall amount based on line items
    const totalAmount = newLineItems.reduce((sum, item) => sum + parseFloat(item.total || 0), 0);
    setFormData(prev => ({ ...prev, amount: totalAmount.toFixed(2) }));
  }, [lineItems]);

  // Handle file selection
  const handleFileChange = useCallback((e) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
  }, []);

  const removeSelectedFile = useCallback((index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const addLineItem = useCallback(() => {
    setLineItems(prev => [...prev, { ...initialLineItem, id: Date.now() }]);
  }, []);

  const removeLineItem = useCallback((index) => {
    const newLineItems = lineItems.filter((_, i) => i !== index);
    setLineItems(newLineItems);

    // Re-calculate overall amount after removing a line item
    const totalAmount = newLineItems.reduce((sum, item) => sum + parseFloat(item.total || 0), 0);
    setFormData(prev => ({ ...prev, amount: totalAmount.toFixed(2) }));
  }, [lineItems]);

  // --- Validation Logic ---
  const validateForm = useCallback(() => {
    const newErrors = {};
    if (!formData.invoiceNumber.trim()) {
      newErrors.invoiceNumber = 'Invoice Number is required.';
    }
    if (!formData.vendorId) {
      newErrors.vendorId = 'Vendor is required.';
    }
    if (!formData.invoiceDate) {
      newErrors.invoiceDate = 'Invoice Date is required.';
    } else if (!isValid(parseISO(formData.invoiceDate))) {
      newErrors.invoiceDate = 'Invalid Invoice Date.';
    }
    if (!formData.dueDate) {
      newErrors.dueDate = 'Due Date is required.';
    } else if (!isValid(parseISO(formData.dueDate))) {
      newErrors.dueDate = 'Invalid Due Date.';
    } else if (isBefore(parseISO(formData.dueDate), parseISO(formData.invoiceDate))) {
      newErrors.dueDate = 'Due Date cannot be before Invoice Date.';
    }
    if (parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than zero.';
    }
    if (!formData.currency) {
        newErrors.currency = 'Currency is required.';
    }

    // Validate line items
    if (lineItems.length === 0) {
        newErrors.lineItems = 'At least one line item is required.';
    } else {
        lineItems.forEach((item, index) => {
            if (!item.description.trim()) {
                newErrors[`lineItem-${index}-description`] = 'Description is required.';
            }
            if (parseFloat(item.quantity) <= 0) {
                newErrors[`lineItem-${index}-quantity`] = 'Quantity must be > 0.';
            }
            if (parseFloat(item.unitPrice) <= 0) {
                newErrors[`lineItem-${index}-unitPrice`] = 'Unit price must be > 0.';
            }
        });
    }

    // Require at least one attachment for new invoices
    if (!isEditMode && (!selectedFiles || selectedFiles.length === 0)) {
      newErrors.attachments = 'Please attach at least one file (invoice document).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, lineItems]);

  // --- Submission Handler ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const isValid = validateForm();
    if (!isValid) {
      setSubmitting(false);
      alert('Please correct the errors in the form.');
      return;
    }

    // Prepare payload and normalize types/fields that backend expects
    const invoiceDateIso = formData.invoiceDate ? new Date(`${formData.invoiceDate}T00:00:00Z`).toISOString() : null;
    const dueDateIso = formData.dueDate ? new Date(`${formData.dueDate}T00:00:00Z`).toISOString() : null;

    // Look up supplier name for vendorId if available
    const vendor = (suppliers || []).find(s => String(s.id || s.supplier_id || s.vendorId) === String(formData.vendorId));
    const vendorName = vendor ? (vendor.name || vendor.company_name || vendor.displayName || vendor.vendorName) : (formData.vendorName || 'Unknown');

    const normalizedLineItems = lineItems.map(item => ({
        description: item.description,
        quantity: parseFloat(item.quantity) || 0,
        unitPrice: parseFloat(item.unitPrice) || 0,
        total: parseFloat(item.total) || 0,
    }));

    const dataToSubmit = {
      invoiceNumber: formData.invoiceNumber || undefined,
      vendorId: formData.vendorId || null,
      vendorName,
      invoiceDate: invoiceDateIso,
      dueDate: dueDateIso,
      amount: parseFloat(formData.amount) || 0,
      currency: formData.currency || 'USD',
      description: formData.description,
      paymentTerms: formData.paymentTerms,
      purchaseOrderRef: formData.purchaseOrderRef || '',
      notes: formData.notes || '',
      lineItems: normalizedLineItems,
      // include `lines` too in case the backend expects that key
      lines: normalizedLineItems,
      // Also include snake_case and simple date formats for backend compatibility
      invoice_number: formData.invoiceNumber || undefined,
      vendor_id: formData.vendorId || null,
      vendor_name: vendorName,
      // backend sometimes expects YYYY-MM-DD instead of ISO
      invoice_date: formData.invoiceDate || (invoiceDateIso ? invoiceDateIso.split('T')[0] : null),
      due_date: formData.dueDate || (dueDateIso ? dueDateIso.split('T')[0] : null),
      total_amount: (parseFloat(formData.amount) || 0).toFixed(2),
      status: isEditMode ? (formData.balanceDue > 0 ? 'Outstanding' : 'Paid') : 'Outstanding',
      balanceDue: isEditMode ? (parseFloat(formData.balanceDue) || 0) : (parseFloat(formData.amount) || 0),
      paymentHistory: isEditMode ? (formData.paymentHistory || []) : [],
    };

    // Build snake_case-only payload that the backend model expects
    const snakePayload = {
      invoice_number: dataToSubmit.invoice_number || dataToSubmit.invoiceNumber || undefined,
      vendor_id: dataToSubmit.vendor_id || dataToSubmit.vendorId || null,
      vendor_name: dataToSubmit.vendor_name || dataToSubmit.vendorName || vendorName,
      invoice_date: dataToSubmit.invoice_date || (invoiceDateIso ? invoiceDateIso.split('T')[0] : null),
      due_date: dataToSubmit.due_date || (dueDateIso ? dueDateIso.split('T')[0] : null),
      description: dataToSubmit.description || null,
      total_amount: Number(dataToSubmit.total_amount || dataToSubmit.amount || 0),
      status: dataToSubmit.status || 'Outstanding',
      // lines: each line must have item_id, description, quantity, unit_price, line_amount
      lines: normalizedLineItems.map((l, idx) => ({
        line_number: l.line_number || idx + 1,
        item_id: l.item_id || null,
        description: l.description || '',
        quantity: Number(l.quantity) || 0,
        unit_price: Number(l.unitPrice || l.unit_price) || Number(l.unit_price) || 0,
        line_amount: Number(l.total) || Number(l.line_amount) || (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0),
        po_id: l.po_id || l.poId || null,
        grn_id: l.grn_id || l.grnId || null,
      })),
    };

    // If there are files selected, submit as FormData (multipart)
    if (selectedFiles && selectedFiles.length > 0) {
      const form = new FormData();
      // Append simple fields
      Object.keys(snakePayload).forEach(key => {
        if (snakePayload[key] === null || snakePayload[key] === undefined) return;
        if (key === 'lines') {
          // stringify lines array
          form.append('lines', JSON.stringify(snakePayload.lines));
        } else {
          form.append(key, String(snakePayload[key]));
        }
      });
      // Append files under `attachments`
      selectedFiles.forEach((f) => form.append('attachments', f));

      console.log('[AP Form] Submitting FormData payload with files, keys:', Array.from(form.keys()));
      try {
        const res = await createMutation.mutateAsync(form);
        setSubmitting(false);
        console.log('[AP Form] createMutation response:', res);
        const created = res && res.data ? res.data : res;
        alert(`Invoice ${snakePayload.invoice_number || (created && (created.invoice_id || created.id) || '')} ${isEditMode ? 'updated' : 'created'} successfully!`);
        const newId = created && (created.invoice_id || created.id) ? (created.invoice_id || created.id) : (isEditMode ? id : `AP${Date.now()}`);
        navigate(`/finance/accounts-payable/${newId}/details`);
        return;
      } catch (err) {
        console.error('Invoice create error', err);
        setSubmitting(false);
        alert('Error saving invoice');
        return;
      }
    }

    // Debug: log snake_case payload before sending
    console.log('[AP Form] Submitting snake_case payload:', snakePayload);

    try {
      const res = await createMutation.mutateAsync(snakePayload);
      setSubmitting(false);
      console.log('[AP Form] createMutation response:', res);
      const created = res && res.data ? res.data : res;
      alert(`Invoice ${dataToSubmit.invoiceNumber || (created && (created.id || created.invoice_id) || '')} ${isEditMode ? 'updated' : 'created'} successfully!`);
      const newId = created && (created.id || created.invoice_id) ? (created.id || created.invoice_id) : (isEditMode ? id : `AP${Date.now()}`);
      navigate(`/finance/accounts-payable/${newId}/details`);
    } catch (err) {
      console.error('Invoice create error', err);
      setSubmitting(false);
      alert('Error saving invoice');
    }
  };

  const handleCancel = useCallback(() => {
    if (isEditMode) {
      navigate(`/finance/accounts-payable/${id}/details`);
    } else {
      navigate('/finance/accounts-payable');
    }
  }, [navigate, isEditMode, id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center">
        <FileText className="w-8 h-8 mr-2 text-indigo-600" />
        {pageTitle}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <Info className="w-5 h-5 mr-2" /> Invoice Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Invoice Number"
              name="invoiceNumber"
              value={formData.invoiceNumber}
              onChange={handleChange}
              error={errors.invoiceNumber}
              required
            />
            <Select
              label="Vendor"
              name="vendorId"
              value={formData.vendorId}
              onChange={handleChange}
              options={supplierOptions}
              placeholder="Select Vendor"
              error={errors.vendorId}
              required
              disabled={suppliersLoading}
            />
            <Input
              label="Invoice Date"
              name="invoiceDate"
              type="date"
              value={formData.invoiceDate}
              onChange={handleChange}
              error={errors.invoiceDate}
              required
            />
            <Input
              label="Due Date"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleChange}
              error={errors.dueDate}
              required
            />
            <Input
              label="Purchase Order Ref."
              name="purchaseOrderRef"
              value={formData.purchaseOrderRef}
              onChange={handleChange}
              placeholder="Optional PO number"
            />
            <Select
              label="Payment Terms"
              name="paymentTerms"
              value={formData.paymentTerms}
              onChange={handleChange}
              options={paymentTermsOptions}
              error={errors.paymentTerms}
              required
            />
            <Input
              label="Original Amount"
              name="amount"
              type="number"
              step="0.01"
              value={Number(formData.amount || 0).toFixed(2)} // Display with 2 decimal places
              onChange={handleChange}
              error={errors.amount}
              readOnly // Amount is calculated from line items
              className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
              disabled={lineItems.length > 0} // Disable if line items exist
              helpText={lineItems.length > 0 ? "Calculated from line items" : "Enter total amount if no line items"}
            />
            <Select
                label="Currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
              options={currencyOptions}
                error={errors.currency}
              required
              disabled={currencyListQuery?.isLoading}
            />
          </div>
          <Textarea
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Detailed description of the invoice purpose"
            rows="3"
            className="mt-4"
          />
          <Textarea
            label="Internal Notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add any internal notes about this invoice"
            rows="3"
            className="mt-4"
          />
        </Card>

        {/* Line Items Section */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <List className="w-5 h-5 mr-2" /> Line Items
            {errors.lineItems && <span className="text-red-500 text-sm ml-4">{errors.lineItems}</span>}
          </h2>
          <div className="overflow-x-auto mb-4">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-1/2">
                    Description
                  </th>
                  <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-1/6">
                    Quantity
                  </th>
                  <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-1/6">
                    Unit Price
                  </th>
                  <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-1/6">
                    Total
                  </th>
                  <th className="px-3 py-3"></th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {lineItems.map((item, index) => (
                  <tr key={item.id}>
                    <td className="p-2">
                      <Input
                        name="description"
                        value={item.description}
                        onChange={(e) => handleLineItemChange(index, e)}
                        placeholder="Item description"
                        error={errors[`lineItem-${index}-description`]}
                        className="w-full"
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        name="quantity"
                        type="number"
                        step="0.01"
                        value={item.quantity}
                        onChange={(e) => handleLineItemChange(index, e)}
                        placeholder="Qty"
                        error={errors[`lineItem-${index}-quantity`]}
                        className="w-24 text-right"
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        name="unitPrice"
                        type="number"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleLineItemChange(index, e)}
                        placeholder="Price"
                        error={errors[`lineItem-${index}-unitPrice`]}
                        className="w-28 text-right"
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        name="total"
                        type="number"
                        value={Number(item.total || 0).toFixed(2)}
                        readOnly
                        className="w-28 bg-gray-100 dark:bg-gray-700 cursor-not-allowed text-right"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeLineItem(index)}
                        title="Remove Line Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button type="button" onClick={addLineItem} variant="secondary">
            <Plus className="w-4 h-4 mr-2" /> Add Line Item
          </Button>
        </Card>

        {/* Attachments Section */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <Clipboard className="w-5 h-5 mr-2" /> Attachments
            {errors.attachments && <span className="text-red-500 text-sm ml-4">{errors.attachments}</span>}
          </h2>
          <div className="mb-4">
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              aria-label="Upload invoice attachments"
              className="block w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 cursor-pointer focus:outline-none"
            />
          </div>
          {selectedFiles && selectedFiles.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700 dark:text-gray-300">
              {selectedFiles.map((f, idx) => (
                <li key={idx} className="flex items-center justify-between">
                  <span className="truncate mr-2">{f.name} ({(f.size/1024).toFixed(1)} KB)</span>
                  <Button type="button" variant="destructive" size="xs" onClick={() => removeSelectedFile(idx)}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No files selected.</p>
          )}
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <Button type="button" variant="secondary" onClick={handleCancel}>
            <X className="w-4 h-4 mr-2" /> Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {isEditMode ? 'Update Invoice' : 'Create Invoice'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default VendorInvoiceFormPage;