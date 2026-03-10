import { useState, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import {
  Wallet, DollarSign, CreditCard, ListOrdered, CheckCircle, XCircle, Filter, PlusCircle,
} from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import useLiabilities from '../hooks/useLiabilities';

const liabilityTypes = [
  { value: 'all', label: 'All Types' },
  { value: 'Accounts Payable', label: 'Accounts Payable' },
  { value: 'Credit Card Debt', label: 'Credit Card Debt' },
  { value: 'Taxes Payable', label: 'Taxes Payable' },
];

const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Current', label: 'Current' },
  { value: 'Overdue', label: 'Overdue' },
  { value: 'Paid', label: 'Paid' },
];
// --- END INLINE MOCK DATA ---

const LiabilityTrackingPage = () => {
  const { liabilitiesQuery, createLiability, markPaid } = useLiabilities();
  const liabilities = useMemo(() => {
    const raw = liabilitiesQuery.data?.liabilities ?? [];
    return raw.map((liab) => {
      const dueRaw = liab.dueDate || liab.due_date;
      const dueDate = dueRaw ? new Date(dueRaw) : null;
      return {
        id: liab.id,
        name: liab.name,
        type: liab.type,
        creditor: liab.creditor,
        amount: Number(liab.amount ?? 0),
        dueDate,
        status: liab.status || 'Current',
      };
    });
  }, [liabilitiesQuery.data]);
  const [newLiabilityFormData, setNewLiabilityFormData] = useState({
    name: '',
    type: '',
    creditor: '',
    amount: '',
    dueDate: '',
  });
  const [filters, setFilters] = useState({ type: 'all', status: 'all', sort: 'dueDate' });

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const totalOutstanding = useMemo(() => {
    return liabilities.reduce((sum, liab) => sum + (liab.status !== 'Paid' ? liab.amount : 0), 0);
  }, [liabilities]);

  const overdueMetrics = useMemo(() => {
    return liabilities.filter(liab => liab.status === 'Overdue').reduce((acc, liab) => {
      acc.total += liab.amount;
      acc.count++;
      return acc;
    }, { total: 0, count: 0 });
  }, [liabilities]);

  const filteredAndSortedLiabilities = useMemo(() => {
    return liabilities
      .filter(liab =>
        (filters.type === 'all' || liab.type === filters.type) &&
        (filters.status === 'all' || liab.status === filters.status)
      )
      .sort((a, b) => {
        if (filters.sort === 'dueDate') {
          const aTime = a.dueDate ? a.dueDate.getTime() : Number.POSITIVE_INFINITY;
          const bTime = b.dueDate ? b.dueDate.getTime() : Number.POSITIVE_INFINITY;
          return aTime - bTime;
        }
        return 0;
      });
  }, [liabilities, filters]);

  const handleFormChange = useCallback((e) => {
    const { name, value } = e.target;
    setNewLiabilityFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleAddLiability = useCallback((e) => {
    e.preventDefault();
    const payload = {
      ...newLiabilityFormData,
      amount: parseFloat(newLiabilityFormData.amount),
    };
    createLiability.mutate(payload, {
      onSuccess: () => setNewLiabilityFormData({ name: '', type: '', creditor: '', amount: '', dueDate: '' })
    });
  }, [newLiabilityFormData, createLiability]);

  const handleMarkAsPaid = useCallback((id) => {
    markPaid.mutate({ id });
  }, [markPaid]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <CreditCard className="w-8 h-8 mr-2 text-cyan-600" />
          Liability Tracking
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Financial Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-400">Total Outstanding Liabilities</span>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">
              {formatCurrency(totalOutstanding)}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-400">Overdue Amount</span>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-1">
              {formatCurrency(overdueMetrics.total)}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-400">Number of Overdue Items</span>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-1">
              {overdueMetrics.count}
            </div>
          </div>
        </div>
      </Card>
      
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <PlusCircle className="w-5 h-5 mr-2" /> Add New Liability
        </h2>
        <form onSubmit={handleAddLiability} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          <Input
            label="Liability Name"
            name="name"
            value={newLiabilityFormData.name}
            onChange={handleFormChange}
            placeholder="e.g., Vendor Invoice #456"
            required
          />
          <Select
            label="Type"
            name="type"
            value={newLiabilityFormData.type}
            onChange={handleFormChange}
            options={liabilityTypes.slice(1)} // Exclude "All Types"
            required
          />
          <Input
            label="Creditor"
            name="creditor"
            value={newLiabilityFormData.creditor}
            onChange={handleFormChange}
            placeholder="e.g., Supplier ABC"
            required
          />
          <Input
            label="Amount ($)"
            name="amount"
            type="number"
            value={newLiabilityFormData.amount}
            onChange={handleFormChange}
            step="0.01"
            min="0"
            required
          />
          <Input
            label="Due Date"
            name="dueDate"
            type="date"
            value={newLiabilityFormData.dueDate}
            onChange={handleFormChange}
            required
          />
          <Button type="submit" className="w-full">
            <PlusCircle className="w-4 h-4 mr-2" /> Add Liability
          </Button>
        </form>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <ListOrdered className="w-5 h-5 mr-2" /> All Liabilities
        </h2>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-4 items-center">
          <Select
            label="Filter by Type"
            name="typeFilter"
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
            options={liabilityTypes}
          />
          <Select
            label="Filter by Status"
            name="statusFilter"
            value={filters.status}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            options={statusOptions}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Creditor
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Amount Due
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Due Date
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
              {filteredAndSortedLiabilities.map((liab) => (
                <tr key={liab.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    {liab.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {liab.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {liab.creditor}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(liab.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {liab.dueDate ? format(liab.dueDate, 'MMM d, yyyy') : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      liab.status === 'Overdue'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                        : liab.status === 'Paid'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                    }`}>
                      {liab.status === 'Paid' ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                      {liab.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {liab.status !== 'Paid' && (
                      <Button onClick={() => handleMarkAsPaid(liab.id)} variant="secondary" size="sm">
                        Mark as Paid
                      </Button>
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

export default LiabilityTrackingPage;