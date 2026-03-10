import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { ArrowLeft, Printer, Download, IdCard, ReceiptText, CalendarDays, DollarSign, User, FileText, Banknote } from 'lucide-react';
import { format, parseISO } from 'date-fns';

// --- INLINE MOCK DATA ---
// This data simulates payment receipts that would typically come from a database.
// No persistence is handled here; refreshing the page will reset to this data.
const inlineMockReceipts = [
  {
    id: 'RCPT001',
    invoiceId: 'INV001',
    customerName: 'Global Corp',
    paymentDate: '2024-06-25',
    amountPaid: 1500.75,
    currency: 'USD',
    paymentMethod: 'Bank Transfer',
    transactionId: 'TXN789012345',
    receivedBy: 'Jane Doe',
    notes: 'Full payment received for Q3 software license.',
    createdAt: '2024-06-25T14:30:00Z',
  },
  {
    id: 'RCPT002',
    invoiceId: 'INV005',
    customerName: 'Delta Dynamics',
    paymentDate: '2024-06-18',
    amountPaid: 750.20,
    currency: 'GBP',
    paymentMethod: 'Credit Card',
    transactionId: 'CC987654321',
    receivedBy: 'John Smith',
    notes: 'Subscription renewal. Card charged automatically.',
    createdAt: '2024-06-18T10:00:00Z',
  },
  {
    id: 'RCPT003',
    invoiceId: 'INV009',
    customerName: 'Lambda LLC',
    paymentDate: '2024-07-01',
    amountPaid: 1000.00, // Partial payment
    currency: 'USD',
    paymentMethod: 'Cheque',
    transactionId: 'CHK654321098',
    receivedBy: 'Jane Doe',
    notes: 'Partial payment received. Remaining balance $800.50.',
    createdAt: '2024-07-01T11:00:00Z',
  },
  {
    id: 'RCPT004',
    invoiceId: 'INV002',
    customerName: 'Alpha Innovations',
    paymentDate: '2024-07-03',
    amountPaid: 2300.00,
    currency: 'USD',
    paymentMethod: 'Bank Transfer',
    transactionId: 'TXN112233445',
    receivedBy: 'John Smith',
    notes: 'Full payment for consulting services.',
    createdAt: '2024-07-03T09:45:00Z',
  },
];
// --- END INLINE MOCK DATA ---

const PaymentReceiptPage = () => {
  const { id } = useParams(); // Get receipt ID from URL
  const navigate = useNavigate();

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // Simulate API call to fetch receipt data based on ID
    setTimeout(() => {
      const foundReceipt = inlineMockReceipts.find(r => r.id === id);
      if (foundReceipt) {
        setReceipt(foundReceipt);
      } else {
        alert('Payment Receipt not found!');
        navigate('/finance/accounts-receivable'); // Redirect to AR list if not found
      }
      setLoading(false);
    }, 700);
  }, [id, navigate]);

  const handlePrint = () => {
    window.print(); // Simple browser print function
  };

  const handleDownload = () => {
    // In a real application, you would generate a PDF or other file here
    alert('Download functionality would be implemented here!');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="container mx-auto p-6 text-center text-gray-500 dark:text-gray-400">
        <p className="text-lg">Receipt details could not be loaded.</p>
        <Button onClick={() => navigate('/finance/accounts-receivable')} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Accounts Receivable
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <ReceiptText className="w-8 h-8 mr-2 text-blue-600" />
          Payment Receipt: {receipt.id}
        </h1>
        <div className="flex space-x-3">
          <Button onClick={handlePrint} variant="secondary">
            <Printer className="w-4 h-4 mr-2" /> Print
          </Button>
          <Button onClick={handleDownload} variant="secondary">
            <Download className="w-4 h-4 mr-2" /> Download
          </Button>
          <Button onClick={() => navigate('/finance/accounts-receivable')} variant="secondary">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Accounts Receivable
          </Button>
        </div>
      </div>

      <Card className="p-8 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8 text-gray-700 dark:text-gray-300">
          <div className="flex items-center">
            <ReceiptText className="w-5 h-5 mr-3 text-blue-500" />
            <span className="font-semibold mr-2">Receipt ID:</span>
            <span className="text-gray-900 dark:text-gray-100 font-mono">{receipt.id}</span>
          </div>
          <div className="flex items-center">
            <FileText className="w-5 h-5 mr-3 text-purple-500" />
            <span className="font-semibold mr-2">Invoice ID:</span>
            <span className="text-blue-600 hover:underline cursor-pointer" onClick={() => navigate(`/finance/accounts-receivable/${receipt.invoiceId}/details`)}>
              {receipt.invoiceId}
            </span>
          </div>
          <div className="flex items-center">
            <User className="w-5 h-5 mr-3 text-indigo-500" />
            <span className="font-semibold mr-2">Customer Name:</span>
            <span>{receipt.customerName}</span>
          </div>
          <div className="flex items-center">
            <CalendarDays className="w-5 h-5 mr-3 text-green-500" />
            <span className="font-semibold mr-2">Payment Date:</span>
            <span>{format(parseISO(receipt.paymentDate), 'MMM dd, yyyy')}</span>
          </div>
          <div className="flex items-center">
            <DollarSign className="w-5 h-5 mr-3 text-emerald-500" />
            <span className="font-semibold mr-2">Amount Paid:</span>
            <span className="text-xl font-bold text-green-700 dark:text-green-300">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: receipt.currency }).format(receipt.amountPaid)}
            </span>
          </div>
          <div className="flex items-center">
            <Banknote className="w-5 h-5 mr-3 text-orange-500" />
            <span className="font-semibold mr-2">Payment Method:</span>
            <span>{receipt.paymentMethod}</span>
          </div>
          {receipt.transactionId && (
            <div className="flex items-center">
              <span className="font-semibold "><IdCard className="w-5 h-5 text-orange-500" /> Transaction ID:</span>
              <span>{receipt.transactionId}</span>
            </div>
          )}
          <div className="flex items-center">
            <User className="w-5 h-5 mr-3 text-gray-500" />
            <span className="font-semibold mr-2">Received By:</span>
            <span>{receipt.receivedBy}</span>
          </div>
          <div className="flex items-center col-span-1 md:col-span-2">
            <CalendarDays className="w-5 h-5 mr-3 text-cyan-500" />
            <span className="font-semibold mr-2">Recorded On:</span>
            <span>{format(parseISO(receipt.createdAt), 'MMM dd, yyyy HH:mm')}</span>
          </div>
        </div>

        {receipt.notes && (
          <>
            <hr className="my-6 border-gray-200 dark:border-gray-700" />
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Notes:</h3>
              <p className="text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-3 rounded-md italic">
                {receipt.notes}
              </p>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default PaymentReceiptPage;