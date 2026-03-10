// PayrollIntegrationPage.jsx
import React, { useState, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table'; // Correct import path for the new Table component
import {
  FileText, LayoutDashboard, CheckCircle, RefreshCw, Table as TableIcon,
} from 'lucide-react';
import { format } from 'date-fns';
import usePayroll from '../hooks/usePayroll';

const PayrollIntegrationPage = () => {
  const { summaryQuery, historyQuery, postPayroll } = usePayroll();
  const [postingStatus, setPostingStatus] = useState('idle');

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const summary = summaryQuery.data || {};
  const history = historyQuery.data || [];

  const totalPayrollCost = useMemo(() => {
    return Number(summary.grossPay || 0) + Number(summary.employerTaxes || 0);
  }, [summary.grossPay, summary.employerTaxes]);

  const journalEntries = useMemo(() => {
    const entries = [];
    // DEBITS
    entries.push({
      account: 'Payroll Expense',
      description: 'Gross pay and employer taxes',
      debit: totalPayrollCost,
      credit: 0,
    });
    
    // CREDITS
    entries.push({
      account: 'Cash',
      description: 'Net pay to employees',
      debit: 0,
      credit: Number(summary.netPay || 0),
    });
    entries.push({
      account: 'Payroll Taxes Payable (Employee)',
      description: 'Federal, State, and other taxes withheld',
      debit: 0,
      credit: Number(summary.employeeTaxes || 0),
    });
    entries.push({
      account: 'Employer Taxes Payable',
      description: 'Employer contributions',
      debit: 0,
      credit: Number(summary.employerTaxes || 0),
    });

    return entries;
  }, [summary.netPay, summary.employeeTaxes, summary.employerTaxes, totalPayrollCost]);

  const handlePostToGL = useCallback(() => {
    if (!summary.payPeriod) {
      setPostingStatus('idle');
      return;
    }
    setPostingStatus('posting');
    postPayroll.mutate(
      {
        payPeriod: summary.payPeriod,
        totalCost: totalPayrollCost,
        postingDate: format(new Date(), 'yyyy-MM-dd'),
        grossPay: Number(summary.grossPay || 0),
        netPay: Number(summary.netPay || 0),
        employeeTaxes: Number(summary.employeeTaxes || 0),
        employerTaxes: Number(summary.employerTaxes || 0),
      },
      {
        onSuccess: () => setPostingStatus('success'),
        onError: () => setPostingStatus('idle'),
      }
    );
  }, [postPayroll, summary.payPeriod, summary.grossPay, summary.netPay, summary.employeeTaxes, summary.employerTaxes, totalPayrollCost]);

  // Define columns for the Journal Entry Preview table
  const journalEntryColumns = [
    { header: 'Account', accessor: 'account', cellClassName: 'font-medium text-gray-900 dark:text-gray-100' },
    { header: 'Description', accessor: 'description', cellClassName: 'text-gray-700 dark:text-gray-300' },
    {
      header: 'Debit',
      accessor: 'debit',
      headerClassName: 'text-right',
      cellClassName: 'text-right font-bold text-gray-900 dark:text-gray-100',
      render: (row) => row.debit > 0 ? formatCurrency(row.debit) : '',
    },
    {
      header: 'Credit',
      accessor: 'credit',
      headerClassName: 'text-right',
      cellClassName: 'text-right font-bold text-gray-900 dark:text-gray-100',
      render: (row) => row.credit > 0 ? formatCurrency(row.credit) : '',
    },
  ];

  // Define columns for the Posting History table
  const postingHistoryColumns = [
    { header: 'Pay Period', accessor: 'payPeriod', cellClassName: 'font-medium text-gray-900 dark:text-gray-100' },
    { 
      header: 'Total Payroll Cost', 
      accessor: 'totalCost', 
      headerClassName: 'text-right',
      cellClassName: 'text-right text-indigo-600 dark:text-indigo-400 font-bold',
      render: (row) => formatCurrency(row.totalCost)
    },
    { 
      header: 'Posting Date', 
      accessor: 'postingDate', 
      cellClassName: 'text-gray-700 dark:text-gray-300',
      render: (row) => row.postingDate ? format(new Date(row.postingDate), 'MMM d, yyyy') : 'N/A'
    },
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <FileText className="w-8 h-8 mr-2 text-rose-600" />
          Payroll Integration
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <LayoutDashboard className="w-5 h-5 mr-2" /> Current Payroll Run Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col">
            <span className="text-sm text-gray-500 dark:text-gray-400">Pay Period</span>
            <span className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">
              {summary.payPeriod || 'Not set'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500 dark:text-gray-400">Total Payroll Cost</span>
            <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
              {formatCurrency(totalPayrollCost)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500 dark:text-gray-400">Gross Pay</span>
            <span className="text-lg text-gray-900 dark:text-gray-100 mt-1">
              {formatCurrency(Number(summary.grossPay || 0))}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500 dark:text-gray-400">Net Pay</span>
            <span className="text-lg text-gray-900 dark:text-gray-100 mt-1">
              {formatCurrency(Number(summary.netPay || 0))}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500 dark:text-gray-400">Employee Tax Withholding</span>
            <span className="text-lg text-gray-900 dark:text-gray-100 mt-1">
              {formatCurrency(Number(summary.employeeTaxes || 0))}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500 dark:text-gray-400">Employer Tax Contributions</span>
            <span className="text-lg text-gray-900 dark:text-gray-100 mt-1">
              {formatCurrency(Number(summary.employerTaxes || 0))}
            </span>
          </div>
        </div>
      </Card>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <TableIcon className="w-5 h-5 mr-2" /> General Ledger Journal Entry Preview
        </h2>
        <Table columns={journalEntryColumns} data={journalEntries} />
        {/* Manually add the total row as it's a specific footer */}
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <tfoot className="bg-gray-100 dark:bg-gray-700 font-bold">
              <tr>
                <td colSpan="2" className="px-6 py-3 text-right text-sm text-gray-900 dark:text-gray-100">
                  Total
                </td>
                <td className="px-6 py-3 text-right text-sm text-green-600 dark:text-green-400">
                  {formatCurrency(journalEntries.reduce((sum, e) => sum + e.debit, 0))}
                </td>
                <td className="px-6 py-3 text-right text-sm text-green-600 dark:text-green-400">
                  {formatCurrency(journalEntries.reduce((sum, e) => sum + e.credit, 0))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <div className="flex justify-end mb-6">
        <Button onClick={handlePostToGL} disabled={postingStatus === 'posting' || postingStatus === 'success'}>
          {postingStatus === 'posting' ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" /> Posting...
            </>
          ) : postingStatus === 'success' ? (
            <>
              <CheckCircle className="w-4 h-4 mr-2" /> Posted Successfully!
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" /> Post to General Ledger
            </>
          )}
        </Button>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <TableIcon className="w-5 h-5 mr-2" /> Posting History
        </h2>
        <Table columns={postingHistoryColumns} data={history} />
      </Card>
    </div>
  );
};

export default PayrollIntegrationPage;
