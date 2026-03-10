import { useState, useMemo, useContext } from 'react';
import { PortalContext } from './PortalProvider';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { ReceiptText, Download, CreditCard } from 'lucide-react';
import PaymentEntryForm from './PaymentEntryForm.jsx';
import PaymentTrackingPage from './PaymentTrackingPage.jsx';

const InvoicesPaymentsPage = () => {
  const { invoices, quotations, makePayment } = useContext(PortalContext);
  const [activeTab, setActiveTab] = useState('invoices'); // 'invoices' | 'quotations' | 'analysis'
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'payment'
  const [language, setLanguage] = useState('English');

  const displayInvoices = useMemo(() => {
    return invoices.map(inv => ({
      ...inv,
      remainingBalance: inv.totalAmount - inv.payments.reduce((sum, p) => sum + p.amount, 0),
    }));
  }, [invoices]);

  const analysisData = useMemo(() => {
    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + inv.payments.reduce((pSum, p) => pSum + p.amount, 0), 0);
    const outstandingBalance = totalInvoiced - totalPaid;
    const paymentsHistory = invoices.flatMap(inv => inv.payments.map(p => ({
      date: p.date,
      id: p.id,
      invoice: inv.id,
      amount: p.amount,
      method: p.method,
      reference: p.reference,
      status: p.status,
      notes: p.notes,
    })));

    return {
      summary: {
        totalInvoiced: totalInvoiced,
        totalPaid: totalPaid,
        outstandingBalance: outstandingBalance,
        overdueAmount: invoices.filter(inv => inv.status === 'Overdue').reduce((sum, inv) => sum + inv.totalAmount - inv.payments.reduce((pSum, p) => pSum + p.amount, 0), 0),
        lastPaymentDate: paymentsHistory.length > 0 ? paymentsHistory.sort((a, b) => new Date(b.date) - new Date(a.date))[0].date : 'N/A',
        creditLimit: null,
        paymentMethods: [...new Set(paymentsHistory.map(p => p.method))],
      },
      payments: paymentsHistory,
      milestones: invoices.map(inv => ({
        title: `Invoice ${inv.id}`,
        amount: inv.totalAmount,
        dueDate: inv.dueDate,
        status: inv.status === 'Paid' ? 'Paid' : 'Pending',
      })),
    };
  }, [invoices]);

  const getStatusClass = (status) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100';
      case 'Overdue': return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
      case 'Approved': return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
    }
  };

  // Handle payment form submission
  const handlePaymentSubmit = async (data) => {
    await makePayment(
      selectedInvoice.id,
      parseFloat(data.amount),
      data.method
    );
    setView('list');
    setSelectedInvoice(null);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
        <ReceiptText className="w-8 h-8 mr-2 text-blue-600" /> Invoices & Payments
      </h1>

      {view === 'list' && (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex border-b border-gray-200 dark:border-gray-700">
              <button
                className={`py-2 px-4 text-lg font-medium ${activeTab === 'invoices' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                onClick={() => setActiveTab('invoices')}
              >
                Invoices
              </button>
              <button
                className={`py-2 px-4 text-lg font-medium ${activeTab === 'quotations' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                onClick={() => setActiveTab('quotations')}
              >
                Quotations
              </button>
              <button
                className={`py-2 px-4 text-lg font-medium ${activeTab === 'analysis' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                onClick={() => setActiveTab('analysis')}
              >
                Analysis
              </button>
            </div>
            <div className="flex space-x-2">
			  <Button variant="secondary" size="sm" onClick={() => setLanguage('Amharic')}>Amharic</Button>
			  <Button variant="secondary" size="sm" onClick={() => setLanguage('English')}>English</Button>
			  <Button variant="secondary" size="sm" onClick={() => setLanguage('Afan Oromo')}>Afan Oromo</Button>
            </div>
          </div>

          {activeTab === 'invoices' && (
            <div className="overflow-x-auto">
              {displayInvoices.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">No invoices found.</p>
              ) : (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Issued</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remaining</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {displayInvoices.map(invoice => (
                      <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">{invoice.id}</td>
                        <td className="px-6 py-4 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                          {invoice.orderId || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">{invoice.dateIssued}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{invoice.totalAmount.toFixed(2)} {invoice.currency}</td>
                        <td className={`px-6 py-4 text-sm font-semibold ${invoice.remainingBalance > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                          {invoice.remainingBalance.toFixed(2)} {invoice.currency}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${getStatusClass(invoice.status)}`}>
                            {invoice.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-sm font-medium">
                          <div className="flex space-x-2">
                            <Button size="sm" variant="info" onClick={() => alert(`Downloading Invoice ${invoice.id} in ${language}`)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            {invoice.remainingBalance > 0 && (
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => {
                                  setSelectedInvoice(invoice);
                                  setView('payment');
                                }}
                              >
                                <CreditCard className="w-4 h-4" /> Pay
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'quotations' && (
            <div className="overflow-x-auto">
              {quotations.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">No quotations found.</p>
              ) : (
                <p className="text-gray-500">Quotation table goes here...</p>
              )}
            </div>
          )}
          
          {activeTab === 'analysis' && (
            <PaymentTrackingPage
              mockSummary={analysisData.summary}
              mockPayments={analysisData.payments}
              mockMilestones={analysisData.milestones}
            />
          )}
        </Card>
      )}

      {view === 'payment' && selectedInvoice && (
        <div className="mt-6">
          <Button
            variant="secondary"
            size="sm"
            className="mb-4"
            onClick={() => {
              setView('list');
              setSelectedInvoice(null);
            }}
          >
            ← Back to Invoices
          </Button>
          <PaymentEntryForm onSubmit={handlePaymentSubmit} />
        </div>
      )}
    </div>
  );
};

export default InvoicesPaymentsPage;