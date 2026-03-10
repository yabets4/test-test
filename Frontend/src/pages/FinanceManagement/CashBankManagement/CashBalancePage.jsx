import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Wallet, Landmark, Banknote, RefreshCw, Search, ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';

// --- INLINE MOCK DATA ---
const initialAccountsData = [
  {
    id: 'acct-1',
    accountName: 'Primary Corporate Checking',
    bankName: 'First National Bank',
    accountType: 'Checking',
    balance: 875200.55,
    currency: 'USD',
    lastUpdated: new Date(),
  },
  {
    id: 'acct-2',
    accountName: 'Payroll Savings Account',
    bankName: 'First National Bank',
    accountType: 'Savings',
    balance: 150000.00,
    currency: 'USD',
    lastUpdated: new Date(),
  },
  {
    id: 'acct-3',
    accountName: 'Operational Account',
    bankName: 'Global Trust Bank',
    accountType: 'Checking',
    balance: 210500.20,
    currency: 'USD',
    lastUpdated: new Date(),
  },
  {
    id: 'acct-4',
    accountName: 'Petty Cash Fund',
    bankName: 'On-Hand Cash',
    accountType: 'Petty Cash',
    balance: 550.00,
    currency: 'USD',
    lastUpdated: new Date(),
  },
];
// --- END INLINE MOCK DATA ---

const CashBalancePage = () => {
  const [accounts, setAccounts] = useState(initialAccountsData);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate the total balance from all accounts
  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, account) => sum + account.balance, 0);
  }, [accounts]);

  // Filter accounts based on search term
  const filteredAccounts = useMemo(() => {
    if (!searchTerm) {
      return accounts;
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    return accounts.filter(account =>
      account.accountName.toLowerCase().includes(lowercasedTerm) ||
      account.bankName.toLowerCase().includes(lowercasedTerm) ||
      account.accountType.toLowerCase().includes(lowercasedTerm)
    );
  }, [accounts, searchTerm]);

  // Function to simulate refreshing balances
  const handleRefresh = useCallback(() => {
    setLoading(true);
    // Simulate a network request delay
    setTimeout(() => {
      // Simulate slight, random changes to balances
      const updatedAccounts = accounts.map(account => ({
        ...account,
        balance: account.balance + (Math.random() * 1000 - 500),
        lastUpdated: new Date(),
      }));
      setAccounts(updatedAccounts);
      setLoading(false);
    }, 1000);
  }, [accounts]);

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
          <Wallet className="w-8 h-8 mr-2 text-indigo-600" />
          Cash & Bank Balances
        </h1>
        <Button onClick={handleRefresh} disabled={loading}>
          {loading ? (
            <LoadingSpinner size="sm" className="mr-2" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          {loading ? 'Refreshing...' : 'Refresh Balances'}
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Available Cash & Bank Balance</span>
            <div className="text-4xl font-extrabold text-green-600 dark:text-green-400 mt-2">
              {formatCurrency(totalBalance)}
            </div>
          </div>
          <Landmark className="w-12 h-12 text-gray-300 dark:text-gray-600" />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
            <Banknote className="w-5 h-5 mr-2" />
            Account Details
          </h2>
          <Input
            type="text"
            placeholder="Search accounts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-auto flex-grow max-w-sm"
            icon={<Search className="h-4 w-4" />}
          />
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <LoadingSpinner />
          </div>
        ) : filteredAccounts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Account Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Bank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Balance
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Last Updated
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredAccounts.map((account) => (
                  <tr key={account.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {account.accountName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {account.bankName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {account.accountType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600 dark:text-green-400 font-bold">
                      {formatCurrency(account.balance)} {account.currency}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500 dark:text-gray-400">
                      {format(account.lastUpdated, 'MMM d, yyyy h:mm a')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No accounts found matching your search.</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default CashBalancePage;