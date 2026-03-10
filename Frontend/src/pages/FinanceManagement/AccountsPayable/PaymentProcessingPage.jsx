import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import {Textarea} from '../../../components/ui/Textarea';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  DollarSign, Calendar, CreditCard, ReceiptText, NotebookPen, ArrowLeft, Save, X, Info
} from 'lucide-react';
import { format, parseISO, isValid, isFuture, isPast } from 'date-fns';
import useAp from '../hooks/useAp';

// We'll fetch invoices via the `useAp` hook (fetchById)

const paymentMethodOptions = [
  { value: '', label: 'Select Payment Method' },
  { value: 'Bank Transfer', label: 'Bank Transfer' },
  { value: 'Check', label: 'Check' },
  { value: 'Credit Card', label: 'Credit Card' },
  { value: 'ACH', label: 'ACH (Automated Clearing House)' },
  { value: 'Cash', label: 'Cash' },
  { value: 'Other', label: 'Other' },
];

const PaymentProcessingPage = () => {
  const { id } = useParams(); // Get invoice ID from URL
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentData, setPaymentData] = useState({
    paymentDate: format(new Date(), 'yyyy-MM-dd'),
    amountPaid: 0,
    paymentMethod: '',
    transactionId: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const { fetchById } = useAp();

  // Fetch invoice details from API via hook
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const foundInvoice = await fetchById(id);
        if (!mounted) return;
        if (foundInvoice) {
          setInvoice(foundInvoice);
          setPaymentData(prev => ({ ...prev, amountPaid: Number(foundInvoice.balanceDue) || 0 }));
        } else {
          alert('Invoice not found!');
          navigate('/finance/accounts-payable', { replace: true });
        }
      } catch (err) {
        console.error('Failed to load invoice', err);
        alert('Failed to load invoice');
        navigate('/finance/accounts-payable', { replace: true });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (id) load();
    else {
      setLoading(false);
      navigate('/finance/accounts-payable', { replace: true });
    }

    return () => { mounted = false; };
  }, [id, fetchById, navigate]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  }, [errors]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    const { paymentDate, amountPaid, paymentMethod } = paymentData;

    if (!paymentDate) {
      newErrors.paymentDate = 'Payment Date is required.';
    } else if (!isValid(parseISO(paymentDate))) {
      newErrors.paymentDate = 'Invalid Payment Date.';
    } else if (isFuture(parseISO(paymentDate))) {
      newErrors.paymentDate = 'Payment Date cannot be in the future.';
    }

    const parsedAmount = parseFloat(amountPaid);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amountPaid = 'Amount Paid must be a positive number.';
    } else if (invoice && parsedAmount > Number(invoice.balanceDue || 0)) {
      newErrors.amountPaid = `Amount cannot exceed balance due (${Number(invoice.balanceDue || 0).toFixed(2)} ${invoice.currency || 'USD'}).`;
    }

    if (!paymentMethod) {
      newErrors.paymentMethod = 'Payment Method is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [paymentData, invoice]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const isValidForm = validateForm();
    if (!isValidForm) {
      setSubmitting(false);
      return;
    }

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Update local UI state (in a real app, call a payment API and refresh data)
    const updatedBalanceDue = parseFloat((Number(invoice.balanceDue || 0) - Number(paymentData.amountPaid || 0)).toFixed(2));
    const newStatus = updatedBalanceDue <= 0 ? 'Paid' : 'Partially Paid';

    const updatedInvoice = {
      ...invoice,
      balanceDue: updatedBalanceDue,
      status: newStatus,
      paymentHistory: [
        ...(invoice.paymentHistory || []),
        {
          id: `PAY${Date.now()}`,
          date: paymentData.paymentDate,
          amount: parseFloat(paymentData.amountPaid),
          currency: invoice.currency,
          method: paymentData.paymentMethod,
          transactionId: paymentData.transactionId,
          notes: paymentData.notes,
          recordedBy: 'Current User',
        }
      ]
    };

    // Update only local state so UI reflects the payment immediately
    setInvoice(updatedInvoice);

    setSubmitting(false);
    alert(`Payment of ${paymentData.amountPaid} ${invoice.currency} recorded successfully for Invoice ${invoice.invoiceNumber}.`);
    navigate(`/finance/accounts-payable/${invoice.id}/details`, { replace: true });
  };

  const handleCancel = useCallback(() => {
    navigate(`/finance/accounts-payable/${id}/details`);
  }, [navigate, id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (!invoice) {
    // This case should ideally be caught by the useEffect's redirection
    return (
      <div className="container mx-auto p-6 text-center text-gray-700 dark:text-gray-300">
        <h2 className="text-2xl font-bold mb-4">Error</h2>
        <p>Could not load invoice details.</p>
        <Button onClick={() => navigate('/finance/accounts-payable')} className="mt-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to AP List
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <DollarSign className="w-8 h-8 mr-2 text-green-600" />
          Record Payment for Invoice
        </h1>
        <Button onClick={handleCancel} variant="secondary">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Invoice
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <Info className="w-5 h-5 mr-2" /> Invoice Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
          <div>
            <p className="font-medium">Invoice Number:</p>
            <p className="font-semibold text-lg">{invoice.invoiceNumber}</p>
          </div>
          <div>
            <p className="font-medium">Vendor:</p>
            <p className="font-semibold text-lg">{invoice.vendorName}</p>
          </div>
          <div>
            <p className="font-medium">Original Amount:</p>
            <p>{Number(invoice.amount || 0).toFixed(2)} {invoice.currency || 'USD'}</p>
          </div>
          <div>
            <p className="font-medium">Current Balance Due:</p>
            <p className="text-xl font-bold text-red-600">
              {Number(invoice.balanceDue || 0).toFixed(2)} {invoice.currency || 'USD'}
            </p>
          </div>
          <div>
            <p className="font-medium">Status:</p>
            <span className={`px-2 py-1 text-sm font-medium rounded-full ${
                invoice.status === 'Paid' ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' :
                invoice.status === 'Partially Paid' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100' :
                'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100'
            }`}>
              {invoice.status}
            </span>
          </div>
        </div>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2" /> Payment Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Payment Date"
              name="paymentDate"
              type="date"
              value={paymentData.paymentDate}
              onChange={handleChange}
              error={errors.paymentDate}
              required
            />
              <Input
              label="Amount Paid"
              name="amountPaid"
              type="number"
              step="0.01"
              value={paymentData.amountPaid}
              onChange={handleChange}
              error={errors.amountPaid}
              required
              max={Number(invoice.balanceDue || 0)} // HTML5 max attribute
            />
            <Select
              label="Payment Method"
              name="paymentMethod"
              value={paymentData.paymentMethod}
              onChange={handleChange}
              options={paymentMethodOptions}
              error={errors.paymentMethod}
              required
            />
            <Input
              label="Transaction ID / Reference"
              name="transactionId"
              value={paymentData.transactionId}
              onChange={handleChange}
              placeholder="e.g., Check #123, Bank Ref ABC"
            />
          </div>
          <Textarea
            label="Payment Notes (Optional)"
            name="notes"
            value={paymentData.notes}
            onChange={handleChange}
            placeholder="Add any specific notes about this payment"
            rows="3"
            className="mt-4"
          />
        </Card>

        <div className="flex justify-end space-x-4">
          <Button type="button" variant="secondary" onClick={handleCancel}>
            <X className="w-4 h-4 mr-2" /> Cancel
          </Button>
          <Button type="submit" disabled={submitting || invoice.balanceDue <= 0}>
            {submitting ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Record Payment
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PaymentProcessingPage;