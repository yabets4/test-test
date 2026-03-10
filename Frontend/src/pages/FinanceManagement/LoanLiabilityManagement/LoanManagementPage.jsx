import React, { useState, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import ModalWithForm from '../../../components/ui/modal';
import {
  PiggyBank, CreditCard, ListOrdered, PlusCircle, CheckCircle, XCircle,
} from 'lucide-react';
import { format, addMonths } from 'date-fns';
import useLoans from '../hooks/useLoans';

const LoanManagementPage = () => {
  const { loansQuery, createLoan, schedule } = useLoans();
  const loans = useMemo(() => {
    const raw = loansQuery.data?.loans ?? [];
    return raw.map((loan) => {
      const startDateValue = loan.startDate || loan.start_date ? new Date(loan.startDate || loan.start_date) : null;
      const nextPaymentRaw = loan.nextPaymentDate || loan.next_payment_date;
      const nextPaymentDate = nextPaymentRaw
        ? new Date(nextPaymentRaw)
        : (startDateValue ? addMonths(startDateValue, 1) : null);

      return {
        id: loan.id,
        name: loan.name,
        lender: loan.lender,
        originalAmount: Number(loan.originalAmount ?? loan.original_amount ?? 0),
        outstandingBalance: Number(loan.outstandingBalance ?? loan.outstanding_balance ?? loan.originalAmount ?? loan.original_amount ?? 0),
        interestRate: Number(loan.interestRate ?? loan.interest_rate ?? 0),
        termInMonths: Number(loan.termInMonths ?? loan.term_in_months ?? 0),
        startDate: startDateValue,
        nextPaymentDate,
        status: loan.status || 'Active',
      };
    });
  }, [loansQuery.data]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [newLoanFormData, setNewLoanFormData] = useState({
    name: '',
    lender: '',
    originalAmount: '',
    interestRate: '',
    termInMonths: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
  });

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const totalOutstandingDebt = useMemo(() => {
    return loans.reduce((sum, loan) => sum + (loan.status === 'Active' ? loan.outstandingBalance : 0), 0);
  }, [loans]);

  const totalMonthlyPayment = useMemo(() => {
    return loans.reduce((sum, loan) => {
      if (loan.status === 'Active' && loan.termInMonths > 0) {
        const monthlyRate = loan.interestRate / 100 / 12;
        const numerator = monthlyRate * Math.pow(1 + monthlyRate, loan.termInMonths);
        const denominator = Math.pow(1 + monthlyRate, loan.termInMonths) - 1;
        const monthlyPayment = denominator !== 0 ? loan.originalAmount * (numerator / denominator) : 0;
        return sum + monthlyPayment;
      }
      return sum;
    }, 0);
  }, [loans]);

  const calculateAmortizationSchedule = useCallback((loan) => {
    const monthlyRate = loan.interestRate / 100 / 12;
    const monthlyPayment = loan.originalAmount *
      (monthlyRate * Math.pow(1 + monthlyRate, loan.termInMonths)) /
      (Math.pow(1 + monthlyRate, loan.termInMonths) - 1);

    const schedule = [];
    let beginningBalance = loan.originalAmount;
    const currentDate = loan.startDate ? new Date(loan.startDate) : new Date();

    for (let i = 1; i <= loan.termInMonths; i++) {
      const interestPayment = beginningBalance * monthlyRate;
      const principalPayment = monthlyPayment - interestPayment;
      const endingBalance = beginningBalance - principalPayment;

      schedule.push({
        paymentNumber: i,
        paymentDate: addMonths(currentDate, i).toISOString().split('T')[0],
        beginningBalance,
        interestPayment,
        principalPayment,
        endingBalance: endingBalance > 0.01 ? endingBalance : 0, // Avoid floating point errors
        status: i < (loan.termInMonths - (loan.outstandingBalance / (monthlyPayment > 0 ? monthlyPayment : 1))) ? 'Paid' : 'Upcoming',
      });
      beginningBalance = endingBalance;
    }

    return schedule;
  }, []);

  const handleViewSchedule = useCallback((loan) => {
    setSelectedLoan(loan);
    setIsModalOpen(true);
    schedule.mutate({ id: loan.id }, {
      onSuccess: (res) => {
        // server returns { schedule }
        // attach schedule to selectedLoan for modal rendering
        setSelectedLoan(prev => ({ ...loan, serverSchedule: res?.schedule || [] }));
      }
    });
  }, [schedule]);

  const handleFormChange = useCallback((e) => {
    const { name, value } = e.target;
    setNewLoanFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleAddLoan = useCallback((e) => {
    e.preventDefault();
    const payload = {
      name: newLoanFormData.name,
      lender: newLoanFormData.lender,
      originalAmount: parseFloat(newLoanFormData.originalAmount),
      interestRate: parseFloat(newLoanFormData.interestRate),
      termInMonths: parseInt(newLoanFormData.termInMonths),
      startDate: newLoanFormData.startDate,
    };
    createLoan.mutate(payload, {
      onSuccess: () => {
        setNewLoanFormData({ name: '', lender: '', originalAmount: '', interestRate: '', termInMonths: '', startDate: format(new Date(), 'yyyy-MM-dd') });
      }
    });
  }, [newLoanFormData, createLoan]);

  const amortizationSchedule = useMemo(() => {
    if (!selectedLoan) return [];
    // Prefer server-provided schedule when available
    return selectedLoan.serverSchedule ? selectedLoan.serverSchedule : calculateAmortizationSchedule(selectedLoan);
  }, [selectedLoan, calculateAmortizationSchedule]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <PiggyBank className="w-8 h-8 mr-2 text-indigo-600" />
          Loan Management
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Financial Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-400">Total Active Loans</span>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
              {loans.filter(l => l.status === 'Active').length}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-400">Total Outstanding Debt</span>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">
              {formatCurrency(totalOutstandingDebt)}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-400">Total Estimated Monthly Payment</span>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">
              {formatCurrency(totalMonthlyPayment)}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
            <ListOrdered className="w-5 h-5 mr-2" /> All Loans
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Loan Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Lender
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Outstanding Balance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Interest Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Next Payment Due
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loans.map((loan) => (
                <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    {loan.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {loan.lender}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(loan.outstandingBalance)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {loan.interestRate}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {loan.nextPaymentDate ? format(loan.nextPaymentDate, 'MMM d, yyyy') : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      loan.status === 'Active'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {loan.status === 'Active' ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Button onClick={() => handleViewSchedule(loan)} variant="secondary" size="sm" disabled={loan.status === 'Paid Off'}>
                      View Schedule
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <PlusCircle className="w-5 h-5 mr-2" /> Add New Loan
        </h2>
        <form onSubmit={handleAddLoan} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Input
            label="Loan Name"
            name="name"
            value={newLoanFormData.name}
            onChange={handleFormChange}
            placeholder="e.g., Equipment Financing"
            required
          />
          <Input
            label="Lender"
            name="lender"
            value={newLoanFormData.lender}
            onChange={handleFormChange}
            placeholder="e.g., Global Bank"
            required
          />
          <Input
            label="Original Amount ($)"
            name="originalAmount"
            type="number"
            value={newLoanFormData.originalAmount}
            onChange={handleFormChange}
            step="0.01"
            min="0"
            required
          />
          <Input
            label="Interest Rate (%)"
            name="interestRate"
            type="number"
            value={newLoanFormData.interestRate}
            onChange={handleFormChange}
            step="0.01"
            min="0"
            required
          />
          <Input
            label="Term (in months)"
            name="termInMonths"
            type="number"
            value={newLoanFormData.termInMonths}
            onChange={handleFormChange}
            min="1"
            required
          />
          <Input
            label="Start Date"
            name="startDate"
            type="date"
            value={newLoanFormData.startDate}
            onChange={handleFormChange}
            required
          />
          <div className="col-span-1 md:col-span-2 lg:col-span-3 flex justify-end">
            <Button type="submit">
              <PlusCircle className="w-4 h-4 mr-2" /> Add Loan
            </Button>
          </div>
        </form>
      </Card>

      {/* Amortization Schedule Modal */}
      <ModalWithForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Amortization Schedule for ${selectedLoan?.name}`}>
        {selectedLoan && (
          <div className="overflow-x-auto max-h-96">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Pmt #
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Beginning Balance
                  </th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Principal
                  </th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Interest
                  </th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Ending Balance
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {amortizationSchedule.map(payment => (
                  <tr key={payment.paymentNumber}>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400">
                      {payment.paymentNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-gray-100">
                      {format(new Date(payment.paymentDate), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-gray-700 dark:text-gray-300">
                      {formatCurrency(payment.beginningBalance)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-green-600 dark:text-green-400">
                      {formatCurrency(payment.principalPayment)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-red-600 dark:text-red-400">
                      {formatCurrency(payment.interestPayment)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 dark:text-gray-100">
                      {formatCurrency(payment.endingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ModalWithForm>
    </div>
  );
};

export default LoanManagementPage;