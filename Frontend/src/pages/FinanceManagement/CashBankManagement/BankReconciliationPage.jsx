import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Link, CheckCircle, XCircle, Banknote, Landmark, Wallet,
  HandCoins,
} from 'lucide-react';
import { format } from 'date-fns';
import useReconciliation from '../hooks/useReconciliation';

const BankReconciliationPage = () => {
  const { reconciliationData, matchTransaction } = useReconciliation();

  const [selectedInternal, setSelectedInternal] = useState(null);
  const [selectedBank, setSelectedBank] = useState(null);

  const internalTransactions = reconciliationData?.data?.internalTransactions || [];
  const bankTransactions = reconciliationData?.data?.bankTransactions || [];
  const summary = reconciliationData?.data?.summary || { initialBalance: 0, bankStatementEndingBalance: 0 };

  const initialBalance = summary.initialBalance;
  const bankStatementEndingBalance = summary.bankStatementEndingBalance;

  const handleMatch = useCallback(() => {
    if (selectedInternal && selectedBank) {
      matchTransaction.mutate({
        internal_id: selectedInternal.id,
        bank_transaction_id: selectedBank.id
      }, {
        onSuccess: () => {
          setSelectedInternal(null);
          setSelectedBank(null);
        }
      });
    }
  }, [selectedInternal, selectedBank, matchTransaction]);

  const handleUnmatchedItem = useCallback((transaction, listType) => {
    // Stub for adjustment feature
    // TODO: Open modal to call createAdjustment
    console.log("Handle unmatched:", transaction);
  }, []);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const formatLedgerBalance = (balance, type) => {
    return type === 'debit' ? `(${formatCurrency(balance)})` : formatCurrency(balance);
  };

  const internalRunningBalance = useMemo(() => {
    const totalDebits = internalTransactions
      .filter(t => t.type === 'debit' && t.status !== 'matched')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalCredits = internalTransactions
      .filter(t => t.type === 'credit' && t.status !== 'matched')
      .reduce((sum, t) => sum + t.amount, 0);
    return initialBalance - totalDebits + totalCredits;
  }, [internalTransactions, initialBalance]);

  const bankRunningBalance = useMemo(() => {
    const totalDebits = bankTransactions
      .filter(t => t.type === 'debit' && t.status !== 'matched')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalCredits = bankTransactions
      .filter(t => t.type === 'credit' && t.status !== 'matched')
      .reduce((sum, t) => sum + t.amount, 0);
    return bankStatementEndingBalance - totalCredits + totalDebits;
  }, [bankTransactions, bankStatementEndingBalance]);

  const reconciliationStatus = Math.abs(internalRunningBalance - bankRunningBalance) < 0.01 ? 'complete' : 'incomplete';
  const loading = reconciliationData.isLoading || matchTransaction.isLoading;

  if (reconciliationData.isLoading) {
    return <div className="flex h-screen items-center justify-center"><LoadingSpinner /></div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Link className="w-8 h-8 mr-2 text-cyan-600" />
          Bank Reconciliation
        </h1>
        {reconciliationStatus === 'complete' && (
          <div className="flex items-center space-x-2 p-3 rounded-lg bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-200 font-medium">
            <CheckCircle className="w-5 h-5" />
            <span>Reconciliation Complete!</span>
          </div>
        )}
      </div>

      <Card className="p-6 mb-6">
        {/* Summary Card Content Same as before but utilizing new vars */}
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <Wallet className="w-5 h-5 mr-2" /> Reconciliation Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-300">Initial Ledger Balance</span>
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {formatCurrency(initialBalance)}
            </span>
          </div>
          <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-300">Ending Bank Statement Balance</span>
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {formatCurrency(bankStatementEndingBalance)}
            </span>
          </div>
          {/* Running balances */}
          <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-300">Adjusted Ledger Balance</span>
            <span className={`text-2xl font-bold ${reconciliationStatus === 'complete' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {formatCurrency(internalRunningBalance)}
            </span>
          </div>
          <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-300">Adjusted Bank Balance</span>
            <span className={`text-2xl font-bold ${reconciliationStatus === 'complete' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {formatCurrency(bankRunningBalance)}
            </span>
          </div>
        </div>
      </Card>

      <div className="flex flex-col md:flex-row gap-6 mb-6">
        {/* Internal Transactions */}
        <Card className="p-4 flex-1">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <Banknote className="w-5 h-5 mr-2" /> Internal Ledger
          </h2>
          <ul className="space-y-2 max-h-96 overflow-y-auto">
            {internalTransactions.map((tx) => (
              <li
                key={tx.id}
                onClick={() => tx.status !== 'matched' && setSelectedInternal(tx)}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-colors duration-200 ${tx.status === 'matched'
                    ? 'bg-green-50 dark:bg-green-900 border-green-300 dark:border-green-700 text-gray-400 cursor-default'
                    : selectedInternal?.id === tx.id
                      ? 'bg-indigo-50 dark:bg-indigo-900 border-indigo-400 dark:border-indigo-600'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className={`font-semibold ${tx.status === 'matched' && 'line-through'}`}>{tx.description}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(tx.date), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <div className={`font-bold ${tx.type === 'debit' ? 'text-red-500' : 'text-green-500'}`}>
                    {formatLedgerBalance(tx.amount, tx.type)}
                  </div>
                </div>
                {tx.status === 'matched' && (
                  <div className="text-xs text-green-600 dark:text-green-400 flex items-center mt-1">
                    <CheckCircle className="w-3 h-3 mr-1" /> Reconciled
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>

        {/* Bank Transactions */}
        <Card className="p-4 flex-1">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <Landmark className="w-5 h-5 mr-2" /> Bank Statement
          </h2>
          <ul className="space-y-2 max-h-96 overflow-y-auto">
            {bankTransactions.map((tx) => (
              <li
                key={tx.id}
                onClick={() => tx.status !== 'matched' && setSelectedBank(tx)}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-colors duration-200 ${tx.status === 'matched'
                    ? 'bg-green-50 dark:bg-green-900 border-green-300 dark:border-green-700 text-gray-400 cursor-default'
                    : selectedBank?.id === tx.id
                      ? 'bg-indigo-50 dark:bg-indigo-900 border-indigo-400 dark:border-indigo-600'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className={`font-semibold ${tx.status === 'matched' && 'line-through'}`}>{tx.description}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(tx.date), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <div className={`font-bold ${tx.type === 'debit' ? 'text-red-500' : 'text-green-500'}`}>
                    {formatLedgerBalance(tx.amount, tx.type)}
                  </div>
                </div>
                {tx.status === 'matched' && (
                  <div className="text-xs text-green-600 dark:text-green-400 flex items-center mt-1">
                    <CheckCircle className="w-3 h-3 mr-1" /> Reconciled
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Matching Controls */}
      <div className="flex justify-center my-6">
        <Button onClick={handleMatch} disabled={!selectedInternal || !selectedBank || loading}>
          {loading ? <LoadingSpinner size="sm" className="mr-2" /> : <Link className="w-4 h-4 mr-2" />}
          Match Selected Transactions
        </Button>
      </div>

      {/* Unreconciled Items Section could remain similar, just filtered from main lists */}
    </div>
  );
};

export default BankReconciliationPage;
