import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import {Textarea} from '../../../components/ui/Textarea';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Save, X, ArrowLeft, Edit3, CreditCard, User } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

// --- INLINE MOCK DATA FOR LOOKUP PURPOSES (for editing existing credit records) ---
// This data is used directly within this component.
// It DOES NOT save changes to localStorage or any other persistent storage.
// Any data changes made here will NOT persist on page refresh.
const inlineMockCustomerCreditData = [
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
];
// --- END INLINE MOCK DATA ---

const creditStatusOptions = [
  { value: 'Approved', label: 'Approved' },
  { value: 'On Hold', label: 'On Hold' },
  { value: 'Pending Review', label: 'Pending Review' },
  { value: 'Denied', label: 'Denied' },
];

const creditTermOptions = [
  { value: 'Net 7', label: 'Net 7' },
  { value: 'Net 15', label: 'Net 15' },
  { value: 'Net 30', label: 'Net 30' },
  { value: 'Net 45', label: 'Net 45' },
  { value: 'Net 60', label: 'Net 60' },
  { value: 'Due on Receipt', label: 'Due on Receipt' },
];

const CreditFormPage = () => {
  const { id } = useParams(); // Get customer ID from URL for editing
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    id: '',
    customerName: '',
    creditLimit: '',
    outstandingBalance: '', // Typically not editable, but included for completeness
    creditTerm: '',
    lastReviewed: '',
    status: 'Approved', // Default for new, but will be overwritten for edit
    notes: '',
  });
  const [loading, setLoading] = useState(true); // Always load when editing
  const [submitting, setSubmitting] = useState(false); // Submitting state for form submission
  const [errors, setErrors] = useState({}); // Validation errors

  // Effect to load customer credit data when the component mounts or ID changes
  useEffect(() => {
    setLoading(true);
    // Simulate API call to fetch customer credit data by ID from the inline mock data
    setTimeout(() => {
      const customerToEdit = inlineMockCustomerCreditData.find(cust => cust.id === id);

      if (customerToEdit) {
        // Format lastReviewed date to YYYY-MM-DD for input type="date"
        setFormData({
          ...customerToEdit,
          lastReviewed: customerToEdit.lastReviewed ? format(parseISO(customerToEdit.lastReviewed), 'yyyy-MM-dd') : '',
        });
      } else {
        alert('Customer credit record not found in inline mock data!');
        navigate('/finance/credit-management', { replace: true });
      }
      setLoading(false);
    }, 500);
  }, [id, navigate]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for the field being changed
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  }, [errors]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    if (!formData.creditLimit || isNaN(parseFloat(formData.creditLimit)) || parseFloat(formData.creditLimit) <= 0) {
      newErrors.creditLimit = 'Credit Limit must be a positive number.';
    }
    if (!formData.creditTerm) {
      newErrors.creditTerm = 'Credit Term is required.';
    }
    if (!formData.status) {
      newErrors.status = 'Status is required.';
    }
    if (!formData.lastReviewed) {
      newErrors.lastReviewed = 'Last Reviewed Date is required.';
    } else if (!isValid(parseISO(formData.lastReviewed))) {
      newErrors.lastReviewed = 'Invalid Last Reviewed Date.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const isValidForm = validateForm();
    if (!isValidForm) {
      setSubmitting(false);
      return;
    }

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // In a real application, you would send formData to your backend API here.
    // For inline mock data, this "save" is purely for demonstration and does not persist.
    const message = `Credit details for ${formData.customerName} (ID: ${formData.id}) updated successfully! (Note: This change is temporary for inline mock data)`;

    setSubmitting(false);
    alert(message);
    navigate('/finance/credit-management'); // Navigate back to the list page
  };

  const handleCancel = useCallback(() => {
    navigate('/finance/credit-management');
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // If customer credit data was not found (and navigate hasn't redirected yet)
  if (!formData.id && !loading) {
      return (
          <div className="container mx-auto p-6 text-center text-gray-500 dark:text-gray-400">
              <p className="text-lg">Customer credit data not found.</p>
              <Button onClick={() => navigate('/finance/credit-management')} className="mt-4">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to Credit Management
              </Button>
          </div>
      );
  }


  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Edit3 className="w-8 h-8 mr-2 text-yellow-600" /> Edit Credit: {formData.customerName}
        </h1>
        <Button onClick={handleCancel} variant="secondary">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Credit Management
        </Button>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2" /> Credit Details
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Customer ID and Name are typically not editable on this form */}
            <Input
              label="Customer ID"
              name="id"
              value={formData.id}
              readOnly
              className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
              helpText="Customer ID cannot be changed."
              disabled
            />
            <Input
              label="Customer Name"
              name="customerName"
              value={formData.customerName}
              readOnly
              className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
              helpText="Customer Name cannot be changed here."
              disabled
            />
            <Input
              label="Outstanding Balance"
              name="outstandingBalance"
              type="number"
              step="0.01"
              value={formData.outstandingBalance}
              readOnly // Balance is derived from AR, not directly set here
              className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
              helpText="Current balance owed by the customer."
              disabled
            />

            <Input
              label="Credit Limit"
              name="creditLimit"
              type="number"
              step="0.01"
              value={formData.creditLimit}
              onChange={handleChange}
              error={errors.creditLimit}
              required
            />
            <Select
              label="Credit Term"
              name="creditTerm"
              value={formData.creditTerm}
              onChange={handleChange}
              options={creditTermOptions}
              error={errors.creditTerm}
              required
            />
            <Select
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              options={creditStatusOptions}
              error={errors.status}
              required
            />
            <Input
              label="Last Reviewed Date"
              name="lastReviewed"
              type="date"
              value={formData.lastReviewed}
              onChange={handleChange}
              error={errors.lastReviewed}
              required
            />
          </div>
          <Textarea
            label="Notes (Optional)"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add any internal notes about this customer's credit status..."
            rows="3"
            className="col-span-full"
          />

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="secondary" onClick={handleCancel} disabled={submitting}>
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <LoadingSpinner size="sm" className="mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreditFormPage;