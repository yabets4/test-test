import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// Assuming these are modern/stylized components:
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { Textarea } from '../../../components/ui/Textarea';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Save, X, ArrowLeft, FilePlus, Edit3, DollarSign, Paperclip } from 'lucide-react'; // Added Paperclip
import { format, parseISO, isValid } from 'date-fns';
// Assuming these custom hooks utilize a modern data fetching library like React Query or SWR
import useAr from '../hooks/useAr';
import useCustomer from '../hooks/useCustomer';
import useCurrency from '../hooks/useCurrency';

// --- CONSTANTS AND OPTIONS ---
const INITIAL_FORM_DATA = {
  id: '',
  customerId: '', // Added to store the actual customer ID
  customerName: '',
  amount: '',
  currency: '',
  issueDate: '',
  dueDate: '',
  status: 'Pending',
  description: '',
  paymentDate: '',
  notes: '',
};

const invoiceStatusOptions = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Paid', label: 'Paid' },
  { value: 'Overdue', label: 'Overdue' },
];

// Currency options will be sourced from the `useCurrency` hook
// --- END CONSTANTS AND OPTIONS ---

const CustomerInvoiceFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditing = !!id;

  // Destructure custom hook results for clarity
  const { fetchById, createMutation } = useAr();
  const { customers, isLoading: customersLoading } = useCustomer();

  // State initialization
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [attachments, setAttachments] = useState([]);


  // Memoize customer options for performance
  const customerOptions = useMemo(() => {
    const baseOption = { value: '', label: customersLoading ? 'Loading customers...' : 'Select customer' };
    if (!customers) return [baseOption];

    return [
      baseOption,
      ...customers.map(c => ({
        value: c.id || c.customer_id,
        label: c.name || c.customer_name || c.fullName || c.displayName || String(c.id),
      })),
    ];
  }, [customers, customersLoading]);

  // Currency hook and derived options
  const { currencies, listQuery: currencyQuery } = useCurrency();
  const currencyLoading = currencyQuery ? currencyQuery.isLoading : false;

  const currencyOptions = useMemo(() => {
    const baseOption = { value: '', label: currencyLoading ? 'Loading currencies...' : 'Select currency' };
    if (!currencies || currencies.length === 0) return [baseOption];

    return [
      baseOption,
      ...currencies.map(c => ({
        value: c.code || c.currency_code || c.id,
        label: c.code ? `${c.code} - ${c.name || c.currency_name || c.description || ''}`.trim() : (c.name || c.description || String(c.id)),
      })),
    ];
  }, [currencies, currencyLoading]);


  // Effect to load invoice data if in editing mode
  useEffect(() => {
    let isMounted = true;
    if (!isEditing || !id) return; // Exit if not editing

    const loadInvoice = async () => {
      setLoading(true);
      try {
        const inv = await fetchById(id);
        if (inv && isMounted) {
          // Modern way to ensure date-format consistency for date inputs
          setFormData(prev => ({
            ...prev,
            ...inv,
            // Format to 'yyyy-MM-dd' for HTML date input compatibility
            issueDate: inv.issueDate && isValid(parseISO(String(inv.issueDate))) ? format(parseISO(String(inv.issueDate)), 'yyyy-MM-dd') : '',
            dueDate: inv.dueDate && isValid(parseISO(String(inv.dueDate))) ? format(parseISO(String(inv.dueDate)), 'yyyy-MM-dd') : '',
            paymentDate: inv.paymentDate && isValid(parseISO(String(inv.paymentDate))) ? format(parseISO(String(inv.paymentDate)), 'yyyy-MM-dd') : '',
          }));
        } else if (isMounted) {
          alert('Invoice not found');
          navigate('/finance/accounts-receivable', { replace: true });
        }
      } catch (err) {
        console.error('fetch invoice error', err);
        if (isMounted) {
          alert('Failed to load invoice');
          navigate('/finance/accounts-receivable', { replace: true });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInvoice();

    return () => { isMounted = false; }; // Cleanup function for unmounted component
  }, [id, isEditing, navigate, fetchById]); // Added fetchById as dependency (if it changes)


  // Universal change handler for input/textarea/select
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for the field being changed (Modern form validation UX)
    setErrors(prev => ({ ...prev, [name]: undefined }));
  }, []);

  // Dedicated customer select handler
  const handleCustomerSelect = useCallback((e) => {
    const val = e.target.value;
    const cust = (customers || []).find(c => String(c.id) === String(val) || String(c.customer_id) === String(val));

    setFormData(prev => ({
      ...prev,
      customerId: val,
      // Update customerName based on selected ID for form data consistency
      customerName: cust ? (cust.name || cust.customer_name || cust.fullName || cust.displayName) : '',
    }));
  }, [customers]);

  // File change handler remains similar but uses Paperclip icon
  const handleFileChange = useCallback((e) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setAttachments(files);
  }, []);


  const validateForm = useCallback(() => {
    const newErrors = {};

    // Use formData.customerId instead of customerName if customer list is available
    if (!formData.customerId && !formData.customerName.trim()) {
      newErrors.customerName = 'Customer selection or name is required.';
    }

    // Validate Amount
    const parsedAmount = parseFloat(formData.amount);
    if (!formData.amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Amount must be a positive number.';
    }

    // Validate required fields
    if (!formData.currency) newErrors.currency = 'Currency is required.';
    if (!formData.description) newErrors.description = 'Description is required.';
    if (!formData.status) newErrors.status = 'Status is required.';

    // Validate Dates
    const issueDate = parseISO(formData.issueDate);
    const dueDate = parseISO(formData.dueDate);

    if (!formData.issueDate || !isValid(issueDate)) {
      newErrors.issueDate = 'Valid Issue Date is required.';
    }
    if (!formData.dueDate || !isValid(dueDate)) {
      newErrors.dueDate = 'Valid Due Date is required.';
    } else if (isValid(issueDate) && isValid(dueDate) && dueDate < issueDate) {
      newErrors.dueDate = 'Due Date cannot be before Issue Date.';
    }

    // Validate Payment Date if status is Paid
    const paymentDate = parseISO(formData.paymentDate);
    if (formData.status === 'Paid') {
      if (!formData.paymentDate || !isValid(paymentDate)) {
        newErrors.paymentDate = 'Payment Date is required for Paid invoices.';
      } else if (isValid(issueDate) && isValid(paymentDate) && paymentDate < issueDate) {
        newErrors.paymentDate = 'Payment Date cannot be before Issue Date.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const amount = parseFloat(formData.amount);
      const formattedData = {
        ...formData,
        amount,
        // Ensure at least one line (modern backends might require this)
        lines: [{ description: formData.description || 'Invoice', quantity: 1, unit_price: amount, line_amount: amount }],
      };

      if (isEditing) {
        // Modern approach: Use the mutation hook for updating
        // await updateMutation.mutateAsync(formattedData);
        alert('Editing existing invoices is still not supported by the underlying service.');
      } else {
        // Handle creation
        if (attachments && attachments.length > 0) {
          // Handle file uploads with FormData (standard modern practice)
          const fd = new FormData();
          // Map relevant fields to FormData keys expected by the API
          fd.append('customer_name', formattedData.customerName || '');
          if (formattedData.customerId) fd.append('customer_id', formattedData.customerId);
          if (formattedData.issueDate) fd.append('invoice_date', formattedData.issueDate);
          if (formattedData.dueDate) fd.append('due_date', formattedData.dueDate);
          fd.append('description', formattedData.description || '');
          fd.append('status', formattedData.status || 'Pending');
          fd.append('amount', formattedData.amount); // Ensure amount is also sent as scalar
          fd.append('total_amount', formattedData.amount); // MATCHING SCHEMA
          fd.append('currency', formattedData.currency);
          // JSON string for complex objects like lines
          const linesWithId = formattedData.lines.map(line => ({ ...line, item_id: null }));
          fd.append('lines', JSON.stringify(linesWithId));
          // Append files
          attachments.forEach((f) => fd.append('attachments', f));

          await createMutation.mutateAsync(fd);
        } else {
          // Send JSON when no files
          await createMutation.mutateAsync({
            ...formattedData,
            total_amount: formattedData.amount, // MATCHING SCHEMA
            lines: formattedData.lines.map(line => ({ ...line, item_id: null }))
          });
        }
        alert('Invoice successfully created.');
      }
      navigate('/finance/accounts-receivable');
    } catch (err) {
      console.error('Invoice action error', err);
      // More specific error handling could be implemented here
      alert(`Failed to ${isEditing ? 'update' : 'create'} invoice: ${err.message || 'Unknown error'}`);
    } finally {
      // Use finally block to guarantee state reset regardless of success/fail
      setSubmitting(false);
    }
  };

  const handleCancel = useCallback(() => {
    navigate('/finance/accounts-receivable');
  }, [navigate]);


  // --- RENDER LOGIC ---

  if (loading || customersLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="lg" message="Loading invoice data..." />
      </div>
    );
  }

  // Use the form state for button disablement
  const isSubmitting = submitting || createMutation.isLoading;

  return (
    <div className="container mx-auto p-6 min-h-screen">
      <div className="flex justify-between items-center mb-6 border-b pb-4 dark:border-gray-700">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center">
          {isEditing ? (
            <>
              <Edit3 className="w-8 h-8 mr-2 text-blue-500" /> Edit Invoice: {formData.id}
            </>
          ) : (
            <>
              <FilePlus className="w-8 h-8 mr-2 text-green-500" /> Create New Invoice
            </>
          )}
        </h1>
        <Button onClick={handleCancel} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Invoices
        </Button>
      </div>

      <Card className="p-8 shadow-lg dark:bg-gray-800">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-6 border-b pb-2 flex items-center">
          <DollarSign className="w-5 h-5 mr-2 text-teal-500" /> Financial Details
        </h2>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Core Financial/ID Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Input
              label="Invoice ID"
              name="id"
              value={formData.id}
              readOnly={isEditing}
              className={isEditing ? "bg-gray-100 dark:bg-gray-700 cursor-not-allowed" : "cursor-default"}
              helpText={isEditing ? "Invoice ID cannot be changed." : "Will be auto-generated upon creation."}
              disabled={!isEditing}
            />
            <Select
              label="Customer"
              name="customerId" // Use customerId for the Select value
              value={formData.customerId || ''}
              onChange={handleCustomerSelect}
              options={customerOptions}
              error={errors.customerName} // Use customerName error for the field
              required
            />
            <Input
              label="Amount"
              name="amount"
              type="number"
              step="0.01"
              placeholder="e.g., 1500.75"
              value={formData.amount}
              onChange={handleChange}
              error={errors.amount}
              required
            />
            <Select
              label="Currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              options={currencyOptions}
              error={errors.currency}
              required
            />
            <Input
              label="Issue Date"
              name="issueDate"
              type="date"
              value={formData.issueDate}
              onChange={handleChange}
              error={errors.issueDate}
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
          </div>

          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-6 border-b pb-2 flex items-center">
            <Paperclip className="w-5 h-5 mr-2 text-purple-500" /> Status & Supporting Information
          </h2>

          {/* Section 2: Status, Dates, Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              options={invoiceStatusOptions}
              error={errors.status}
              required
            />
            {/* Conditional field for Payment Date - Modernized appearance */}
            <div className={formData.status === 'Paid' ? 'block' : 'opacity-50 pointer-events-none'}>
              <Input
                label="Payment Date"
                name="paymentDate"
                type="date"
                value={formData.paymentDate}
                onChange={handleChange}
                error={errors.paymentDate}
                required={formData.status === 'Paid'}
                disabled={formData.status !== 'Paid'}
              />
            </div>
          </div>

          <Textarea
            label="Description (Service/Product)"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g., Software license renewal, Q3 consulting services..."
            rows="3"
            required
            error={errors.description}
          />

          <Textarea
            label="Notes (Internal Only)"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add any internal notes about this invoice..."
            rows="3"
          />

          {/* Section 3: Attachments - Cleaned up display */}
          <div className="pt-4 border-t dark:border-gray-700">
            <label htmlFor="attachments-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
              Attachments (optional)
            </label>
            <input
              id="attachments-upload"
              type="file"
              multiple
              onChange={handleFileChange}
              className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-300 dark:hover:file:bg-blue-800"
            />
            {attachments && attachments.length > 0 && (
              <ul className="mt-4 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <li className="font-semibold">Attached Files:</li>
                {attachments.map((f, idx) => (
                  <li key={idx} className="flex items-center">
                    <Paperclip className="w-3 h-3 mr-1 text-gray-500" /> {f.name} ({Math.round(f.size / 1024)} KB)
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Section 4: Actions - Fixed button state/logic */}
          <div className="flex justify-end space-x-4 pt-6 border-t dark:border-gray-700">
            <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <LoadingSpinner size="sm" className="mr-2 border-white" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isEditing ? 'Save Changes' : 'Create Invoice'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CustomerInvoiceFormPage;