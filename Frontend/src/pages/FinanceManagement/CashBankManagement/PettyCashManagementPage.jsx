import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Receipt, PlusCircle, RefreshCw, XCircle, CheckCircle, HandCoins } from 'lucide-react';
import { format } from 'date-fns';

// --- INLINE MOCK DATA ---
const ORIGINAL_FUND_AMOUNT = 500;
const categories = [
  { value: 'Office Supplies', label: 'Office Supplies' },
  { value: 'Meals & Entertainment', label: 'Meals & Entertainment' },
  { value: 'Transportation', label: 'Transportation' },
  { value: 'Postage', label: 'Postage' },
  { value: 'Miscellaneous', label: 'Miscellaneous' },
];

const initialTransactions = [
  { id: '1', date: new Date('2025-10-25'), description: 'Staples - pens and paper', amount: 25.50, category: 'Office Supplies', status: 'Reimbursed' },
  { id: '2', date: new Date('2025-10-26'), description: 'Lunch with a client', amount: 45.00, category: 'Meals & Entertainment', status: 'Reimbursed' },
  { id: '3', date: new Date('2025-10-27'), description: 'Taxi to the airport', amount: 32.75, category: 'Transportation', status: 'Pending' },
];

// --- END INLINE MOCK DATA ---

const PettyCashManagementPage = () => {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [newTransaction, setNewTransaction] = useState({
    description: '',
    amount: '',
    category: '',
  });
  const [loading, setLoading] = useState(false);

  // Calculate current balance based on transactions
  const currentBalance = useMemo(() => {
    const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    return ORIGINAL_FUND_AMOUNT - totalSpent;
  }, [transactions]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setNewTransaction(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleAddTransaction = useCallback((e) => {
    e.preventDefault();
    if (!newTransaction.description || !newTransaction.amount || !newTransaction.category) {
      alert("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const transactionToAdd = {
        id: Date.now().toString(),
        date: new Date(),
        description: newTransaction.description,
        amount: parseFloat(newTransaction.amount),
        category: newTransaction.category,
        status: 'Pending',
      };
      setTransactions(prev => [...prev, transactionToAdd]);
      setNewTransaction({ description: '', amount: '', category: '' });
      setLoading(false);
    }, 500);
  }, [newTransaction]);

  const handleReplenish = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      // Create a replenishment transaction entry
      const replenishmentTx = {
        id: Date.now().toString(),
        date: new Date(),
        description: `Fund Replenishment`,
        amount: ORIGINAL_FUND_AMOUNT - currentBalance,
        category: 'Replenishment',
        status: 'Reimbursed',
      };
      const reimbursedTransactions = transactions.map(tx => ({ ...tx, status: 'Reimbursed' }));
      setTransactions([...reimbursedTransactions, replenishmentTx]);
      setLoading(false);
    }, 1000);
  }, [transactions, currentBalance]);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <HandCoins className="w-8 h-8 mr-2 text-lime-600" />
          Petty Cash Management
        </h1>
        <Button onClick={handleReplenish} disabled={loading || currentBalance === ORIGINAL_FUND_AMOUNT}>
          {loading ? (
            <LoadingSpinner size="sm" className="mr-2" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          {loading ? 'Replenishing...' : `Replenish Fund (${formatCurrency(ORIGINAL_FUND_AMOUNT - currentBalance)})`}
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Current Petty Cash Balance</span>
            <div className={`text-4xl font-extrabold mt-2 ${currentBalance < ORIGINAL_FUND_AMOUNT * 0.2 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
              {formatCurrency(currentBalance)}
            </div>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-sm text-gray-500 dark:text-gray-400">Original Fund Amount</span>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">{formatCurrency(ORIGINAL_FUND_AMOUNT)}</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <PlusCircle className="w-5 h-5 mr-2" /> Add New Transaction
        </h2>
        <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <Input
            label="Description"
            name="description"
            value={newTransaction.description}
            onChange={handleInputChange}
            placeholder="e.g., Coffee & client meeting"
          />
          <Input
            label="Amount ($)"
            name="amount"
            type="number"
            value={newTransaction.amount}
            onChange={handleInputChange}
            placeholder="0.00"
            min="0"
            step="0.01"
          />
          <Select
            label="Category"
            name="category"
            value={newTransaction.category}
            onChange={handleInputChange}
            options={[{ value: '', label: 'Select a category' }, ...categories]}
          />
          <Button type="submit" disabled={loading || !newTransaction.description || !newTransaction.amount || !newTransaction.category}>
            {loading ? <LoadingSpinner size="sm" className="mr-2" /> : <Receipt className="w-4 h-4 mr-2" />}
            Add Transaction
          </Button>
        </form>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <Receipt className="w-5 h-5 mr-2" />
          Transaction Log
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {transactions.sort((a,b) => b.date - a.date).map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {format(tx.date, 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                    {tx.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {tx.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-500 dark:text-red-400 font-medium">
                    ({formatCurrency(tx.amount)})
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    {tx.status === 'Reimbursed' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                        <CheckCircle className="w-3 h-3 mr-1" /> Reimbursed
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                        <XCircle className="w-3 h-3 mr-1" /> Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default PettyCashManagementPage;